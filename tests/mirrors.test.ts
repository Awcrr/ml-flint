//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Mirrors that show the room. Only the look changes: these check that the options leave every room's description and
// simulation as they were, that the view gives glass to the faces that should have it, and that a mirror's picture is
// the room seen reflected, left and right swapped as in a looking glass and nothing behind the glass in it. How it all
// looks is checked by eye.

import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { checkRoom, defineRoom, describe as build, part, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { ROOMS } from '../src/rooms/index.ts';
import { buildView } from '../src/view/scene.ts';
import { glassFaces, onScreen, reflectCamera } from '../src/view/mirrors.ts';

beforeAll(async () => {
  await initPhysics();
});

const room = (b: (r: Builder) => void, reflections?: boolean) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, reflections, build: b,
});

/** A lamp, a mirror turned 45 degrees and a target the mirror lights: the mirror's options given. */
const lamp = (o: { reflect?: boolean } = {}, reflections?: boolean) => room((r) => {
  r.emitter({ at: [-1.5, 1, 0], dir: [1, 0, 0] });
  r.body({ name: 'mirror', at: [0, 1, 0], rot: [0, -45, 0], fixed: true, parts: [part.box([0.3, 0.3, 0.02], { mirror: true, ...o })] });
  r.goal(r.receiver({ at: [0, 1, 1.5], facing: [0, 0, -1] }).lit);
}, reflections);

/** How many pieces of glass the view gives each body. */
const glassOf = (desc: ReturnType<typeof build>) => {
  const count = new Map<string, number>();
  buildView(desc).scene.traverse((o) => {
    if (o.userData.glass) count.set(o.parent!.userData.body, (count.get(o.parent!.userData.body) ?? 0) + 1);
  });
  return count;
};

describe('reflections', () => {
  it('leave every room described the same, its mirrors showing reflections', () => {
    for (const file of ROOMS) {
      const desc = build(file);
      expect(desc.reflections).toBe(true);
      // No part says anything about reflecting unless its room file does (the property, not a body named a reflector).
      expect(JSON.stringify(desc.bodies)).not.toContain('"reflect":');
      expect(checkRoom(desc)).toEqual([]);
    }
  });

  it('change nothing in the simulation: the beam lights the target whether the mirror shows reflections or not', () => {
    const beams = [lamp(), lamp({ reflect: false }), lamp({}, false)].map((file) => {
      const s = new Sim(build(file));
      s.run(0.5);
      expect(s.lit(s.desc.receivers[0].id)).toBe(true);
      return JSON.stringify(s.beams);
    });
    expect(beams[1]).toBe(beams[0]);
    expect(beams[2]).toBe(beams[0]);
  });

  it('give glass to the broad faces of flat mirrors and splitters, and to nothing else', () => {
    const glass = glassOf(build(room((r) => {
      r.body({ name: 'plate', at: [-2, 1, 0], fixed: true, parts: [part.box([0.3, 0.3, 0.02], { mirror: true })] });
      r.body({ name: 'splitter', at: [-1, 1, 0], fixed: true, parts: [part.box([0.3, 0.3, 0.012], { splitter: true })] });
      // A ramp shows its slope; a three-cornered plate both its sides.
      r.body({ name: 'ramp', at: [0, 0.5, 0], fixed: true, parts: [part.wedge([1, 0.3, 0.5], { mirror: true })] });
      r.body({ name: 'corner', at: [1, 1, 0], fixed: true, parts: [part.wedge([0.3, 0.3, 0.02], { mirror: true })] });
      // A curved mirror stays a pale panel, and so does one told not to reflect, and a body told so.
      r.body({ name: 'drum', at: [2, 1, 0], fixed: true, parts: [part.cylinder(0.1, 0.3, { mirror: true })] });
      r.body({ name: 'plain', at: [0, 1, 1], fixed: true, parts: [part.box([0.3, 0.3, 0.02], { mirror: true, reflect: false })] });
      r.body({ name: 'plainer', at: [1, 1, 1], fixed: true, reflect: false, mirror: true, parts: [part.box([0.3, 0.3, 0.02])] });
      r.box({ name: 'crate', at: [0, 0.2, -1], size: [0.4, 0.4, 0.4] });
      r.goal(() => false);
    })));
    expect(Object.fromEntries(glass)).toEqual({ plate: 2, splitter: 2, ramp: 1, corner: 2 });
  });

  it('can be turned off for a whole room', () => {
    expect(glassOf(build(lamp())).get('mirror')).toBe(2);
    expect(glassOf(build(lamp({}, false))).size).toBe(0);
  });

  it('keep the glass to the flat of a face, inside a rim of the plate, a hair in front of it', () => {
    const faces = glassFaces({ kind: 'box', size: [0.32, 0.3, 0.02] });
    expect(faces.map((f) => Math.round(f.normal.z)).sort()).toEqual([-1, 1]);
    for (const f of faces) {
      expect(Math.abs(f.centre.z)).toBeCloseTo(0.01, 6);
      const box = new THREE.Box3().setFromPoints(f.corners);
      // The box's edges are rounded 5 mm in, and the rim is 12 mm more.
      expect(box.max.x - box.min.x).toBeCloseTo(0.32 - 2 * 0.017, 6);
      expect(box.max.y - box.min.y).toBeCloseTo(0.3 - 2 * 0.017, 6);
    }
    // A mirror too small to leave any glass inside its rim shows none.
    expect(glassFaces({ kind: 'box', size: [0.03, 0.03, 0.006] })).toEqual([]);
  });

  it('report reflect where nothing could show a reflection', () => {
    expect(checkRoom(build(room((r) => {
      r.body({ name: 'crate', at: [0, 0.2, 0], reflect: false, parts: [part.box([0.4, 0.4, 0.4])] });
      r.goal(() => false);
    })))).toEqual(['crate sets reflect but has no mirror or splitter part']);
    expect(checkRoom(build(lamp({ reflect: true }, false)))).toEqual(['mirror has a part set to reflect in a room with reflections off']);
  });
});

