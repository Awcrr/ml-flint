//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hydraulic cylinders, each behaviour in a tiny room. The last few check rams meeting loads and stops, some in
// variants of Floor jack.

import { beforeAll, describe, expect, it } from 'vitest';
import { checkRoom, defineRoom, describe as build, part, type BodyRef, type Builder, type JointOpts, type JointRef, type PortRef } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { fingerprint, playBack, type Recorded } from '../src/core/replay.ts';
import floorJack from '../src/rooms/floor-jack.ts';

beforeAll(async () => {
  await initPhysics();
});

const room = (build: (r: Builder) => void) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, build,
});
const sim = (b: (r: Builder) => void) => new Sim(build(room(b)));
/** How far a body has moved along its slide. */
const at = (s: Sim, body: string) => s.jointPosition(s.desc.joints.find((j) => j.b === body && j.kind === 'slide')!.id);

/**
 * A cylinder standing on the floor at x: a piston disc of `radius` on a slide from the room, its face `fluid` metres
 * above the barrel's foot at 0.1 m. Up the slide draws fluid in; `down` turns the slide's axis over, so moving along
 * it pushes fluid out (a plunger worked from above).
 */
function cylinder(r: Builder, o: { name: string; x: number; radius: number; fluid: number; mass: number; down?: boolean; rod?: number; slide?: Partial<JointOpts> }): { port: PortRef; body: BodyRef; slide: JointRef } {
  const y = 0.1 + o.fluid;
  const rod = o.rod ? [part.cylinder(0.008, o.rod, { at: [0, 0.04 + o.rod / 2, 0] })] : [];
  const body = r.body({ name: o.name, at: [o.x, y, 0], mass: o.mass, parts: [part.cylinder(o.radius, 0.04, { at: [0, 0.02, 0] }), ...rod] });
  const slide = r.slide(r.room, body, { at: [o.x, y, 0], axis: [0, o.down ? -1 : 1, 0], limits: [-0.3, 0.3], friction: 0.5, ...o.slide });
  return { port: r.piston(slide, { radius: o.radius, foot: [o.x, 0.1, 0] }), body, slide };
}

