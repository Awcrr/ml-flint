//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drawing circuits: metal parts in their metal's colour, bulbs that glow by the power in them, a ring round a bulb a goal
// wants lit, and wires that sag between their ends and lie on whatever is under them.

import * as THREE from 'three';
import type { Sim } from '../core/sim.ts';
import type { Metal, RoomDesc } from '../core/types.ts';
import { CONTACT_OUTLINE, OUTLINE_INK, outlineOf } from './style.ts';
import { setLayer } from './layers.ts';

/** Each metal's colour: brass and copper warm, tin pale, iron dark. A part that conducts is plain at a glance. */
export const METAL_COLOURS: Record<Metal, string> = { brass: '#e3b343', copper: '#d4743a', tin: '#cdd5db', iron: '#596069' };

/**
 * A bulb's light, at every power: one warm yellow, dimmer the less power is in it, as a real bulb's. Drawn orange when
 * barely lit and white when full, a weak bulb read as a warning and a full one as another kind of light. Its halo
 * spreads this far (metres).
 */
const GLOW = new THREE.Color('#ffe39a');
const HALO = 0.4;
/**
 * How bright a bulb barely lit is drawn, of full: the rest comes with its power, so a weak bulb glows softly, plainly
 * lit but dim. Drawn at least 80% bright, a bulb on a seventh of full power (Motor signal's two, as v0's solution leaves
 * them) looked as bright as a full one; drawn from 12%, it looked off.
 */
const DIMMEST = 0.25;
/**
 * A goal bulb's ring (DeviceDef.goal): round its glass, about the bulb's own axis, its radius and its tube's (metres),
 * clear of the glass; and how see-through it is while the bulb glows under its `litAt`, as a goal's outline is.
 */
const RING = 0.056, RING_TUBE = 0.0065, RING_PALE = 0.3;
/** A wire's thickness (radius, metres), its ink line, and how finely it is drawn along its length. */
const WIRE = 0.007, WIRE_INK = 0.0025, PIECES = 28, SIDES = 8;

export interface CircuitView {
  /**
   * Light the bulbs and lay the wires as the room now stands. `follow` moves a point on a body (or the room, for
   * null) to where it is drawn: on the carried piece, where its ghost is.
   */
  update(sim: Sim, follow: (p: THREE.Vector3, body: string | null) => THREE.Vector3): void;
}

/**
 * The drawing for a room's circuits, or null in a room without any. `meshesOf` is each body's part meshes, and
 * `goalColour` the palette's goal colour, for goal bulbs' rings.
 */
