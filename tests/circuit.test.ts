//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Electric circuits, each in a tiny room.

import { beforeAll, describe, expect, it } from 'vitest';
import { checkRoom, defineRoom, describe as build, part, type Builder, type BodyRef } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { replay } from '../src/core/replay.ts';
import type { SolutionStep } from '../src/core/types.ts';
import type { Vec3 } from '../src/core/math.ts';

beforeAll(async () => {
  await initPhysics();
});

const room = (build: (r: Builder) => void) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'workshop', size: [6, 3, 6],
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, build,
});
const sim = (b: (r: Builder) => void) => new Sim(build(room(b)));
const deg = (d: number) => (d * Math.PI) / 180;
const jointOf = (s: Sim, body: string) => s.desc.joints.find((j) => j.b === body)!.id;
/** How fast a joint turns over a second (radians a second). */
const speed = (s: Sim, joint: string) => { const a = s.jointPosition(joint); s.run(1); return s.jointPosition(joint) - a; };

const TOP = 0.8; // the bench top

/** A bench to set things on. */
const bench = (r: Builder) => r.box({ name: 'bench', at: [0, TOP / 2, 0], size: [2.4, TOP, 1.2], fixed: true });

/**
 * A knife switch on the bench: a brass blade hinged on a brass clip, clicked down from standing at 60 degrees onto a
 * brass jaw. Returns the clip and the jaw, the two sides of the switch.
 */
function knifeSwitch(r: Builder, x: number, z: number, name = 'blade'): [BodyRef, BodyRef] {
  const clip = r.box({ at: [x, TOP + 0.035, z], size: [0.04, 0.07, 0.04], fixed: true, metal: true });
  const jaw = r.box({ at: [x + 0.25, TOP + 0.03, z], size: [0.04, 0.06, 0.04], fixed: true, metal: 'copper' });
  const pivot: Vec3 = [x, TOP + 0.065, z];
  const blade = r.body({
    name, at: pivot, rot: [0, 0, 60], mass: 0.2, role: 'worked',
    parts: [part.box([0.27, 0.01, 0.024], { at: [0.125, 0, 0], metal: true }), part.box([0.05, 0.03, 0.03], { at: [0.27, 0.01, 0] })],
  });
  r.hinge(clip, blade, { at: pivot, axis: [0, 0, 1], stops: [0, deg(-60)], handle: { name, at: [0.27, 0.025, 0] } });
  return [clip, jaw];
}

describe('bulbs', () => {
  it('light when a knife switch closes the circuit, and go out when it opens', () => {
    let lamp!: ReturnType<Builder['bulb']>;
    const s = sim((r) => {
      bench(r);
      const cell = r.battery({ name: 'cell', at: [-0.5, TOP + 0.045, 0.2] });
      lamp = r.bulb({ name: 'lamp', at: [0.5, TOP, 0.2] });
      const [clip, jaw] = knifeSwitch(r, -0.1, -0.2);
      r.wire({ from: cell.plus, to: [clip, [-0.1, TOP + 0.05, -0.18]] });
      r.wire({ from: [jaw, [0.15, TOP + 0.05, -0.18]], to: lamp.a });
      r.wire({ from: lamp.b, to: cell.minus });
    });
    s.run(0.5);
    expect(s.glow('lamp')).toBe(0);
    s.click(s.handle('blade').id, 1); s.settle(3);
    expect(s.glow('lamp')).toBeCloseTo((3 / 3.1) ** 2, 2);
    expect(lamp.lit(s)).toBe(true);
    s.click(s.handle('blade').id, -1); s.settle(3);
    expect(s.glow('lamp')).toBe(0);
  });

  // One cell and two bulbs, wired one after the other, or side by side.
  let one!: ReturnType<Builder['bulb']>;
  const pair = (parallel: boolean) => sim((r) => {
    bench(r);
    const cell = r.battery({ at: [0, TOP + 0.045, 0.3] });
    one = r.bulb({ name: 'one', at: [-0.3, TOP, -0.2] });
    const two = r.bulb({ name: 'two', at: [0.3, TOP, -0.2] });
    if (parallel) {
      r.wire({ from: cell.plus, to: one.b });
      r.wire({ from: cell.plus, to: two.b });
      r.wire({ from: one.a, to: cell.minus });
      r.wire({ from: two.a, to: cell.minus });
    } else {
      r.wire({ from: cell.plus, to: two.b });
      r.wire({ from: two.a, to: one.b });
      r.wire({ from: one.a, to: cell.minus });
    }
  });

  it('glow dimly two in series, and fully two side by side', () => {
    const series = pair(false), parallel = pair(true);
    series.run(0.2); parallel.run(0.2);
    // In series each has about half the cell's volts, so a quarter of its power: (1.5 * 3 / 6.1 / 1.5)^2.
    expect(series.glow('one')).toBeCloseTo(0.242, 2);
    expect(series.glow('two')).toBeCloseTo(0.242, 2);
    // Side by side each has the cell's volts, less the little the cell's own resistance takes: (1.5 / 1.6)^2.
    expect(parallel.glow('one')).toBeCloseTo(0.879, 2);
    // Lit is at least half of full.
    expect(one.lit(series)).toBe(false);
    expect(one.lit(parallel)).toBe(true);
  });
});

