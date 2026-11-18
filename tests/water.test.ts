//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Standing water, each behaviour in a tiny room.

import { beforeAll, describe, expect, it } from 'vitest';
import { checkRoom, defineRoom, describe as build, level, part, solutionOf, type Builder, type TankRef } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { fingerprint, playBack, replay, type Recorded } from '../src/core/replay.ts';
import type { Vec3 } from '../src/core/math.ts';
import type { PartDef } from '../src/core/types.ts';

beforeAll(async () => {
  await initPhysics();
});

const room = (build: (r: Builder) => void) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, build,
});
const sim = (b: (r: Builder) => void) => new Sim(build(room(b)));
const deg = (d: number) => (d * Math.PI) / 180;

/** A floor and four walls, 2 cm thick, round an inner box `size` centred at `at` (world), as parts of a body at `body`. */
function walls(size: Vec3, at: Vec3, body: Vec3 = at, t = 0.02): PartDef[] {
  const o: Vec3 = [at[0] - body[0], at[1] - body[1], at[2] - body[2]];
  const [w, h, d] = size;
  return [
    part.box([w + 2 * t, t, d + 2 * t], { at: [o[0], o[1] - h / 2 - t / 2, o[2]] }),
    part.box([t, h, d + 2 * t], { at: [o[0] - (w + t) / 2, o[1], o[2]], clear: true }),
    part.box([t, h, d + 2 * t], { at: [o[0] + (w + t) / 2, o[1], o[2]], clear: true }),
    part.box([w, h, t], { at: [o[0], o[1], o[2] - (d + t) / 2], clear: true }),
    part.box([w, h, t], { at: [o[0], o[1], o[2] + (d + t) / 2], clear: true }),
  ];
}

/** A glass tank standing on the floor at (x, z): its walls, a fixed body, and the water in it. */
function tub(r: Builder, name: string, x: number, z: number, size: Vec3, litres: number): TankRef {
  const at: Vec3 = [x, 0.02 + size[1] / 2, z];
  r.body({ name: `${name} walls`, at, fixed: true, parts: walls(size, at) });
  return r.tank({ name, at, size, water: litres });
}

describe('tanks', () => {
  it('hold up a light block at the depth its density says, and let a dense one sink', () => {
    const s = sim((r) => {
      tub(r, 'tank', 0, 0, [0.5, 0.6, 0.5], 50);
      // Half as dense as water: it floats half under. Three times as dense: it sinks.
      r.box({ name: 'pine', at: [0, 0.5, 0], size: [0.2, 0.2, 0.2], mass: 4 });
      r.box({ name: 'iron', at: [1.5, 0.05, 0], size: [0.1, 0.1, 0.1], mass: 3, carry: true });
    });
    s.run(3);
    // 50 litres in a quarter of a square metre stand 20 cm deep; the block displaces 4 more litres, 1.6 cm.
    expect(s.waterLevel('tank')).toBeCloseTo(0.02 + 0.2 + 0.016, 3);
    expect(s.position('pine')[1]).toBeCloseTo(s.waterLevel('tank'), 2);
    s.take('iron');
    s.place([0.15, 0.3, 0.15]);
    s.run(3);
    expect(s.position('iron')[1]).toBeCloseTo(0.02 + 0.05, 2);
  });

  it('rise by the volume of what is dropped in, over the area', () => {
    const s = sim((r) => {
      tub(r, 'jar', 0, 0, [0.4, 0.6, 0.4], 32);
      r.box({ name: 'stone', at: [1, 0.1, 0], size: [0.1, 0.1, 0.2], mass: 5, carry: true });
    });
    s.run(1);
    const before = s.waterLevel('jar');
    s.take('stone');
    s.place([0, 0.02, 0]);
    s.run(3);
    // Two litres over 0.16 square metres: 12.5 mm.
    expect((s.waterLevel('jar') - before) * 1000).toBeCloseTo(12.5, 1);
    expect(s.litres('jar')).toBeCloseTo(32, 6);
  });

  it('weigh a kilogram a litre on a balance', () => {
    const s = sim((r) => {
      const post = r.box({ at: [0, 0.6, 0], size: [0.1, 1.2, 0.1], fixed: true });
      const beam = r.body({ name: 'beam', at: [0, 1.25, 0], mass: 1, parts: [part.box([1.6, 0.05, 0.08])] });
      r.hinge(post, beam, { at: [0, 1.25, 0], axis: [0, 0, 1], limits: [-0.4, 0.4], friction: 2 });
      r.weld(beam, r.ball({ at: [0, 0.85, 0.1], radius: 0.06, mass: 4 }));
      // A cup of 4 litres on the left pan, a 4 kg weight on the right.
      const pan = (x: number) => {
        const p = r.body({ at: [x, 0.8, 0], mass: 1, parts: walls([0.2, 0.2, 0.2], [x, 0.9, 0], [x, 0.8, 0]) });
        r.hinge(beam, p, { at: [x, 1.25, 0], axis: [0, 0, 1], friction: 1 });
        return p;
      };
      r.tank({ name: 'cup', body: pan(-0.7), at: [-0.7, 0.9, 0], size: [0.2, 0.2, 0.2], water: 4 });
      pan(0.7);
      r.box({ at: [0.7, 0.85, 0], size: [0.1, 0.08, 0.1], mass: 4 });
    });
    s.run(6);
    expect(level({ id: 'beam' }, 0.5)(s)).toBe(true);
  });
});

