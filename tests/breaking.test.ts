//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Parts that break, each in a tiny room: cords that snap, a weld and a hinge that give, shear pins, a jar that
// shatters.

import { beforeAll, describe, expect, it } from 'vitest';
import { broken, checkRoom, defineRoom, describe as build, intact, part, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics, type SimCall } from '../src/core/sim.ts';
import { fingerprint, playBack, replay, type Recorded } from '../src/core/replay.ts';
import type { PartDef, SolutionStep } from '../src/core/types.ts';
import type { Vec3 } from '../src/core/math.ts';

beforeAll(async () => {
  await initPhysics();
});

const room = (build: (r: Builder) => void) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, build,
});
const sim = (b: (r: Builder) => void) => new Sim(build(room(b)));

/** A load hung from the ceiling on a cord 75 N strong. */
const hung = (r: Builder, mass: number) => {
  const weight = r.box({ name: 'weight', at: [0, 1, 0], size: [0.2, 0.2, 0.2], mass });
  return r.cable({ name: 'cord', points: [[r.room, [0, 2.9, 0]], [weight, [0, 1.1, 0]]], breaks: 75 });
};

describe('cords', () => {
  it('hold 5 kg and snap under 10 kg, their strength (75 N) between', () => {
    for (const [mass, snaps] of [[5, false], [7, false], [8.5, true], [10, true]] as const) {
      const s = sim((r) => hung(r, mass));
      s.run(3);
      expect(s.broken('cord'), `${mass} kg`).toBe(snaps);
    }
  });

  it('drop their load when they snap, and stay snapped until the reset', () => {
    const s = sim((r) => hung(r, 10));
    s.run(2);
    expect(s.broken('cord')).toBe(true);
    expect(s.position('weight')[1]).toBeCloseTo(0.1, 2);
    // Its loose ends hang from where it was tied: one from the ceiling, one from the load.
    const ends = s.breakage!.looseEnds('cord');
    expect(ends.map((e) => e.points[0][1])).toEqual([expect.closeTo(2.9, 2), expect.closeTo(0.2, 2)]);
    s.run(3);
    expect(s.broken('cord')).toBe(true);
    s.reset();
    expect(s.broken('cord')).toBe(false);
    expect(s.position('weight')[1]).toBeCloseTo(1, 2);
    s.run(2);
    expect(s.broken('cord')).toBe(true);
  });

  it('take a short jerk past their strength, and snap at a hard one', () => {
    // A 6 kg load (59 N) falls on slack cord and is caught in a step or two. From 3 cm the cord pulls past 75 N for a
    // moment and holds; from 30 cm it jerks far harder and snaps.
    const dropped = (slack: number) => sim((r) => {
      const weight = r.box({ name: 'weight', at: [0, 1, 0], size: [0.2, 0.2, 0.2], mass: 6 });
      r.cable({ name: 'cord', points: [[r.room, [0, 2.9, 0]], [weight, [0, 1.1, 0]]], length: 1.8 + slack, breaks: 75 });
    });
    const short = dropped(0.03);
    const pulls: number[] = [];
    const pulled = short.breakage!.pulled.bind(short.breakage!);
    short.breakage!.pulled = (id, t) => { pulls.push(t); pulled(id, t); };
    short.run(3);
    expect(Math.max(...pulls)).toBeGreaterThan(150);
    expect(short.broken('cord')).toBe(false);
    const hard = dropped(0.3);
    hard.run(3);
    expect(hard.broken('cord')).toBe(true);
  });

  it('wound in on a drum and snapped, leave loose ends only as long as the cord left', () => {
    // A winch (a quarter turn a click, 10 cm drum) takes up half a metre of slack in a cord to a 10 kg load on the floor,
    // which then snaps it. The cord is shorter by what the drum has wound in: its two loose ends share the broken span
    // and no more, not the half metre that is now on the drum.
    const s = sim((r) => {
      const post = r.box({ at: [-1, 0.6, -0.2], size: [0.2, 1.2, 0.1], fixed: true });
      const drum = r.body({ name: 'drum', at: [-1, 1.2, 0], mass: 20, role: 'worked', parts: [part.cylinder(0.1, 0.2, { rot: [90, 0, 0] })] });
      const crank = r.hinge(post, drum, { at: [-1, 1.2, 0], axis: [0, 0, 1], stops: Array.from({ length: 13 }, (_, i) => (i * Math.PI) / 2), maxForce: 30 });
      const load = r.box({ name: 'load', at: [0.5, 0.1, 0], size: [0.2, 0.2, 0.2], mass: 10 });
      const pts: Vec3[] = [[-1, 1.3, 0], [-1, 2.8, 0], [0.5, 2.8, 0], [0.5, 0.2, 0]];
      const path = pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]), 0);
      r.cable({ name: 'cord', points: [[r.room, pts[0]], [r.room, pts[1]], [r.room, pts[2]], [load, pts[3]]], length: path + 0.5, breaks: 75, drum: { joint: crank, radius: 0.1 } });
    });
    s.run(1);
    for (let i = 0; i < 6 && !s.broken('cord'); i++) { s.click(s.handle('drum').id, 1, 1); s.settle(3); }
    expect(s.broken('cord')).toBe(true);
    const ends = s.breakage!.looseEnds('cord');
    // It parts in its longest span, the drop to the load (2.6 m, less the few centimetres the load rose), half of which
    // hangs from either side.
    const tails = ends[0].tail + ends[1].tail;
    expect(tails).toBeGreaterThan(2.45);
    expect(tails).toBeLessThan(2.65);
  });

  it('passed over an edge, part and hang over it only while they bend over it', () => {
    // A 10 kg load on an upright slide, its cord up to a hook on the far wall, past a beam's top edge between. With the
    // edge high the cord bends over it, so it parts in the drop from the edge (1.72 m), and one loose end hangs over the
    // edge. With the edge low the cord runs straight past it, and parts in the middle of the whole run (2.69 m), its
    // ends hanging from the hook and the load alone.
    const over = (edgeY: number) => {
      const s = sim((r) => {
        const beam = r.box({ at: [0, edgeY - 0.05, 0], size: [0.1, 0.1, 0.4], fixed: true });
        const post = r.box({ at: [1.3, 1.5, 0], size: [0.1, 3, 0.1], fixed: true });
        const load = r.box({ name: 'load', at: [1, 1, 0], size: [0.2, 0.2, 0.2], mass: 10 });
        r.slide(post, load, { at: [1, 1, 0], axis: [0, 1, 0], friction: 0.5 });
        r.cable({ name: 'cord', points: [[r.room, [-1, 2.9, 0]], [beam, [0, edgeY, 0], { over: true }], [load, [1, 1.1, 0]]], breaks: 75 });
      });
      s.run(1);
      expect(s.broken('cord')).toBe(true);
      const ends = s.breakage!.looseEnds('cord');
      return { points: ends.map((e) => e.points.map((p) => p.map((v) => Math.round(v * 100) / 100 + 0))), tails: ends[0].tail + ends[1].tail };
    };
    const high = over(2.5), low = over(1.5);
    expect(high.points).toEqual([[[-1, 2.9, 0], [0, 2.5, 0]], [[1, 0.2, 0]]]);
    expect(high.tails).toBeCloseTo(1.72, 1);
    expect(low.points).toEqual([[[-1, 2.9, 0]], [[1, 0.2, 0]]]);
    expect(low.tails).toBeCloseTo(2.69, 1);
  });

  it('hold twice the load through a pulley block, which shares it between two strands', () => {
    // 10 kg snaps the cord hung straight (above), but hung in a loop of it each strand pulls 49 N.
    const s = sim((r) => {
      const block = r.box({ name: 'block', at: [0, 1.5, 0], size: [0.3, 0.2, 0.2], mass: 10, linearDamping: 1 });
      r.cable({ name: 'cord', points: [[r.room, [-0.15, 2.9, 0]], [block, [-0.15, 1.6, 0]], [block, [0.15, 1.6, 0]], [r.room, [0.15, 2.9, 0]]], breaks: 75 });
    });
    s.run(3);
    expect(s.broken('cord')).toBe(false);
  });

  it('can be ropes: a rope that breaks snaps the same', () => {
    for (const [mass, snaps] of [[5, false], [10, true]] as const) {
      const s = sim((r) => {
        const weight = r.box({ name: 'weight', at: [0, 1, 0], size: [0.2, 0.2, 0.2], mass });
        r.rope(r.room, weight, { anchorA: [0, 2.9, 0], anchorB: [0, 1.1, 0], breaks: 75 });
      });
      s.run(3);
      expect(s.broken('rope1')).toBe(snaps);
    }
  });
});