export function buildCircuitView(
  desc: RoomDesc, scene: THREE.Scene, meshesOf: Map<string, THREE.Mesh[]>, toon: (colour: string) => THREE.MeshToonMaterial,
  { goalColour }: { goalColour: string },
): CircuitView | null {
  const { wires, devices } = desc.electric;
  if (!wires.length && !devices.length) return null;

  // Devices are small: a finer line than the room's fixed parts get.
  for (const d of devices) {
    for (const m of meshesOf.get(d.id)!) {
      const line = m.children.find((c) => c.userData.outline);
      if (line) { m.remove(line); m.add(outlineOf(m, CONTACT_OUTLINE)); }
    }
  }

  // A bulb's glass glows, the brighter the more power is in it, and a soft halo spreads round it.
  const halo = haloTexture();
  const bulbs = devices.filter((d) => d.kind === 'bulb').map((d) => {
    const glass = meshesOf.get(d.id)![d.glass!];
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    sprite.raycast = () => {};
    glass.add(sprite);
    const light = new THREE.PointLight(GLOW, 0, 1.6, 2);
    glass.add(light);
    const material = glass.material as THREE.MeshToonMaterial;
    // A bulb a goal wants lit has a ring round its glass in the goal's colour: pale and see-through, as a goal's
    // outline is, while it glows under its litAt, and solid once it counts as lit, so a dull glow plainly does not
    // count. It is only drawn: nothing picks it.
    const ring = d.goal ? goalRing({ colour: goalColour }) : null;
    if (ring) glass.add(ring);
    return { id: d.id, glass, sprite, light, unlit: material.color.clone(), ring, litAt: d.litAt ?? 0.5 };
  });

  // Each wire is a tube through points along a sagging curve, inked round like the parts.
  const ink = new THREE.MeshBasicMaterial({ color: OUTLINE_INK, side: THREE.BackSide });
  const drawn = wires.map((w) => {
    const material = toon(w.color).clone();
    // A layer forward, so where it lies along a face it shows.
    setLayer(material, 1);
    const tube = new Tube(WIRE, material), line = new Tube(WIRE + WIRE_INK, ink);
    const ends = [0, 1].map(() => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(WIRE * 1.6, 12, 8), material);
      m.raycast = () => {};
      scene.add(m);
      return m;
    });
    scene.add(tube.mesh, line.mesh);
    return { def: w, tube, line, ends, bow: new THREE.Vector3(1, 0, 0) };
  });

  const down = new THREE.Vector3(0, -1, 0);
  return {
    update(sim, follow) {
      for (const b of bulbs) {
        const g = sim.glow(b.id), k = Math.min(1, g);
        // Lit, the glass shows its glow, one colour at every power, the brighter the more power is in it, its halo the
        // wider and stronger and its light on what is round it the stronger: a seventh of full power (two bulbs in series
        // behind a motor) glows softly in a wide faint halo and lights almost nothing round it; full power glows brightly
        // and throws a pool of light. Dark, it is pale glass.
        const material = b.glass.material as THREE.MeshToonMaterial;
        const brightness = g > 1e-4 ? DIMMEST + (1 - DIMMEST) * k : 0;
        // The pale glass stays under a weak glow, so a dim bulb is a light warm cream: the glow alone, scaled down, is
        // a muddy yellow-brown.
        material.color.copy(b.unlit).multiplyScalar(g > 1e-4 ? 1 - 0.7 * k : 1);
        material.emissive.copy(GLOW).multiplyScalar(brightness);
        b.sprite.visible = g > 1e-4;
        b.sprite.material.color.copy(GLOW);
        b.sprite.material.opacity = 0.35 + 0.4 * k;
        b.sprite.scale.setScalar(HALO * (0.7 + 0.6 * k));
        b.light.intensity = 0.6 * k * k;
        if (b.ring) {
          const ringMaterial = b.ring.material as THREE.MeshBasicMaterial, counts = g >= b.litAt;
          ringMaterial.opacity = counts ? 1 : RING_PALE;
          ringMaterial.depthWrite = counts;
        }
      }
      for (const w of drawn) {
        const [a, b] = sim.circuit!.wireEnds(w.def.id).map((p, i) => follow(new THREE.Vector3(...p), i === 0 ? w.def.from.body : w.def.to.body));
        const span = a.distanceTo(b);
        const sag = sagFor(span, w.def.length);
        // Down, across the wire; or, for one hanging near straight down, the side it last sagged to.
        const u = span > 1e-6 ? b.clone().sub(a).divideScalar(span) : new THREE.Vector3(1, 0, 0);
        const across = down.clone().addScaledVector(u, u.y);
        const side = w.bow.clone().addScaledVector(u, -w.bow.dot(u)).multiplyScalar(Math.max(0, 1 - across.length() / 0.3)).add(across);
        if (side.lengthSq() > 1e-6) w.bow.copy(side.normalize());
        const points: THREE.Vector3[] = [];
        for (let i = 0; i <= PIECES; i++) {
          const t = i / PIECES;
          const p = a.clone().lerp(b, t);
          const hang = p.clone().addScaledVector(w.bow, 4 * sag * t * (1 - t));
          // It lies on whatever is under it, rather than through it.
          if (i > 0 && i < PIECES && hang.y < p.y) {
            const under = sim.surfaceBelow(p.x, p.z, p.y - 0.002);
            if (under) hang.y = Math.max(hang.y, Math.min(p.y, under[1] + WIRE));
          }
          points.push(hang);
        }
        w.tube.update(points);
        w.line.update(points);
        w.ends[0].position.copy(a);
        w.ends[1].position.copy(b);
      }
    },
  };
}

/**
 * A goal bulb's ring, to go round its glass (whose origin is the glass's middle): a torus about the bulb's own axis
 * (local Y), in the goal's colour, pale until the bulb counts as lit. Named, for the tests to find.
 */
function goalRing({ colour }: { colour: string }): THREE.Mesh {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(RING, RING_TUBE, 10, 48),
    new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: RING_PALE, depthWrite: false }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.name = 'goal ring';
  ring.raycast = () => {};
  return ring;
}

