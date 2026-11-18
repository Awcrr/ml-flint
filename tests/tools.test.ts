//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Carried tools, each in a tiny room: a pole that pokes through a hole, pushes what its force allows and stops at a
// wall; a hook that drags a bucket by its bail and pulls a hatch open by its bar.

import { beforeAll, describe, expect, it } from 'vitest';
import { checkRoom, defineRoom, describe as build, part, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { fingerprint, playBack, replay, type Recorded } from '../src/core/replay.ts';
import { add, rotate, type Vec3 } from '../src/core/math.ts';
import { EYE } from '../src/core/tools.ts';
import type { SolutionStep, ToolDef } from '../src/core/types.ts';

beforeAll(async () => {
  await initPhysics();
});

const room = (build: (r: Builder) => void) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, build,
});
const sim = (b: (r: Builder) => void) => new Sim(build(room((r) => { b(r); r.goal(() => false); })));
const jointOf = (s: Sim, body: string) => s.desc.joints.find((j) => j.b === body)!.id;

/** A pole 1.6 m long lying on the floor, held 0.3 m from its back end: its tip is 1.3 m ahead of the hand. */
const pole = (r: Builder, tool: Partial<ToolDef> | true = true) => r.body({
  name: 'pole', at: [2, 0.02, 2], mass: 0.6, tool, parts: [part.box([1.6, 0.04, 0.04], { at: [0.5, 0, 0] })],
});

/** A hook: a pole with a barb hanging 12 cm down from its tip, which a pull dips 15 cm. */
const hook = (r: Builder) => r.body({
  name: 'hook', at: [2, 0.02, 2], mass: 0.6, tool: { drop: 0.15 }, parts: [
    part.box([1.4, 0.035, 0.035], { at: [0.4, 0, 0] }),
    part.box([0.035, 0.12, 0.035], { at: [1.0825, -0.0425, 0] }),
  ],
});

/** Take the tool, then stand at (x, z), aim at a point and stroke it, as a solution's `jab` or `hook` does. */
const stroke = (s: Sim, kind: 'push' | 'pull', stand: [number, number], at: Vec3, long = false) => {
  if (!s.held()) s.take(s.desc.bodies.find((b) => b.tool)!.id);
  const eye: Vec3 = [stand[0], EYE, stand[1]];
  const { from, dir } = s.tools!.line(eye, Math.atan2(eye[0] - at[0], eye[2] - at[2]), at);
  return s.stroke(kind, from, dir, long);
};

/** Where the pole's tip is now. */
const tip = (s: Sim): Vec3 => add(s.position('pole'), rotate(s.rotation('pole'), [1.3, 0, 0]));