describe('welds and hinges', () => {
  /** A 1 kg shelf welded to a post at 100 N, a crate on it: the weld carries both. */
  const shelf = (crate: number) => sim((r) => {
    const post = r.box({ at: [0, 0.75, 0], size: [0.1, 1.5, 0.1], fixed: true });
    const board = r.box({ name: 'shelf', at: [0.3, 1.0, 0], size: [0.5, 0.04, 0.3], mass: 1 });
    r.weld(post, board, { name: 'bracket', breaks: 100 });
    r.box({ name: 'crate', at: [0.35, 1.12, 0], size: [0.2, 0.2, 0.2], mass: crate });
  });

  it('a weld holds its working load and breaks under an overload', () => {
    const light = shelf(4); // 49 N
    light.run(4);
    expect(light.broken('bracket')).toBe(false);
    expect(light.position('shelf')[1]).toBeCloseTo(1, 2);
    const heavy = shelf(12); // 127 N
    heavy.run(4);
    expect(heavy.broken('bracket')).toBe(true);
    expect(heavy.position('shelf')[1]).toBeLessThan(0.1);
  });

  it('a hinge pulls apart when its pivot carries more than its strength', () => {
    // A level arm on a pivot, resting on its stop: the pivot carries the arm and its weight, 3.5 kg (34 N).
    for (const [strength, breaks] of [[40, false], [29, true]] as const) {
      const s = sim((r) => {
        const post = r.box({ at: [0, 0.75, -0.1], size: [0.1, 1.5, 0.1], fixed: true });
        const arm = r.box({ name: 'arm', at: [0.25, 1.4, 0], size: [0.6, 0.05, 0.05], mass: 0.5 });
        r.hinge(post, arm, { name: 'pivot', at: [0, 1.4, 0], axis: [0, 0, 1], limits: [0, 1], breaks: strength });
        r.weld(arm, r.box({ at: [0.5, 1.33, 0], size: [0.08, 0.08, 0.08], mass: 3 }));
      });
      s.run(3);
      expect(s.broken('pivot'), `${strength} N`).toBe(breaks);
      // A broken joint is gone, and reads where it stood when it broke.
      expect(Math.abs(s.jointPosition('pivot'))).toBeLessThan(0.05);
    }
  });
});

