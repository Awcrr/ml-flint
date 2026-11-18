//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Seen from the eye, the robot is drawn below it but for its head, so a person looking down sees the top of its chest,
// its hands and its ball where it stands: in every room, a body or not. Its trunk and arms are drawn 19 cm behind where
// they stand, so the eye is at the front of its visor, and its ball where it stands. None of it stands in front of
// what the crosshair is on, nor of the pale copy of a piece about to be put in a seat on the floor before it, however
// far down the person looks: while such a copy comes within 35 cm of the robot's feet, none of it is drawn. Its hand
// comes up into the lower part of the view as it works something, and a held tool is in its hand.

import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { defineRoom, describe as build, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { rotate, type Vec3 } from '../src/core/math.ts';
import { HAND_REACHES, buildView } from '../src/view/scene.ts';
import { Player } from '../src/play/player.ts';
import { HAND } from '../src/core/tools.ts';

beforeAll(async () => {
  await initPhysics();
});

/**
 * A crate the player carries, and a socket for it on the floor ahead, 1.2 m from the start: with a body, or not; and
 * with the view turned with what the robot rides, or not.
 */
const socketRoom = ({ body, turnsWithRide = false }: { body: boolean; turnsWithRide?: boolean }) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 1.2], look: [0, 0, 0] }, body, turnsWithRide, dressing: { plants: false },
  build: (r: Builder) => {
    const crate = r.box({ name: 'crate', at: [1.5, 0.15, 1.5], size: [0.4, 0.3, 0.4], mass: 2, carry: true });
    r.box({ at: [0, 0.01, 0], size: [0.6, 0.02, 0.6], fixed: true });
    r.seat({ name: 'socket', at: [0, 0.17, 0], accepts: [crate] });
    r.goal(() => false);
  },
});

/** A player in the room, without a page, as tests/player-puts.test.ts makes one. */
function playerIn(sim: Sim): { player: Player; view: ReturnType<typeof buildView> } {
  const view = buildView(sim.desc);
  const listener = { addEventListener: () => {} };
  const globals = globalThis as Record<string, unknown>;
  globals.window = listener;
  globals.document = listener;
  let player: Player;
  try {
    player = new Player(listener as unknown as HTMLCanvasElement, sim.desc, view, () => sim);
  } finally {
    delete globals.window;
    delete globals.document;
  }
  return { player, view };
}

/** The robot's meshes as drawn now. */
const drawnRobot = (view: ReturnType<typeof buildView>): THREE.Mesh[] => {
  view.scene.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [];
  view.scene.getObjectByName('robot')!.traverseVisible((object) => { if ((object as THREE.Mesh).isMesh) meshes.push(object as THREE.Mesh); });
  return meshes;
};

/** How high the top of what is drawn of the robot is (metres). */
const topOf = (meshes: THREE.Mesh[]): number => Math.max(...meshes.map((mesh) => new THREE.Box3().setFromObject(mesh, true).max.y));

/** The robot's mesh, drawn or not: its trunk, its ball, or one of its hands (facing −z, the right's x is larger). */
const robotPart = ({ view, part }: { view: ReturnType<typeof buildView>; part: 'trunk' | 'ball' | 'left hand' | 'right hand' }): THREE.Mesh => {
  view.scene.updateMatrixWorld(true);
  const found: THREE.Mesh[] = [];
  view.scene.getObjectByName('robot')!.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh || mesh.userData.outline) return;
    const radius = (mesh.geometry as THREE.SphereGeometry).parameters?.radius;
    mesh.geometry.computeBoundingBox();
    const height = mesh.geometry.boundingBox!.getSize(new THREE.Vector3()).y;
    if (part === 'trunk' ? Math.abs(height - 0.86) < 1e-6 : radius === (part === 'ball' ? 0.24 : 0.06)) found.push(mesh);
  });
  found.sort((a, b) => a.getWorldPosition(new THREE.Vector3()).x - b.getWorldPosition(new THREE.Vector3()).x);
  return part === 'left hand' ? found[0] : found[found.length - 1];
};

