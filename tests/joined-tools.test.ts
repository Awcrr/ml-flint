//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tools made of pieces, in a tiny room: a handle with a brass ferrule on its end, and a plain pole whose butt goes into
// the ferrule, each too short to reach a ball on a shelf across the room, and joined, long enough to push it off. A
// seat on a tool (the ferrule) welds what is set into it, and it is part of the tool, taken
// up with it, thrust with it and set down with it (see Sim.joinedTo).

import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { checkRoom, defineRoom, describe as build, joinedReachOf, part, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { fingerprint, playBack, replay, walkThere, type Recorded } from '../src/core/replay.ts';
import { add, quatMul, rotate, type Quat, type Vec3 } from '../src/core/math.ts';
import { EYE, HAND } from '../src/core/tools.ts';
import { buildHeldTool } from '../src/view/tools.ts';
import { buildView } from '../src/view/scene.ts';
import { hint, playSolution, standingOf, watchedLit } from '../src/play/solution.ts';
import type { SolutionStep } from '../src/core/types.ts';

beforeAll(async () => {
  await initPhysics();
});

/**
 * A handle 1.4 m long, held 10 cm from its back end, with a ferrule on its far end that a pole's butt goes 10 cm into;
 * a pole 1.4 m long, held by its butt. Each alone reaches 1.3 or 1.4 m ahead of the hand; joined, 2.6 m. A ball on a
 * shelf 1.2 m up, 2.7 m ahead of the hand of a player standing at (0, 1.5) facing it, falls off the shelf's far edge,
 * 20 cm behind it, once pushed that far: the goal.
 */
const base = {
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6] as Vec3,
  spawn: { at: [0, 2.5] as [number, number], look: [0, 1, 0] as Vec3 },
};
/** The handle and the pole, lying on the floor near the wall at z = 3, and the ferrule's seat. */
const handleAndPole = (r: Builder) => {
  const handle = r.body({
    name: 'handle', at: [-1.5, 0.02, 2.4], mass: 0.5, tool: true, parts: [
      part.box([1.4, 0.04, 0.04], { at: [0.6, 0, 0] }),
      part.box([0.1, 0.06, 0.06], { at: [1.25, 0, 0], color: '#c8a040' }),
    ],
  });
  const pole = r.body({ name: 'pole', at: [-1.5, 0.02, 1.8], mass: 0.4, tool: true, parts: [part.box([1.4, 0.035, 0.035], { at: [0.7, 0, 0] })] });
  r.seat({ name: 'ferrule', body: handle, at: [-0.3, 0.02, 2.4], accepts: [pole] });
};
const shelfRoom = () => defineRoom({
  ...base,
  build: (r) => {
    handleAndPole(r);
    r.box({ name: 'shelf', at: [0, 1.18, -1.7], size: [0.6, 0.04, 0.4], fixed: true });
    const ball = r.body({ name: 'ball', at: [0, 1.25, -1.7], mass: 0.1, parts: [part.ball(0.05)] });
    r.goal((s) => s.position(ball.id)[1] < 0.5);
  },
});
const BALL: Vec3 = [0, 1.25, -1.7];
/** Set into the ferrule: the pole put down on the handle's end, where the seat is. */
const JOIN: SolutionStep[] = [{ take: 'pole' }, { put: 'pole', at: [-0.3, 0.04, 2.4] }];
const SOLUTION: SolutionStep[] = [...JOIN, { take: 'handle' }, { jab: 'handle', stand: [0, 1.5], at: BALL }];

/** Carrying a tool, stand at (x, z), aim at a point and stroke it, as a solution's `jab` or `hook` does. */
const stroke = (s: Sim, { kind, stand, at, long = false }: { kind: 'push' | 'pull'; stand: [number, number]; at: Vec3; long?: boolean }) => {
  const eye: Vec3 = [stand[0], EYE, stand[1]];
  const { from, dir } = s.tools!.line(eye, Math.atan2(eye[0] - at[0], eye[2] - at[2]), at);
  return s.stroke(kind, from, dir, long);
};