describe('hydraulic cylinders', () => {
  // Pascal's press: a ram of radius 0.1 m and a plunger of a tenth its area, joined by a line.
  const SMALL = 0.1 / Math.sqrt(10);

  it('balance a load ten times as heavy on a piston of ten times the area', () => {
    const balance = (small: number) => sim((r) => {
      const ram = cylinder(r, { name: 'ram', x: -0.5, radius: 0.1, fluid: 0.4, mass: 20 });
      const plunger = cylinder(r, { name: 'plunger', x: 0.5, radius: SMALL, fluid: 0.7, mass: small });
      r.line(ram.port, plunger.port);
    });
    const even = balance(2);
    even.run(3);
    expect(Math.abs(at(even, 'ram'))).toBeLessThan(0.001);
    expect(Math.abs(at(even, 'plunger'))).toBeLessThan(0.002);
    // 2.4 kg on the plunger lifts the 20 kg ram, a tenth as far as the plunger falls (to its limit, 30 cm down).
    const heavy = balance(2.4);
    heavy.run(3);
    expect(at(heavy, 'plunger')).toBeCloseTo(-0.3, 3);
    expect(at(heavy, 'ram')).toBeCloseTo(0.03, 3);
    // 1.6 kg is lifted by it instead.
    const light = balance(1.6);
    light.run(3);
    expect(at(light, 'plunger')).toBeCloseTo(0.3, 3);
    expect(at(light, 'ram')).toBeCloseTo(-0.03, 3);
  });

  // A 1 kg plunger worked from above in 5 cm stops drives a 25 kg ram, which starts `up` above its lowest point. Held
  // still, the ram needs 24.5 N at the plunger, 9.8 N of it the plunger's own weight and the rest its handle's.
  const press = (o: { force?: number; up?: number } = {}) => sim((r) => {
    const plunger = cylinder(r, {
      name: 'plunger', x: 0.5, radius: SMALL, fluid: 0.6, mass: 1, down: true,
      slide: { stops: [0, 0.05, 0.1, 0.15, 0.2], limits: [-0.25, 0.3], maxForce: o.force ?? 400, stiffness: 20000, damping: 2000, friction: 0 },
    });
    const ram = cylinder(r, { name: 'ram', x: -0.5, radius: 0.1, fluid: 0.3, mass: 25, slide: { limits: [-(o.up ?? 0), 0.3] } });
    r.line(plunger.port, ram.port);
  });

  it('drive a piston of ten times the area a tenth as far, and draw it back', () => {
    const s = press();
    s.run(1);
    for (let i = 0; i < 4; i++) { s.click(s.handle('plunger').id, 1); s.settle(3); }
    expect(at(s, 'plunger')).toBeCloseTo(0.2, 2);
    expect(at(s, 'ram') / at(s, 'plunger')).toBeCloseTo(0.1, 3);
    // The line holds both ways: drawing the plunger back draws the ram down after it.
    for (let i = 0; i < 4; i++) { s.click(s.handle('plunger').id, -1); s.settle(3); }
    expect(Math.abs(at(s, 'ram'))).toBeLessThan(0.0005);
  });

  it('stall a plunger too weak for the load, the ram staying put', () => {
    const weak = press({ force: 12 });
    weak.run(1);
    weak.click(weak.handle('plunger').id, 1);
    weak.run(2);
    expect(Math.abs(at(weak, 'plunger'))).toBeLessThan(0.002);
    expect(Math.abs(at(weak, 'ram'))).toBeLessThan(0.0002);
    const strong = press({ force: 18 });
    strong.run(1);
    strong.click(strong.handle('plunger').id, 1);
    strong.run(2);
    expect(at(strong, 'ram')).toBeGreaterThan(0.002);
  });

  it('let a load on the ram push back a weakly held plunger', () => {
    // The ram can sink 2 cm. Held too weakly, the plunger is pushed out ten times as far as the ram sinks.
    const weak = press({ force: 10, up: 0.02 });
    weak.run(2);
    expect(at(weak, 'ram')).toBeCloseTo(-0.02, 3);
    expect(at(weak, 'plunger')).toBeCloseTo(-0.2, 1);
    const firm = press({ force: 40, up: 0.02 });
    firm.run(2);
    expect(Math.abs(at(firm, 'ram'))).toBeLessThan(0.001);
  });
});

/**
 * A hydraulic jack: a tank; a pump plunger worked down and up by its handle, drawing from the tank through one check
 * valve and pushing through another into the ram; a 40 kg block on the ram; and a release screw that opens a line
 * from the ram back to the tank. The pump's bore is a third of the ram's radius, so a 9 cm stroke lifts the ram 1 cm.
 */
const jack = (o: { resistance?: number; resting?: boolean } = {}) => sim((r) => {
  const tank = r.reservoir({ name: 'tank', at: [-1, 0.05, 0], radius: 0.12, height: 0.4 });
  const pump = cylinder(r, {
    name: 'pump', x: 0, radius: 0.02, fluid: 0.3, mass: 1, down: true,
    slide: { stops: [0, 0.09], limits: [-0.02, 0.2], stiffness: 20000, damping: 2000 },
  });
  const ram = cylinder(r, { name: 'ram', x: 1, radius: 0.06, fluid: 0.2, mass: 5, slide: { limits: [0, 0.4], friction: 1 } });
  const block = r.box({ name: 'block', at: [1, 0.39, 0], size: [0.24, 0.1, 0.24], mass: 40 });
  if (!o.resting) r.weld(ram.body, block);
  const screw = r.body({ name: 'screw', at: [0.5, 0.25, -0.3], mass: 0.3, parts: [part.cylinder(0.03, 0.04)] });
  const release = r.hinge(r.room, screw, { at: [0.5, 0.25, -0.3], axis: [0, 1, 0], stops: [0, Math.PI / 2, Math.PI] });
  r.line(tank, pump.port, { check: true, path: [[-1, 0.05, 0.2], [0, 0.05, 0.2]] });
  r.line(pump.port, ram.port, { check: true });
  r.line(ram.port, tank, { valve: { joint: release, shut: 0, open: Math.PI }, resistance: o.resistance ?? 0, path: [[1, 0.05, -0.3], [-1, 0.05, -0.3]] });
});
const stroke = (s: Sim) => {
  s.click(s.handle('pump').id, 1); s.settle(3);
  const up = at(s, 'ram');
  s.click(s.handle('pump').id, -1); s.settle(3);
  return up;
};