describe('shear pins', () => {
  /** A crank arm on a free pivot, a weight on its end, held level by a pin 15 N·m strong. */
  const crank = (weight: number) => sim((r) => {
    const post = r.box({ at: [0.03, 0.75, -0.1], size: [0.2, 1.5, 0.1], fixed: true });
    const arm = r.box({ name: 'arm', at: [0.25, 1.4, 0], size: [0.6, 0.05, 0.05], mass: 0.5 });
    const pivot = r.hinge(post, arm, { name: 'pivot', at: [0, 1.4, 0], axis: [0, 0, 1], friction: 2 });
    r.pin(pivot, { name: 'pin', at: [0.09, 1.4, -0.05], breaks: 15 });
    r.weld(arm, r.box({ at: [0.5, 1.4, 0], size: [0.08, 0.08, 0.08], mass: weight }));
  });

  it('hold a crank against a light load and shear under a heavy one, freeing the joint', () => {
    const light = crank(1); // 6.1 N·m
    light.run(3);
    expect(light.broken('pin')).toBe(false);
    expect(Math.abs(light.jointPosition('pivot'))).toBeLessThan(0.01);
    expect(light.takeNotices()).toEqual([]);
    const heavy = crank(4); // 20.8 N·m
    heavy.run(6);
    expect(heavy.broken('pin')).toBe(true);
    // It says so, once: small and often out of view, a sheared pin would go unseen in Quay winches.
    expect(heavy.takeNotices()).toEqual([{ kind: 'sheared', body: 'arm' }]);
    // Free, it swings down and comes to hang below its pivot.
    expect(heavy.jointPosition('pivot')).toBeCloseTo(-Math.PI / 2, 1);
    // The pin has dropped out and lies on the floor.
    const pin = heavy.breakage!.pieces.find((p) => p.pin)!;
    expect(heavy.breakage!.piecePose(pin, heavy.steps).at[1]).toBeLessThan(0.05);
  });

  it('hold a winch drum to its shaft, so the winch lifts a light load and spins free under a heavy one', () => {
    // A crank on a post (clicked, a quarter turn a click) and a drum (radius 10 cm) on a hinge of its own on the
    // crank's shaft, pinned to it at 15 N·m. The cable lists both hinges as its drums, so it winds as the drum turns.
    const winch = (mass: number) => sim((r) => {
      const post = r.box({ at: [-1, 0.6, -0.2], size: [0.2, 1.2, 0.1], fixed: true });
      const shaft = r.body({ name: 'shaft', at: [-1, 1.2, 0], mass: 2, role: 'worked', parts: [part.cylinder(0.03, 0.3, { rot: [90, 0, 0] })] });
      const crank = r.hinge(post, shaft, { at: [-1, 1.2, 0], axis: [0, 0, 1], stops: Array.from({ length: 13 }, (_, i) => (i * Math.PI) / 2), maxForce: 60 });
      const drum = r.body({ name: 'drum', at: [-1, 1.2, 0.05], mass: 1, parts: [part.cylinder(0.1, 0.12, { rot: [90, 0, 0] })] });
      const onShaft = r.hinge(shaft, drum, { name: 'drum hinge', at: [-1, 1.2, 0.05], axis: [0, 0, 1], friction: 0.05 });
      r.pin(onShaft, { name: 'pin', at: [-0.95, 1.2, 0.05], length: 0.2, breaks: 15 });
      const load = r.box({ name: 'load', at: [0.5, 0.1, 0.05], size: [0.2, 0.2, 0.2], mass });
      r.cable({ points: [[r.room, [-1, 1.3, 0.05]], [r.room, [-1, 2.8, 0.05]], [r.room, [0.5, 2.8, 0.05]], [load, [0.5, 0.2, 0.05]]],
        drums: [{ joint: crank, radius: 0.1 }, { joint: onShaft, radius: 0.1 }] });
    });
    const light = winch(8); // 7.8 N·m
    light.run(1);
    for (let i = 0; i < 8; i++) { light.click(light.handle('shaft').id, 1); light.settle(3); }
    expect(light.broken('pin')).toBe(false);
    expect(light.position('load')[1] - 0.1).toBeCloseTo(0.1 * 4 * Math.PI, 1);
    const heavy = winch(20); // 19.6 N·m
    heavy.run(1);
    for (let i = 0; i < 8; i++) { heavy.click(heavy.handle('shaft').id, 1); heavy.settle(3); }
    expect(heavy.broken('pin')).toBe(true);
    expect(heavy.position('load')[1]).toBeCloseTo(0.1, 2);
  });

  it('hold a slide the same way, along it', () => {
    // A carriage on an upright guide, pinned at 60 N.
    for (const [mass, shears] of [[4, false], [8, true]] as const) {
      const s = sim((r) => {
        const guide = r.box({ at: [0, 1, -0.1], size: [0.1, 2, 0.1], fixed: true });
        const car = r.box({ name: 'car', at: [0, 1.2, 0], size: [0.15, 0.15, 0.1], mass });
        const lift = r.slide(guide, car, { name: 'lift', at: [0, 1.2, 0], axis: [0, 1, 0], friction: 0.5, limits: [-1.1, 0.5] });
        r.pin(lift, { name: 'pin', at: [0, 1.2, -0.05], axis: [0, 0, 1], breaks: 60 });
      });
      s.run(3);
      expect(s.broken('pin'), `${mass} kg`).toBe(shears);
      expect(s.position('car')[1]).toBeCloseTo(shears ? 0.1 : 1.2, 1);
    }
  });
});