const near = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('two poles joined', () => {
  it('reach a ball that neither reaches alone, even thrust twice as far', () => {
    for (const tool of ['handle', 'pole']) {
      const s = new Sim(build(shelfRoom()));
      s.run(0.5);
      s.take(tool);
      expect(stroke(s, { kind: 'push', stand: [0, 1.5], at: BALL, long: true }).ok).toBe(true);
      s.settle(4);
      expect(near(s.position('ball'), BALL)).toBeLessThan(0.01);
    }
    const s = new Sim(build(shelfRoom()));
    s.run(0.5);
    replay(s, SOLUTION);
    expect(s.solved).toBe(true);
  });

  it("reach as far as the furthest of the tool's parts and of what is seated on it", () => {
    const s = new Sim(build(shelfRoom()));
    s.run(0.5);
    expect(s.tools!.tipReach({ id: 'handle', long: false })).toBeCloseTo(0.5 + 1.3, 5);
    replay(s, JOIN);
    expect(s.seated('ferrule')).toBe('pole');
    const seated = s.joinedTo({ tool: 'handle' });
    expect(seated.map((piece) => piece.id)).toEqual(['pole']);
    expect(near(seated[0].at, [1.2, 0, 0])).toBeLessThan(1e-3);
    expect(s.tools!.tipReach({ id: 'handle', long: true })).toBeCloseTo(1 + 2.6, 3);
    const def = (id: string) => s.desc.bodies.find((b) => b.id === id)!;
    expect(joinedReachOf({ tool: def('handle'), seated: [{ def: def('pole'), at: [1.2, 0, 0], rot: [0, 0, 0, 1] }] })).toBeCloseTo(2.6, 9);
    // Nothing is seated on the pole: it reaches as it did.
    expect(s.joinedTo({ tool: 'pole' })).toEqual([]);
  });

  it('take a third on, in a seat on the second, itself a tool', () => {
    // Three poles a metre long, each held by its back end, built joined end to end.
    const s = new Sim(build(defineRoom({
      ...base,
      build: (r: Builder) => {
        const pole = (name: string, x: number) => r.body({ name, at: [x, 0.02, 0], mass: 0.4, tool: true, parts: [part.box([1, 0.04, 0.04], { at: [0.5, 0, 0] })] });
        const [first, second, third] = [pole('first', -2), pole('second', -1), pole('third', 0)];
        r.seat({ name: 'near ferrule', body: first, at: [-1, 0.02, 0], accepts: [second], holding: second });
        r.seat({ name: 'far ferrule', body: second, at: [0, 0.02, 0], accepts: [third], holding: third });
        r.goal(() => false);
      },
    })));
    s.settle(1);
    const seated = s.joinedTo({ tool: 'first' });
    expect(seated.map((piece) => piece.id)).toEqual(['second', 'third']);
    expect(near(seated[1].at, [2, 0, 0])).toBeLessThan(1e-3);
    expect(s.tools!.tipReach({ id: 'first', long: false })).toBeCloseTo(0.5 + 3, 3);
    s.take('first');
    expect(s.inHand({ body: 'third' })).toBe(true);
    expect(s.place([0, 0, 2]).ok).toBe(true);
    s.settle(2);
    expect(near(s.position('third'), add(s.position('first'), rotate(s.rotation('first'), [2, 0, 0])))).toBeLessThan(0.005);
    // Taking the middle one off takes the third with it, seated on it.
    s.take('second');
    expect(s.inHand({ body: 'third' })).toBe(true);
    expect(s.joinedTo({ tool: 'first' })).toEqual([]);
  });

  it('are taken up as one, set down as one, and come apart only while set down', () => {
    const s = new Sim(build(shelfRoom()));
    s.run(0.5);
    replay(s, JOIN);
    expect(s.take('handle').ok).toBe(true);
    // The pole is in the hand with the handle, out of the room, and still seated on it.
    expect(s.held()).toBe('handle');
    expect(s.inHand({ body: 'pole' })).toBe(true);
    expect(s.seated('ferrule')).toBe('pole');
    expect(s.take('pole')).toMatchObject({ ok: false, reason: 'hands full' });
    // Set down elsewhere, the pole goes down with it, on its end where the ferrule holds it.
    expect(s.place([1, 0, 0.5]).ok).toBe(true);
    expect(s.inHand({ body: 'pole' })).toBe(false);
    s.settle(3);
    const { at, rot } = { at: s.position('handle'), rot: s.rotation('handle') };
    expect(near(s.position('pole'), add(at, rotate(rot, [1.2, 0, 0])))).toBeLessThan(0.005);
    expect(s.seated('ferrule')).toBe('pole');
    // Taken off the handle lying there, the pole is a pole again, and the handle reaches as it did.
    expect(s.take('pole').ok).toBe(true);
    expect(s.seated('ferrule')).toBe(null);
    expect(s.joinedTo({ tool: 'handle' })).toEqual([]);
    expect(s.tools!.tipReach({ id: 'pole', long: false })).toBeCloseTo(0.5 + 1.4, 5);
    expect(s.place([1, 0, -0.5]).ok).toBe(true);
    s.take('handle');
    expect(s.inHand({ body: 'pole' })).toBe(false);
  });

  it('are thrust as one, stroke for stroke, and back in the hand', () => {
    const s = new Sim(build(shelfRoom()));
    s.run(0.5);
    replay(s, [...JOIN, { take: 'handle' }]);
    stroke(s, { kind: 'push', stand: [0, 1.5], at: BALL });
    // Out on the stroke, the pole stays where the ferrule holds it on the handle's end, within a millimetre.
    let worst = 0;
    while (s.tools!.out) {
      s.step();
      const at = s.position('handle'), rot = s.rotation('handle');
      worst = Math.max(worst, near(s.position('pole'), add(at, rotate(rot, [1.2, 0, 0]))));
    }
    expect(worst).toBeLessThan(0.001);
    expect(s.held()).toBe('handle');
    expect(s.inHand({ body: 'pole' })).toBe(true);
    s.settle(4);
    expect(s.solved).toBe(true);
  });

  it('are held and thrust with a wall close behind the player', () => {
    // Drawn back its whole 2.6 m from the hand, the joined tool would reach through the robot and the wall behind it and
    // meet the wall from its far side; drawn back no further than there is room for, it is held at the hand (but for
    // the ball, a few centimetres short of it from the nearest), and goes out.
    for (const fromWall of [0.4, 0.8, 1.2, 1.6]) {
      const s = new Sim(build(shelfRoom()));
      s.run(0.5);
      replay(s, [...JOIN, { take: 'handle' }]);
      const eye: Vec3 = [0, EYE, 3 - fromWall];
      const { from, dir } = s.tools!.line(eye, Math.atan2(eye[0] - BALL[0], eye[2] - BALL[2]), BALL);
      const pose = s.tools!.pose('handle', from, dir);
      expect(pose.free).toBe(true);
      expect(pose.s).toBeGreaterThan(-0.1);
      expect(s.stroke('push', from, dir, false).ok).toBe(true);
    }
  });

  it('are drawn back short of what is nearer than they are long, wherever it lies along their line', () => {
    // A rail across the room 90 cm up, from 40 cm to 2.2 m ahead of the hand of a player standing at (0, 1.5), each
    // nearer than the joined tool's 2.6 m: aimed at it, the tool is drawn back along its line, through the player, short
    // of it, and thrust out it stops at it. Held at the hand, the tool would already be through the rail, and refused.
    const railRoom = ({ railZ }: { railZ: number }) => defineRoom({
      ...base,
      build: (r: Builder) => {
        handleAndPole(r);
        r.box({ name: 'rail', at: [0, 0.9, railZ], size: [5, 0.05, 0.05], fixed: true });
        r.goal(() => false);
      },
    });
    const poleTip = (s: Sim) => add(s.position('pole'), rotate(s.rotation('pole'), [1.4, 0, 0]));
    for (const railZ of [0.6, 0.3, 0, -0.6, -1.2]) {
      const s = new Sim(build(railRoom({ railZ })));
      s.run(0.5);
      replay(s, [...JOIN, { take: 'handle' }]);
      const railFace: Vec3 = [0, 0.9, railZ + 0.025];
      expect(stroke(s, { kind: 'push', stand: [0, 1.5], at: railFace }).ok).toBe(true);
      let furthest = Infinity;
      while (s.tools!.out) {
        s.step();
        furthest = Math.min(furthest, poleTip(s)[2]);
      }
      // Its tip came up to the rail's near face and no further than a centimetre into it.
      expect(furthest).toBeLessThan(railFace[2] + 0.02);
      expect(furthest).toBeGreaterThan(railFace[2] - 0.01);
      expect(s.held()).toBe('handle');
    }
    // So with the ball on its shelf seen from 1.2 m away, 72 cm ahead of the hand: pushed, it goes off the far edge.
    const s = new Sim(build(shelfRoom()));
    s.run(0.5);
    replay(s, [...JOIN, { take: 'handle' }, { jab: 'handle', stand: [0, -0.5], at: BALL }]);
    expect(s.solved).toBe(true);
    // Where there is no room behind for it, a wall 40 cm behind the eye, it cannot be held short of the rail, and is
    // refused.
    const cramped = new Sim(build(railRoom({ railZ: 1.6 })));
    cramped.run(0.5);
    replay(cramped, [...JOIN, { take: 'handle' }]);
    expect(stroke(cramped, { kind: 'push', stand: [0, 2.6], at: [0, 0.9, 1.625] })).toMatchObject({ ok: false, reason: 'blocked' });
  });

  it('are pushed along as one when set down, and stop where the pole meets a block', () => {
    // A fixed block 30 cm thick across the way, its near face at x = 2.35.
    const s = new Sim(build(defineRoom({
      ...base,
      build: (r: Builder) => {
        handleAndPole(r);
        r.box({ name: 'block', at: [2.5, 0.25, 0], size: [0.3, 0.5, 1], fixed: true });
        r.goal(() => false);
      },
    })));
    s.run(0.5);
    replay(s, [...JOIN, { take: 'handle' }]);
    expect(s.place([0, 0, 0]).ok).toBe(true);
    s.settle(2);
    const poleTip = () => add(s.position('pole'), rotate(s.rotation('pole'), [1.4, 0, 0]))[0];
    const sitsOff = () => near(s.position('pole'), add(s.position('handle'), rotate(s.rotation('handle'), [1.2, 0, 0])));
    for (let push = 0; push < 8; push++) {
      const handleBefore = s.position('handle')[0], tipBefore = poleTip();
      const result = s.nudge('handle', [0.3, 0, 0]);
      // The pole goes as far as the handle, at once, and so is held by nothing but its seat.
      expect(Math.abs(poleTip() - tipBefore - (s.position('handle')[0] - handleBefore))).toBeLessThan(1e-4);
      s.settle(2);
      expect(sitsOff()).toBeLessThan(0.002);
      expect(poleTip()).toBeLessThan(2.35 + 0.005);
      if (!result.ok) break;
    }
    expect(poleTip()).toBeGreaterThan(2.3);
  });

  it('play back from their record to the same place', () => {
    const s = new Sim(build(shelfRoom()));
    const recorded: (Recorded & { print: string })[] = [];
    s.onAct = (call) => recorded.push({ step: s.steps, call, print: fingerprint(s) });
    s.run(0.5);
    replay(s, SOLUTION);
    s.place([1, 0, 0.5]);
    s.settle(3);
    const again = new Sim(s.desc);
    playBack(again, recorded, (r) => expect(fingerprint(again)).toBe((r as (typeof recorded)[number]).print));
    while (again.steps < s.steps) again.step();
    expect(fingerprint(again)).toBe(fingerprint(s));
  });

  it('are hinted at along the whole solution, step by step as a person plays it', () => {
    const desc = build(shelfRoom());
    const sol = playSolution(desc, SOLUTION);
    expect(sol.problem).toBe('');
    for (const played of sol.played) expect(hint(sol, desc, played.before).lit).toEqual(played.lit);
    // On a room of its own, from where it stands before each step, a hint lights that step: after the join, the handle
    // with the pole lying seated on it, not the pole where it sits.
    const s = new Sim(desc);
    s.settle(12);
    SOLUTION.forEach((step, i) => {
      expect(hint(sol, desc, standingOf(s, true)).lit).toEqual(sol.played[i].lit);
      replay(s, [step]);
    });
    expect(s.solved).toBe(true);
  });

  it('are hinted at as one: a stray thrust first does not send the hint back to the pole', () => {
    const desc = build(shelfRoom());
    const sol = playSolution(desc, SOLUTION);
    const jab = sol.played.find((played) => played.call.act === 'stroke')!;
    // Joined and taken up as the solution has it, then thrust once at the far wall from across the room: the handle and
    // the pole on it have gone with the thrust, but the pole sits where it should on the handle in the hand, so the hint
    // is still the thrust at the ball.
    const s = new Sim(desc);
    s.settle(12);
    replay(s, [...JOIN, { take: 'handle' }]);
    stroke(s, { kind: 'push', stand: [2, 1], at: [2.9, 1, 1] });
    s.settle(4);
    expect(standingOf(s, true).pieces.pole.joined?.tool).toBe('handle');
    expect(hint(sol, desc, standingOf(s, true)).lit).toEqual(jab.lit);
  });

  it('are hinted at as one wherever the joined tool is set down: the hints take it up, never apart', () => {
    const desc = build(shelfRoom());
    const sol = playSolution(desc, SOLUTION);
    const s = new Sim(desc);
    s.settle(12);
    replay(s, [...JOIN, { take: 'handle' }]);
    expect(s.place([-1.2, 0, 1]).ok).toBe(true);
    s.settle(2);
    const lit: string[] = [];
    for (let i = 0; i < 6 && !s.solved; i++) {
      const shown = hint(sol, desc, standingOf(s, true)).lit;
      lit.push(shown?.put ? `put ${shown.put.body}` : `${shown?.body}`);
      if (shown?.put && s.held() === shown.put.body) {
        // Put where the lit copy is: its footprint's middle, its underside on the floor (see Sim.restingPose).
        const box = s.carriedBounds(s.carriedRotation())!, at = shown.put.at;
        s.place([at[0] + (box.min[0] + box.max[0]) / 2, at[1] + box.min[1] - 0.003, at[2] + (box.min[2] + box.max[2]) / 2]);
      } else if (shown?.body === 'ball') stroke(s, { kind: 'push', stand: [0, 1.5], at: BALL });
      else if (shown?.body) s.take(shown.body);
      s.settle(4);
    }
    expect(lit).not.toContain('pole');
    expect(s.seated('ferrule')).toBe('pole');
    expect(s.solved).toBe(true);
  });

  it('are drawn in the hand as one, the pole where it sits on the handle, and not where they lie', () => {
    const desc = build(shelfRoom());
    const s = new Sim(desc);
    s.run(0.5);
    replay(s, [...JOIN, { take: 'handle' }]);
    const held = buildHeldTool(desc, (body) => [Object.assign(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshToonMaterial()), { name: body })]);
    const pose: { at: Vec3; rot: Quat } = { at: [0.2, 1.3, 1], rot: [0, Math.SQRT1_2, 0, Math.SQRT1_2] };
    held.show({ id: 'handle', pose, flash: false, seated: s.joinedTo({ tool: 'handle' }) });
    const drawn = (name: string) => held.group.children.find((copy) => copy.children[0].name === name)!;
    expect(drawn('handle').visible).toBe(true);
    expect(drawn('pole').visible).toBe(true);
    const pole = drawn('pole').position;
    expect(near([pole.x, pole.y, pole.z], add(pose.at, rotate(pose.rot, [1.2, 0, 0])))).toBeLessThan(1e-3);
    const turn = drawn('pole').quaternion;
    expect(Math.abs(new THREE.Quaternion(...quatMul(pose.rot, s.joinedTo({ tool: 'handle' })[0].rot)).dot(turn))).toBeCloseTo(1, 5);
    held.show({ id: null, pose: null, flash: false, seated: [] });
    expect(held.group.children.some((copy) => copy.visible)).toBe(false);
    // In the room, neither is drawn where it was taken from.
    const view = buildView(desc);
    view.update(s, 0);
    for (const body of ['handle', 'pole']) {
      expect(view.pickables.filter((o) => o.userData.body === body).every((o) => !o.parent!.visible)).toBe(true);
    }
  });
});