describe('a hydraulic jack', () => {
  it('ratchets the ram up stroke by stroke through its check valves, and holds it between strokes', () => {
    const s = jack();
    s.run(1);
    const heights: number[] = [];
    for (let i = 0; i < 3; i++) {
      const up = stroke(s);
      // Drawing the plunger back fills it from the tank; the ram stays where the stroke left it.
      expect(Math.abs(at(s, 'ram') - up)).toBeLessThan(0.0002);
      heights.push(up);
    }
    expect(heights[0]).toBeCloseTo(0.01, 2);
    expect(heights[2] - heights[1]).toBeCloseTo(heights[1] - heights[0], 3);
    // The tank gave what the ram took.
    expect(0.6 * 0.4 - s.hydraulics!.level('tank')).toBeCloseTo((at(s, 'ram') * 0.06 * 0.06) / (0.12 * 0.12), 3);
  });

  it('lifts a block resting on the ram as well as one fixed to it', () => {
    const s = jack({ resting: true });
    s.run(1);
    const block = s.position('block')[1], ram = at(s, 'ram');
    for (let i = 0; i < 3; i++) stroke(s);
    expect(at(s, 'ram') - ram).toBeCloseTo(0.03, 2);
    // It rides up with the ram, give or take how far it settles into the ram's top.
    expect(Math.abs(s.position('block')[1] - block - (at(s, 'ram') - ram))).toBeLessThan(0.002);
  });

  it('holds a raised load still for 30 s', () => {
    const s = jack();
    s.run(1);
    for (let i = 0; i < 3; i++) stroke(s);
    const before = at(s, 'ram');
    s.run(30);
    expect(Math.abs(at(s, 'ram') - before)).toBeLessThan(0.0002);
  });

  it('lowers the ram when the release screw opens, as fast as its line lets the fluid back', () => {
    // 45 kg on a ram of radius 6 cm is 39 kPa; through 200 kPa per litre a second that is 0.195 litres a second, and
    // the ram sinks 17 mm a second.
    const s = jack({ resistance: 200 });
    s.run(1);
    for (let i = 0; i < 4; i++) stroke(s);
    s.click(s.handle('screw').id, 1, 2);
    s.run(0.5);
    const from = at(s, 'ram');
    s.run(1);
    expect(from - at(s, 'ram')).toBeCloseTo(0.0172, 3);
    s.run(3);
    expect(at(s, 'ram')).toBeLessThan(0.001);
    expect(s.hydraulics!.level('tank')).toBeCloseTo(0.6 * 0.4, 3);
  });

  it('lowers it more slowly with the screw half open', () => {
    // Half way from shut to open the tap passes the square root of the way past its seat, 0.70 of its flow: 12 mm a second.
    const s = jack({ resistance: 200 });
    s.run(1);
    for (let i = 0; i < 4; i++) stroke(s);
    s.click(s.handle('screw').id, 1);
    s.run(0.5);
    const from = at(s, 'ram');
    s.run(1);
    expect(from - at(s, 'ram')).toBeCloseTo(0.0172 * Math.sqrt(0.47 / 0.97), 3);
  });

  it('comes back as built after a reset', () => {
    const s = jack();
    s.run(1);
    const level = s.hydraulics!.level('tank');
    for (let i = 0; i < 2; i++) stroke(s);
    s.click(s.handle('pump').id, 1);
    s.run(0.2);
    s.reset();
    s.run(1);
    expect(Math.abs(at(s, 'ram'))).toBeLessThan(0.0002);
    expect(Math.abs(at(s, 'pump'))).toBeLessThan(0.002);
    expect(s.hydraulics!.level('tank')).toBeCloseTo(level, 4);
    // And it works as before: one stroke lifts the ram a centimetre.
    expect(stroke(s)).toBeCloseTo(0.01, 2);
  });

  it('plays back from its recorded actions, reset and all', () => {
    const s = jack({ resistance: 100 });
    const recorded: (Recorded & { print: string })[] = [];
    s.onAct = (call) => recorded.push({ step: s.steps, call, print: fingerprint(s) });
    s.run(0.5);
    for (let i = 0; i < 2; i++) stroke(s);
    s.click(s.handle('screw').id, 1, 2);
    s.run(0.4);
    s.reset();
    stroke(s);
    s.click(s.handle('pump').id, 1);
    s.run(0.3);
    const again = jack({ resistance: 100 });
    playBack(again, recorded, (r) => expect(fingerprint(again)).toBe((r as (typeof recorded)[number]).print));
    while (again.steps < s.steps) again.step();
    expect(fingerprint(again)).toBe(fingerprint(s));
    expect(again.hydraulics!.level('tank')).toBe(s.hydraulics!.level('tank'));
  });
});