describe("a mirror's picture", () => {
  // The eye 2 m in front of a mirror in the plane z = 0, looking straight at it.
  const camera = new THREE.PerspectiveCamera(62, 1.6, 0.05, 60);
  camera.position.set(0, 1.6, 2);
  camera.lookAt(0, 1.6, 0);
  camera.updateMatrixWorld();
  const normal = new THREE.Vector3(0, 0, 1), face = new THREE.Vector3(0, 1.6, 0);
  const glass = [[-0.5, 1.1], [0.5, 1.1], [0.5, 2.1], [-0.5, 2.1]].map(([x, y]) => new THREE.Vector3(x, y, 0));
  const rect = onScreen(glass, camera)!;
  const pass = new THREE.PerspectiveCamera();
  const toPicture = reflectCamera(pass, camera, normal, face, rect);
  const inPicture = (p: THREE.Vector3) => {
    const v = new THREE.Vector4(p.x, p.y, p.z, 1).applyMatrix4(toPicture);
    return new THREE.Vector2(v.x / v.w, v.y / v.w);
  };

  it('shows a thing in front of the mirror where the eye sees its mirror image, in the glass', () => {
    // Something low on the right, 1 m out from the mirror. Its image is 1 m behind it, and the eye sees that through
    // the glass two thirds of the way there: low on the right of the glass, as in a looking glass.
    for (const thing of [new THREE.Vector3(0.3, 1.2, 1), new THREE.Vector3(-0.3, 1.9, 0.5)]) {
      const image = thing.clone().setZ(-thing.z);
      const seen = camera.position.clone().lerp(image, camera.position.z / (camera.position.z - image.z));
      expect(seen.z).toBeCloseTo(0, 9);
      const a = inPicture(thing), b = inPicture(seen);
      expect(a.distanceTo(b)).toBeLessThan(1e-9);
      expect(a.x).toBeGreaterThan(0);
      expect(a.x).toBeLessThan(1);
      // Right is right in the glass, as seen; it is the picture that is drawn the other way round.
      expect(Math.sign(seen.x)).toBe(Math.sign(thing.x));
    }
  });

  it('covers just the glass, and sees nothing behind it', () => {
    // The glass's corners are the picture's corners (flipped left to right).
    const corners = glass.map(inPicture);
    expect(Math.min(...corners.map((c) => c.x))).toBeCloseTo(0, 9);
    expect(Math.max(...corners.map((c) => c.x))).toBeCloseTo(1, 9);
    expect(inPicture(glass[0]).x).toBeCloseTo(1, 9);
    // In front of the glass is in front of the near plane; behind it, not.
    const depth = (p: THREE.Vector3) => p.clone().applyMatrix4(pass.matrixWorldInverse).applyMatrix4(pass.projectionMatrix).z;
    expect(depth(new THREE.Vector3(0, 1.6, 0.5))).toBeGreaterThan(-1);
    expect(depth(new THREE.Vector3(0, 1.6, 0.5))).toBeLessThan(1);
    expect(depth(new THREE.Vector3(0, 1.6, -0.5))).toBeLessThan(-1);
  });

  it('is not drawn for glass off the screen or behind the eye', () => {
    expect(onScreen(glass.map((c) => c.clone().add(new THREE.Vector3(9, 0, 0))), camera)).toBeNull();
    expect(onScreen(glass.map((c) => c.clone().setZ(3)), camera)).toBeNull();
    // Glass half off the screen draws only the half on it.
    const half = onScreen(glass.map((c) => c.clone().add(new THREE.Vector3(1.5, 0, 0))), camera)!;
    expect(half.max.x).toBe(1);
    expect(half.min.x).toBeGreaterThan(0);
  });
});