describe('a piece seated on a tool, in a room with a body', () => {
  it("goes down with the tool in a room with a reach of its own, which the pole's end may bring the put into", () => {
    // A reach of 1 m out from the robot's upright. The handle and the pole lie joined (built so) 70 cm off the robot.
    const s = new Sim(build(defineRoom({
      ...base, size: [8, 3, 8], body: true, reach: { out: 1, up: 2 }, spawn: { at: [2.5, 0.3], look: [2.5, 0, 1] },
      build: (r: Builder) => {
        const handle = r.body({ name: 'handle', at: [1, 0.02, 1], mass: 0.5, tool: true, parts: [part.box([1.4, 0.04, 0.04], { at: [0.6, 0, 0] })] });
        const pole = r.body({ name: 'pole', at: [2.2, 0.02, 1], mass: 0.4, tool: true, parts: [part.box([1.4, 0.035, 0.035], { at: [0.7, 0, 0] })] });
        r.seat({ name: 'ferrule', body: handle, at: [2.2, 0.02, 1], accepts: [pole], holding: pole });
        r.goal(() => false);
      },
    })));
    s.settle(1);
    expect(s.take('handle').ok).toBe(true);
    expect(walkThere({ sim: s, at: [3, -0.5] })).toBe(null);
    // Set down on the floor to the robot's left, along x: its handle 2.25 m or more off, its pole's end 95 cm off, in
    // reach; 20 cm further, 1.15 m off, out of it.
    expect(s.place([0.5, 0, -0.5])).toMatchObject({ ok: false, reason: 'too far' });
    expect(s.place([0.7, 0, -0.5]).ok).toBe(true);
    expect(s.seated('ferrule')).toBe('pole');
  });

  it('goes out on a stroke from the hand where it is, past the robot that holds it, alone or joined', () => {
    // The shelf room with a body, standing where a solution's thrust stands: the hand is where it always is, 48 cm out
    // from the eye, and the tool held there reaches back through the robot.
    for (const joined of [false, true]) {
      const s = new Sim(build(defineRoom({ ...shelfRoom(), body: true, spawn: { at: [0, 1.5], look: BALL } })));
      s.settle(1);
      replay(s, joined ? [...JOIN, { take: 'handle' }] : [{ take: 'pole' }]);
      const eye: Vec3 = add(s.body!.feet(), [0, EYE, 0]);
      const { from, dir } = s.tools!.line(eye, Math.atan2(eye[0] - BALL[0], eye[2] - BALL[2]), BALL);
      // The hand where it is held, not drawn in to the eye by the robot's own capsule.
      expect(near(from, eye)).toBeGreaterThan(0.5);
      expect(s.tools!.pose(s.held()!, from, dir).free).toBe(true);
      expect(s.stroke('push', from, dir, false).ok).toBe(true);
      s.settle(4);
      expect(s.solved).toBe(joined);
    }
  });

  it('is walked through as the tool is, and met again once taken off it', () => {
    // A crate too heavy to push, 50 cm tall, welded onto a pole's end where the room builds it.
    const s = new Sim(build(defineRoom({
      id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6], body: true,
      spawn: { at: [0, 2], look: [0, 1, 0] },
      build: (r) => {
        const pole = r.body({ name: 'pole', at: [-1, 0.02, 0], mass: 0.5, tool: true, parts: [part.box([1, 0.04, 0.04], { at: [0.5, 0, 0] })] });
        const crate = r.box({ name: 'crate', at: [0, 0.25, 0], size: [0.5, 0.5, 0.5], mass: 100, carry: true });
        r.seat({ name: 'socket', body: pole, at: [0, 0.25, 0], accepts: [crate], holding: crate });
        r.goal(() => false);
      },
    })));
    s.settle(2);
    expect(s.seated('socket')).toBe('crate');
    expect(walkThere({ sim: s, at: [0, -2] })).toBe(null);
    s.take('crate');
    s.place([0, 0, 0.6]);
    s.settle(2);
    expect(walkThere({ sim: s, at: [0, 2] })).toMatch(/held back/);
  });
});