/** A glass jar, open at the top: a base and ten staves round it. */
const jarParts = (): PartDef[] => {
  const R = 0.08, H = 0.16, T = 0.012;
  const parts = [part.cylinder(R, T, { at: [0, T / 2, 0] })];
  for (let i = 0; i < 10; i++) {
    const a = i * 36, rad = (a * Math.PI) / 180;
    parts.push(part.box([T, H, 2 * Math.sin(Math.PI / 10) * R + 0.004], { at: [Math.cos(rad) * (R - T / 2), H / 2, -Math.sin(rad) * (R - T / 2)], rot: [0, a, 0] }));
  }
  return parts;
};

describe('brittle bodies', () => {
  /** A 0.5 kg jar holding a ball, let drop onto a gentle ramp (2 degrees, falling towards +x). */
  const dropped = (height: number) => sim((r) => {
    r.wedge({ at: [0, 0.035, 0], size: [2, 0.07, 1], fixed: true });
    const top = 0.035 + 0.003; // the ramp's top where the jar lands, at x = 0
    r.body({ name: 'jar', at: [0, top + height, 0], mass: 0.5, role: 'glass', parts: jarParts(), brittle: 90 });
    r.ball({ name: 'ball', at: [0, top + height + 0.052, 0], radius: 0.04, mass: 0.2 });
  });

  it('a jar dropped from 1 m shatters, from 5 cm does not, and a ball inside rolls free', () => {
    const low = dropped(0.05);
    low.run(3);
    expect(low.broken('jar')).toBe(false);
    // Still in the jar.
    expect(Math.hypot(low.position('ball')[0] - low.position('jar')[0], low.position('ball')[2] - low.position('jar')[2])).toBeLessThan(0.05);
    const high = dropped(1);
    high.run(3);
    expect(high.broken('jar')).toBe(true);
    // Gone from the room, and the ball has rolled away down the ramp.
    expect(high.position('jar')[1]).toBeLessThan(-10);
    expect(high.position('ball')[0]).toBeGreaterThan(0.4);
    // Its shards lie about where it fell, clear of the ramp's line of travel only in that they block nothing.
    const shards = high.breakage!.pieces.filter((p) => p.body === 'jar');
    expect(shards.length).toBeGreaterThan(4);
    for (const p of shards) expect(Math.hypot(p.rest.at[0], p.rest.at[2])).toBeLessThan(1);
  });

  it('bear their own weight and a light piece set on them', () => {
    const s = sim((r) => {
      r.box({ at: [0, 0.4, 0], size: [0.6, 0.8, 0.6], fixed: true });
      r.box({ name: 'seal', at: [0, 0.85, 0], size: [0.2, 0.1, 0.2], mass: 0.5, brittle: 40 });
      r.box({ name: 'block', at: [1, 0.1, 0], size: [0.12, 0.12, 0.12], mass: 0.4, carry: true });
    });
    s.run(3);
    replay(s, [{ take: 'block' }, { put: 'block', on: 'seal' }] as SolutionStep[]);
    s.run(3);
    expect(s.broken('seal')).toBe(false);
    expect(s.position('block')[1]).toBeCloseTo(0.96, 2);
  });

  it('shatter under a heavy weight dropped on them, and free what rested on them', () => {
    const s = sim((r) => {
      r.box({ name: 'seal', at: [0, 0.05, 0], size: [0.3, 0.1, 0.3], mass: 0.5, brittle: 40 });
      r.box({ name: 'cap', at: [0, 0.13, 0], size: [0.1, 0.06, 0.1], mass: 0.1 });
      r.box({ name: 'weight', at: [0.1, 0.6, 0.1], size: [0.1, 0.1, 0.1], mass: 3 });
    });
    s.run(2);
    expect(s.broken('seal')).toBe(true);
    expect(s.position('cap')[1]).toBeCloseTo(0.03, 2);
  });
});

