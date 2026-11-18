//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Fire drawn: sparks as bright points with short tails that redden as they cool; over each part alight, a flame of flat
// licking tongues that lights the room round it with a warm, wavering glow, the part itself glowing as an ember and
// blackening as it burns; a part burnt out drawn charred; fuses as cords (banded, for one that has bands) that blacken
// behind their burning ends, a spark fizzing at each; and a small flame where a rope burns, until it parts. All of it
// is read from the simulation each frame, so a reset, or a recording played back, draws what the room holds. Only the
// flicker is the drawing's own: the tongues' lick and the glow's waver, which the room never feels.

import * as THREE from 'three';
import type { Sim } from '../core/sim.ts';
import { MOST_SPARKS, pointAlong, type Burner, type FuseView } from '../core/fire.ts';
import type { RoomDesc } from '../core/types.ts';
import { haloTexture } from './circuit.ts';

/** A spark struck, cooling, and going out. */
const SPARK_HOT = new THREE.Color('#fff6c4'), SPARK_WARM = new THREE.Color('#ffae42'), SPARK_COOL = new THREE.Color('#c8401c');
/** How big a spark is drawn (metres), and how long its tail is, in seconds of its flight. */
const SPARK_SIZE = 0.022, SPARK_TAIL = 0.018;
/** A flame's outer tongue and its heart, and the glow it casts. */
const FLAME_OUTER = '#ff7d1f', FLAME_INNER = '#ffdc62', FIRE_LIGHT = '#ffae62';
/** A part burnt out, and an ember's glow. */
const CHAR = new THREE.Color('#2f2824'), EMBER = new THREE.Color('#ff5a14');
/** A fuse's cord, its other band's colour, where it has burnt, and how thick it is (radius, metres). */
const CORD = '#8c6c44', BAND = '#e7d3a1', ASH = '#47413d', CORD_RADIUS = 0.0055;
/** The flame where a rope burns, how tall (metres). */
const ROPE_FLAME = 0.09;
/** How long a flame takes to grow to its height as it catches (seconds), and over what share of its burning it dies down. */
const KINDLE = 0.35, DYING = 0.12;
/** How wide a tongue of flame is for its height; and how many tongues a flame has at most, one for each this many metres across. */
const TONGUE_WIDTH = 0.5, MOST_TONGUES = 5, TONGUE_SPACING = 0.08;
/** The glow's brightness for each metre of flame, how far it reaches for each metre (and at least), and the most lights. */
const GLOW = 2.4, GLOW_REACH = 9, GLOW_LEAST = 1.2, MOST_LIGHTS = 4;
/** The halo round a fuse's burning end and its flaring ends (metres across). */
const FIZZ = 0.11, FLARE = 0.2;

export interface FireView {
  group: THREE.Group;
  /** Draw the fire as the room now stands; `dt` is the frame's seconds, for the flicker. */
  update({ sim, dt }: { sim: Sim; dt: number }): void;
}

/** A tongue of flame a metre tall and as wide at its widest: a teardrop turned about its upright. */
function tongueGeometry(): THREE.BufferGeometry {
  const profile = [[0, 0], [0.26, 0.05], [0.42, 0.18], [0.46, 0.32], [0.38, 0.5], [0.24, 0.7], [0.1, 0.88], [0, 1]]
    .map(([radius, height]) => new THREE.Vector2(radius, height));
  return new THREE.LatheGeometry(profile, 14);
}

/**
 * The drawing for a room's fire, or null in a room without any. `meshesOf` is each body's part meshes, in the order of
 * its parts, whose colours it darkens as they burn.
 */