describe('contacts', () => {
  // A cell and a bulb wired to two copper plates on the bench, and a brass bar to carry.
  const plates = (bulbAcross: boolean) => sim((r) => {
    bench(r);
    const cell = r.battery({ name: 'cell', at: [-0.6, TOP + 0.045, 0.3] });
    const left = r.box({ name: 'left', at: [-0.2, TOP + 0.005, -0.2], size: [0.1, 0.01, 0.2], fixed: true, metal: 'copper' });
    const right = r.box({ name: 'right', at: [0.2, TOP + 0.005, -0.2], size: [0.1, 0.01, 0.2], fixed: true, metal: 'copper' });
    const lamp = r.bulb({ name: 'lamp', at: [0.6, TOP, 0.3] });
    r.box({ name: 'bar', at: [0, TOP + 0.02, 0.4], size: [0.6, 0.03, 0.04], mass: 0.5, carry: true, metal: true });
    if (bulbAcross) {
      // The cell and the bulb both across the plates: the bar laid across shorts them.
      r.wire({ from: cell.plus, to: [left, [-0.2, TOP + 0.01, -0.15]] });
      r.wire({ from: cell.minus, to: [right, [0.2, TOP + 0.01, -0.15]] });
      r.wire({ from: lamp.a, to: [left, [-0.2, TOP + 0.01, -0.25]] });
      r.wire({ from: lamp.b, to: [right, [0.2, TOP + 0.01, -0.25]] });
    } else {
      // The cell, a plate, the gap, the other plate and the bulb in a ring: the bar laid across closes it.
      r.wire({ from: cell.plus, to: [left, [-0.2, TOP + 0.01, -0.15]] });
      r.wire({ from: [right, [0.2, TOP + 0.01, -0.15]], to: lamp.a });
      r.wire({ from: lamp.b, to: cell.minus });
    }
  });
  const layAcross: SolutionStep[] = [{ take: 'bar' }, { put: 'bar', at: [0, TOP + 0.01, -0.2] }];

  it('close a circuit where a carried brass bar is laid across two plates', () => {
    const s = plates(false);
    s.run(0.5);
    expect(s.glow('lamp')).toBe(0);
    replay(s, layAcross);
    expect(s.glow('lamp')).toBeGreaterThan(0.9);
    // Taken up again, it conducts nothing.
    s.take('bar'); s.run(0.2);
    expect(s.glow('lamp')).toBe(0);
  });

  it('short a cell, and put out the bulb across it', () => {
    const s = plates(true);
    s.run(0.5);
    expect(s.glow('lamp')).toBeGreaterThan(0.9);
    replay(s, layAcross);
    expect(s.glow('lamp')).toBe(0);
    // The cell drives its whole current round the short: 1.5 V over its own 0.1 ohms.
    expect(s.circuit!.current('cell')).toBeCloseTo(15, 3);
  });

  it('come back as they started on a reset', () => {
    const s = plates(false);
    replay(s, layAcross);
    expect(s.glow('lamp')).toBeGreaterThan(0.9);
    s.reset(); s.run(0.2);
    expect(s.glow('lamp')).toBe(0);
  });
});

