//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Belts and chains, each in a tiny room.

import { beforeAll, describe, expect, it } from 'vitest';
import { checkRoom, defineRoom, describe as build, part, type Builder, type JointRef } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { replay } from '../src/core/replay.ts';
import type { SolutionStep } from '../src/core/types.ts';
import type { Vec3 } from '../src/core/math.ts';

beforeAll(async () => {
  await initPhysics();
});

const room = (build: (r: Builder) => void) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, build,
});
const sim = (b: (r: Builder) => void) => new Sim(build(room(b)));
/** Eighth turns, a full turn each way. */
const EIGHTHS = Array.from({ length: 17 }, (_, i) => ((i - 8) * Math.PI) / 4);
const jointOf = (s: Sim, body: string) => s.desc.joints.find((j) => j.b === body)!.id;
const crank = (s: Sim, n: number) => { s.click(s.handle('crank').id, n > 0 ? 1 : -1, Math.abs(n)); s.settle(3); };

/**
 * A pulley turning on a hinge about z: `crank` is clicked round in eighth turns, the others turn freely. A small solid
 * hub; the grooved wheel itself is drawn only, so pulleys near each other never rub.
 */
function pulley(r: Builder, name: string, at: Vec3, radius: number, o: { sprocket?: boolean } = {}): JointRef {
  const wheel = o.sprocket ? part.sprocket(radius, 0.01, { rot: [90, 0, 0], visualOnly: true }) : part.pulley(radius, 0.04, { rot: [90, 0, 0], visualOnly: true });
  const b = r.body({ name, at, mass: 1, role: name === 'crank' ? 'worked' : 'cargo', parts: [wheel, part.cylinder(0.02, 0.05, { rot: [90, 0, 0] })] });
  return r.hinge(r.room, b, { at, axis: [0, 0, 1], ...(name === 'crank' ? { stops: EIGHTHS, start: 8, maxForce: 400 } : { friction: 0.1 }) });
}

