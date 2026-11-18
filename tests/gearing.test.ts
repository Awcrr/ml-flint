//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gears between shafts that are not parallel, each in a tiny room: bevel gears, a worm and its wheel, a rack and
// pinion, and a universal joint.

import { beforeAll, describe, expect, it } from 'vitest';
import { checkRoom, defineRoom, describe as build, part, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { fingerprint, replay } from '../src/core/replay.ts';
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
const deg = (d: number) => (d * Math.PI) / 180;
const turns = (n: number, per = 4) => Array.from({ length: n * per + 1 }, (_, i) => (i * 2 * Math.PI) / per);
const joint = (s: Sim, body: string) => s.desc.joints.find((j) => j.b === body)!.id;
/** Work a handle n stops, and let everything come to rest (a slide's follower creeps in its last millimetres). */
const click = (s: Sim, handle: string, n: number) => { s.click(s.handle(handle).id, n > 0 ? 1 : -1, Math.abs(n)); s.settle(8); s.run(2); };

describe('bevel gears', () => {
  // A pinion (radius 0.1) on a crank about x, and a gear twice its size on a shaft about z, their shafts meeting at
  // a right angle at O. Each sits on one side or the other of O along its shaft, facing it: four ways in all. Each
  // gear's back face stands its partner's radius from O, and `mate` gives each the cone that meets the other's.
  const O: Vec3 = [0, 1.3, 0];
  const pair = (sa: 1 | -1, sb: 1 | -1) => sim((r) => {
    const ra = 0.1, rb = 0.2, h = 0.03;
    const pinion = r.body({
      name: 'pinion', at: [O[0] + sa * (rb - h / 2), O[1], O[2]], mass: 1, role: 'worked',
      parts: [part.bevel(ra, h, 16, { mate: rb, rot: [0, 0, sa * 90], visualOnly: true }), part.cylinder(0.03, 0.05, { rot: [0, 0, 90] })],
    });
    r.hinge(r.room, pinion, { at: O, axis: [1, 0, 0], stops: turns(1, 8) });
    const gear = r.body({
      name: 'gear', at: [O[0], O[1], O[2] + sb * (ra - h / 2)], mass: 1,
      parts: [part.bevel(rb, h, 32, { mate: ra, rot: [-sb * 90, 0, 0], visualOnly: true }), part.cylinder(0.03, 0.05, { rot: [90, 0, 0] })],
    });
    r.hinge(r.room, gear, { at: O, axis: [0, 0, 1], friction: 0.1 });
  });

  // The four ways they can face, both hinges' axes pointing the same ways (+x and +z): the two turn opposite ways
  // about those axes when both sit on the same side of O along their own axes (both before it or both beyond it),
  // and the same way otherwise. The gear always turns at half the pinion's angle.
  it.each([[-1, -1, -1], [1, -1, 1], [-1, 1, 1], [1, 1, -1]] as const)('mesh at a right angle, pinion on side %i and gear on side %i: sense %i, ratio 1:2', (sa, sb, sense) => {
    const s = pair(sa, sb);
    click(s, 'pinion', 2);
    expect(s.jointPosition(joint(s, 'pinion'))).toBeCloseTo(Math.PI / 2, 2);
    expect(s.jointPosition(joint(s, 'gear'))).toBeCloseTo((sense * Math.PI) / 4, 2);
  });

  it('do not mesh when their cones miss: checkRoom says so', () => {
    // Two equal gears at a right angle, their apexes meeting, but with cones of 40 degrees, not 45.
    const back = 0.1 / Math.tan(deg(40)) - 0.015;
    const desc = build(room((r) => {
      const a = r.body({ name: 'a', at: [-back, 1.3, 0], mass: 1, parts: [part.bevel(0.1, 0.03, 16, { cone: 40, rot: [0, 0, -90] })] });
      r.hinge(r.room, a, { at: [0, 1.3, 0], axis: [1, 0, 0], stops: [0, 1] });
      const b = r.body({ name: 'b', at: [0, 1.3, -back], mass: 1, parts: [part.bevel(0.1, 0.03, 16, { cone: 40, rot: [90, 0, 0] })] });
      r.hinge(r.room, b, { at: [0, 1.3, 0], axis: [0, 0, 1] });
      r.goal(() => false);
    }));
    expect(checkRoom(desc).some((p) => p.includes('cones do not touch'))).toBe(true);
  });

  it('mesh with a carried bevel gear once it is set on its axle', () => {
    // A mitre gear on a crank about x; an empty axle about z beside it, where a carried mitre gear would face it.
    // Equal mitre gears (cone 45) stand their radius back from where the shafts meet.
    const s = sim((r) => {
      const R = 0.1, h = 0.03;
      const crank = r.body({
        name: 'crank', at: [-(R - h / 2), 1.3, 0], mass: 1, role: 'worked',
        parts: [part.bevel(R, h, 16, { rot: [0, 0, -90], visualOnly: true }), part.cylinder(0.03, 0.05, { rot: [0, 0, 90] })],
      });
      r.hinge(r.room, crank, { at: [0, 1.3, 0], axis: [1, 0, 0], stops: turns(1, 8) });
      r.body({
        name: 'mitre', at: [1, 0.03, 1], mass: 0.5, carry: true,
        parts: [part.bevel(R, h, 16, { rot: [-90, 0, 0], visualOnly: true }), part.cylinder(0.03, 0.06, { rot: [90, 0, 0] })],
      });
      r.seat({ name: 'axle', at: [0, 1.3, R - h / 2], attach: 'hinge', axis: [0, 0, 1], radius: 0.1 });
    });
    s.run(0.5);
    click(s, 'crank', 2);
    replay(s, [{ take: 'mitre' }, { put: 'mitre', at: [0, 1.3, 0.085] }] as SolutionStep[]);
    expect(s.seated('axle')).toBe('mitre');
    const before = s.jointPosition('seat:axle');
    click(s, 'crank', 2);
    // One before the corner along its axis, one beyond it along its own: with axes +x and +z they turn the same
    // way, a quarter turn each.
    expect(s.jointPosition('seat:axle') - before).toBeCloseTo(Math.PI / 2, 1);
  });
});

describe('worms', () => {
  // A worm on a shaft along x, clicked a quarter turn at a time, under a wheel of 24 teeth about z whose pitch circle
  // touches the worm's pitch cylinder, the worm's axis in the wheel's middle plane. The wheel carries a drum; with a
  // load, a cable from the drum holds a crate.
  const winch = (o: { starts?: number; worm?: 'clicked' | 'free' | 'none'; load?: number } = {}) => sim((r) => {
    const R = 0.12, N = 24, rw = 0.03, Y = 1.5;
    if (o.worm !== 'none') {
      const worm = r.body({
        name: 'worm', at: [0, Y - R - rw, 0], mass: 1, role: 'worked',
        parts: [part.worm(rw, 0.16, o.starts ?? 1, { pitch: (2 * Math.PI * R) / N, rot: [0, 0, 90] })],
      });
      if (o.worm === 'free') r.hinge(r.room, worm, { at: [0, Y - R - rw, 0], axis: [1, 0, 0], friction: 0.5 });
      else r.hinge(r.room, worm, { at: [0, Y - R - rw, 0], axis: [1, 0, 0], stops: turns(4) });
    }
    const wheel = r.body({
      name: 'wheel', at: [0, Y, 0], mass: 2,
      parts: [part.gear(R, 0.03, N, { rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.05, 0.16, { at: [0, 0, -0.1], rot: [90, 0, 0] })],
    });
    const w = r.hinge(r.room, wheel, { at: [0, Y, 0], axis: [0, 0, 1], friction: 0.2, stiffness: 3000, damping: 300, maxForce: 400 });
    if (o.load) {
      const crate = r.box({ name: 'crate', at: [0.05, 0.6, -0.12], size: [0.2, 0.2, 0.2], mass: o.load, linearDamping: 1 });
      r.cable({ points: [[r.room, [0.05, Y, -0.12]], [crate, [0.05, 0.7, -0.12]]], drum: { joint: w, radius: -0.05 } });
    }
  });

  it.each([1, 2])('turn the wheel by starts / teeth of a turn for each turn of the worm (%i start)', (starts) => {
    const s = winch({ starts });
    click(s, 'worm', 8);
    expect(s.jointPosition(joint(s, 'worm'))).toBeCloseTo(4 * Math.PI, 2);
    // Two turns of the worm; a right-handed thread turned about +x carries the wheel's lowest teeth towards -x.
    expect(s.jointPosition(joint(s, 'wheel'))).toBeCloseTo((-2 * starts * 2 * Math.PI) / 24, 2);
  });

  it('hold a heavy load where it is, and never turn back under it', () => {
    // A 40 kg crate on a 5 cm drum pulls the wheel round with 20 N m. Without its worm the wheel runs and the crate falls.
    const loose = winch({ worm: 'none', load: 40 });
    loose.run(2);
    expect(loose.position('crate')[1]).toBeLessThan(0.3);
    for (const worm of ['clicked', 'free'] as const) {
      const s = winch({ worm, load: 40 });
      s.run(1);
      const y = s.position('crate')[1], wheel = s.jointPosition(joint(s, 'wheel'));
      s.run(4);
      expect(Math.abs(s.position('crate')[1] - y)).toBeLessThan(0.002);
      expect(Math.abs(s.jointPosition(joint(s, 'wheel')) - wheel)).toBeLessThan(0.01);
      expect(Math.abs(s.jointPosition(joint(s, 'worm')))).toBeLessThan(0.001);
    }
  });

  it('wind the load up as the worm is turned: the drum radius for each radian of the wheel', () => {
    const s = winch({ load: 10 });
    s.run(1);
    const y = s.position('crate')[1];
    click(s, 'worm', 16);
    // Four turns of the worm turn the wheel a sixth of a turn back, and the drum, paying out forwards, winds in.
    expect(s.position('crate')[1] - y).toBeCloseTo(0.05 * ((4 * 2 * Math.PI) / 24), 2);
  });

  it('are put back by the reset, and a reset room plays like a new one', () => {
    const s = winch({ load: 10 });
    click(s, 'worm', 8);
    expect(Math.abs(s.jointPosition(joint(s, 'wheel')))).toBeGreaterThan(0.4);
    s.reset();
    expect(s.jointPosition(joint(s, 'wheel'))).toBe(0);
    expect(s.jointPosition(joint(s, 'worm'))).toBe(0);
    click(s, 'worm', 4);
    const fresh = winch({ load: 10 });
    click(fresh, 'worm', 4);
    expect(s.jointPosition(joint(s, 'wheel'))).toBeCloseTo((-2 * Math.PI) / 24, 2);
    expect(fingerprint(s)).toBe(fingerprint(fresh));
  });

  it('check that nothing else turns a worm\'s wheel', () => {
    const desc = build(room((r) => {
      const worm = r.body({ name: 'worm', at: [0, 1.35, 0], mass: 1, parts: [part.worm(0.03, 0.16, 1, { pitch: 0.0314, rot: [0, 0, 90] })] });
      r.hinge(r.room, worm, { at: [0, 1.35, 0], axis: [1, 0, 0], stops: turns(1) });
      const wheel = r.body({ name: 'wheel', at: [0, 1.5, 0], mass: 1, parts: [part.gear(0.12, 0.03, 24, { rot: [90, 0, 0] })] });
      r.hinge(r.room, wheel, { at: [0, 1.5, 0], axis: [0, 0, 1], stops: turns(1) });
      r.goal(() => false);
    }));
    expect(checkRoom(desc)).toEqual(['wheel is clicked round and turned by a worm: a worm holds its wheel, so nothing else may turn it']);
  });
});

describe('racks', () => {
  // A pinion of radius 0.08 about z over a rack on a slide along x, the rack's top face (its pitch line) touching
  // the pinion's pitch circle. Either is clicked, the other follows.
  const R = 0.08, pitch = (2 * Math.PI * R) / 16;
  const rackRoom = (driven: 'pinion' | 'rack') => sim((r) => {
    const pinion = r.body({
      name: 'pinion', at: [0, 1.4, 0], mass: 1, role: 'worked',
      parts: [part.gear(R, 0.03, 16, { rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.02, 0.05, { rot: [90, 0, 0] })],
    });
    r.hinge(r.room, pinion, driven === 'pinion' ? { at: [0, 1.4, 0], axis: [0, 0, 1], stops: turns(1) } : { at: [0, 1.4, 0], axis: [0, 0, 1], friction: 0.1 });
    const bar = r.body({ name: 'rack', at: [0, 1.4 - R - 0.02, 0], mass: 1, parts: [part.rack([0.8, 0.04, 0.03], { pitch })] });
    r.slide(r.room, bar, driven === 'rack'
      ? { at: [0, 1.4 - R - 0.02, 0], axis: [1, 0, 0], stops: [-0.2, -0.1, 0, 0.1, 0.2], start: 2 }
      : { at: [0, 1.4 - R - 0.02, 0], axis: [1, 0, 0], limits: [-0.3, 0.3], friction: 1 });
  });

  it('move by the pinion\'s pitch radius for each radian the pinion turns', () => {
    const s = rackRoom('pinion');
    click(s, 'pinion', 2);
    // Half a turn. Turned about +z, the pinion's lowest teeth move towards +x, and the rack with them.
    expect(s.jointPosition(joint(s, 'rack'))).toBeCloseTo(R * Math.PI, 3);
  });

  it('turn the pinion when the rack is worked', () => {
    const s = rackRoom('rack');
    click(s, 'rack', 1);
    expect(s.jointPosition(joint(s, 'rack'))).toBeCloseTo(0.1, 3);
    expect(s.jointPosition(joint(s, 'pinion'))).toBeCloseTo(0.1 / R, 2);
  });

  it('check that a rack cannot slide off its pinion', () => {
    const desc = build(room((r) => {
      const pinion = r.body({ name: 'pinion', at: [0, 1.4, 0], mass: 1, parts: [part.gear(R, 0.03, 16, { rot: [90, 0, 0] })] });
      r.hinge(r.room, pinion, { at: [0, 1.4, 0], axis: [0, 0, 1], stops: turns(1) });
      const bar = r.body({ name: 'rack', at: [0, 1.4 - R - 0.02, 0], mass: 1, parts: [part.rack([0.8, 0.04, 0.03], { pitch })] });
      r.slide(r.room, bar, { at: [0, 1.4 - R - 0.02, 0], axis: [1, 0, 0], limits: [-0.5, 0.3] });
      r.goal(() => false);
    }));
    expect(checkRoom(desc)).toEqual(['rack can slide off its pinion: give its slide limits that keep its teeth under the pinion']);
  });
});

describe('universal joints', () => {
  // A shaft along x, clicked round 15 degrees at a time, joined at O by a universal joint to a shaft bent `bend`
  // degrees away from it in the floor's plane. The driver's yoke starts in the plane of the two shafts.
  const O: Vec3 = [0, 1.3, 0];
  const joined = (bend: number, driven: 'driver' | 'follower' = 'driver') => sim((r) => {
    const b = deg(bend), axis: Vec3 = [Math.cos(b), 0, -Math.sin(b)];
    const shaft = (name: string, dir: Vec3, ry: number) => r.body({
      name, at: [O[0] + dir[0] * 0.35, O[1], O[2] + dir[2] * 0.35], rot: [0, ry, 0], mass: 1, role: 'worked',
      parts: [part.cylinder(0.02, 0.5, { rot: [0, 0, 90] })],
    });
    const a = shaft('driver', [-1, 0, 0], 0), f = shaft('follower', axis, bend);
    const clicked = { at: O, stops: Array.from({ length: 25 }, (_, i) => deg(15 * i)) };
    const ja = r.hinge(r.room, a, driven === 'driver' ? { ...clicked, axis: [1, 0, 0] } : { at: O, axis: [1, 0, 0], friction: 0.1 });
    const jf = r.hinge(r.room, f, driven === 'follower' ? { ...clicked, axis } : { at: O, axis, friction: 0.1 });
    r.cardan(ja, jf, { at: O });
  });
  // tan psi = tan theta / cos bend, counted through whole turns with the driver.
  const expected = (theta: number, bend: number) => {
    const off = Math.atan2(Math.sin(theta), Math.cos(theta) * Math.cos(deg(bend))) - theta;
    return theta + off - 2 * Math.PI * Math.round(off / (2 * Math.PI));
  };

  it.each([30, 60])('turn the follower so that tan of its angle is tan of the driver\'s over the cosine of %i degrees', (bend) => {
    const s = joined(bend);
    const ja = joint(s, 'driver'), jf = joint(s, 'follower');
    for (const k of [2, 2, 2, 3, 5]) {
      click(s, 'driver', k);
      const theta = s.jointPosition(ja);
      expect(s.jointPosition(jf)).toBeCloseTo(expected(theta, bend), 2);
    }
    // Past half a turn it is still on the curve, and at every quarter turn the two are level.
    expect(s.jointPosition(ja)).toBeCloseTo(deg(210), 2);
    expect(s.jointPosition(jf) - deg(210)).toBeGreaterThan(bend === 60 ? 0.1 : 0.02);
    click(s, 'driver', 4);
    expect(s.jointPosition(jf)).toBeCloseTo(deg(270), 2);
  });

  it('turn the driver back the same way when the follower is worked', () => {
    const s = joined(45, 'follower');
    click(s, 'follower', 4);
    const psi = s.jointPosition(joint(s, 'follower'));
    expect(psi).toBeCloseTo(deg(60), 2);
    // tan of the driver's angle is tan of the follower's times the cosine.
    expect(s.jointPosition(joint(s, 'driver'))).toBeCloseTo(Math.atan(Math.tan(psi) * Math.cos(deg(45))), 2);
  });

  it('check that a universal joint is not bent too far', () => {
    const desc = build(room((r) => {
      const a = r.box({ name: 'a', at: [-0.3, 1.3, 0], size: [0.5, 0.04, 0.04], mass: 1 });
      const b = r.box({ name: 'b', at: [0, 1.3, -0.3], size: [0.04, 0.04, 0.5], mass: 1 });
      const ja = r.hinge(r.room, a, { at: [0, 1.3, 0], axis: [1, 0, 0], stops: [0, 1] });
      const jb = r.hinge(r.room, b, { at: [0, 1.3, 0], axis: [0.3, 0, 1] });
      r.cardan(ja, jb, { name: 'cross', at: [0, 1.3, 0] });
      r.goal(() => false);
    }));
    expect(checkRoom(desc)).toEqual(['universal joint cross bends its shafts 73 degrees, more than 60']);
  });
});

describe('a mixed train', () => {
  // A crank's spur gear turns an equal gear on a shaft about z. A mitre gear on that shaft turns one on a shaft
  // about x, which carries a worm; the worm turns a wheel of 24 teeth about z, and a drum on the wheel winds in a
  // crate. Crank, spur pair, bevel pair, worm, wheel, drum.
  it('passes the crank\'s turns all the way to the drum, at the product of its ratios', () => {
    const Y = 1.3, ZM = -0.3, RM = 0.08, h = 0.03, XW = 0.25, R = 0.12;
    const s = sim((r) => {
      const spur = (name: string, x: number, clicked: boolean, extra: ReturnType<typeof part.box>[]) => {
        const b = r.body({ name, at: [x, Y, 0], mass: 1, role: clicked ? 'worked' : 'cargo', parts: [part.gear(0.1, 0.03, 16, { rot: [90, 0, 0], visualOnly: true }), ...extra] });
        return r.hinge(r.room, b, clicked ? { at: [x, Y, 0], axis: [0, 0, 1], stops: turns(4, 2) } : { at: [x, Y, 0], axis: [0, 0, 1], friction: 0.1 });
      };
      spur('crank', -0.2, true, [part.cylinder(0.03, 0.05, { rot: [90, 0, 0] })]);
      // The first shaft runs back from its spur gear to a mitre gear facing back, its back face RM short of where the
      // shafts meet.
      spur('first', 0, false, [
        part.cylinder(0.015, -(ZM + RM), { at: [0, 0, (ZM + RM) / 2], rot: [90, 0, 0] }),
        part.bevel(RM, h, 16, { at: [0, 0, ZM + RM - h / 2], rot: [-90, 0, 0], visualOnly: true }),
      ]);
      const second = r.body({
        name: 'second', at: [0, Y, ZM], mass: 1,
        parts: [
          part.bevel(RM, h, 16, { at: [RM - h / 2, 0, 0], rot: [0, 0, 90], visualOnly: true }),
          part.cylinder(0.015, 0.4 - RM, { at: [(0.4 + RM) / 2, 0, 0], rot: [0, 0, 90] }),
          part.worm(0.03, 0.16, 1, { at: [XW, 0, 0], rot: [0, 0, 90], pitch: (2 * Math.PI * R) / 24 }),
        ],
      });
      r.hinge(r.room, second, { at: [0, Y, ZM], axis: [1, 0, 0], friction: 0.1 });
      const wheel = r.body({
        name: 'wheel', at: [XW, Y + R + 0.03, ZM], mass: 1,
        parts: [part.gear(R, 0.03, 24, { rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.06, 0.06, { at: [0, 0, -0.08], rot: [90, 0, 0] })],
      });
      const w = r.hinge(r.room, wheel, { at: [XW, Y + R + 0.03, ZM], axis: [0, 0, 1], friction: 0.1 });
      const crate = r.box({ name: 'crate', at: [XW + 0.06, 0.5, ZM - 0.08], size: [0.12, 0.12, 0.12], mass: 2, linearDamping: 1 });
      r.cable({ points: [[r.room, [XW + 0.06, Y + R + 0.03, ZM - 0.08]], [crate, [XW + 0.06, 0.56, ZM - 0.08]]], drum: { joint: w, radius: -0.06 } });
    });
    s.run(1);
    const y = s.position('crate')[1];
    click(s, 'crank', 8);
    const crank = s.jointPosition(joint(s, 'crank'));
    expect(crank).toBeCloseTo(8 * Math.PI, 2);
    // The spur pair turns the first shaft back, the mitre pair (facing back and facing -x) turns the second shaft
    // as the crank, and the worm turns the wheel back by a 24th of that.
    expect(s.jointPosition(joint(s, 'first'))).toBeCloseTo(-crank, 2);
    expect(s.jointPosition(joint(s, 'second'))).toBeCloseTo(crank, 2);
    expect(s.jointPosition(joint(s, 'wheel'))).toBeCloseTo(-crank / 24, 2);
    expect(s.position('crate')[1] - y).toBeCloseTo((0.06 * crank) / 24, 2);
  });
});