describe('pouring', () => {
  // A 27 litre bucket holding 10 litres, on an axle through its middle, tipped a click at a time over a basin.
  const bucket = () => sim((r) => {
    const at: Vec3 = [0, 1.5, 0];
    const b = r.body({ name: 'bucket', at, mass: 2, role: 'worked', parts: walls([0.3, 0.3, 0.3], at) });
    r.hinge(r.room, b, { at, axis: [0, 0, 1], stops: [0, deg(-30), deg(-60), deg(-90)], stiffness: 2000, damping: 300, maxForce: 400 });
    r.tank({ name: 'pail', body: b, at, size: [0.3, 0.3, 0.3], water: 10 });
    tub(r, 'basin', 0.4, 0, [0.6, 0.4, 0.5], 0);
  });

  it('keeps the surface level, and runs what will not fit below the rim over it into the tank below', () => {
    const s = bucket();
    s.run(0.5);
    // Tipped 30 degrees the bucket holds 19.2 litres below its rim's lowest corner: nothing spills.
    s.click(s.handle('bucket').id, 1);
    s.run(2);
    expect(s.litres('pail')).toBeCloseTo(10, 6);
    expect(s.water!.streams).toHaveLength(0);
    // Past 45 degrees it holds half a³ cot θ below the rim, 7.8 litres at 60 (its motor sags about a degree under the
    // load): the rest pours, over a visible while, as a stream into the basin.
    s.click(s.handle('bucket').id, 1);
    s.run(0.3);
    expect(s.water!.streams).toHaveLength(1);
    expect(s.water!.streams[0].end[1]).toBeLessThan(0.03);
    expect(s.litres('pail')).toBeGreaterThan(8.5);
    s.run(3);
    const tilt = -s.jointPosition(s.desc.joints[0].id);
    expect(tilt).toBeCloseTo(deg(60), 1);
    expect(s.litres('pail')).toBeCloseTo((0.5 * 27) / Math.tan(tilt), 2);
    expect(s.litres('basin') + s.litres('pail')).toBeCloseTo(10, 6);
    expect(s.atRest()).toBe(true);
  });

  it('loses what falls on the floor', () => {
    const s = sim((r) => {
      const at: Vec3 = [0, 1, 0];
      const b = r.body({ name: 'trough', at, rot: [0, 0, -100], fixed: true, parts: walls([0.3, 0.2, 0.2], at) });
      r.tank({ name: 'trough', body: b, at, size: [0.3, 0.2, 0.2], water: 5 });
    });
    s.run(3);
    expect(s.litres('trough')).toBe(0);
  });
});