describe('everything at once', () => {
  /** Every kind of part that breaks, at its working load, or (`over`) past its strength. */
  const yard = (over: boolean) => sim((r) => {
    hung(r, over ? 10 : 5);
    const post = r.box({ at: [-1.5, 0.75, -0.1], size: [0.2, 1.5, 0.1], fixed: true });
    const arm = r.box({ name: 'arm', at: [-1.25, 1.4, 0], size: [0.6, 0.05, 0.05], mass: 0.5 });
    const pivot = r.hinge(post, arm, { name: 'pivot', at: [-1.5, 1.4, 0], axis: [0, 0, 1], friction: 0.5 });
    r.pin(pivot, { name: 'pin', at: [-1.41, 1.4, -0.05], breaks: 15 });
    r.weld(arm, r.box({ at: [-1, 1.33, 0], size: [0.08, 0.08, 0.08], mass: over ? 4 : 1 }));
    const wall = r.box({ at: [1.5, 0.75, 0], size: [0.1, 1.5, 0.1], fixed: true });
    const board = r.box({ name: 'shelf', at: [1.2, 1.0, 0], size: [0.5, 0.04, 0.3], mass: 1 });
    r.weld(wall, board, { name: 'bracket', breaks: 100 });
    r.box({ name: 'crate', at: [1.2, 1.12, 0], size: [0.2, 0.2, 0.2], mass: over ? 12 : 4 });
    r.box({ at: [0, 0.4, 1.5], size: [0.6, 0.8, 0.6], fixed: true });
    r.body({ name: 'jar', at: [0, over ? 1.8 : 0.803, 1.5], mass: 0.5, role: 'glass', parts: jarParts(), brittle: 90 });
  });
  const parts = ['cord', 'pin', 'bracket', 'jar'];

  it('resting weight never breaks anything', () => {
    const s = yard(false);
    s.run(10);
    for (const id of parts) expect(s.broken(id), id).toBe(false);
  });

  it('the reset mends everything, and it all breaks the same way again', () => {
    const s = yard(true);
    s.run(3);
    for (const id of parts) expect(s.broken(id), id).toBe(true);
    const print = fingerprint(s), pieces = s.breakage!.pieces.length;
    s.reset();
    for (const id of parts) expect(s.broken(id), id).toBe(false);
    expect(s.breakage!.pieces.length).toBe(0);
    expect(s.position('shelf')[1]).toBeCloseTo(1, 2);
    s.run(3);
    expect(fingerprint(s)).toBe(print);
    expect(s.breakage!.pieces.length).toBe(pieces);
  });

  it('a recorded attempt breaks the same way when played back', () => {
    // Carry a heavy block onto a shelf whose weld holds 100 N: it breaks when the block lands.
    const b = (r: Builder) => {
      const wall = r.box({ at: [1.5, 0.75, 0], size: [0.1, 1.5, 0.1], fixed: true });
      const board = r.box({ name: 'shelf', at: [1.2, 1.0, 0], size: [0.5, 0.04, 0.3], mass: 1 });
      r.weld(wall, board, { name: 'bracket', breaks: 100 });
      r.box({ name: 'block', at: [0, 0.1, 0], size: [0.2, 0.2, 0.2], mass: 12, carry: true });
    };
    const s = sim(b);
    const recorded: Recorded[] = [];
    s.onAct = (call: SimCall) => recorded.push({ step: s.steps, call });
    s.run(1);
    replay(s, [{ take: 'block' }, { put: 'block', on: 'shelf' }] as SolutionStep[]);
    expect(s.broken('bracket')).toBe(true);
    const again = sim(b);
    playBack(again, recorded);
    while (again.steps < s.steps) again.step();
    expect(again.broken('bracket')).toBe(true);
    expect(fingerprint(again)).toBe(fingerprint(s));
  });
});