/**
 * A jack's pump worked by a lever, with no loop of joints: the plunger's slide is the clicked joint, its handle is on
 * the lever's end, and the lever follows the plunger through a coupling, its short arm (15 cm) over the plunger drawn
 * only, so the two never touch. `force` is how hard the lever drives the plunger.
 */
const leverJack = (force: number) => sim((r) => {
  const tank = r.reservoir({ name: 'tank', at: [-1, 0.05, 0], radius: 0.12, height: 0.4 });
  const pump = cylinder(r, {
    name: 'pump', x: 0, radius: 0.02, fluid: 0.3, mass: 1, down: true, rod: 0.1,
    slide: { stops: [0, 0.03], limits: [-0.02, 0.2], maxForce: force, stiffness: 20000, damping: 2000, handle: false },
  });
  const lever = r.body({
    name: 'lever', at: [-0.15, 0.57, 0], mass: 1.5, role: 'worked',
    parts: [part.box([0.7, 0.04, 0.03], { at: [0.6, 0, 0] }), part.box([0.3, 0.04, 0.03], { at: [0.1, 0, 0], visualOnly: true })],
  });
  const hinge = r.hinge(r.room, lever, { at: [-0.15, 0.57, 0], axis: [0, 0, 1], limits: [-0.4, 0.2], stiffness: 3000, damping: 300, maxForce: 500 });
  r.couple(pump.slide, hinge, -1 / 0.15);
  r.handle(lever, pump.slide, { name: 'lever', sign: 1, at: [0.9, 0.02, 0] });
  const ram = cylinder(r, { name: 'ram', x: 1, radius: 0.06, fluid: 0.2, mass: 105, slide: { limits: [0, 0.4], friction: 1 } });
  r.line(tank, pump.port, { check: true });
  r.line(pump.port, ram.port, { check: true });
});