describe('pipes', () => {
  it('bring connected tanks to one level, a narrow one and a wide one', () => {
    const s = sim((r) => {
      const a = tub(r, 'narrow', -0.6, 0, [0.3, 0.6, 0.3], 45);
      const b = tub(r, 'wide', 0.6, 0, [0.5, 0.4, 0.5], 5);
      r.pipe({ from: [a, [-0.6, 0.04, 0.1]], to: [b, [0.6, 0.04, 0.2]], via: [[-0.6, 0.04, 0.3], [0.6, 0.04, 0.3]] });
    });
    s.run(25);
    // 50 litres over 0.09 + 0.25 square metres: 14.7 cm deep in both.
    expect(s.waterLevel('narrow')).toBeCloseTo(0.02 + 0.05 / 0.34, 2);
    expect(Math.abs(s.waterLevel('narrow') - s.waterLevel('wide'))).toBeLessThan(0.002);
    expect(s.litres('narrow') + s.litres('wide')).toBeCloseTo(50, 6);
  });

  it('run only while the port the water would leave by is under water', () => {
    const s = sim((r) => {
      const a = tub(r, 'high', -0.6, 0, [0.3, 0.6, 0.3], 9);
      const b = tub(r, 'low', 0.6, 0, [0.3, 0.6, 0.3], 0);
      // 9 litres stand 10 cm deep; the port is 20 cm up.
      r.pipe({ from: [a, [-0.6, 0.22, 0.15]], to: [b, [0.6, 0.04, 0.15]] });
    });
    s.run(3);
    expect(s.litres('high')).toBeCloseTo(9, 6);
  });

  // A tank of 120 litres on a stand, a pipe down to a spout over a basin, and a tap on the pipe a quarter turn opens.
  const tapped = () => sim((r) => {
    const at: Vec3 = [-1, 1.5, 0];
    r.body({ at, fixed: true, parts: walls([0.6, 0.5, 0.6], at) });
    const supply = r.tank({ name: 'supply', at, size: [0.6, 0.5, 0.6], water: 120 });
    tub(r, 'basin', 0, 0, [0.5, 0.5, 0.5], 0);
    const tap = r.box({ name: 'tap', at: [-0.5, 1.1, 0], size: [0.03, 0.12, 0.03], role: 'worked', mass: 0.1 });
    const valve = r.hinge(r.room, tap, { at: [-0.5, 1.1, 0], axis: [1, 0, 0], stops: [0, deg(90)] });
    r.pipe({ from: [supply, [-1, 1.27, 0]], spout: [r.room, [0, 0.8, 0]], via: [[-1, 1.1, 0], [0, 1.1, 0]], valve: { joint: valve, shut: 0, open: deg(90) } });
  });

  it('pass nothing while the valve is shut, and run out of a spout into the tank below when it opens', () => {
    const s = tapped();
    s.run(3);
    expect(s.litres('basin')).toBe(0);
    expect(s.atRest()).toBe(true);
    s.click(s.handle('tap').id, 1);
    s.run(0.5);
    expect(s.atRest()).toBe(false);
    s.run(2);
    // 1.2 m of head through a 2.5 cm bore: about 5 litres a second.
    expect(s.litres('basin')).toBeGreaterThan(8);
    expect(s.litres('basin')).toBeLessThan(14);
    expect(s.litres('basin') + s.litres('supply')).toBeCloseTo(120, 6);
    s.click(s.handle('tap').id, -1);
    s.run(1);
    const held = s.litres('basin');
    s.run(2);
    expect(s.litres('basin')).toBeCloseTo(held, 6);
  });

  it('are shut by a float on a lever when the water rises to it', () => {
    const s = sim((r) => {
      const at: Vec3 = [-1.2, 1.5, 0];
      r.body({ at, fixed: true, parts: walls([0.6, 0.6, 0.6], at) });
      const supply = r.tank({ name: 'supply', at, size: [0.6, 0.6, 0.6], water: 180 });
      tub(r, 'cistern', 0, 0, [0.5, 0.5, 0.5], 0);
      // A lever pivoted over the cistern's wall with a hollow float at its end; level, it shuts the valve.
      const pivot: Vec3 = [-0.2, 0.42, 0];
      const lever = r.body({ name: 'lever', at: pivot, mass: 0.3, parts: [part.box([0.36, 0.02, 0.03], { at: [0.18, 0, 0] }), part.box([0.14, 0.08, 0.14], { at: [0.36, -0.05, 0] })] });
      const arm = r.hinge(r.room, lever, { at: pivot, axis: [0, 0, 1], limits: [-0.6, 0.15], friction: 0.5 });
      r.pipe({ from: [supply, [-1.2, 1.22, 0]], spout: [r.room, [-0.1, 0.6, 0.1]], via: [[-1.2, 1.15, 0.1], [-0.1, 1.15, 0.1]], valve: { joint: arm, shut: 0, open: -0.08 } });
    });
    s.run(25);
    expect(s.atRest()).toBe(true);
    // The float rides with its top a few centimetres under the pivot: the water stops near 35 cm.
    expect(s.waterLevel('cistern')).toBeGreaterThan(0.32);
    expect(s.waterLevel('cistern')).toBeLessThan(0.37);
    expect(s.litres('supply')).toBeGreaterThan(80);
  });
});