describe('a pole', () => {
  // A clear pane across the room with a square hole 16 cm across at 1.2 m. Behind it a latch: a lever on a passive
  // hinge at its foot, leaning towards the pane against its stop; pushed past upright, it falls over the other way.
  const pane = () => sim((r) => {
    pole(r);
    const glass = { clear: true };
    r.body({
      name: 'pane', at: [0, 0, 0], fixed: true, role: 'glass', parts: [
        part.box([2, 1.12, 0.02], { at: [0, 0.56, 0], ...glass }),
        part.box([2, 1.52, 0.02], { at: [0, 1.28 + 0.76, 0], ...glass }),
        part.box([0.92, 0.16, 0.02], { at: [-0.54, 1.2, 0], ...glass }),
        part.box([0.92, 0.16, 0.02], { at: [0.54, 1.2, 0], ...glass }),
      ],
    });
    const lean = (6 * Math.PI) / 180;
    const latch = r.body({ name: 'latch', at: [0, 1 + 0.2 * Math.cos(lean), -0.15 + 0.2 * Math.sin(lean)], rot: [6, 0, 0], mass: 0.3, parts: [part.box([0.2, 0.4, 0.02])] });
    r.hinge(r.room, latch, { at: [0, 1, -0.15], axis: [1, 0, 0], limits: [-1.3, 0], friction: 0.5 });
  });

  it('pushed through a hole in a pane trips a latch behind it', () => {
    const s = pane();
    s.run(0.5);
    expect(Math.abs(s.jointPosition(jointOf(s, 'latch')))).toBeLessThan(0.02);
    expect(stroke(s, 'push', [0, 1.4], [0, 1.2, -0.15]).ok).toBe(true);
    s.settle(4);
    // The latch fell over, and the pole is back in the hand.
    expect(s.jointPosition(jointOf(s, 'latch'))).toBeLessThan(-1);
    expect(s.held()).toBe('pole');
    expect(s.tools!.out).toBe(null);
  });

  it('aimed at the pane beside the hole, stops at the pane and leaves the latch', () => {
    const s = pane();
    s.run(0.5);
    s.take('pole');
    let nearest = Infinity;
    stroke(s, 'push', [0, 1.4], [0.3, 1.2, 0.01]);
    while (s.tools!.out) { s.step(); nearest = Math.min(nearest, tip(s)[2]); }
    expect(nearest).toBeGreaterThan(0.01);
    s.settle(2);
    expect(Math.abs(s.jointPosition(jointOf(s, 'latch')))).toBeLessThan(0.02);
  });

  it('lifts a flap overhead from below, and it falls back when the pole draws back', () => {
    // A flap 2 m up, hinged at its far edge and lying level on its stop; lifting it is a negative turn.
    const s = sim((r) => {
      pole(r);
      const flap = r.body({ name: 'flap', at: [0, 2, -0.1], mass: 0.4, parts: [part.box([0.4, 0.02, 0.4])] });
      r.hinge(r.room, flap, { at: [0, 2, -0.3], axis: [1, 0, 0], limits: [-1.5, 0], friction: 0.2 });
    });
    s.run(0.5);
    const flap = jointOf(s, 'flap');
    let highest = 0;
    stroke(s, 'push', [0, 1.2], [0, 1.99, 0]);
    while (s.tools!.out) { s.step(); highest = Math.min(highest, s.jointPosition(flap)); }
    expect(highest).toBeLessThan(-0.4);
    s.settle(3);
    expect(Math.abs(s.jointPosition(flap))).toBeLessThan(0.02);
  });

  it('stops at a wall', () => {
    const s = sim((r) => {
      pole(r);
      r.box({ name: 'wall', at: [0, 1, 0], size: [2, 2, 0.1], fixed: true });
    });
    s.run(0.5);
    s.take('pole');
    let nearest = Infinity;
    stroke(s, 'push', [0, 2], [0, 1.2, 0.05], true);
    while (s.tools!.out) { s.step(); nearest = Math.min(nearest, tip(s)[2]); }
    // The wall's face is at z = 0.05; the pole's end is 2 cm thick, its middle held 2 cm off the face.
    expect(nearest).toBeGreaterThan(0.045);
    expect(nearest).toBeLessThan(0.08);
  });

  // A crate 40 cm on a side and 60 cm tall, on the floor, poked on its near face from 2.2 m.
  const crate = (mass: number, maxForce: number) => {
    const s = sim((r) => {
      pole(r, { maxForce });
      r.box({ name: 'crate', at: [0, 0.3, 0], size: [0.4, 0.6, 0.4], mass });
    });
    s.run(0.5);
    stroke(s, 'push', [0, 2.2], [0, 0.5, 0.2], true);
    s.settle(4);
    return 0 - s.position('crate')[2];
  };

  it('pushes a crate only as hard as its force allows', () => {
    // 40 N, pushing a little down: a 2 kg crate's friction (about 0.65 of its weight and the push down) gives way, a 10
    // kg crate's does not; at 120 N, the 10 kg crate goes too.
    expect(crate(2, 40)).toBeGreaterThan(0.3);
    expect(crate(10, 40)).toBeLessThan(0.005);
    expect(crate(10, 120)).toBeGreaterThan(0.3);
  });
});