describe('a lever pump', () => {
  // The 105 kg ram needs 114 N at the plunger, 9.8 N of it the plunger's weight.
  it('pumps the ram up a ninth of each stroke, the lever following its plunger', () => {
    const s = leverJack(400);
    s.run(1);
    const lever = () => s.jointPosition(s.desc.joints.find((j) => j.b === 'lever')!.id);
    let pumped = 0, swung = 0;
    for (let i = 0; i < 3; i++) {
      s.click(s.handle('lever').id, 1); s.settle(3);
      pumped += at(s, 'pump');
      swung += lever();
      s.click(s.handle('lever').id, -1); s.settle(3);
      pumped -= at(s, 'pump');
      swung -= lever();
    }
    expect(pumped).toBeGreaterThan(0.07);
    expect(at(s, 'ram')).toBeCloseTo(pumped / 9, 3);
    // The lever swings with its plunger: a radian for each 15 cm.
    expect(swung).toBeCloseTo(-pumped / 0.15, 1);
    expect(s.atRest()).toBe(true);
  });

  it('stalls with its plunger when it is too weak for the load', () => {
    const s = leverJack(100);
    s.run(1);
    const lever = s.jointPosition(s.desc.joints.find((j) => j.b === 'lever')!.id);
    s.click(s.handle('lever').id, 1); s.settle(3);
    expect(Math.abs(at(s, 'pump'))).toBeLessThan(0.001);
    expect(s.jointPosition(s.desc.joints.find((j) => j.b === 'lever')!.id)).toBeCloseTo(lever, 2);
    expect(Math.abs(at(s, 'ram'))).toBeLessThan(0.0002);
  });
});

/**
 * A jack whose ram (20 kg, radius 4 cm) meets a 240 kg block resting on a shelf `gap` above it, the block on a slide of
 * its own; fed by a 1 kg plunger of radius 2 cm, worked down 9 cm a click with at most `push` newtons. Lifting the
 * block takes 468 kPa, 588 N at the plunger.
 */
const shelfJack = (gap: number, push: number) => sim((r) => {
  const tank = r.reservoir({ name: 'tank', at: [-1, 0.05, 0], radius: 0.15, height: 0.4 });
  const plunger = r.body({ name: 'plunger', at: [0, 0.4, 0], mass: 1, parts: [part.cylinder(0.02, 0.04, { at: [0, 0.02, 0] })] });
  const ps = r.slide(r.room, plunger, { at: [0, 0.4, 0], axis: [0, -1, 0], stops: [0, 0.09, 0.18, 0.27], limits: [-0.01, 0.28], maxForce: push, stiffness: 20000, damping: 2000 });
  const ram = r.body({ name: 'ram', at: [1, 0.2, 0], mass: 20, parts: [part.cylinder(0.04, 0.04, { at: [0, 0.02, 0] }), part.cylinder(0.08, 0.02, { at: [0, 0.05, 0] })] });
  const rs = r.slide(r.room, ram, { at: [1, 0.2, 0], axis: [0, 1, 0], limits: [0, 0.3], friction: 1 });
  const y = 0.26 + gap;
  r.body({ name: 'shelf', at: [1, 0, 0], fixed: true, parts: [-0.25, 0.25].map((x) => part.box([0.1, y, 0.4], { at: [x, y / 2, 0] })) });
  const block = r.body({ name: 'block', at: [1, y + 0.05, 0], mass: 240, parts: [part.box([0.6, 0.1, 0.4])] });
  r.slide(r.room, block, { at: [1, y + 0.05, 0], axis: [0, 1, 0], limits: [-0.01, 0.3], friction: 1 });
  const pp = r.piston(ps, { radius: 0.02, foot: [0, 0.1, 0] });
  r.line(tank, pp, { check: true });
  r.line(pp, r.piston(rs, { radius: 0.04, foot: [1, 0.1, 0] }), { check: true });
});

/**
 * A ram of `mass` kg (radius 4 cm, 10 cm of travel) carrying a 240 kg load that rides on it on a slide of its own, fed
 * by a 1 kg plunger of radius 1 cm worked down 20 cm with at most 400 N: 6.4 kN on the ram, over twice what it carries.
 */