describe('loads', () => {
  it('fill a bucket until it outweighs its counterweight and comes down on its cable', () => {
    const s = sim((r) => {
      const at: Vec3 = [0, 1.2, 0];
      const bucket = r.body({ name: 'bucket', at, mass: 2, linearDamping: 1, parts: walls([0.25, 0.25, 0.25], at) });
      r.slide(r.room, bucket, { at, axis: [0, 1, 0], limits: [-1, 0.5], friction: 1 });
      r.tank({ name: 'pail', body: bucket, at, size: [0.25, 0.25, 0.25] });
      const weight = r.box({ name: 'weight', at: [1, 1.2, 0], size: [0.15, 0.3, 0.15], mass: 5, linearDamping: 1 });
      r.slide(r.room, weight, { at: [1, 1.2, 0], axis: [0, 1, 0], limits: [-1, 1], friction: 1 });
      r.cable({ points: [[bucket, [0, 1.35, 0]], [r.room, [0, 2.8, 0]], [r.room, [1, 2.8, 0]], [weight, [1, 1.35, 0]]] });
      const supply = r.tank({ name: 'supply', at: [-1, 2.3, 0], size: [0.6, 0.5, 0.6], water: 150 });
      r.body({ at: [-1, 2.3, 0], fixed: true, parts: walls([0.6, 0.5, 0.6], [-1, 2.3, 0]) });
      r.pipe({ from: [supply, [-0.8, 2.07, 0]], spout: [r.room, [0, 1.8, 0]], via: [[-0.7, 2.07, 0], [-0.7, 1.9, 0], [0, 1.9, 0]], bore: 0.02 });
    });
    // The 5 kg weight holds the 2 kg bucket up until it holds 3 litres...
    while (s.litres('pail') < 2.5) s.step();
    expect(s.position('bucket')[1]).toBeGreaterThan(1.69);
    // ...and then it comes down to the bottom of its guide.
    s.run(4);
    expect(s.position('bucket')[1]).toBeLessThan(0.25);
  });

  it('fill a bucket let down into a well over its rim, so it comes up full', () => {
    const s = sim((r) => {
      tub(r, 'well', 0, 0, [0.6, 0.8, 0.6], 144);
      const at: Vec3 = [0, 1.3, 0];
      // An iron bucket: heavy enough to sink to its rim.
      const bucket = r.body({ name: 'bucket', at, mass: 16, parts: walls([0.2, 0.25, 0.2], at, at, 0.015) });
      r.tank({ name: 'bucket', body: bucket, at, size: [0.2, 0.25, 0.2] });
      const hoist = r.box({ name: 'hoist', at: [0, 2.2, 0], size: [0.1, 0.1, 0.1], role: 'worked', mass: 1 });
      r.slide(r.room, hoist, { at: [0, 2.2, 0], axis: [0, 1, 0], stops: [0, -0.6, -1.2], stiffness: 4000, damping: 800, maxForce: 800 });
      r.cable({ points: [[hoist, [0, 2.15, 0]], [bucket, [0, 1.45, 0]]] });
    });
    s.click(s.handle('hoist').id, 1, 2);
    s.run(5);
    s.click(s.handle('hoist').id, -1, 2);
    s.run(4);
    expect(s.position('bucket')[1]).toBeGreaterThan(1.2);
    expect(s.litres('bucket')).toBeCloseTo(10, 1);
    expect(s.litres('well')).toBeCloseTo(134, 1);
  });

  it('turn a paddle wheel under a stream, no faster than the water falls', () => {
    const s = sim((r) => {
      const at: Vec3 = [-1, 2.2, 0];
      r.body({ at, fixed: true, parts: walls([0.5, 0.5, 0.5], at) });
      const supply = r.tank({ name: 'supply', at, size: [0.5, 0.5, 0.5], water: 120 });
      const wheel = r.body({ name: 'wheel', at: [0, 1, 0], mass: 2, parts: [part.cylinder(0.05, 0.2, { rot: [90, 0, 0] }), ...[0, 45, 90, 135].map((a) => part.box([0.6, 0.02, 0.16], { rot: [0, 0, a] }))] });
      r.hinge(r.room, wheel, { at: [0, 1, 0], axis: [0, 0, 1], friction: 0.05 });
      r.pipe({ from: [supply, [-1, 1.97, 0]], spout: [r.room, [0.2, 1.6, 0]], via: [[-1, 1.8, 0], [0.2, 1.8, 0]] });
    });
    const axle = s.desc.joints[0].id;
    s.run(3);
    const a = s.jointPosition(axle);
    s.run(1);
    const spin = (a - s.jointPosition(axle)) * 0.2; // rim speed at the stream, m/s
    expect(spin).toBeGreaterThan(1);
    // The stream lands at about 2.8 m/s.
    expect(spin).toBeLessThan(2.9);
  });
});