describe('a hook', () => {
  // A bucket 36 cm across and 18 cm deep on the floor, its bail hinged at the rim and lying back over the far rim.
  const bucket = (r: Builder) => {
    const b = r.body({
      name: 'bucket', at: [0, 0, 0], mass: 2, friction: 0.3, parts: [
        part.box([0.36, 0.02, 0.36], { at: [0, 0.01, 0] }),
        part.box([0.36, 0.18, 0.02], { at: [0, 0.09, 0.17] }),
        part.box([0.36, 0.18, 0.02], { at: [0, 0.09, -0.17] }),
        part.box([0.02, 0.18, 0.32], { at: [0.17, 0.09, 0] }),
        part.box([0.02, 0.18, 0.32], { at: [-0.17, 0.09, 0] }),
      ],
    });
    const bail = r.body({
      name: 'bail', at: [0, 0.17, 0], rot: [-20, 0, 0], mass: 0.15, parts: [
        part.box([0.015, 0.16, 0.015], { at: [0.19, 0.08, 0] }),
        part.box([0.015, 0.16, 0.015], { at: [-0.19, 0.08, 0] }),
        part.box([0.395, 0.015, 0.015], { at: [0, 0.16, 0] }),
      ],
    });
    r.hinge(b, bail, { at: [0, 0.17, 0], axis: [1, 0, 0], limits: [-1.1, 1.8], friction: 0.05 });
  };

  it('drags a bucket by its bail toward the player', () => {
    const s = sim((r) => { hook(r); bucket(r); });
    s.run(1.5);
    // Aimed just past the bail: out over it, down behind it, and back level, dragging the bucket by it.
    expect(stroke(s, 'pull', [0, 1.5], [0, 0.3, -0.35]).ok).toBe(true);
    s.settle(4);
    expect(s.position('bucket')[2]).toBeGreaterThan(0.3);
    expect(s.held()).toBe('hook');
  });

  it('pushes the bucket away, and a pull aimed over it leaves it', () => {
    const s = sim((r) => { hook(r); bucket(r); });
    s.run(1.5);
    stroke(s, 'push', [0, 1.5], [0, 0.12, 0.18]);
    s.settle(4);
    expect(s.position('bucket')[2]).toBeLessThan(-0.05);
    // The line from the hand runs on past the point aimed at: aimed high, its barb passes over the bail and back.
    const at = s.position('bucket')[2];
    stroke(s, 'pull', [0, 1.5], [0, 0.9, -0.4]);
    s.settle(4);
    expect(Math.abs(s.position('bucket')[2] - at)).toBeLessThan(0.005);
  });

  it('pulls a hatch open by the bar on its face', () => {
    // A hatch on a hinge up its left edge, shut against a frame behind it, with a bar standing 9 cm off its face.
    const s = sim((r) => {
      hook(r);
      r.box({ at: [0, 1.2, -0.03], size: [0.7, 0.8, 0.03], fixed: true });
      const hatch = r.body({
        name: 'hatch', at: [0, 1.2, 0], mass: 1, parts: [
          part.box([0.5, 0.6, 0.03]),
          part.box([0.015, 0.015, 0.09], { at: [0.1, 0.1, 0.06] }),
          part.box([0.015, 0.015, 0.09], { at: [0.2, 0.1, 0.06] }),
          part.box([0.14, 0.015, 0.015], { at: [0.15, 0.1, 0.105] }),
        ],
      });
      r.hinge(r.room, hatch, { at: [-0.25, 1.2, 0.015], axis: [0, 1, 0], limits: [-1.6, 0], friction: 0.3 });
    });
    s.run(0.5);
    const swing = jointOf(s, 'hatch');
    expect(Math.abs(s.jointPosition(swing))).toBeLessThan(0.02);
    // Aimed just in front of the hatch, high enough for the barb to pass over the bar: out to the hatch, down behind the
    // bar, and back, the hook giving way sideways as the bar swings round with the hatch. Opening toward the player is
    // a negative turn about the hinge.
    stroke(s, 'pull', [0.15, 1.5], [0.15, 1.5, 0.05]);
    s.settle(4);
    expect(s.jointPosition(swing)).toBeLessThan(-0.8);
  });
});