const topJack = (mass: number) => sim((r) => {
  const tank = r.reservoir({ name: 'tank', at: [-1, 0.05, 0], radius: 0.12, height: 0.4 });
  const ram = r.body({ name: 'ram', at: [1, 0.2, 0], mass, parts: [part.cylinder(0.04, 0.04, { at: [0, 0.02, 0] }), part.cylinder(0.1, 0.03, { at: [0, 0.2, 0] })] });
  const rs = r.slide(r.room, ram, { at: [1, 0.2, 0], axis: [0, 1, 0], limits: [0, 0.1], friction: 1 });
  const load = r.box({ name: 'load', at: [1, 0.465, 0], size: [0.5, 0.1, 0.5], mass: 240 });
  r.slide(ram, load, { at: [1, 0.465, 0], axis: [0, 1, 0], limits: [0, 0.3], friction: 0.5 });
  const plunger = r.body({ name: 'plunger', at: [-0.3, 0.4, 0], mass: 1, parts: [part.cylinder(0.01, 0.04, { at: [0, 0.02, 0] })] });
  const ps = r.slide(r.room, plunger, { at: [-0.3, 0.4, 0], axis: [0, -1, 0], stops: [0, 0.2], limits: [-0.01, 0.21], maxForce: 400, stiffness: 20000, damping: 2000 });
  const pp = r.piston(ps, { radius: 0.01, foot: [-0.3, 0.1, 0] });
  r.line(tank, pp, { check: true });
  r.line(pp, r.piston(rs, { radius: 0.04, foot: [1, 0.1, 0] }), { check: true });
});

/**
 * A jack whose 45 kg ram comes down onto a collar (a fixed body under its yoke, 1 cm above its slide's lowest point)
 * through a release with a resistance of 200, which then stands open. A stroke lifts the ram about a centimetre.
 */
const collarJack = () => sim((r) => {
  const tank = r.reservoir({ name: 'tank', at: [-1, 0.05, 0], radius: 0.12, height: 0.4 });
  const pump = cylinder(r, { name: 'pump', x: 0, radius: 0.02, fluid: 0.3, mass: 1, down: true, slide: { stops: [0, 0.09], limits: [-0.02, 0.2], stiffness: 20000, damping: 2000 } });
  const ram = r.body({ name: 'ram', at: [1, 0.3, 0], mass: 5, parts: [part.cylinder(0.06, 0.04, { at: [0, 0.02, 0] }), part.box([0.3, 0.02, 0.06], { at: [0, 0.12, 0] })] });
  const rs = r.slide(r.room, ram, { at: [1, 0.3, 0], axis: [0, 1, 0], limits: [-0.02, 0.4], friction: 1 });
  r.body({ name: 'collar', at: [1, 0, 0], fixed: true, parts: [-0.13, 0.13].map((x) => part.box([0.04, 0.4, 0.06], { at: [x, 0.2, 0] })) });
  r.weld(ram, r.box({ name: 'block', at: [1, 0.48, 0], size: [0.24, 0.1, 0.24], mass: 40 }));
  const screw = r.body({ name: 'screw', at: [0.5, 0.25, -0.3], mass: 0.3, parts: [part.cylinder(0.03, 0.04)] });
  const release = r.hinge(r.room, screw, { at: [0.5, 0.25, -0.3], axis: [0, 1, 0], stops: [0, Math.PI] });
  const rp = r.piston(rs, { radius: 0.06, foot: [1, 0.1, 0] });
  r.line(tank, pump.port, { check: true });
  r.line(pump.port, rp, { check: true });
  r.line(rp, tank, { valve: { joint: release, shut: 0, open: Math.PI }, resistance: 200 });
});

