//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The view that turns with what the robot rides (`turnsWithRide`, beside `body: true`): standing on a turntable clicked
// round, the player's heading turns with it, by its turn about the vertical and nothing else. Each test's tiny room has
// a turntable the robot steps onto, clicked a quarter turn at a time. A person, an agent, a recording
// watched again, a replay and the solution seen from above all turn alike, by the room's own count of the turn.

import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { checkRoom, defineRoom, describe as build, part, standsOn, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics, type SimCall } from '../src/core/sim.ts';
import { fingerprint, playBack, replay, walkThere, type Recorded } from '../src/core/replay.ts';
import { turnAboutUp } from '../src/core/body.ts';
import { quatAxisAngle, quatMul, type Quat } from '../src/core/math.ts';
import { buildView } from '../src/view/scene.ts';
import { Player } from '../src/play/player.ts';
import { agentAct, parseToken, runOn } from '../src/play/agent.ts';

beforeAll(async () => {
  await initPhysics();
});

const QUARTER = Math.PI / 2;

/**
 * A turntable 2.4 m across and 12 cm thick, 2 cm clear of the floor in the middle of the room, on a hinge about the
 * vertical, clicked a quarter turn at a time either way and round without end (`wrap`). Its motor is strong enough to
 * turn the robot with it wherever it stands on it, and slow enough not to fling it.
 */
const turntable = (r: Builder) => {
  const table = r.body({ name: 'table', at: [0, 0.08, 0], mass: 40, parts: [part.cylinder(1.2, 0.12)] });
  const pivot = r.hinge(r.room, table, {
    at: [0, 0.08, 0], axis: [0, 1, 0], stops: [0, QUARTER, 2 * QUARTER, 3 * QUARTER], wrap: true,
    stiffness: 600, damping: 300, maxForce: 300, handle: { name: 'table', at: [1.05, 0.06, 0], normal: [0, 1, 0] },
  });
  return { table, pivot };
};

/**
 * The room: the turntable, the player starting beside it facing it (along -x), and a goal of standing on it once it has
 * gone a quarter turn round. `turnsWithRide` as asked; without it, the robot rides round and faces as it faced.
 */
const roomFile = ({ turnsWithRide }: { turnsWithRide: boolean }) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [2.2, 0], look: [0, 1, 0] }, body: true, turnsWithRide, dressing: { plants: false },
  build(r) {
    const { table, pivot } = turntable(r);
    r.goal(standsOn(table));
    r.goal((s) => s.jointPosition(pivot.id) > QUARTER - 0.05);
  },
  solution: [{ walk: [0.6, 0] }, { click: 'table', times: 1 }],
});
const simOf = ({ turnsWithRide }: { turnsWithRide: boolean }) => new Sim(build(roomFile({ turnsWithRide })));

/** Where a point (x, z) goes turned `radians` about the vertical, as a yaw turns. */
const turned = ({ at, radians }: { at: [number, number]; radians: number }): [number, number] =>
  [at[0] * Math.cos(radians) + at[1] * Math.sin(radians), -at[0] * Math.sin(radians) + at[1] * Math.cos(radians)];

/** The way a heading faces, level (x, z). */
const facingOf = ({ yaw }: { yaw: number }): [number, number] => [-Math.sin(yaw), -Math.cos(yaw)];

/** A player in the room, without a page, the pointer caught, as tests/carried-turns.test.ts has one. */
function playerIn({ sim }: { sim: () => Sim }): { player: Player; send: (type: string, event: Record<string, unknown>) => void } {
  const view = buildView(sim().desc);
  const listeners: Record<string, ((event: unknown) => void)[]> = {};
  const listener = { addEventListener: (type: string, handle: (event: unknown) => void) => (listeners[type] ??= []).push(handle) };
  const globals = globalThis as Record<string, unknown>;
  globals.window = listener;
  globals.document = listener;
  let player: Player;
  try {
    player = new Player(listener as unknown as HTMLCanvasElement, sim().desc, view, sim);
  } finally {
    delete globals.window;
    delete globals.document;
  }
  player.paused = false;
  player.locked = true;
  view.update(sim(), 0);
  player.update(0);
  const send = (type: string, event: Record<string, unknown>) => {
    for (const handle of listeners[type] ?? []) handle({ movementX: 0, movementY: 0, ...event });
  };
  return { player, send };
}