describe('belts', () => {
  const pair = (wrap: 1 | -1) => sim((r) => {
    const a = pulley(r, 'crank', [-0.4, 1, 0], 0.1);
    const b = pulley(r, 'out', [0.4, 1, 0], 0.05);
    r.belt({ pulleys: [{ joint: a, radius: 0.1 }, { joint: b, radius: 0.05, wrap }] });
  });

  it('turn an open pair the same way, at the inverse ratio of their radii', () => {
    const s = pair(1);
    crank(s, 2);
    expect(s.jointPosition(jointOf(s, 'crank'))).toBeCloseTo(Math.PI / 2, 2);
    expect(s.jointPosition(jointOf(s, 'out'))).toBeCloseTo(Math.PI, 1);
  });

  it('turn a crossed pair opposite ways', () => {
    const s = pair(-1);
    crank(s, 2);
    expect(s.jointPosition(jointOf(s, 'out'))).toBeCloseTo(-Math.PI, 1);
  });

  it('turn the pulleys on a serpentine belt\'s back side the other way', () => {
    // Round the drive, under an idler pressed into the top run from above, over the far pulley and back round a tail
    // pulley below. The idler is on the belt's back, outside its loop.
    const s = sim((r) => {
      const d = pulley(r, 'crank', [-0.4, 1.2, 0], 0.1);
      const idler = pulley(r, 'idler', [-0.05, 1.27, 0], 0.06);
      const far = pulley(r, 'far', [0.35, 1.3, 0], 0.08);
      const tail = pulley(r, 'tail', [0, 0.8, 0], 0.1);
      r.belt({ pulleys: [{ joint: d, radius: 0.1 }, { joint: idler, radius: 0.06, wrap: -1 }, { joint: far, radius: 0.08 }, { joint: tail, radius: 0.1 }] });
    });
    crank(s, 2);
    expect(s.jointPosition(jointOf(s, 'far'))).toBeCloseTo((Math.PI / 2) * (0.1 / 0.08), 1);
    expect(s.jointPosition(jointOf(s, 'tail'))).toBeCloseTo(Math.PI / 2, 1);
    expect(s.jointPosition(jointOf(s, 'idler'))).toBeCloseTo(-(Math.PI / 2) * (0.1 / 0.06), 1);
  });

  it('compose with gears and a drum in one train', () => {
    // The crank's gear meshes with a pinion; a pulley on the pinion's shaft, in front of it, belts round a big pulley on
    // the drum's shaft; the drum winds a cable that lifts a load.
    const s = sim((r) => {
      const c = r.body({ name: 'crank', at: [-0.6, 1.2, 0], mass: 1, role: 'worked', parts: [part.gear(0.1, 0.03, 20, { rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.02, 0.05, { rot: [90, 0, 0] })] });
      r.hinge(r.room, c, { at: [-0.6, 1.2, 0], axis: [0, 0, 1], stops: EIGHTHS, start: 8 });
      const shaft = r.body({
        name: 'pinion', at: [-0.45, 1.2, 0], mass: 1,
        parts: [part.gear(0.05, 0.03, 10, { rot: [90, 0, 0], visualOnly: true }), part.pulley(0.05, 0.04, { at: [0, 0, 0.06], rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.02, 0.05, { rot: [90, 0, 0] })],
      });
      const p = r.hinge(r.room, shaft, { at: [-0.45, 1.2, 0], axis: [0, 0, 1], friction: 0.1 });
      const drum = r.body({
        name: 'drum', at: [0.3, 1.2, 0], mass: 10,
        parts: [part.pulley(0.1, 0.04, { at: [0, 0, 0.06], rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.05, 0.06, { at: [0, 0, -0.04], rot: [90, 0, 0] })],
      });
      const d = r.hinge(r.room, drum, { at: [0.3, 1.2, 0], axis: [0, 0, 1], friction: 0.1 });
      r.belt({ name: 'belt', pulleys: [{ joint: p, radius: 0.05, at: [-0.45, 1.2, 0.06] }, { joint: d, radius: 0.1, at: [0.3, 1.2, 0.06] }] });
      const load = r.box({ name: 'load', at: [0.35, 0.6, -0.04], size: [0.1, 0.1, 0.1], mass: 1, linearDamping: 1 });
      r.cable({ points: [[r.room, [0.35, 1.2, -0.04]], [load, [0.35, 0.65, -0.04]]], drum: { joint: d, radius: 0.05 } });
    });
    s.run(1);
    const before = s.position('load')[1];
    crank(s, -2);
    // Crank back a quarter turn; the pinion turns half a turn forward (gears: opposite, 2 to 1); the drum a quarter
    // forward (open belt: same way, 1 to 2); the drum winds in 5 cm a radian.
    expect(s.jointPosition(jointOf(s, 'pinion'))).toBeCloseTo(Math.PI, 1);
    expect(s.jointPosition(jointOf(s, 'drum'))).toBeCloseTo(Math.PI / 2, 1);
    expect(s.position('load')[1] - before).toBeCloseTo(0.05 * (Math.PI / 2), 2);
    // The belt has run on with the pinion's rim.
    expect(s.belt('belt')!.travel).toBeCloseTo(0.05 * Math.PI, 2);
  });

  it('drive a worm, which turns its wheel', () => {
    // A crank pulley about x belts round a pulley on the worm's shaft, beside the worm; the worm turns a wheel of 24
    // teeth about z, a tooth for each turn of the worm.
    const s = sim((r) => {
      const R = 0.12, N = 24, rw = 0.03, Y = 1.5, wy = Y - R - rw;
      const c = r.body({ name: 'crank', at: [0.2, wy, -0.5], mass: 1, role: 'worked', parts: [part.pulley(0.06, 0.04, { rot: [0, 0, 90], visualOnly: true }), part.cylinder(0.02, 0.05, { rot: [0, 0, 90] })] });
      const a = r.hinge(r.room, c, { at: [0.2, wy, -0.5], axis: [1, 0, 0], stops: EIGHTHS, start: 8 });
      const worm = r.body({
        name: 'worm', at: [0, wy, 0], mass: 1,
        parts: [part.worm(rw, 0.16, 1, { pitch: (2 * Math.PI * R) / N, rot: [0, 0, 90] }), part.pulley(0.06, 0.04, { at: [0.2, 0, 0], rot: [0, 0, 90], visualOnly: true })],
      });
      const w = r.hinge(r.room, worm, { at: [0, wy, 0], axis: [1, 0, 0], friction: 0.5 });
      const wheel = r.body({ name: 'wheel', at: [0, Y, 0], mass: 2, parts: [part.gear(R, 0.03, N, { rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.05, 0.16, { at: [0, 0, -0.1], rot: [90, 0, 0] })] });
      r.hinge(r.room, wheel, { at: [0, Y, 0], axis: [0, 0, 1], friction: 0.2, stiffness: 3000, damping: 300, maxForce: 400 });
      r.belt({ pulleys: [{ joint: a, radius: 0.06 }, { joint: w, radius: 0.06, at: [0.2, wy, 0] }] });
    });
    crank(s, 4);
    crank(s, 4);
    expect(s.jointPosition(jointOf(s, 'worm'))).toBeCloseTo(2 * Math.PI, 1);
    expect(s.jointPosition(jointOf(s, 'wheel'))).toBeCloseTo((-2 * Math.PI) / 24, 2);
  });

  it('drive nothing while slack', () => {
    const s = sim((r) => {
      const a = pulley(r, 'crank', [-0.4, 1, 0], 0.1);
      const b = pulley(r, 'out', [0.4, 1, 0], 0.05);
      r.belt({ name: 'belt', pulleys: [{ joint: a, radius: 0.1 }, { joint: b, radius: 0.05 }], slack: 0.05 });
    });
    crank(s, 2);
    expect(s.belt('belt')!.taut).toBe(false);
    expect(s.belt('belt')!.def.length - s.belt('belt')!.path).toBeCloseTo(0.05, 3);
    expect(Math.abs(s.jointPosition(jointOf(s, 'out')))).toBeLessThan(0.02);
    expect(s.belt('belt')!.travel).toBe(0);
  });

  /**
   * Stepped pulleys: a cone of two steps on the crank and a matching one, the other way round, on the shaft beyond, with
   * a belt on each pair of steps and a fork on a clicked slide that shifts it from one pair to the other. Only the belt
   * at the fork's stop is there.
   */
  it('shift from step to step with a fork, only the belt at its stop there', () => {
    const s = sim((r) => {
      const c = r.body({ name: 'crank', at: [0, 1, -0.4], mass: 1, role: 'worked', parts: [part.cylinder(0.02, 0.2, { rot: [0, 0, 90] })] });
      const a = r.hinge(r.room, c, { at: [0, 1, -0.4], axis: [1, 0, 0], stops: EIGHTHS, start: 8, maxForce: 400 });
      const o = r.body({ name: 'out', at: [0, 1, 0.4], mass: 1, parts: [part.cylinder(0.02, 0.2, { rot: [0, 0, 90] })] });
      const b = r.hinge(r.room, o, { at: [0, 1, 0.4], axis: [1, 0, 0], friction: 0.1 });
      const fork = r.box({ name: 'fork', at: [-0.05, 1.2, 0], size: [0.04, 0.04, 0.04] });
      const f = r.slide(r.room, fork, { at: [-0.05, 1.2, 0], axis: [1, 0, 0], stops: [0, 0.1] });
      r.belt({ name: 'fast', pulleys: [{ joint: a, radius: 0.1, at: [-0.05, 1, -0.4] }, { joint: b, radius: 0.05, at: [-0.05, 1, 0.4] }], fork: { joint: f, stop: 0 } });
      r.belt({ name: 'slow', pulleys: [{ joint: a, radius: 0.05, at: [0.05, 1, -0.4] }, { joint: b, radius: 0.1, at: [0.05, 1, 0.4] }], fork: { joint: f, stop: 1 } });
    });
    const out = () => s.jointPosition(jointOf(s, 'out'));
    expect(s.belt('fast')!.taut).toBe(true);
    expect(s.belt('slow')).toBeNull();
    crank(s, 1);
    expect(out()).toBeCloseTo(Math.PI / 2, 1);
    s.click(s.handle('fork').id, 1); s.settle(2);
    expect(s.belt('fast')).toBeNull();
    expect(s.belt('slow')!.taut).toBe(true);
    crank(s, 2);
    expect(out()).toBeCloseTo(Math.PI / 2 + Math.PI / 4, 1);
    expect(s.belt('fast')).toBeNull();
    expect(checkRoom(build(room((r) => {
      const a = pulley(r, 'crank', [-0.4, 1, 0], 0.1);
      const b = pulley(r, 'out', [0.4, 1, 0], 0.05);
      r.belt({ name: 'belt', pulleys: [{ joint: a, radius: 0.1 }, { joint: b, radius: 0.05 }], fork: { joint: b, stop: 1 } });
      r.goal(() => false);
    })))).toEqual(['belt\'s fork is not a clicked joint with that stop']);
  });

  /**
   * Two pulleys with an open belt, and a jockey pulley on a lever pressing its top run down, as the room builds it:
   * so the belt's length is its path with the jockey in. The lever's second stop lifts the jockey clear.
   */
  const jockey = (o: { weighted?: boolean } = {}) => sim((r) => {
    const a = pulley(r, 'crank', [-0.4, 1, 0], 0.1);
    const b = pulley(r, 'out', [0.4, 1, 0], 0.1);
    const pivot: Vec3 = [0.35, 1.3, 0.06];
    const lever = r.body({
      name: 'lever', at: pivot, mass: 1, role: 'worked',
      parts: [part.box([0.42, 0.03, 0.02], { at: [-0.175, -0.117, 0], rot: [0, 0, 33.8] }), part.cylinder(0.03, 0.03, { rot: [90, 0, 0] })],
    });
    if (o.weighted) r.hinge(r.room, lever, { at: pivot, axis: [0, 0, 1], friction: 0.5 });
    else r.hinge(r.room, lever, { at: pivot, axis: [0, 0, 1], stops: [0, -0.35], start: 0, maxForce: 60 });
    if (o.weighted) r.weld(lever, r.ball({ name: 'weight', at: [-0.2, 1.05, 0.12], radius: 0.05, mass: 3 }));
    const jock = r.body({ name: 'jockey', at: [0, 1.066, 0], mass: 0.3, parts: [part.pulley(0.04, 0.04, { rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.015, 0.05, { rot: [90, 0, 0] })] });
    const j = r.hinge(lever, jock, { at: [0, 1.066, 0], axis: [0, 0, 1], friction: 0.05 });
    r.belt({ name: 'belt', pulleys: [{ joint: a, radius: 0.1 }, { joint: j, radius: 0.04, wrap: -1 }, { joint: b, radius: 0.1 }] });
  });

  it('engage when a jockey pulley presses into them, and let go when it is lifted away', () => {
    const s = jockey();
    const out = () => s.jointPosition(jointOf(s, 'out'));
    crank(s, 2);
    expect(out()).toBeCloseTo(Math.PI / 2, 1);
    s.click(s.handle('lever').id, 1); s.settle(2);
    expect(s.belt('belt')!.taut).toBe(false);
    expect(s.belt('belt')!.def.length - s.belt('belt')!.path).toBeGreaterThan(0.01);
    crank(s, 2);
    expect(out()).toBeCloseTo(Math.PI / 2, 1);
    s.click(s.handle('lever').id, -1); s.settle(2);
    expect(s.belt('belt')!.taut).toBe(true);
    crank(s, 2);
    expect(out()).toBeCloseTo(Math.PI, 1);
  });

  it('hold a weighted jockey up, as a cable would, and still drive', () => {
    const s = jockey({ weighted: true });
    const lever = jointOf(s, 'lever');
    s.run(2);
    expect(Math.abs(s.jointPosition(lever))).toBeLessThan(0.02);
    expect(s.belt('belt')!.taut).toBe(true);
    crank(s, 2);
    expect(s.jointPosition(jointOf(s, 'out'))).toBeCloseTo(Math.PI / 2, 1);
  });

  /**
   * A belt hoist: the crank's pulley belts round a pulley of the same size on a drum, which winds in 5 cm of cable a
   * radian. The load, resting on the floor, needs 9.81 x 0.05 N·m a kilogram at the drum: at 20 N grip on a 10 cm
   * pulley, the belt passes 2 N·m, enough for 4.1 kg.
   */
  const hoist = (kind: 'belt' | 'chain', load: number) => sim((r) => {
    const a = pulley(r, 'crank', [-0.4, 1.4, 0], 0.1, { sprocket: kind === 'chain' });
    const drum = r.body({
      name: 'drum', at: [0.4, 1.4, 0], mass: 10,
      parts: [kind === 'chain' ? part.sprocket(0.1, 0.01, { rot: [90, 0, 0], visualOnly: true }) : part.pulley(0.1, 0.04, { rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.05, 0.06, { at: [0, 0, -0.06], rot: [90, 0, 0] })],
    });
    const d = r.hinge(r.room, drum, { at: [0.4, 1.4, 0], axis: [0, 0, 1], friction: 0.1 });
    r.belt({ name: 'belt', kind, pulleys: [{ joint: a, radius: 0.1 }, { joint: d, radius: 0.1 }], grip: 20 });
    const box = r.box({ name: 'load', at: [0.45, 0.1, -0.06], size: [0.2, 0.2, 0.2], mass: load, linearDamping: 1 });
    r.cable({ points: [[r.room, [0.45, 1.4, -0.06]], [box, [0.45, 0.2, -0.06]]], drum: { joint: d, radius: 0.05 } });
  });

  it('lift what their grip can hold', () => {
    const s = hoist('belt', 2);
    s.run(1);
    crank(s, 2);
    expect(s.position('load')[1] - 0.1).toBeCloseTo(0.05 * (Math.PI / 2), 2);
  });

  it('slip under a load past their grip, and the travel slipped is lost', () => {
    const s = hoist('belt', 6);
    const drum = () => s.jointPosition(jointOf(s, 'drum'));
    s.run(1);
    crank(s, 2);
    // The crank turns a quarter, but the drum hardly at all: the belt slips, the load stays on the floor.
    expect(s.jointPosition(jointOf(s, 'crank'))).toBeCloseTo(Math.PI / 2, 2);
    expect(drum()).toBeLessThan(0.05);
    expect(s.position('load')[1]).toBeCloseTo(0.1, 2);
    expect(s.belt('belt')!.taut).toBe(true);
    // Cranked back, the drum pays out at once, the whole quarter turn: it is not held until the crank has come back
    // past where the belt began to slip.
    const slipped = drum();
    crank(s, -2);
    expect(drum() - slipped).toBeCloseTo(-Math.PI / 2, 1);
  });

  it('do not slip as a chain, which lifts what a belt cannot', () => {
    const s = hoist('chain', 6);
    s.run(1);
    crank(s, 2);
    expect(s.position('load')[1] - 0.1).toBeCloseTo(0.05 * (Math.PI / 2), 2);
  });

  it('come back as built on a reset', () => {
    const s = hoist('belt', 6);
    s.run(1);
    crank(s, 2);
    crank(s, -2);
    const fresh = hoist('belt', 6);
    fresh.run(1);
    s.reset();
    expect(s.belt('belt')!.travel).toBe(0);
    s.run(1);
    expect(s.jointPosition(jointOf(s, 'drum'))).toBeCloseTo(fresh.jointPosition(jointOf(fresh, 'drum')), 6);
    crank(s, 2); crank(fresh, 2);
    expect(s.jointPosition(jointOf(s, 'drum'))).toBeCloseTo(fresh.jointPosition(jointOf(fresh, 'drum')), 4);
    expect(s.belt('belt')!.travel).toBeCloseTo(fresh.belt('belt')!.travel, 5);
  });

  it('drive a pulley set on an axle, once it is there', () => {
    // The second pulley is a loose piece; the belt runs round it on the axle seat, its joint `seat:<seat>`.
    const s = sim((r) => {
      const a = pulley(r, 'crank', [-0.4, 1.4, 0], 0.1);
      r.body({ name: 'spare', at: [1.2, 0.05, 0], mass: 0.5, carry: true, parts: [part.pulley(0.05, 0.04, { rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.02, 0.05, { rot: [90, 0, 0] })] });
      const axle = r.seat({ name: 'axle', at: [0.4, 1.4, 0], attach: 'hinge', axis: [0, 0, 1], radius: 0.1 });
      r.belt({ name: 'belt', pulleys: [{ joint: a, radius: 0.1 }, { joint: { id: `seat:${axle.id}`, body: 'spare' }, radius: 0.05 }] });
    });
    s.run(0.5);
    expect(s.belt('belt')!.taut).toBe(false);
    crank(s, 1);
    replay(s, [{ take: 'spare' }, { put: 'spare', at: [0.4, 1.4, 0] }] as SolutionStep[]);
    expect(s.belt('belt')!.taut).toBe(true);
    const before = s.jointPosition(`seat:axle`);
    crank(s, 2);
    expect(s.jointPosition(`seat:axle`) - before).toBeCloseTo(Math.PI, 1);
  });

  it('are checked for mistakes a room might make', () => {
    const problems = (b: (r: Builder) => void) => checkRoom(build(room((r) => { b(r); r.goal(() => false); })));
    expect(problems((r) => {
      const a = pulley(r, 'crank', [-0.4, 1, 0], 0.1);
      const tilted = r.body({ name: 'tilted', at: [0.4, 1, 0], mass: 1, parts: [part.cylinder(0.02, 0.05)] });
      const b = r.hinge(r.room, tilted, { at: [0.4, 1, 0], axis: [0, 1, 0] });
      r.belt({ name: 'belt', pulleys: [{ joint: a, radius: 0.1 }, { joint: b, radius: 0.05 }] });
    })).toEqual(['the pulleys of belt turn about axes that are not parallel']);
    expect(problems((r) => {
      const a = pulley(r, 'crank', [-0.4, 1, 0], 0.1);
      const b = pulley(r, 'out', [0.4, 1, 0], 0.05);
      r.belt({ name: 'belt', pulleys: [{ joint: a, radius: 0.1 }, { joint: b, radius: 0.05, at: [0.4, 1, 0.05] }] });
    })).toEqual(['the pulleys of belt are not in one plane']);
    expect(problems((r) => {
      const a = pulley(r, 'crank', [-0.4, 1, 0], 0.1);
      const b = pulley(r, 'out', [0.4, 1, 0], 0.05);
      r.belt({ name: 'belt', pulleys: [{ joint: a, radius: 0.1 }, { joint: b, radius: 0.05 }], length: 1.5 });
    })).toEqual(['belt is shorter than its path round its pulleys as built']);
    expect(() => build(room((r) => {
      const a = pulley(r, 'crank', [-0.4, 1, 0], 0.1);
      const slider = r.box({ at: [0.4, 1, 0], size: [0.1, 0.1, 0.1] });
      r.belt({ pulleys: [{ joint: a, radius: 0.1 }, { joint: r.slide(r.room, slider, { at: [0.4, 1, 0], axis: [1, 0, 0] }), radius: 0.05 }] });
    }))).toThrow(/turns on a hinge/);
  });
});