describe('rams that meet loads and stops', () => {
  it('stall a plunger too weak for a load the ram meets mid-stroke', () => {
    // The oil the 300 N plunger pushes before the ram meets the block is not forced in after it, so the block stays
    // put.
    for (const gap of [0.02, 0.01, 0.005, 0]) {
      const s = shelfJack(gap, 300);
      s.run(1);
      const block = s.position('block')[1];
      for (let i = 0; i < 2; i++) { s.click(s.handle('plunger').id, 1); s.settle(3); }
      expect(s.position('block')[1] - block).toBeLessThan(0.0005);
    }
    // A plunger that can push 800 N lifts it.
    const strong = shelfJack(0.01, 800);
    strong.run(1);
    const block = strong.position('block')[1];
    for (let i = 0; i < 2; i++) { strong.click(strong.handle('plunger').id, 1); strong.settle(3); }
    expect(strong.position('block')[1] - block).toBeGreaterThan(0.02);
  });

  it('hold a ram pumped onto its top stop under a heavy load, which stays on it', () => {
    // The ram does not shake on its stop, and the load stays on it, whatever the ram weighs.
    for (const [mass, most] of [[20, 0.005], [60, 0.002], [100, 0.002]]) {
      const s = topJack(mass);
      s.run(1);
      for (let i = 0; i < 9; i++) { s.click(s.handle('plunger').id, 1); s.settle(4); s.click(s.handle('plunger').id, -1); s.settle(4); }
      expect(at(s, 'ram')).toBeGreaterThan(0.09);
      let off = 0, ram = [1, 0];
      for (let i = 0; i < 8; i++) for (const dir of [1, -1] as const) {
        s.click(s.handle('plunger').id, dir);
        for (let k = 0; k < 150; k++) {
          s.step();
          off = Math.max(off, at(s, 'load'));
          ram = [Math.min(ram[0], at(s, 'ram')), Math.max(ram[1], at(s, 'ram'))];
        }
      }
      expect(off).toBeLessThan(most);
      expect(ram[0]).toBeGreaterThan(0.095);
      expect(ram[1]).toBeLessThan(0.102);
    }
  });

  it('give no fluid that never passed: a ram let down onto a collar takes up the next stroke in full', () => {
    // The release drains only the oil the ram gives up, none that it keeps while its collar holds it, so the next
    // stroke lifts the ram in full.
    const s = collarJack();
    s.run(1);
    for (let i = 0; i < 2; i++) stroke(s);
    expect(at(s, 'ram')).toBeGreaterThan(0.015);
    s.click(s.handle('screw').id, 1);
    s.run(3);
    let calm = 0;
    for (let k = 0; k < 180; k++) { s.step(); if (s.atRest()) calm++; }
    expect(calm).toBe(180);
    const down = at(s, 'ram');
    expect(down).toBeCloseTo(-0.01, 3);
    s.click(s.handle('screw').id, -1);
    s.settle(3);
    stroke(s);
    const first = at(s, 'ram') - down;
    stroke(s);
    const second = at(s, 'ram') - down - first;
    expect(second).toBeGreaterThan(0.009);
    expect(Math.abs(first - second)).toBeLessThan(0.0001);
  });
});

describe('the hydraulic rooms, varied', () => {
  it("Floor jack: shutting a release that slows the flow leaves the idle ram on its bottom stop", () => {
    // With a resistance of 200 on the release, shutting it while the ram rests on its bottom stop draws no oil through
    // the pumps' check valves, so the ram stays there with neither plunger moving.
    const desc = build(floorJack);
    const screw = desc.joints.find((j) => j.b === 'release screw')!.id;
    desc.hydraulics.lines.find((l) => l.valve?.joint === screw)!.resistance = 200e6;
    const s = new Sim(desc);
    s.run(1);
    s.click(s.handle('release screw').id, 1);
    let top = 0;
    for (let k = 0; k < 240; k++) { s.step(); top = Math.max(top, at(s, 'ram')); }
    expect(top).toBeLessThan(0.0005);
  });

  it('Floor jack: pumped onto its top stop without the bypass, the ram holds the frame', () => {
    // Without the bypass that stops the ram short of its stop, a dozen strokes past the top neither shake the ram nor
    // throw the frame up off it.
    const desc = build(floorJack);
    const slide = desc.joints.find((j) => j.b === 'ram' && j.kind === 'slide')!.id;
    desc.hydraulics.lines = desc.hydraulics.lines.filter((l) => l.valve?.joint !== slide);
    const s = new Sim(desc);
    s.run(1);
    const frame = () => s.position('frame')[1] - desc.bodies.find((b) => b.id === 'frame')!.at[1];
    const work = (h: string, dir: 1 | -1) => { s.click(s.handle(h).id, dir); s.settle(4); };
    work('release screw', 1);
    for (let i = 0; i < 3; i++) { work('fat pump', 1); work('fat pump', -1); }
    while (at(s, 'ram') < 0.315) { work('thin pump', 1); work('thin pump', -1); }
    let top = 0;
    for (let i = 0; i < 12; i++) for (const dir of [1, -1] as const) {
      s.click(s.handle(i % 3 ? 'thin pump' : 'fat pump').id, dir);
      for (let k = 0; k < 150; k++) { s.step(); top = Math.max(top, frame()); }
    }
    // The ram's stop is 32 cm up, 21 cm for the frame.
    expect(top).toBeLessThan(0.211);
  });
});