/**
 * Standing on the turntable 0.6 m out from its middle, and clicked a quarter turn round (`way` 1, or back with -1),
 * the room run on until the turntable stands at its stop.
 */
function rideAQuarter({ sim, way = 1 }: { sim: Sim; way?: 1 | -1 }): void {
  if (way === 1) {
    expect(walkThere({ sim, at: [0.6, 0] })).toBeNull();
    sim.settle(4);
  }
  expect(sim.standing()!.on).toBe('table');
  expect(sim.click(sim.handle('table').id, way).ok).toBe(true);
  sim.settle(8);
  sim.run(2);
}

describe('a view that turns with what the robot rides', () => {
  it('counts a turntable clicked a quarter turn with the robot on it as a quarter turn, and nothing in a room that does not ask', () => {
    for (const turnsWithRide of [true, false]) {
      const sim = simOf({ turnsWithRide });
      rideAQuarter({ sim });
      // Carried round with it either way: from 0.6 m out along +x to 0.6 m out along -z.
      const feet = sim.body!.feet(), there = turned({ at: [0.6, 0], radians: QUARTER });
      expect(Math.hypot(feet[0] - there[0], feet[2] - there[1])).toBeLessThan(0.03);
      // As far as the turntable turned under it, all told: to its stop, a quarter turn round.
      const pivot = sim.desc.joints[0].id;
      expect(sim.jointPosition(pivot)).toBeCloseTo(QUARTER, 3);
      expect(sim.turnedByRide).toBeCloseTo(turnsWithRide ? sim.jointPosition(pivot) : 0, 5);
      // Clicked back, it turns back.
      rideAQuarter({ sim, way: -1 });
      expect(sim.turnedByRide).toBeCloseTo(turnsWithRide ? sim.jointPosition(pivot) : 0, 5);
      expect(sim.turnedByRide).toBeCloseTo(0, 3);
    }
  });

  it('counts only the turn about the vertical: a board tipping under it tilts nothing', () => {
    const sim = new Sim(build(defineRoom({
      ...roomFile({ turnsWithRide: true }),
      build(r) {
        const pivot = r.box({ at: [0, 0.04, 0], size: [0.2, 0.08, 0.6], fixed: true });
        const board = r.body({ name: 'board', at: [0, 0.13, 0], mass: 4, parts: [part.box([3, 0.06, 0.8])] });
        r.hinge(pivot, board, { at: [0, 0.1, 0], axis: [0, 0, 1], friction: 0.5, limits: [-0.09, 0.09] });
        r.goal(() => false);
      },
    })));
    // Up onto its end, and out along it past the pivot: it tips one way and then the other under the robot.
    expect(walkThere({ sim, at: [1.2, 0] })).toBeNull();
    expect(walkThere({ sim, at: [-1.2, 0] })).toBeNull();
    sim.settle(4);
    expect(sim.standing()!.on).toBe('board');
    expect(Math.abs(sim.turnedByRide)).toBeLessThan(1e-4);
  });

  it('takes the twist about the vertical of any turn: all of a turn about it, none of a tilt, part of a turn about a slanting axis', () => {
    const from: Quat = quatAxisAngle([1, 0, 0], 0.3);
    expect(turnAboutUp({ from, to: quatMul(quatAxisAngle([0, 1, 0], 0.4), from) })).toBeCloseTo(0.4, 9);
    expect(turnAboutUp({ from, to: quatMul(quatAxisAngle([1, 0, 0], 0.4), from) })).toBeCloseTo(0, 9);
    expect(turnAboutUp({ from, to: quatMul(quatAxisAngle([0, 0, 1], -0.4), from) })).toBeCloseTo(0, 9);
    const slanting = turnAboutUp({ from, to: quatMul(quatAxisAngle([Math.SQRT1_2, Math.SQRT1_2, 0], 0.4), from) });
    expect(slanting).toBeGreaterThan(0.2);
    expect(slanting).toBeLessThan(0.4);
    // Turned on past a half turn, it is the short way round.
    expect(turnAboutUp({ from, to: quatMul(quatAxisAngle([0, 1, 0], 3 * QUARTER), from) })).toBeCloseTo(-QUARTER, 9);
  });

  it('turns a person\'s heading with it, by the room\'s count, however the frames fall', () => {
    const sim = simOf({ turnsWithRide: true });
    const { player, send } = playerIn({ sim: () => sim });
    expect(walkThere({ sim, at: [0.6, 0] })).toBeNull();
    sim.settle(4);
    player.update(1 / 60);
    // The table has already turned it a hair as it stepped on and settled (some 1e-13 rad), which the heading has
    // turned by already.
    const before = player.yaw, riddenBefore = sim.turnedByRide;
    // The person looks a little left as it turns, by the mouse: that is their own turning.
    send('mousemove', { movementX: -50 });
    const looked = player.yaw - before;
    expect(looked).toBeGreaterThan(0.1);
    expect(sim.click(sim.handle('table').id, 1).ok).toBe(true);
    // Frames of one to six steps, as a page's run.
    for (let frame = 0; frame < 120; frame++) {
      for (let step = 0; step < 1 + (frame * 7) % 6; step++) sim.step();
      player.update(1 / 60);
    }
    expect(sim.atRest()).toBe(true);
    expect(sim.turnedByRide).toBeCloseTo(QUARTER, 2);
    expect(player.yaw).toBeCloseTo(before + looked + sim.turnedByRide - riddenBefore, 12);
    // Its own turning, as a recording keeps it, is the mouse's alone.
    expect(player.ownYaw).toBeCloseTo(before - riddenBefore + looked, 12);
  });

  it('turns an agent with it, so its next step forward goes the way it now faces', () => {
    for (const turnsWithRide of [true, false]) {
      const sim = simOf({ turnsWithRide });
      const { player } = playerIn({ sim: () => sim });
      rideAQuarter({ sim });
      // After a token the page draws the frame, which turns the heading: here, as frameNow does.
      player.update(0);
      const from = sim.body!.feet(), facing = facingOf({ yaw: player.yaw });
      expect(agentAct(parseToken('forward')!, sim, player).ok).toBe(true);
      const to = sim.body!.feet(), went = [to[0] - from[0], to[2] - from[2]];
      expect(went[0] * facing[0] + went[1] * facing[1]).toBeGreaterThan(0.55);
      // It faced along -x where it started, so turned a quarter round it faces along +z, and unturned still along -x.
      const expected: [number, number] = turnsWithRide ? [0, 1] : [-1, 0];
      expect(facing[0]).toBeCloseTo(expected[0], 1);
      expect(facing[1]).toBeCloseTo(expected[1], 1);
    }
  });

  it('plays again to the same count, from the recorded actions, resets and all', () => {
    const sim = simOf({ turnsWithRide: true });
    const recorded: Recorded[] = [];
    sim.onAct = (call: SimCall) => recorded.push({ step: sim.steps, call });
    rideAQuarter({ sim });
    sim.walk({ velocity: [0.4, 0.2] });
    sim.run(0.5);
    sim.walk({ velocity: [0, 0] });
    // The reset puts the turntable back, and the count goes on from where it was, as the steps do.
    sim.reset();
    const counted = sim.turnedByRide;
    expect(counted).toBeCloseTo(QUARTER, 2);
    rideAQuarter({ sim });
    expect(sim.turnedByRide).toBeCloseTo(counted + QUARTER, 2);
    const again = simOf({ turnsWithRide: true });
    playBack(again, recorded);
    while (again.steps < sim.steps) again.step();
    expect(fingerprint(again)).toBe(fingerprint(sim));
    expect(again.turnedByRide).toBe(sim.turnedByRide);
  });

  it('is watched again turned as the player was, to the step, from the heading a recording keeps', () => {
    // A person's frames, each keeping what a recording keeps (the step and their own heading), and what they saw.
    const sim = simOf({ turnsWithRide: true });
    const recorded: Recorded[] = [];
    sim.onAct = (call: SimCall) => recorded.push({ step: sim.steps, call });
    const { player } = playerIn({ sim: () => sim });
    const kept: { step: number; ownYaw: number; yaw: number }[] = [];
    const frame = () => { player.update(1 / 60); kept.push({ step: sim.steps, ownYaw: player.ownYaw, yaw: player.yaw }); };
    expect(walkThere({ sim, at: [0.6, 0] })).toBeNull();
    for (let step = 0; step < 30; step++) { sim.step(); if (step % 3 === 0) frame(); }
    sim.click(sim.handle('table').id, 1);
    for (let step = 0; step < 300; step++) { sim.step(); if (step % 2 === 0) frame(); }
    expect(sim.turnedByRide).toBeCloseTo(QUARTER, 2);
    // The watch page plays the actions again on a room of its own and faces the robot as the recording keeps it.
    const watched = simOf({ turnsWithRide: true });
    const watching = playerIn({ sim: () => watched }).player;
    watching.watching = true;
    let next = 0;
    for (const { step, ownYaw, yaw } of kept) {
      while (watched.steps < step) {
        while (next < recorded.length && recorded[next].step <= watched.steps) playBack(watched, [recorded[next++]]);
        watched.step();
      }
      watching.faceAsRecorded({ ownYaw });
      watching.update(1 / 60);
      expect(watching.yaw).toBeCloseTo(yaw, 12);
    }
  });

  it('keeps an agent\'s own turning in its record, so its run is watched turned by the ride to the step, not by a glide', async () => {
    const { Recorder } = await import('../src/play/record.ts');
    const sim = simOf({ turnsWithRide: true });
    const { player } = playerIn({ sim: () => sim });
    const globals = globalThis as Record<string, unknown>;
    globals.window = { innerWidth: 1024, innerHeight: 640, devicePixelRatio: 1 };
    let recorder: InstanceType<typeof Recorder>;
    try {
      recorder = new Recorder('test', 0, sim, null, true);
    } finally {
      delete globals.window;
    }
    // Each frame it is shown, and the heading it was shown it at.
    const shown: { step: number; yaw: number }[] = [];
    const capture = () => { player.update(0); shown.push({ step: sim.steps, yaw: player.yaw }); return ''; };
    // A token as the page plays one (see main.ts): the action, the room run on with a frame now and then, the record.
    const act = ({ token, before }: { token: string; before?: () => void }) => {
      before?.();
      const at = sim.steps, from = [player.x, player.z, player.ownYaw, player.pitch];
      agentAct(parseToken(token)!, sim, player);
      runOn(sim, capture);
      capture();
      recorder.moved(at, from, player);
    };
    act({ token: 'forward' });
    act({ token: 'forward' });
    expect(sim.standing()!.on).toBe('table');
    act({ token: 'turn_left 20' });
    // Clicked round as it waits: the room turns it, which is no turn of its own.
    act({ token: 'wait', before: () => expect(sim.click(sim.handle('table').id, 1).ok).toBe(true) });
    act({ token: 'wait' });
    expect(sim.turnedByRide).toBeCloseTo(QUARTER, 2);
    // The path the record keeps, as the watch page reads it: each sample [step, x, z, own yaw, pitch], and straight
    // between them.
    const { units, deltas } = recorder.record.camera;
    const samples: number[][] = [];
    const sum = [0, 0, 0, 0, 0];
    for (let index = 0; index + 5 <= deltas.length; index += 5) {
      for (let column = 0; column < 5; column++) sum[column] += deltas[index + column];
      samples.push(sum.map((value, column) => value * units[column]));
    }
    const ownYawAt = (step: number) => {
      const after = samples.findIndex((sample) => sample[0] > step);
      if (after <= 0) return samples[after < 0 ? samples.length - 1 : 0][3];
      const [a, b] = [samples[after - 1], samples[after]];
      return a[3] + ((b[3] - a[3]) * (step - a[0])) / (b[0] - a[0]);
    };
    // Played again on a room of its own, each frame it was shown is watched turned as it was, to the path's own units.
    const watched = simOf({ turnsWithRide: true });
    const watching = playerIn({ sim: () => watched }).player;
    watching.watching = true;
    const calls = recorder.record.events.filter((event) => event.kind === 'act').map((event) => ({ step: event.step, call: event.call! }));
    let next = 0;
    expect(shown.length).toBeGreaterThan(8);
    for (const { step, yaw } of shown) {
      while (watched.steps < step) {
        while (next < calls.length && calls[next].step <= watched.steps) playBack(watched, [calls[next++]]);
        watched.step();
      }
      watching.faceAsRecorded({ ownYaw: ownYawAt(step) });
      expect(Math.abs(watching.yaw - yaw)).toBeLessThan(0.002);
    }
  });

  it('turns the robot drawn in the solution from above with it, and lights where to stand and what to click as ever', async () => {
    const { faceTheWayItGoes, hint, playSolution, standingOf } = await import('../src/play/solution.ts');
    const file = roomFile({ turnsWithRide: true });
    const desc = build(file);
    expect(checkRoom(desc)).toEqual([]);
    const sol = playSolution(desc, file.solution as never);
    expect(sol.solved).not.toBeNull();
    // The hint player needs nothing new: the heading is no part of where the room stands.
    const sim = new Sim(desc);
    sim.settle(4);
    expect(hint(sol, desc, standingOf(sim, true)).say).toBe('Walk to the lit ring.');
    expect(walkThere({ sim, at: [0.6, 0] })).toBeNull();
    sim.settle(4);
    expect(hint(sol, desc, standingOf(sim, true)).say).toMatch(/lit part/);
    // Carried a little way round, standing still: turned by the ride where it asks, else facing the way it was carried.
    const body = { heading: null, walking: [0, 0] as [number, number] };
    const facing = { at: [0.6, 0, 0] as [number, number, number], yaw: 0.3, rideSeen: 1 };
    const carried = faceTheWayItGoes({ facing, feet: [0.6, 0, -0.1], body, turnedByRide: 1.1, turnsWithRide: true });
    expect(carried.yaw).toBeCloseTo(0.4, 12);
    const unturned = faceTheWayItGoes({ facing: { ...facing, rideSeen: 0 }, feet: [0.6, 0, -0.1], body, turnedByRide: 0, turnsWithRide: false });
    expect(unturned.yaw).toBeCloseTo(0, 12);
  });

  it('draws the robot in the solution from above facing the way it walked, then turned round with the turntable, each time it is played', async () => {
    const { Show, playSolution } = await import('../src/play/solution.ts');
    const file = roomFile({ turnsWithRide: true });
    const desc = build(file);
    const globals = globalThis as Record<string, unknown>;
    globals.window = { innerWidth: 1024, innerHeight: 640 };
    try {
      const show = new Show(desc, playSolution(desc, file.solution as never), {});
      const drawn: number[] = [];
      const setFigure = show.view.setFigure.bind(show.view);
      show.view.setFigure = (stance, onlyInMirrors) => { if (stance) drawn.push(stance.yaw); setFigure(stance, onlyInMirrors); };
      const play = () => {
        drawn.length = 0;
        show.restart();
        for (let frame = 0; frame < 2000 && !show.done; frame++) show.update(1 / 60);
        return drawn[drawn.length - 1];
      };
      // Walked along -x onto the turntable (facing -x, a yaw of a quarter turn), then turned a quarter round with it.
      const first = play();
      expect(first).toBeCloseTo(2 * QUARTER, 2);
      expect(play()).toBe(first);
    } finally {
      delete globals.window;
    }
  });

  it('draws the robot in the solution from above facing alike stepped back to each stop, and on from it, as played through', async () => {
    const { Show, playSolution } = await import('../src/play/solution.ts');
    // Onto the turntable, a quarter round, a walk across it, and a quarter round again.
    const file = defineRoom({
      ...roomFile({ turnsWithRide: true }),
      build(r) {
        const { table, pivot } = turntable(r);
        r.goal(standsOn(table));
        r.goal((s) => s.jointPosition(pivot.id) > 2 * QUARTER - 0.05);
      },
      solution: [{ walk: [0.6, 0] }, { click: 'table', times: 1 }, { walk: [0.4, -0.5] }, { click: 'table', times: 1 }],
    });
    const desc = build(file);
    const globals = globalThis as Record<string, unknown>;
    globals.window = { innerWidth: 1024, innerHeight: 640 };
    try {
      const show = new Show(desc, playSolution(desc, file.solution as never), {});
      const inside = show as unknown as { sim: Sim; target: unknown };
      let drawn = 0;
      const setFigure = show.view.setFigure.bind(show.view);
      show.view.setFigure = (stance, onlyInMirrors) => { if (stance) drawn = stance.yaw; setFigure(stance, onlyInMirrors); };
      // Played through, how it was drawn facing at each step drawn.
      const through = new Map<number, number>();
      show.restart();
      for (let frame = 0; frame < 6000 && !show.done; frame++) { show.update(1 / 60); through.set(inside.sim.steps, drawn); }
      // The second walk heads along (0.4, 0.1), and the second quarter turn turns it on from there.
      expect(drawn).toBeCloseTo(Math.atan2(-0.4, -0.1) + QUARTER, 1);
      const arrive = () => { for (let frame = 0; frame < 6000 && inside.target !== null; frame++) show.update(1 / 60); show.update(1 / 60); };
      // Back from the end a stop at a time, run to at once from the start, and from each, on to the next stop.
      expect(show.stops.length).toBeGreaterThan(4);
      for (let back = show.stops.length - 2; back >= 1; back--) {
        show.restart();
        for (let frame = 0; frame < 6000 && !show.done; frame++) show.update(1 / 60);
        for (let stop = show.stops.length - 1; stop > back; stop--) { show.backward(); arrive(); }
        expect(inside.sim.steps).toBe(show.stops[back]);
        expect(through.has(inside.sim.steps)).toBe(true);
        expect(drawn).toBe(through.get(inside.sim.steps));
        show.forward();
        arrive();
        expect(drawn).toBe(through.get(inside.sim.steps));
      }
    } finally {
      delete globals.window;
    }
  });

  it('is a slip in a room without a body', () => {
    const desc = build(defineRoom({ ...roomFile({ turnsWithRide: true }), body: false }));
    expect(checkRoom(desc)).toContain('turnsWithRide is set in a room without a body (body: true)');
  });

  it('draws a part that asks unshaded, and the robot\'s ball turned with the ride and unlit, so neither shows the turn', () => {
    for (const turnsWithRide of [true, false]) {
      // The turntable, and two panels beside it, one asking to be drawn unshaded (a booth's lining, say).
      const sim = new Sim(build(defineRoom({
        ...roomFile({ turnsWithRide }),
        build(r) {
          const { table } = turntable(r);
          r.body({
            name: 'panels', at: [0, 0, 0], fixed: true,
            parts: [part.box([0.4, 0.4, 0.01], { at: [0, 1, -2.5], unshaded: true, visualOnly: true }), part.box([0.4, 0.4, 0.01], { at: [1, 1, -2.5], visualOnly: true })],
          });
          r.goal(standsOn(table));
        },
      })));
      const view = buildView(sim.desc);
      const panels: THREE.Mesh[] = [];
      view.scene.traverse((object) => { if ((object as THREE.Mesh).isMesh && object.userData.body === 'panels') panels.push(object as THREE.Mesh); });
      expect(panels.map((mesh) => (mesh.material as THREE.Material).type)).toEqual(['MeshBasicMaterial', 'MeshToonMaterial']);

      // The robot drawn from its eye, as a player poses it each frame, standing 0.6 m out on the turntable.
      const pose = () => {
        const [x, y, z] = sim.body!.feet();
        view.setFigure({ x, y, z, yaw: 0, pitch: -1, carrying: false }, true);
        view.update(sim, 1 / 60);
      };
      expect(walkThere({ sim, at: [0.6, 0] })).toBeNull();
      sim.settle(4);
      pose();
      let ball: THREE.Mesh | null = null;
      view.scene.getObjectByName('robot')!.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!ball && mesh.isMesh && !mesh.userData.outline && (mesh.geometry as THREE.SphereGeometry).parameters?.radius === 0.24) ball = mesh;
      });
      expect((ball! as THREE.Mesh).material).toBeInstanceOf(turnsWithRide ? THREE.MeshBasicMaterial : THREE.MeshToonMaterial);
      const before = (ball! as THREE.Mesh).getWorldQuaternion(new THREE.Quaternion());
      expect(sim.click(sim.handle('table').id, 1).ok).toBe(true);
      for (let frame = 0; frame < 900 && !(frame > 30 && sim.atRest()); frame++) {
        sim.step();
        pose();
      }
      // Carried a quarter turn round: turned about the upright with the turntable, as the view is, and not rolled along
      // the way it was carried; in a room that does not ask, rolled along the way it was carried.
      const after = (ball! as THREE.Mesh).getWorldQuaternion(new THREE.Quaternion());
      const withIt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), QUARTER).multiply(before);
      if (turnsWithRide) expect(after.angleTo(withIt)).toBeLessThan(0.01);
      else expect(after.angleTo(withIt)).toBeGreaterThan(0.5);
    }
  });

  it('plays its solution, and a room without it plays the same', () => {
    for (const turnsWithRide of [true, false]) {
      const file = roomFile({ turnsWithRide });
      const sim = new Sim(build(file));
      replay(sim, file.solution as never);
      expect(sim.solved).toBe(true);
    }
  });
});