/** Whether the point is in the camera's view. */
const inView = ({ camera, at }: { camera: THREE.Camera; at: THREE.Vector3 }): boolean => {
  const seen = at.clone().project(camera);
  return Math.abs(seen.x) < 1 && Math.abs(seen.y) < 1 && seen.z < 1;
};

describe('the robot seen from its eye', () => {
  for (const body of [false, true]) {
    it(`is drawn below the eye but for its head, its trunk behind the eye, in a room ${body ? 'with' : 'without'} a body, and hides nothing the player aims at`, () => {
      const sim = new Sim(build(socketRoom({ body })));
      sim.run(0.5);
      const { player, view } = playerIn(sim);
      expect(sim.take('crate').ok).toBe(true);
      // From the start and nearer, as far as a person can look down (1.2 radians, 1.6 m over the floor: 62 cm out).
      for (const away of [1.2, 0.9, 0.7]) {
        if (body) sim.body!.teleport({ at: [0, away] }); else player.z = away;
        player.lookAt([0, 0.17, 0]);
        // As the page draws a frame: the player first, then the view.
        player.update(0);
        view.update(sim, 0);
        const robot = drawnRobot(view);
        // Its trunk (1.29 m up at the top), arms, ball and shadow: nothing of its neck or head.
        expect(topOf(robot)).toBeGreaterThan(1.25);
        expect(topOf(robot)).toBeLessThan(1.35);
        // Its trunk 19 cm behind its feet, as it faces; its ball where it stands.
        const feet = new THREE.Vector3(player.x, 0, player.z);
        const back = new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw));
        const trunk = robotPart({ view, part: 'trunk' }).getWorldPosition(new THREE.Vector3()).setY(0).sub(feet);
        expect(trunk.dot(back)).toBeCloseTo(0.19, 6);
        expect(trunk.length()).toBeCloseTo(0.19, 6);
        expect(robotPart({ view, part: 'ball' }).getWorldPosition(new THREE.Vector3()).setY(0).distanceTo(feet)).toBeLessThan(1e-6);
        // The line of sight to what the crosshair is on, and to every corner of the pale copy in the socket, passes it.
        const aim = player.aim()!;
        const drop = player.drop(aim)!;
        expect(drop.pose.seat).toBe('socket');
        const box = sim.carriedBounds()!;
        const corners: Vec3[] = [];
        for (const x of [box.min[0], box.max[0]]) for (const y of [box.min[1], box.max[1]]) for (const z of [box.min[2], box.max[2]]) {
          const corner = rotate(drop.pose.rot, [x, y, z]);
          corners.push([drop.pose.at[0] + corner[0], drop.pose.at[1] + corner[1], drop.pose.at[2] + corner[2]]);
        }
        const eye = player.camera.position;
        for (const point of [aim.point, ...corners]) {
          const to = new THREE.Vector3(...point).sub(eye);
          const ray = new THREE.Raycaster(eye.clone(), to.clone().normalize(), 0, to.length());
          expect(ray.intersectObjects(robot, false)).toEqual([]);
        }
      }
    });
  }

  // A seat on the floor right before the robot, in a room without a body (where a piece may be set down anywhere near the
  // feet): a plank 90 cm long, lying toward the robot, or a crate 40 cm across, its pale copy aimed in from 40 or 60 cm.
  for (const [piece, size] of [['plank', [0.2, 0.06, 0.9]], ['crate', [0.4, 0.3, 0.4]]] as [string, Vec3][]) {
    for (const away of [0.4, 0.6]) {
      it(`leaves all of it out while a pale copy comes near its feet: a ${piece} aimed into a seat ${away * 100} cm off`, () => {
        const sim = new Sim(build(defineRoom({
          id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
          spawn: { at: [0, away], look: [0, 0, 0] }, dressing: { plants: false },
          build: (r: Builder) => {
            const carried = r.box({ name: piece, at: [1.5, size[1] / 2, 1.5], size, mass: 2, carry: true });
            r.box({ at: [0, 0.01, 0], size: [1, 0.02, 1], fixed: true });
            r.seat({ name: 'socket', at: [0, 0.02 + size[1] / 2, 0], accepts: [carried] });
            r.goal(() => false);
          },
        })));
        sim.run(0.5);
        const { player, view } = playerIn(sim);
        expect(sim.take(piece).ok).toBe(true);
        player.lookAt([0, 0.02 + size[1] / 2, 0]);
        // Two frames, as the page draws them: the first makes the pale copy, the second puts it where it would go.
        for (let frame = 0; frame < 2; frame++) { player.update(0); view.update(sim, 0); }
        const drop = player.drop(player.aim())!;
        expect(drop.pose.seat).toBe('socket');
        // Its copy's near edge, from the upright through the robot's feet: within 35 cm, only its shadow is drawn.
        const nearEdge = away - size[2] / 2;
        const drawn = drawnRobot(view).filter((mesh) => new THREE.Box3().setFromObject(mesh, true).max.y > 0.1);
        expect(drawn.length > 0).toBe(nearEdge >= 0.35);
        const box = sim.carriedBounds()!;
        const eye = player.camera.position;
        for (const x of [box.min[0], box.max[0]]) for (const y of [box.min[1], box.max[1]]) for (const z of [box.min[2], box.max[2]]) {
          const corner = rotate(drop.pose.rot, [x, y, z]);
          const to = new THREE.Vector3(drop.pose.at[0] + corner[0], drop.pose.at[1] + corner[1], drop.pose.at[2] + corner[2]).sub(eye);
          const ray = new THREE.Raycaster(eye.clone(), to.clone().normalize(), 0, to.length());
          expect(ray.intersectObjects(drawnRobot(view), false)).toEqual([]);
        }
      });
    }
  }

  it('is seen from the eye: the camera and the line of sight start there', () => {
    const sim = new Sim(build(socketRoom({ body: false })));
    const { player } = playerIn(sim);
    player.lookAt([0, 0.5, -2]);
    for (let k = 0; k < 30; k++) player.update(1 / 60);
    expect(player.camera.position.toArray()).toEqual([player.x, 1.6, player.z]);
    expect(player.sight.toArray()).toEqual([player.x, 1.6, player.z]);
  });

  it('is drawn whole, its trunk over its ball, for a camera away from its eye: as the room is solved, and for a watcher\'s free camera', () => {
    const sim = new Sim(build(socketRoom({ body: false })));
    const { view } = playerIn(sim);
    view.setFigure({ x: 0, z: 1.2, yaw: 0, pitch: 0, carrying: false }, false);
    view.update(sim, 0);
    expect(topOf(drawnRobot(view))).toBeGreaterThan(1.7);
    const trunk = robotPart({ view, part: 'trunk' }).getWorldPosition(new THREE.Vector3());
    expect(Math.hypot(trunk.x, trunk.z - 1.2)).toBeLessThan(1e-6);
  });

  it('is drawn only as its ball while the camera leaves its head, the room solved: never a trunk seen from above with no head', () => {
    const sim = new Sim(build(socketRoom({ body: false })));
    const { view } = playerIn(sim);
    view.setFigure({ x: 0, z: 1.2, yaw: 0, pitch: -1, carrying: false, cheer: { t: 0.2, face: 0, help: { hints: 0, watched: false }, dance: 'bow' } }, true);
    view.update(sim, 1 / 60);
    const top = topOf(drawnRobot(view));
    expect(top).toBeGreaterThan(0.45);
    expect(top).toBeLessThan(0.5);
  });

  for (const [looking, lookAt] of [['at the floor a metre ahead', [0, 0, 0.2]], ['level', [0, 1.6, -2]]] as [string, Vec3][]) {
    // Only while the hand comes up at all (HAND_REACHES).
    it.skipIf(!HAND_REACHES)(`holds a hand up in the lower part of the view, looking ${looking}, still while clicks come one after another, and lowers it after`, () => {
      const sim = new Sim(build(socketRoom({ body: false })));
      sim.run(0.5);
      const { player, view } = playerIn(sim);
      player.lookAt(lookAt);
      // A little to the right of the crosshair, so the right hand comes up.
      const at: Vec3 = [lookAt[0] + 0.3, lookAt[1], lookAt[2]];
      const frame = () => { player.update(1 / 60); view.update(sim, 1 / 60); player.camera.updateMatrixWorld(true); };
      const hand = () => robotPart({ view, part: 'right hand' }).getWorldPosition(new THREE.Vector3());
      frame();
      expect(inView({ camera: player.camera, at: hand() })).toBe(false);
      // Three clicks 0.15 s apart, as on a crank: a swing out and back each time would snap the hand from beside the
      // crosshair to below the view, 1.75 of the view's half height, in a frame.
      const seen: THREE.Vector3[] = [];
      for (let k = 0; k < 38; k++) {
        if (k === 0 || k === 9 || k === 18) view.reach(at, false);
        frame();
        seen.push(hand());
      }
      // Up within a quarter of a second, and from then until it is let down: in the view, in its lower part, clear of
      // the crosshair, and moving no more than a nudge a frame.
      const held = seen.slice(15);
      for (const point of held) expect(inView({ camera: player.camera, at: point })).toBe(true);
      const onScreen = held.map((point) => point.clone().project(player.camera));
      for (const point of onScreen) {
        expect(point.y).toBeLessThan(-0.3);
        expect(Math.hypot(point.x, point.y)).toBeGreaterThan(0.4);
      }
      const steps = onScreen.slice(1).map((point, k) => Math.hypot(point.x - onScreen[k].x, point.y - onScreen[k].y));
      expect(Math.max(...steps)).toBeLessThan(0.05);
      // Down again a while after the last click.
      for (let k = 0; k < 40; k++) frame();
      expect(inView({ camera: player.camera, at: hand() })).toBe(false);
    });
  }

  it('draws its trunk and arms unlit from its eye where the view turns with the ride, as its ball is, and lit seen whole', () => {
    // Shaded by the room's lights, their lit side would stay with the room while the view turned, and show how far.
    for (const turnsWithRide of [false, true]) {
      const sim = new Sim(build(socketRoom({ body: true, turnsWithRide })));
      const { view } = playerIn(sim);
      for (const atEye of [true, false]) {
        view.setFigure({ x: 0, z: 1.2, yaw: 0, pitch: -1, carrying: false }, atEye);
        view.update(sim, 0);
        const unlit = turnsWithRide && atEye;
        for (const part of ['trunk', 'right hand'] as const) {
          expect(robotPart({ view, part }).material).toBeInstanceOf(unlit ? THREE.MeshBasicMaterial : THREE.MeshToonMaterial);
        }
      }
    }
  });

  it('holds a carried tool in its right hand, seen from its eye or not', () => {
    const sim = new Sim(build(socketRoom({ body: false })));
    const { view } = playerIn(sim);
    // Facing −z, where a tool is held: HAND to the right of, below and ahead of the eye.
    const grip: Vec3 = [HAND[0], 1.6 + HAND[1], 1.2 - HAND[2]];
    for (const atEye of [true, false]) {
      view.setFigure({ x: 0, z: 1.2, yaw: 0, pitch: -0.3, carrying: false, grip }, atEye);
      view.update(sim, 1 / 60);
      expect(robotPart({ view, part: 'right hand' }).getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(...grip))).toBeLessThan(0.005);
    }
  });
});