describe('the room', () => {
  it('is solved by a goal on the water: stones dropped into a narrow jar raise it to a mark', () => {
    // The crow and the pitcher: 4.5 litres stand 20 cm deep in the jar; each litre of stone raises them 4.4 cm.
    const pitcher = defineRoom({
      id: 'pitcher', title: 'Pitcher', group: 'test', goal: 'Raise the water to the mark.', palette: 'meadow', size: [6, 3, 6],
      spawn: { at: [0, 2.5], look: [0, 1, 0] },
      solution: [1, 2, 3].flatMap((i) => [{ take: `stone ${i}` }, { put: `stone ${i}`, on: 'jar walls' }]),
      build(r) {
        const jar = tub(r, 'jar', 0, 0, [0.15, 0.6, 0.15], 4.5);
        [1, 2, 3].forEach((i) => r.box({ name: `stone ${i}`, at: [0.6, 0.05, i * 0.2], size: [0.1, 0.1, 0.1], mass: 2.5, carry: true }));
        r.goal(jar.surface(0.34, 0.37), jar.holds(4.5, 0.01));
      },
    });
    const s = new Sim(build(pitcher));
    s.run(2);
    expect(s.solved).toBe(false);
    replay(s, solutionOf(pitcher));
    expect(s.waterLevel('jar')).toBeCloseTo(0.02 + 0.2 + 3 / 22.5, 2);
    expect(s.solved).toBe(true);
  });

  it('plays back from its recorded actions, water and all', () => {
    const make = () => sim((r) => {
      const at: Vec3 = [0, 1.5, 0];
      const b = r.body({ name: 'bucket', at, mass: 2, role: 'worked', parts: walls([0.3, 0.3, 0.3], at) });
      r.hinge(r.room, b, { at, axis: [0, 0, 1], stops: [0, deg(-45), deg(-90)], stiffness: 2000, damping: 300, maxForce: 400 });
      r.tank({ name: 'pail', body: b, at, size: [0.3, 0.3, 0.3], water: 12 });
      tub(r, 'basin', 0.4, 0, [0.6, 0.4, 0.5], 6);
      r.box({ name: 'float', at: [0.4, 0.3, 0], size: [0.12, 0.06, 0.12], mass: 0.3 });
      r.box({ name: 'stone', at: [-1, 0.05, 0], size: [0.1, 0.1, 0.1], mass: 2.5, carry: true });
    });
    const s = make();
    const recorded: (Recorded & { print: string })[] = [];
    s.onAct = (call) => recorded.push({ step: s.steps, call, print: fingerprint(s) });
    s.click(s.handle('bucket').id, 1);
    s.run(0.7);
    s.take('stone');
    s.place([0.5, 0.05, 0.1]);
    s.run(0.4);
    s.reset();
    s.click(s.handle('bucket').id, 1, 2);
    s.run(2);
    const again = make();
    playBack(again, recorded, (r) => expect(fingerprint(again)).toBe((r as (typeof recorded)[number]).print));
    while (again.steps < s.steps) again.step();
    expect(again.litres('basin')).toBe(s.litres('basin'));
    expect(fingerprint(again)).toBe(fingerprint(s));
  });

  it('puts every tank back as it was on a reset', () => {
    const s = sim((r) => {
      const at: Vec3 = [0, 1.5, 0];
      const b = r.body({ name: 'bucket', at, mass: 2, role: 'worked', parts: walls([0.3, 0.3, 0.3], at) });
      r.hinge(r.room, b, { at, axis: [0, 0, 1], stops: [0, deg(-90)], stiffness: 2000, damping: 300, maxForce: 400 });
      r.tank({ name: 'pail', body: b, at, size: [0.3, 0.3, 0.3], water: 10 });
      tub(r, 'basin', 0.4, 0, [0.6, 0.4, 0.5], 3);
    });
    s.click(s.handle('bucket').id, 1);
    s.run(1);
    expect(s.water!.streams.length).toBe(1);
    s.reset();
    expect(s.litres('pail')).toBe(10);
    expect(s.litres('basin')).toBe(3);
    expect(s.water!.streams.length).toBe(0);
    s.run(1);
    expect(s.litres('pail')).toBe(10);
  });

  it('costs nothing without water', () => {
    const s = sim((r) => { r.box({ at: [0, 0.5, 0], size: [0.2, 0.2, 0.2] }); });
    expect(s.desc.water).toBeUndefined();
    expect(s.water).toBeNull();
  });

  it('reports water that is set up wrong', () => {
    const desc = build(room((r) => {
      const at: Vec3 = [0, 0.5, 0];
      // A box given where the bucket's solid is, not its hollow; and more water than fits.
      const block = r.body({ at, mass: 1, parts: [part.box([0.3, 0.3, 0.3])] });
      const a = r.tank({ name: 'solid', body: block, at, size: [0.2, 0.2, 0.2] });
      const b = r.tank({ name: 'small', at: [1, 0.2, 0], size: [0.1, 0.1, 0.1], water: 2 });
      const weld = r.box({ at: [-1, 0.5, 0], size: [0.1, 0.1, 0.1] });
      r.weld(block, weld);
      r.pipe({ name: 'hose', from: [a, [0, 0.5, 0]], to: [b, [1.5, 0.2, 0]] });
      r.goal(b.holds(1));
    }));
    desc.water!.pipes[0].valve = { joint: desc.joints[0].id, shut: 0, open: 1 };
    const problems = checkRoom(desc);
    expect(problems).toContain("tank solid's box is mostly inside body1's solid parts: give the hollow inside it");
    expect(problems).toContain('tank small starts with 2 litres but holds 1.0 where it is built');
    expect(problems).toContain('pipe hose has a port off its tank small');
    expect(problems).toContain('pipe hose has a valve on something that is not a hinge or a slide');
  });
});