export function buildFire({ desc, meshesOf }: { desc: RoomDesc; meshesOf: Map<string, THREE.Mesh[]> }): FireView | null {
  const burning = desc.bodies.some((body) => body.parts.some((bodyPart) => bodyPart.flint || bodyPart.burns));
  if (!burning && !desc.fuses.length && !desc.cables.some((cable) => cable.burns)) return null;
  const group = new THREE.Group();
  const halo = haloTexture();
  const up = new THREE.Vector3(0, 1, 0);
  const noPick = (object: THREE.Object3D) => { object.raycast = () => {}; return object; };
  let clock = 0;

  // Sparks: a point each, and a tail behind it the way it came.
  const sparkPositions = new Float32Array(MOST_SPARKS * 3), sparkColours = new Float32Array(MOST_SPARKS * 3);
  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3).setUsage(THREE.DynamicDrawUsage));
  sparkGeometry.setAttribute('color', new THREE.BufferAttribute(sparkColours, 3).setUsage(THREE.DynamicDrawUsage));
  const sparkPoints = new THREE.Points(sparkGeometry, new THREE.PointsMaterial({
    size: SPARK_SIZE, map: halo, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  const tailPositions = new Float32Array(MOST_SPARKS * 6), tailColours = new Float32Array(MOST_SPARKS * 6);
  const tailGeometry = new THREE.BufferGeometry();
  tailGeometry.setAttribute('position', new THREE.BufferAttribute(tailPositions, 3).setUsage(THREE.DynamicDrawUsage));
  tailGeometry.setAttribute('color', new THREE.BufferAttribute(tailColours, 3).setUsage(THREE.DynamicDrawUsage));
  const sparkTails = new THREE.LineSegments(tailGeometry, new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  for (const drawn of [sparkPoints, sparkTails]) { drawn.frustumCulled = false; group.add(noPick(drawn)); }

  // Flames: each a few tongues over its part, an orange one round a yellow heart, flat and bright as the toon look is.
  const tongueShape = tongueGeometry();
  const outer = new THREE.MeshBasicMaterial({ color: FLAME_OUTER, transparent: true, opacity: 0.92, depthWrite: false });
  const inner = new THREE.MeshBasicMaterial({ color: FLAME_INNER, transparent: true, opacity: 0.95, depthWrite: false });
  const makeTongue = () => {
    const tongue = new THREE.Group();
    const outside = noPick(new THREE.Mesh(tongueShape, outer));
    const heart = noPick(new THREE.Mesh(tongueShape, inner));
    heart.scale.set(0.55, 0.62, 0.55);
    heart.position.y = 0.02;
    // The heart is drawn after the tongue round it, so it shows through.
    heart.renderOrder = 1;
    tongue.add(outside, heart);
    tongue.visible = false;
    group.add(tongue);
    return tongue;
  };
  const flames = new Map<string, THREE.Group[]>();
  const tonguesOf = (key: string) => {
    let made = flames.get(key);
    if (!made) flames.set(key, (made = Array.from({ length: MOST_TONGUES }, makeTongue)));
    return made;
  };

  // The glow: a few warm lights, made once so the room's shaders never change, each given to a burning body in turn.
  const lights = Array.from({ length: MOST_LIGHTS }, () => {
    const light = new THREE.PointLight(FIRE_LIGHT, 0, GLOW_LEAST, 2);
    group.add(light);
    return light;
  });

  // Each burning part's colour as built, to blacken from and to go back to after a reset.
  const builtColour = new Map<THREE.Mesh, THREE.Color>();
  const colourOf = (mesh: THREE.Mesh) => {
    let colour = builtColour.get(mesh);
    if (!colour) builtColour.set(mesh, (colour = (mesh.material as THREE.MeshToonMaterial).color.clone()));
    return colour;
  };

  // Fuses: straight runs of cord, unburnt and burnt, a halo at each burning end and at each end that flares.
  const cordGeometry = new THREE.CylinderGeometry(CORD_RADIUS, CORD_RADIUS, 1, 8).translate(0, 0.5, 0);
  const cordMaterial = new THREE.MeshToonMaterial({ color: CORD }), bandMaterial = new THREE.MeshToonMaterial({ color: BAND });
  const ashMaterial = new THREE.MeshToonMaterial({ color: ASH });
  const cords: THREE.Mesh[] = [];
  const fizzes: THREE.Sprite[] = [];
  const bandsOf = new Map(desc.fuses.map((fuse) => [fuse.id, fuse.bands]));
  const fizzMaterial = new THREE.SpriteMaterial({ map: halo, color: SPARK_WARM, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });

  /** Lay one straight run of cord from `from` to `to`, the next from the pool. */
  const layCord = ({ index, from, to, look }: { index: number; from: THREE.Vector3; to: THREE.Vector3; look: 'cord' | 'band' | 'ash' }) => {
    let cord = cords[index];
    if (!cord) { cord = noPick(new THREE.Mesh(cordGeometry, cordMaterial)) as THREE.Mesh; cords.push(cord); group.add(cord); }
    cord.material = look === 'ash' ? ashMaterial : look === 'band' ? bandMaterial : cordMaterial;
    const run = from.distanceTo(to);
    cord.visible = run > 1e-4;
    cord.position.copy(from);
    cord.scale.set(1, Math.max(run, 1e-4), 1);
    cord.quaternion.setFromUnitVectors(up, to.clone().sub(from).normalize());
  };
  const fizzAt = ({ index, at, size }: { index: number; at: THREE.Vector3; size: number }) => {
    let fizz = fizzes[index];
    if (!fizz) { fizz = noPick(new THREE.Sprite(fizzMaterial)) as THREE.Sprite; fizzes.push(fizz); group.add(fizz); }
    fizz.visible = true;
    fizz.position.copy(at);
    fizz.scale.setScalar(size);
  };

  /** Lay a fuse's cord, each stretch of it burnt or not, in its bands if it has them; the next cord in the pool after. */
  const layFuse = ({ view, bands, start }: { view: FuseView; bands?: number; start: number }): number => {
    const path = view.path.map((point) => new THREE.Vector3(...point));
    // The marks along it where it changes from unburnt to burnt or from band to band, and its corners, in order.
    const marks = new Set<number>([0, view.length]);
    let walked = 0;
    for (let index = 1; index < path.length; index++) { walked += path[index].distanceTo(path[index - 1]); marks.add(Math.min(walked, view.length)); }
    for (const [from, to] of view.burnt) { marks.add(from); marks.add(to); }
    if (bands) for (let mark = bands; mark < view.length; mark += bands) marks.add(mark);
    const sorted = [...marks].sort((first, second) => first - second);
    let index = start;
    for (let k = 1; k < sorted.length; k++) {
      const from = sorted[k - 1], to = sorted[k];
      if (to - from < 1e-5) continue;
      const middle = (from + to) / 2;
      const burnt = view.burnt.some(([burntFrom, burntTo]) => middle >= burntFrom && middle <= burntTo);
      const look = burnt ? 'ash' : bands && Math.floor(middle / bands) % 2 === 1 ? 'band' : 'cord';
      layCord({ index: index++, from: new THREE.Vector3(...pointAlong({ path: view.path, distance: from })), to: new THREE.Vector3(...pointAlong({ path: view.path, distance: to })), look });
    }
    return index;
  };

  /** How tall a burner's flame stands now, as a share of its full height: growing as it catches, dying down at the end. */
  const flameShare = ({ sim, burner }: { sim: Sim; burner: Burner }): number => {
    const fire = sim.fire!;
    if (fire.stateOf(burner) !== 'alight') return 0;
    const burned = fire.burnedShare(burner), seconds = (sim.steps - burner.caught!) * (1 / 60);
    return Math.min(1, seconds / KINDLE) * Math.min(1, (1 - burned) / DYING);
  };

  return {
    group,
    update({ sim, dt }) {
      const fire = sim.fire;
      if (!fire) return;
      clock += dt;

      // Sparks: white hot as they are struck, reddening as they cool, dimmer and smaller at the end.
      const sparks = fire.sparks.slice(0, MOST_SPARKS);
      const colour = new THREE.Color();
      sparks.forEach((spark, index) => {
        const age = (sim.steps - spark.struck) / Math.max(1, spark.dies - spark.struck);
        colour.copy(SPARK_HOT).lerp(SPARK_WARM, Math.min(1, age * 2));
        if (age > 0.5) colour.lerp(SPARK_COOL, (age - 0.5) * 2);
        colour.multiplyScalar(1 - 0.6 * age);
        sparkPositions.set(spark.at, index * 3);
        sparkColours.set([colour.r, colour.g, colour.b], index * 3);
        const tail = spark.velocity.map((speed, axis) => spark.at[axis] - speed * SPARK_TAIL);
        tailPositions.set([...spark.at, ...tail], index * 6);
        tailColours.set([colour.r, colour.g, colour.b, colour.r * 0.2, colour.g * 0.1, colour.b * 0.05], index * 6);
      });
      sparkGeometry.setDrawRange(0, sparks.length);
      tailGeometry.setDrawRange(0, sparks.length * 2);
      for (const geometry of [sparkGeometry, tailGeometry]) {
        geometry.attributes.position.needsUpdate = true;
        geometry.attributes.color.needsUpdate = true;
      }

      // Each part that burns: blackening as it burns, glowing as an ember, a flame over it while it is alight.
      const glowing = new Map<string, { at: THREE.Vector3; height: number }>();
      fire.burners.forEach((burner, burnerIndex) => {
        const mesh = meshesOf.get(burner.body)?.[burner.part];
        const state = fire.stateOf(burner), share = flameShare({ sim, burner });
        if (mesh) {
          const material = mesh.material as THREE.MeshToonMaterial;
          const built = colourOf(mesh);
          if (state === 'unlit') material.color.copy(built);
          else material.color.copy(built).lerp(CHAR, state === 'burnt' ? 1 : 0.35 + 0.65 * fire.burnedShare(burner));
          if (state === 'alight' && material.emissive) material.emissive.add(EMBER.clone().multiplyScalar(0.25 + 0.15 * Math.sin(clock * 9 + burnerIndex)));
        }
        const tongues = tonguesOf(`${burner.body}#${burner.part}`);
        if (share <= 0) { for (const tongue of tongues) tongue.visible = false; return; }
        const { min, max } = fire.boxOf(burner);
        const height = burner.def.flame * share;
        const wide = max[0] - min[0] >= max[2] - min[2] ? 0 : 2;
        const across = max[wide] - min[wide];
        const count = Math.max(1, Math.min(MOST_TONGUES, Math.round(across / TONGUE_SPACING)));
        tongues.forEach((tongue, index) => {
          tongue.visible = index < count;
          if (!tongue.visible) return;
          // Each tongue licks on its own beat: taller and shorter, leaning one way and the other.
          const beat = clock * (7 + 1.3 * index) + burnerIndex * 1.7 + index * 2.1;
          const lick = 1 + 0.16 * Math.sin(beat) + 0.08 * Math.sin(beat * 2.3 + 0.7);
          const tall = height * (index === Math.floor(count / 2) ? 1 : 0.72 + 0.18 * Math.sin(index * 1.9)) * lick;
          const spot = new THREE.Vector3((min[0] + max[0]) / 2, max[1] - 0.004, (min[2] + max[2]) / 2);
          spot.setComponent(wide, min[wide] + (across * (index + 0.5)) / count);
          tongue.position.copy(spot);
          tongue.scale.set(Math.min(tall * TONGUE_WIDTH, Math.max(0.02, across / count) * 1.2), tall, Math.min(tall * TONGUE_WIDTH, Math.max(0.02, (wide === 0 ? max[2] - min[2] : max[0] - min[0])) * 1.2));
          tongue.rotation.set(0.08 * Math.sin(beat * 0.7), 0, 0.1 * Math.sin(beat * 0.9 + 1));
        });
        const lit = glowing.get(burner.body);
        const at = new THREE.Vector3((min[0] + max[0]) / 2, max[1] + height * 0.4, (min[2] + max[2]) / 2);
        if (!lit || lit.height < height) glowing.set(burner.body, { at, height: Math.max(height, lit?.height ?? 0) });
      });

      // Fuses: cord and ash, a fizzing halo at each burning end, a flare at each end it reaches.
      let cordIndex = 0, fizzIndex = 0;
      for (const { id, view } of fire.fuseViews()) {
        cordIndex = layFuse({ view, bands: bandsOf.get(id), start: cordIndex });
        for (const front of view.fronts) {
          const at = new THREE.Vector3(...pointAlong({ path: view.path, distance: front }));
          fizzAt({ index: fizzIndex++, at, size: FIZZ * (0.8 + 0.4 * Math.abs(Math.sin(clock * 23 + front * 40))) });
          glowing.set(`fuse:${id}:${front}`, { at, height: 0.05 });
        }
        for (const end of view.flaring) {
          const at = new THREE.Vector3(...view.path[end === 0 ? 0 : view.path.length - 1]);
          fizzAt({ index: fizzIndex++, at, size: FLARE * (0.85 + 0.3 * Math.abs(Math.sin(clock * 17))) });
          glowing.set(`flare:${id}:${end}`, { at, height: 0.12 });
        }
      }
      for (let index = cordIndex; index < cords.length; index++) cords[index].visible = false;

      // Ropes: a small flame where each burns, until it parts.
      for (const rope of fire.ropes) {
        const tongues = tonguesOf(`rope:${rope.id}`);
        const burning = rope.caught !== null && !rope.parted && rope.at !== null;
        tongues.forEach((tongue, index) => {
          tongue.visible = burning && index < 2;
          if (!tongue.visible) return;
          const beat = clock * (9 + 2 * index) + index * 2.4;
          const tall = ROPE_FLAME * (index === 0 ? 1 : 0.7) * (1 + 0.2 * Math.sin(beat));
          tongue.position.set(rope.at![0] + (index - 0.5) * 0.015, rope.at![1] - ROPE_FLAME * 0.25, rope.at![2]);
          tongue.scale.set(tall * TONGUE_WIDTH, tall, tall * TONGUE_WIDTH);
          tongue.rotation.set(0, 0, 0.12 * Math.sin(beat * 0.8));
        });
        if (burning) glowing.set(`rope:${rope.id}`, { at: new THREE.Vector3(...rope.at!), height: ROPE_FLAME });
      }
      for (let index = fizzIndex; index < fizzes.length; index++) fizzes[index].visible = false;

      // The glow: the tallest flames get the lights, each wavering a little.
      const brightest = [...glowing.values()].sort((first, second) => second.height - first.height);
      lights.forEach((light, index) => {
        const lit = brightest[index];
        light.visible = !!lit;
        if (!lit) { light.intensity = 0; return; }
        light.position.copy(lit.at);
        light.intensity = GLOW * lit.height * (0.88 + 0.12 * Math.sin(clock * 11 + index * 2) * Math.sin(clock * 5.3 + index));
        light.distance = Math.max(GLOW_LEAST, GLOW_REACH * lit.height);
      });
    },
  };
}