describe('a stroke', () => {
  const block = () => sim((r) => {
    pole(r);
    r.box({ name: 'block', at: [0, 0.1, 0], size: [0.2, 0.2, 0.2], mass: 1 });
  });

  it('is one action, and plays back from its record to the same place', () => {
    const s = block();
    const recorded: (Recorded & { print: string })[] = [];
    s.onAct = (call) => recorded.push({ step: s.steps, call, print: fingerprint(s) });
    s.run(0.5);
    s.take('pole');
    s.run(0.2);
    const before = s.actions;
    stroke(s, 'push', [0, 1.8], [0, 0.12, 0.1]);
    expect(s.actions).toBe(before + 1);
    // Another action comes while the stroke is still out: it goes on through it.
    s.run(0.2);
    expect(s.tools!.out).toBe('pole');
    s.turnCarried(0.3);
    s.settle(4);
    stroke(s, 'pull', [0, 1.8], [0, 0.3, -0.2], true);
    s.settle(4);
    expect(recorded.filter((r) => r.call.act === 'stroke').length).toBe(2);
    expect(Math.abs(s.position('block')[2])).toBeGreaterThan(0.05);

    const again = new Sim(s.desc);
    playBack(again, recorded, (r) => expect(fingerprint(again)).toBe((r as (typeof recorded)[number]).print));
    while (again.steps < s.steps) again.step();
    expect(fingerprint(again)).toBe(fingerprint(s));
  });

  it('is undone by the reset, even half way through', () => {
    const s = block();
    s.run(0.5);
    stroke(s, 'push', [0, 1.8], [0, 0.12, 0.1], true);
    s.run(0.3);
    expect(s.tools!.out).toBe('pole');
    s.reset();
    expect(s.tools!.out).toBe(null);
    expect(s.held()).toBe(null);
    const fresh = block();
    expect(s.position('pole')).toEqual(fresh.position('pole'));
    expect(s.position('block')).toEqual(fresh.position('block'));
    // And it works as before.
    expect(stroke(s, 'push', [0, 1.8], [0, 0.12, 0.1]).ok).toBe(true);
  });

  it('ends when the tool is put down, the tool going where it is aimed', () => {
    const s = block();
    s.run(0.5);
    stroke(s, 'push', [0, 1.8], [0, 0.12, 0.1]);
    s.run(0.1);
    expect(s.place([1, 0, 1]).ok).toBe(true);
    expect(s.tools!.out).toBe(null);
    s.settle(3);
    expect(s.position('pole')[1]).toBeLessThan(0.05);
  });

  it('is refused for a piece that is not a tool, and a plain piece still nudges', () => {
    const s = sim((r) => {
      r.box({ name: 'brick', at: [1, 0.05, 1], size: [0.2, 0.1, 0.1], carry: true });
      r.box({ name: 'block', at: [0, 0.1, 0], size: [0.2, 0.2, 0.2], carry: true });
    });
    expect(s.tools).toBe(null);
    s.run(0.5);
    s.take('brick');
    expect(s.stroke('push', [0, 1.3, 1], [0, 0, -1]).ok).toBe(false);
    expect(s.nudge('block', [0, 0, -0.02]).ok).toBe(true);
    expect(s.position('block')[2]).toBeCloseTo(-0.018, 3);
  });

  it('replays as a solution step', () => {
    const s = block();
    replay(s, [{ take: 'pole' }, { jab: 'pole', stand: [0, 1.8], at: [0, 0.12, 0.1], long: true }] as SolutionStep[]);
    expect(s.position('block')[2]).toBeLessThan(-0.1);
  });
});

describe('room checks', () => {
  it('report a tool that cannot be used', () => {
    const desc = build(room((r) => {
      r.body({ name: 'backwards', at: [0, 0.02, 0], tool: true, parts: [part.box([1, 0.04, 0.04], { at: [-0.5, 0, 0] })] });
      r.body({ name: 'pinned', at: [1, 0.02, 0], tool: { maxForce: 0 }, carry: false, parts: [part.box([1, 0.04, 0.04], { at: [0.4, 0, 0] })] });
      const tied = r.body({ name: 'tied', at: [-1, 0.02, 0], tool: true, parts: [part.box([1, 0.04, 0.04], { at: [0.4, 0, 0] })] });
      r.rope(r.room, tied, { anchorA: [-1, 2, 0], anchorB: [-1, 0.02, 0] });
      r.goal(() => false);
    }));
    expect(checkRoom(desc)).toEqual([
      'backwards is a tool with nothing ahead of its origin along x, where it is held',
      'pinned is a tool but cannot be carried',
      'pinned is a tool with a stroke, force or drop that is not positive',
      'tied is a tool with something joined or tied to it',
    ]);
  });
});