describe('motors', () => {
  // A wheel on a hinge, turned by a motor fixed beside it, wired to the two brass clips of a cradle that holds a cell.
  const wheel = (cells: 1 | 2) => sim((r) => {
    bench(r);
    const disc = r.body({ name: 'wheel', at: [0.4, 1.2, 0], mass: 0.5, parts: [part.cylinder(0.12, 0.03, { rot: [90, 0, 0] }), part.box([0.2, 0.03, 0.035], { at: [0, 0, 0.02] })] });
    const axle = r.hinge(r.room, disc, { at: [0.4, 1.2, 0], axis: [0, 0, 1], friction: 0.05 });
    r.box({ at: [0.4, (TOP + 1.14) / 2, -0.2], size: [0.14, 1.14 - TOP, 0.12], fixed: true }); // the motor's stand
    const motor = r.motor({ name: 'motor', joint: axle, at: [0.4, 1.2, -0.2] });
    // The cradle: two rails the cell lies on, between two brass clips at its ends.
    for (const z of [-0.032, 0.032]) r.box({ at: [-0.4, TOP + 0.01, z - 0.3], size: [0.17, 0.02, 0.02], fixed: true });
    const clip = (x: number) => r.box({ at: [x, TOP + 0.04, -0.3], size: [0.016, 0.08, 0.06], fixed: true, metal: true });
    const L = cells * 0.2;
    const left = clip(-0.4 - L / 2 - 0.0085), right = clip(-0.4 + L / 2 + 0.0085);
    const y = TOP + 0.02 + Math.sqrt(0.045 ** 2 - 0.022 ** 2);
    if (cells === 1) r.battery({ name: 'cell', at: [-0.4, y, -0.3], carry: true });
    else for (const x of [-0.5, -0.3]) r.battery({ name: `cell${x}`, at: [x, y, -0.3], carry: true });
    r.wire({ from: [right, [-0.4 + L / 2 + 0.0085, TOP + 0.08, -0.3]], to: motor.a });
    r.wire({ from: [left, [-0.4 - L / 2 - 0.0085, TOP + 0.08, -0.3]], to: motor.b });
  });

  it('turn their hinge at a speed set by the voltage, and the other way when the cell is turned round', () => {
    const s = wheel(1);
    const j = jointOf(s, 'wheel');
    s.run(1);
    // The motor has 1.5 V * 2 / 2.1 across it, of the 1.5 V it is rated at: 6 rad/s * 0.952.
    expect(speed(s, j)).toBeCloseTo(5.71, 0);
    s.take('cell');
    s.turnCarried(Math.PI);
    expect(s.place([-0.4, TOP + 0.02, -0.3]).ok).toBe(true);
    s.run(1);
    expect(speed(s, j)).toBeCloseTo(-5.71, 0);
  });

  it('run nearly twice as fast on two cells in series', () => {
    const one = wheel(1), two = wheel(2);
    one.run(1); two.run(1);
    // 3 V * 2 / 2.2 across it on two cells, against 1.5 V * 2 / 2.1 on one.
    expect(speed(two, jointOf(two, 'wheel')) / speed(one, jointOf(one, 'wheel'))).toBeCloseTo(1.91, 1);
  });

  // An arm on a hinge with a weight at its end, wired straight to a cell: the motor lifts it up to its limit, or stalls.
  const arm = (kg: number) => sim((r) => {
    const beam = r.body({ name: 'arm', at: [0.15, 1.2, 0], mass: 0.1, parts: [part.box([0.3, 0.03, 0.03]), part.box([0.06, 0.06, 0.06], { at: [0.15, 0, 0] })] });
    const weight = r.box({ name: 'weight', at: [0.3, 1.2, 0.05], size: [0.05, 0.05, 0.05], mass: kg });
    r.weld(beam, weight);
    const j = r.hinge(r.room, beam, { at: [0, 1.2, 0], axis: [0, 0, 1], limits: [deg(-60), deg(70)], friction: 0.1 });
    r.box({ at: [0, 1.2 - 0.16, -0.18], size: [0.14, 0.2, 0.12], fixed: true });
    const motor = r.motor({ joint: j, at: [0, 1.2, -0.18] });
    const cell = r.battery({ at: [0, 0.045, 0.5] });
    r.wire({ from: cell.plus, to: motor.a, length: 2 });
    r.wire({ from: motor.b, to: cell.minus, length: 2 });
  });

  it('lift a light load, and stall under one heavier than their torque', () => {
    // At 0.3 m, 0.3 kg takes 0.9 N·m and 1 kg 2.9 N·m, against the motor's 2 N·m * 0.952 (with the arm's own 0.1 kg).
    const light = arm(0.3), heavy = arm(1);
    light.run(3); heavy.run(3);
    expect(light.jointPosition(jointOf(light, 'arm'))).toBeGreaterThan(deg(65));
    expect(heavy.jointPosition(jointOf(heavy, 'arm'))).toBeLessThan(deg(-55));
  });

  // A drum of radius 5 cm winding in a cable that runs up over the ceiling and down to a load on the floor.
  const winch = (kg: number) => sim((r) => {
    const frame = r.box({ at: [-1, 1.5, -0.1], size: [0.1, 0.3, 0.05], fixed: true });
    const drum = r.body({ name: 'drum', at: [-1, 1.5, 0.1], mass: 1, parts: [part.cylinder(0.05, 0.2, { rot: [90, 0, 0] })] });
    const j = r.hinge(frame, drum, { at: [-1, 1.5, 0.1], axis: [0, 0, 1], friction: 0.5 });
    r.box({ name: 'load', at: [0.5, 0.1, 0.1], size: [0.2, 0.2, 0.2], mass: kg, linearDamping: 1 });
    r.cable({ points: [[r.room, [-1, 1.55, 0.1]], [r.room, [-1, 2.8, 0.1]], [r.room, [0.5, 2.8, 0.1]], [{ id: 'load' }, [0.5, 0.2, 0.1]]], drum: { joint: j, radius: 0.05 } });
    const motor = r.motor({ joint: j, at: [-1, 1.5, -0.25] });
    const cell = r.battery({ at: [0, 0.045, 1] });
    r.wire({ from: cell.plus, to: motor.a, length: 3 });
    r.wire({ from: motor.b, to: cell.minus, length: 3 });
  });

  it('wind in a cable on a drum, lifting a load their torque can hold at their speed', () => {
    // 2 kg on a 5 cm drum takes 1 N·m, 5 kg 2.5 N·m, against the motor's 1.9 N·m.
    const light = winch(2), heavy = winch(5);
    light.run(0.5); heavy.run(0.5);
    const y = [light.position('load')[1], heavy.position('load')[1]];
    light.run(1); heavy.run(1);
    // 5.71 rad/s on a 5 cm drum.
    expect(light.position('load')[1] - y[0]).toBeCloseTo(0.286, 1);
    expect(Math.abs(heavy.position('load')[1] - y[1])).toBeLessThan(0.005);
  });

  it('turn the gears meshed with theirs, as a crank does', () => {
    const s = sim((r) => {
      const gear = (name: string, x: number, radius: number) => r.body({
        name, at: [x, 1.2, 0], mass: 0.5,
        parts: [part.gear(radius, 0.03, Math.round(radius * 160), { rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.03, 0.03, { rot: [90, 0, 0] })],
      });
      const a = r.hinge(r.room, gear('small', 0, 0.1), { at: [0, 1.2, 0], axis: [0, 0, 1], friction: 0.1 });
      r.hinge(r.room, gear('big', 0.3, 0.2), { at: [0.3, 1.2, 0], axis: [0, 0, 1], friction: 0.1 });
      const motor = r.motor({ joint: a, at: [0, 1.2, -0.2] });
      const cell = r.battery({ at: [0, 0.045, 1] });
      r.wire({ from: cell.plus, to: motor.a, length: 3 });
      r.wire({ from: motor.b, to: cell.minus, length: 3 });
    });
    s.run(1);
    const small = jointOf(s, 'small'), big = jointOf(s, 'big');
    const [a0, b0] = [s.jointPosition(small), s.jointPosition(big)];
    s.run(1);
    expect((s.jointPosition(big) - b0) / (s.jointPosition(small) - a0)).toBeCloseTo(-0.5, 2);
  });
});

describe('electromagnets', () => {
  /**
   * A relay. The coil's circuit: a cell, a knife switch and the coil. Above the coil's pole, an iron armature on a
   * hinge, held up 8 mm clear of the pole by a counterweight, with a brass contact at its far end over a fixed one. The
   * second circuit: another cell, the armature, its contact, the fixed contact and a bulb.
   */
  const relay = () => sim((r) => {
    bench(r);
    const coil = r.electromagnet({ name: 'coil', at: [0, TOP, 0] });
    const face = coil.pole[1];
    const pivot: Vec3 = [-0.08, face + 0.013, coil.pole[2]];
    const post = r.box({ at: [-0.08, (TOP + face + 0.013) / 2, coil.pole[2] - 0.04], size: [0.02, face + 0.013 - TOP, 0.02], fixed: true });
    const armature = r.body({
      name: 'armature', at: pivot, mass: 0.2,
      parts: [
        part.box([0.2, 0.01, 0.04], { at: [0.1, 0, 0], metal: 'iron' }),
        part.box([0.02, 0.02, 0.03], { at: [0.19, -0.015, 0], metal: true }),
        part.box([0.06, 0.06, 0.05], { at: [-0.07, 0, 0] }),
        part.box([0.05, 0.01, 0.02], { at: [-0.025, 0, 0] }),
      ],
    });
    r.hinge(post, armature, { at: pivot, axis: [0, 0, 1], limits: [deg(-12), 0], friction: 0.05 });
    const fixed = r.box({ name: 'contact', at: [0.11, (TOP + face - 0.024) / 2, coil.pole[2]], size: [0.03, face - 0.024 - TOP, 0.03], fixed: true, metal: true });
    const [clip, jaw] = knifeSwitch(r, -0.5, 0.3);
    const one = r.battery({ at: [-0.7, TOP + 0.045, 0] });
    r.wire({ from: one.plus, to: [clip, [-0.5, TOP + 0.05, 0.32]] });
    r.wire({ from: [jaw, [-0.25, TOP + 0.05, 0.32]], to: coil.a });
    r.wire({ from: coil.b, to: one.minus });
    const two = r.battery({ at: [0.5, TOP + 0.045, 0.3] });
    const lamp = r.bulb({ name: 'lamp', at: [0.6, TOP, -0.2] });
    r.wire({ from: two.plus, to: [armature, [pivot[0] + 0.02, pivot[1] + 0.005, pivot[2]]] });
    r.wire({ from: [fixed, [0.11, face - 0.04, coil.pole[2] + 0.015]], to: lamp.a });
    r.wire({ from: lamp.b, to: two.minus });
  });

  it('pull an iron armature over while current flows, closing a second circuit', () => {
    const s = relay();
    const j = jointOf(s, 'armature');
    s.run(1);
    expect(s.jointPosition(j)).toBeGreaterThan(deg(-1));
    expect(s.glow('lamp')).toBe(0);
    s.click(s.handle('blade').id, 1); s.run(1.5);
    expect(s.jointPosition(j)).toBeLessThan(deg(-2));
    expect(s.glow('lamp')).toBeGreaterThan(0.9);
    s.click(s.handle('blade').id, -1); s.run(1.5);
    expect(s.jointPosition(j)).toBeGreaterThan(deg(-1));
    expect(s.glow('lamp')).toBe(0);
  });

  it('come back open on a reset', () => {
    const s = relay();
    s.click(s.handle('blade').id, 1); s.run(1.5);
    expect(s.glow('lamp')).toBeGreaterThan(0.9);
    s.reset(); s.run(1);
    expect(s.jointPosition(jointOf(s, 'armature'))).toBeGreaterThan(deg(-1));
    expect(s.glow('lamp')).toBe(0);
  });

  it('pull iron within reach of the pole, and nothing further off', () => {
    // An iron block on a free slide beside the pole, 2 cm or 6 cm off; the coil wired straight to a cell.
    const block = (gap: number) => sim((r) => {
      bench(r);
      const coil = r.electromagnet({ name: 'coil', at: [0, TOP + 0.1, 0], rot: [0, 0, -90] });
      const x = coil.pole[0] + gap + 0.02;
      const iron = r.box({ name: 'iron', at: [x, coil.pole[1], coil.pole[2]], size: [0.04, 0.04, 0.04], mass: 0.1, metal: 'iron' });
      r.slide(r.room, iron, { at: [x, coil.pole[1], coil.pole[2]], axis: [1, 0, 0], friction: 0.5 });
      const cell = r.battery({ at: [-0.5, TOP + 0.045, 0.3] });
      r.wire({ from: cell.plus, to: coil.a });
      r.wire({ from: coil.b, to: cell.minus });
    });
    const near = block(0.02), far = block(0.06);
    near.run(1); far.run(1);
    expect(near.jointPosition(jointOf(near, 'iron'))).toBeLessThan(-0.019);
    expect(Math.abs(far.jointPosition(jointOf(far, 'iron')))).toBeLessThan(0.001);
  });

  it('hold a light magnet fast on the iron it pulls, without it walking off', () => {
    // A loose magnet, upside down, its pole resting on an iron block on the bench, wired to two cells on the bench: it
    // pulls far harder than it weighs. The pull goes in over each step, as gravity does, and across from the pole's
    // middle; given all at once on the rim of the pole, it kicked the light magnet sideways a little every step.
    const s = sim((r) => {
      bench(r);
      r.box({ name: 'iron', at: [0, TOP + 0.03, 0], size: [0.24, 0.06, 0.2], mass: 5, metal: 'iron' });
      const coil = r.electromagnet({ name: 'coil', at: [0, TOP + 0.06 + 0.107, 0.008], rot: [0, 0, 180], fixed: false, mass: 1 });
      const one = r.battery({ at: [-0.5, TOP + 0.045, 0.4] }), two = r.battery({ at: [-0.3, TOP + 0.045, 0.4] });
      r.wire({ from: one.minus, to: coil.a, length: 1 });
      r.wire({ from: coil.b, to: two.plus, length: 1 });
    });
    s.run(1);
    expect(Math.abs(s.circuit!.voltage('coil'))).toBeGreaterThan(2.5);
    const at = s.position('coil');
    s.run(10);
    const now = s.position('coil');
    expect(Math.hypot(now[0] - at[0], now[2] - at[2])).toBeLessThan(0.002);
    expect(now[1]).toBeCloseTo(at[1], 3);
  });
});

describe('room checks', () => {
  it('report a wire end away from metal, and a motor on a clicked hinge', () => {
    const desc = build(room((r) => {
      const crate = r.box({ name: 'crate', at: [0, 0.2, 0], size: [0.3, 0.3, 0.3] });
      const cell = r.battery({ at: [1, 0.045, 0] });
      r.wire({ from: cell.plus, to: [crate, [0, 0.35, 0]] });
      const wheel = r.cylinder({ name: 'wheel', at: [-1, 1, 0], radius: 0.1, height: 0.03, rot: [90, 0, 0] });
      const j = r.hinge(r.room, wheel, { name: 'axle', at: [-1, 1, 0], axis: [0, 0, 1], stops: [0, 1] });
      r.motor({ name: 'motor', joint: j, at: [-1, 1, -0.2] });
      r.electromagnet({ name: 'coil', at: [0, 0, 1] });
      r.goal(() => false);
    }));
    expect(checkRoom(desc)).toEqual([
      'wire1 has an end on crate away from any metal part',
      'motor drives axle, which is not a passive hinge without a ratchet',
      'coil has no iron to pull',
    ]);
  });
});

describe('wires', () => {
  it('keep a piece wired to something from being set down further off than they reach', () => {
    const s = sim((r) => {
      const cell = r.battery({ at: [0, 0.045, 0] });
      const lamp = r.bulb({ name: 'lamp', at: [0.4, 0, 0], carry: true });
      r.wire({ from: cell.plus, to: lamp.a, length: 0.8 });
      r.wire({ from: lamp.b, to: cell.minus, length: 0.8 });
    });
    s.run(0.5);
    expect(s.glow('lamp')).toBeGreaterThan(0.9);
    s.take('lamp');
    // Wired to the carried bulb, it stays lit in the hand.
    s.run(0.1);
    expect(s.glow('lamp')).toBeGreaterThan(0.9);
    expect(s.place([2, 0, 0]).ok).toBe(false);
    expect(s.place([0, 0, 0.6]).ok).toBe(true);
  });
});