describe("a solution's stroke, in a room with a body", () => {
  // A deck 48 cm up, a step of 24 cm up to it from the floor where the robot starts, and along its far edge a parapet
  // 97 cm high. Past it, a shelf 1.52 m up with a ball on it, 1.1 m ahead of the hand of the robot standing on the deck
  // at (0, 0). From its eye 1.6 m above its feet the stroke clears the parapet; from 1.6 m above the room's floor it
  // meets it, and the ball stays.
  const DECK = 0.48, PARAPET_Z = -0.725, DECK_BALL: Vec3 = [0, 1.57, -1.6];
  const deckRoom = () => defineRoom({
    ...base, body: true,
    build: (r: Builder) => {
      r.body({ name: 'pole', at: [1, 0.02, 2.4], mass: 0.4, tool: true, parts: [part.box([1.4, 0.035, 0.035], { at: [0.7, 0, 0] })] });
      r.box({ name: 'step', at: [0, DECK / 4, 1.4], size: [6, DECK / 2, 0.4], fixed: true });
      r.box({ name: 'deck', at: [0, DECK / 2, 0.25], size: [6, DECK, 1.9], fixed: true });
      r.box({ name: 'parapet', at: [0, DECK + 0.485, PARAPET_Z], size: [6, 0.97, 0.05], fixed: true });
      r.box({ name: 'shelf', at: [0, 1.5, -1.6], size: [0.6, 0.04, 0.3], fixed: true });
      const ball = r.body({ name: 'ball', at: DECK_BALL, mass: 0.1, parts: [part.ball(0.05)] });
      r.goal((s) => s.position(ball.id)[1] < 1);
    },
  });
  const DECK_SOLUTION: SolutionStep[] = [{ take: 'pole' }, { walk: [0, 1.4] }, { walk: [0, 0] }, { jab: 'pole', stand: [0, 0], at: DECK_BALL }];

  it('is made from where the robot stands, on a raised deck, as a person makes it', () => {
    const s = new Sim(build(deckRoom()));
    s.settle(1);
    let from: Vec3 | null = null;
    s.onAct = (call) => { if (call.act === 'stroke') from = call.from; };
    replay(s, DECK_SOLUTION);
    const feet = s.body!.feet();
    expect(feet[1]).toBeCloseTo(DECK + 0.01, 2);
    // The hand where a person's is, standing there: 32 cm below the eye, 1.6 m above the robot's feet on the deck.
    expect(from![1]).toBeCloseTo(feet[1] + EYE + HAND[1], 2);
    expect(s.solved).toBe(true);
  });

  it("lights the stroke's ring round the robot's feet on the deck, not on the floor under it", () => {
    const desc = build(deckRoom());
    const sol = playSolution(desc, DECK_SOLUTION);
    expect(sol.problem).toBe('');
    const jab = sol.played.find((played) => played.call.act === 'stroke')!;
    const ring = watchedLit({ played: jab })!.stand!;
    expect(ring[1]).toBeCloseTo(DECK + 0.01, 2);
    expect(Math.hypot(ring[0], ring[2])).toBeLessThan(0.03);
  });
});