describe('room checks', () => {
  const problems = (b: (r: Builder) => void) => checkRoom(build(room((r) => { b(r); r.goal(() => false); })));

  it('pass a jack', () => {
    const desc = jack().desc;
    expect(checkRoom({ ...desc, checks: [() => false] })).toEqual([]);
  });

  it('report a piston off its bore, one with no limits, one that can pass its foot, and one joined to nothing', () => {
    expect(problems((r) => {
      const a = r.body({ name: 'a', at: [0, 0.5, 0], mass: 1, parts: [part.cylinder(0.05, 0.05)] });
      r.piston(r.slide(r.room, a, { at: [0, 0.5, 0], axis: [0, 1, 0] }), { radius: 0.05, foot: [0.1, 0.1, 0] });
      const b = cylinder(r, { name: 'b', x: 1, radius: 0.05, fluid: 0.2, mass: 1 });
      const t = r.reservoir({ name: 'tank', at: [-1, 0.05, 0], radius: 0.1, height: 0.3 });
      r.line(t, b.port);
    })).toEqual([
      "slide1's piston stands off its bore",
      "slide1's slide has no limits, so its piston can leave its barrel",
      'slide1 is joined to nothing',
      "slide2's piston can reach past its foot",
    ]);
  });

  it('report a circuit with two reservoirs, and a reservoir its cylinders could empty or overfill', () => {
    expect(problems((r) => {
      const c = cylinder(r, { name: 'c', x: 0, radius: 0.05, fluid: 0.35, mass: 1 });
      r.line(r.reservoir({ name: 'small', at: [-1, 0.05, 0], radius: 0.05, height: 0.1 }), c.port);
      r.line(c.port, r.reservoir({ name: 'big', at: [1, 0.05, 0], radius: 0.2, height: 0.2 }));
    })).toEqual([
      'small shares a circuit with another reservoir',
      'small holds too little for its cylinders to draw',
      'small has too little room for what its cylinders can return',
      'big shares a circuit with another reservoir',
    ]);
  });

  it('report a plunger worked from a clicked lever through a link', () => {
    expect(problems((r) => {
      const c = cylinder(r, { name: 'plunger', x: 0, radius: 0.02, fluid: 0.3, mass: 1, down: true });
      const lever = r.body({ name: 'lever', at: [-0.15, 0.6, 0], mass: 1, parts: [part.box([0.8, 0.04, 0.03], { at: [0.35, 0, 0] })] });
      r.hinge(r.room, lever, { at: [-0.15, 0.6, 0], axis: [0, 0, 1], stops: [0, -0.3] });
      const link = r.body({ name: 'link', at: [0, 0.5, 0], mass: 0.5, parts: [part.box([0.02, 0.2, 0.02])] });
      r.hinge(lever, link, { at: [0, 0.6, 0], axis: [0, 0, 1] });
      r.hinge(c.body, link, { at: [0, 0.42, 0], axis: [0, 0, 1] });
      r.line(r.reservoir({ name: 'tank', at: [-1, 0.05, 0], radius: 0.1, height: 0.3 }), c.port, { check: true });
    })).toEqual([
      "slide1's piston is worked through a loop of joints with a clicked one in it (a lever and a link), which the solve does not hold steady: click its own slide, from a handle on a lever that follows it by r.couple, or press it by contact",
    ]);
  });
});