describe('goals', () => {
  it('ask for a part intact or broken', () => {
    let cord!: ReturnType<Builder['cable']>;
    const s = sim((r) => { cord = hung(r, 10); });
    expect(intact(cord)(s)).toBe(true);
    s.run(2);
    expect(intact(cord)(s)).toBe(false);
    expect(broken(cord)(s)).toBe(true);
  });

  it('checkRoom reports parts that cannot break as set up', () => {
    const desc = build(room((r) => {
      const post = r.box({ at: [0, 0.75, 0], size: [0.1, 1.5, 0.1], fixed: true });
      const lever = r.box({ name: 'lever', at: [0.3, 1.4, 0], size: [0.6, 0.05, 0.05], mass: 0.5 });
      const clicked = r.hinge(post, lever, { at: [0, 1.4, 0], axis: [0, 0, 1], stops: [0, 0.5] });
      r.pin(clicked, { at: [0.05, 1.4, 0], breaks: 10 });
      r.cable({ points: [[r.room, [0, 2.9, 0]], [lever, [0.5, 1.4, 0]]], breaks: 0 });
      r.box({ name: 'pane', at: [1, 0.5, 0], size: [0.4, 1, 0.02], mass: 2, brittle: 30 });
      r.goal(() => true);
    }));
    const problems = checkRoom(desc);
    expect(problems.some((p) => /pin\d+ is on a joint that is clicked/.test(p))).toBe(true);
    expect(problems.some((p) => /cable\d+ breaks at a strength that is not positive/.test(p))).toBe(true);
    expect(problems.some((p) => /pane is brittle at under three times its own weight/.test(p))).toBe(true);
  });
});