/**
 * How deep a wire of `length` hangs over a span (metres): the sag of the parabola that long. Its length over a span s
 * with sag d is (s² / 8d)(q√(1 + q²) + asinh q), q = 4d / s; found by halving.
 */
function sagFor(span: number, length: number): number {
  if (length <= span) return 0;
  if (span < 1e-4) return length / 2;
  const arc = (d: number) => { const q = (4 * d) / span; return ((span * span) / (8 * d)) * (q * Math.sqrt(1 + q * q) + Math.asinh(q)); };
  let lo = 0, hi = length / 2;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (arc(mid) < length) lo = mid; else hi = mid;
  }
  return lo;
}

/** A tube of fixed radius through a run of points, its vertices moved in place each time the points move. */
class Tube {
  readonly mesh: THREE.Mesh;
  private radius: number;
  private positions: Float32Array;
  private normals: Float32Array;

  constructor(radius: number, material: THREE.Material) {
    this.radius = radius;
    const n = (PIECES + 1) * SIDES;
    this.positions = new Float32Array(n * 3);
    this.normals = new Float32Array(n * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('normal', new THREE.BufferAttribute(this.normals, 3).setUsage(THREE.DynamicDrawUsage));
    const index: number[] = [];
    for (let i = 0; i < PIECES; i++) {
      for (let k = 0; k < SIDES; k++) {
        const a = i * SIDES + k, b = i * SIDES + ((k + 1) % SIDES);
        index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES);
      }
    }
    geo.setIndex(index);
    this.mesh = new THREE.Mesh(geo, material);
    this.mesh.raycast = () => {};
    this.mesh.frustumCulled = false;
  }

  /** Rings round each point, turned along the run so the tube does not twist. */
  update(points: THREE.Vector3[]): void {
    const t = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3(), r = new THREE.Vector3();
    for (let i = 0; i < points.length; i++) {
      t.copy(points[Math.min(i + 1, points.length - 1)]).sub(points[Math.max(i - 1, 0)]);
      if (t.lengthSq() < 1e-12) t.set(1, 0, 0);
      t.normalize();
      // Carry the last ring's normal along; the first is any square to the run.
      if (i === 0) n.set(Math.abs(t.y) < 0.9 ? 0 : 1, Math.abs(t.y) < 0.9 ? 1 : 0, 0);
      n.addScaledVector(t, -n.dot(t));
      if (n.lengthSq() < 1e-12) n.set(t.y, -t.x, 0).addScaledVector(t, -n.dot(t));
      n.normalize();
      b.crossVectors(t, n);
      for (let k = 0; k < SIDES; k++) {
        const a = (k / SIDES) * Math.PI * 2;
        r.copy(n).multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a));
        const j = (i * SIDES + k) * 3;
        this.normals[j] = r.x; this.normals[j + 1] = r.y; this.normals[j + 2] = r.z;
        this.positions[j] = points[i].x + r.x * this.radius;
        this.positions[j + 1] = points[i].y + r.y * this.radius;
        this.positions[j + 2] = points[i].z + r.z * this.radius;
      }
    }
    const geo = this.mesh.geometry;
    geo.attributes.position.needsUpdate = true;
    geo.attributes.normal.needsUpdate = true;
  }
}

/**
 * A soft round glow, bright in the middle and fading to nothing at the edge: white, its opacity falling from 1 to 0.45
 * a third of the way out and to 0 at the rim. Worked out pixel by pixel rather than drawn on a canvas, so a view can be
 * built where there is no page (the tests build one in node). A lamp's bulb glows with it too (see shadows.ts).
 */
export function haloTexture(): THREE.Texture {
  const size = 64;
  const pixels = new Uint8Array(size * size * 4);
  const opacityAt = (fromMiddle: number) => fromMiddle < 0.35
    ? 1 - (fromMiddle / 0.35) * 0.55
    : Math.max(0, 0.45 * (1 - (fromMiddle - 0.35) / 0.65));
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const fromMiddle = Math.hypot(column + 0.5 - size / 2, row + 0.5 - size / 2) / (size / 2);
      const pixel = (row * size + column) * 4;
      pixels.fill(255, pixel, pixel + 3);
      pixels[pixel + 3] = Math.round(255 * opacityAt(fromMiddle));
    }
  }
  const tex = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