describe('room checks', () => {
  it('weld a seat on a tool by default, and report one that does not weld, or takes a piece tied to something', () => {
    const desc = build(defineRoom({
      id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
      spawn: { at: [0, 2.5], look: [0, 1, 0] },
      build: (r) => {
        const handle = r.body({ name: 'handle', at: [0, 0.02, 0], tool: true, parts: [part.box([1, 0.04, 0.04], { at: [0.4, 0, 0] })] });
        const pole = r.body({ name: 'pole', at: [0, 0.02, 1], tool: true, parts: [part.box([1, 0.04, 0.04], { at: [0.5, 0, 0] })] });
        const weight = r.box({ name: 'weight', at: [1, 0.05, 1], size: [0.1, 0.1, 0.1], carry: true });
        r.rope(r.room, weight, { anchorA: [1, 2, 1], anchorB: [1, 0.05, 1] });
        r.seat({ name: 'ferrule', body: handle, at: [0.9, 0.02, 0], accepts: [pole] });
        r.seat({ name: 'cup', body: handle, at: [0.5, 0.06, 0], attach: 'rest', accepts: [weight] });
        r.goal(() => false);
      },
    }));
    expect(desc.seats.find((seat) => seat.id === 'ferrule')!.attach).toBe('weld');
    expect(checkRoom(desc)).toEqual([
      'cup is a seat on handle, a tool, that does not weld what is set into it',
      'cup on handle, a tool, takes weight, which is joined or tied to something',
    ]);
  });
});
