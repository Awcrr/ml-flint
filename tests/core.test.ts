//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Regressions in the game core, each with a small reproducer.

import { beforeAll, describe, expect, it } from 'vitest';
import { checkRoom, defineRoom, describe as build, part, solutionOf, type Builder, type RoomFile } from '../src/core/builder.ts';
import { length, sub, type Vec3 } from '../src/core/math.ts';
import type { PartDef, Physics } from '../src/core/types.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { replay } from '../src/core/replay.ts';

beforeAll(async () => {
  await initPhysics();
});

const room = (build: (r: Builder) => void) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, build,
});
const sim = (b: (r: Builder) => void) => new Sim(build(room(b)));
const jointOf = (s: Sim, body: string) => s.desc.joints.find((j) => j.b === body)!.id;
const work = (s: Sim, handle: string, dir: 1 | -1, n = 1) => {
  for (let i = 0; i < n; i++) { s.click(s.handle(handle).id, dir); s.settle(3); }
};

describe('passive joints', () => {
  it('run free with no friction', () => {
    // A pendulum built horizontal on a hinge with friction 0: it swings down and up the other side.
    const s = sim((r) => {
      const arm = r.body({ name: 'arm', at: [0.3, 1.5, 0], mass: 1, parts: [part.box([0.6, 0.04, 0.04])] });
      r.hinge(r.room, arm, { at: [0, 1.5, 0], axis: [0, 0, 1], friction: 0 });
    });
    const j = s.desc.joints[0].id;
    let low = 0;
    for (let i = 0; i < 90; i++) { s.step(); low = Math.min(low, s.jointPosition(j)); }
    expect(low).toBeLessThan(-2.5);
  });
});

describe('masses', () => {
  const mass = (s: Sim, id: string) => (s as unknown as { bodies: Map<string, { mass(): number }> }).bodies.get(id)!.mass();

  it('come out as asked for a body with hull parts', () => {
    // A keystone: a trapezoid prism, as one hull; and a box with a hull wedge on top, as one body.
    const pts = [-0.09, 0.09].flatMap((z) => [[-0.06, -0.07, z], [0.06, -0.07, z], [0.1, 0.07, z], [-0.1, 0.07, z]] as [number, number, number][]);
    const s = sim((r) => {
      r.body({ name: 'keystone', at: [0, 0.5, 0], mass: 3, parts: [part.hull(pts)] });
      r.body({ name: 'mixed', at: [1, 0.5, 0], mass: 2, parts: [part.box([0.2, 0.1, 0.2]), part.hull(pts, { at: [0, 0.12, 0] })] });
      r.box({ name: 'plain', at: [-1, 0.5, 0], size: [0.1, 0.2, 0.3] });
    });
    expect(mass(s, 'keystone')).toBeCloseTo(3, 3);
    expect(mass(s, 'mixed')).toBeCloseTo(2, 3);
    // A body with no mass given still gets the default density, a light wood's 600 kg per cubic metre.
    expect(mass(s, 'plain')).toBeCloseTo(600 * 0.1 * 0.2 * 0.3, 3);
  });
});

describe('room checks', () => {
  it('report a box with a negative size, which would weigh less than nothing', () => {
    const desc = build(room((r) => {
      r.box({ name: 'flat', at: [0, 0.5, 0], size: [0.2, -0.1, 0.2] });
      r.goal(() => false);
    }));
    expect(checkRoom(desc)).toEqual(['flat has a box part with a size that is not positive']);
  });

  it('report a hull whose points stand so close round a curve that the engine would flatten it', () => {
    // A cam: a sector 3 cm thick, its arc drawn with points every 1.5 degrees (the engine loses 5% of it) or every 2.
    const cam = (step: number) => build(room((r) => {
      const pts: [number, number, number][] = [[0, 0, -0.015], [0, 0, 0.015]];
      for (let a = -15; a <= 45 + 1e-9; a += step) {
        const x = 0.15 * Math.sin((a * Math.PI) / 180), y = 0.15 * Math.cos((a * Math.PI) / 180);
        pts.push([x, y, -0.015], [x, y, 0.015]);
      }
      r.body({ name: 'cam', at: [0, 1, 0], mass: 1, parts: [part.hull(pts)] });
      r.goal(() => false);
    }));
    expect(checkRoom(cam(1.5))).toEqual(['cam has a hull part with points too close together round a curve']);
    expect(checkRoom(cam(2))).toEqual([]);
  });
});

describe('cables', () => {
  it('refuse to let a cable end be set down beyond the cable\'s reach', () => {
    // A load on a slide, its cable up over a pulley and down to a ring on the floor, just long enough; a peg
    // 1.5 m further from the pulley than the ring lies.
    const s = sim((r) => {
      const load = r.box({ name: 'load', at: [-1, 0.2, 0], size: [0.3, 0.4, 0.3], mass: 10 });
      r.slide(r.room, load, { at: [-1, 0.2, 0], axis: [0, 1, 0], limits: [0, 2] });
      const ring = r.body({ name: 'ring', at: [1, 0.05, 0], mass: 5, carry: true, parts: [part.box([0.1, 0.1, 0.1])] });
      r.seat({ name: 'peg', at: [2.5, 0.05, 0], accepts: [ring], attach: 'weld' });
      r.cable({ points: [[load, [-1, 0.4, 0]], [r.room, [-1, 2.8, 0]], [r.room, [1, 2.8, 0]], [ring, [1, 0.1, 0]]] });
    });
    s.run(1);
    s.take('ring');
    expect(s.place([2.5, 0, 0]).ok).toBe(false);
    // Where the cable reaches, it goes down: 30 cm aside, where the cable is 2 cm longer than it was.
    expect(s.place([0.7, 0, 0]).ok).toBe(true);
    s.run(1);
    expect(s.position('load')[1]).toBeCloseTo(0.2, 1);
  });
});

describe('seats', () => {
  it('let go of a piece welded on a piece that is taken', () => {
    // A 30 kg beam on the floor, hinged at one end, with a weld seat for a post; a block welded into a seat at the
    // post's end. Taking the post leaves the block behind; setting the post in the beam must not fling it over.
    const s = sim((r) => {
      const beam = r.body({ name: 'beam', at: [-1.3, 0.1, 0], mass: 30, parts: [part.box([2.6, 0.18, 0.18])] });
      const base = r.box({ at: [0.1, 0.05, 0], size: [0.1, 0.1, 0.4], fixed: true });
      r.hinge(base, beam, { at: [0, 0.1, 0], axis: [0, 0, -1], limits: [-0.05, Math.PI / 2], friction: 2 });
      const post = r.box({ name: 'post', at: [-2.0, 0.051, 1.5], rot: [0, 0, 90], size: [0.1, 1.0, 0.1], mass: 5, carry: true });
      r.seat({ name: 'socket', body: beam, at: [-0.4, 0.19 + 0.5, 0], accepts: [post], attach: 'weld' });
      const block = r.box({ name: 'block', at: [-1, 0.05, 2.5], size: [0.1, 0.1, 0.1], mass: 2, carry: true });
      r.seat({ name: 'end', body: post, at: [-2.6, 0.051, 1.5], rot: [0, 0, 90], accepts: [block], attach: 'weld' });
    });
    s.run(1);
    s.take('block');
    s.place([-2.6, 0, 1.5]);
    s.run(1);
    expect(s.seated('end')).toBe('block');
    s.take('post');
    s.run(0.5);
    const left = s.position('block');
    expect(s.place([-0.4, 0.19, 0]).ok).toBe(true);
    const hinge = s.desc.joints.find((j) => j.b === 'beam')!.id;
    let swing = 0;
    for (let i = 0; i < 60; i++) { s.step(); swing = Math.max(swing, s.jointPosition(hinge)); }
    const moved = s.position('block').map((v, i) => v - left[i]);
    expect(Math.hypot(...moved)).toBeLessThan(0.05);
    expect(swing).toBeLessThan(0.1);
  });

  it('one above another take the piece set down nearer each', () => {
    const s = sim((r) => {
      r.box({ name: 'peg', at: [1, 0.05, 1], size: [0.1, 0.1, 0.1], carry: true });
      r.seat({ name: 'low', at: [0, 1.0, 0] });
      r.seat({ name: 'high', at: [0, 1.4, 0] });
    });
    s.take('peg');
    expect(s.placement([0, 1.42, 0])?.seat).toBe('high');
    expect(s.placement([0, 0.98, 0])?.seat).toBe('low');
  });
});

describe('couplings on a seat', () => {
  // A crank with an arm, to be seated on a hinge seat with its arm level: it swings down on the seat's joint.
  // A nut on a free slide below follows a coupling.
  const room = (o: { driven: boolean }) => sim((r) => {
    r.body({ name: 'crank', at: [-1, 0.1, 1], mass: 1, carry: true, parts: [part.cylinder(0.02, 0.3, { rot: [0, 0, 90] }), part.box([0.04, 0.04, 0.3], { at: [0, 0, 0.15] })] });
    r.seat({ name: 'bearing', at: [0, 1.5, 0], attach: 'hinge', axis: [1, 0, 0] });
    const nut = r.box({ name: 'nut', at: [0, 0.5, 0], size: [0.1, 0.1, 0.1], mass: 1 });
    const slide = r.slide(r.room, nut, { at: [0, 0.5, 0], axis: [1, 0, 0] });
    const seat = { id: 'seat:bearing', body: 'crank' };
    if (o.driven) r.couple(seat, slide, 0.1);
    else {
      const wheel = r.box({ name: 'wheel', at: [1, 1, 0], size: [0.3, 0.04, 0.04], mass: 0.5 });
      const w = r.hinge(r.room, wheel, { at: [1, 1, 0], axis: [0, 0, 1], stops: [0, Math.PI / 2, Math.PI], start: 0 });
      r.couple(w, slide, 0.1, 0, { clutch: { joint: seat, engaged: 0 } });
    }
  });

  it('let the follower run free while the seat is empty, and drive it once a piece is in', () => {
    const s = room({ driven: true });
    s.run(0.5);
    expect(Math.abs(s.position('nut')[0])).toBeLessThan(0.005);
    s.take('crank');
    s.place([0, 1.5, 0]);
    s.run(1.5);
    // The arm swings down a quarter turn, and the nut slides a tenth of that.
    expect(Math.abs(s.position('nut')[0])).toBeGreaterThan(0.1);
  });

  it('hold a clutch keyed on the seat out while the seat is empty', () => {
    const s = room({ driven: false });
    s.click(s.handle('wheel').id, 1);
    s.settle(3);
    expect(Math.abs(s.position('nut')[0])).toBeLessThan(0.005);
    s.take('crank');
    s.place([0, 1.5, 0]);
    s.settle(3);
    s.click(s.handle('wheel').id, 1);
    s.settle(3);
    expect(s.position('nut')[0]).toBeCloseTo(0.1 * Math.PI / 2, 2);
  });
});

describe('nudges', () => {
  const dirs: [number, number, number][] = [[0.02, 0, 0], [-0.02, 0, 0], [0, 0, 0.02], [0, 0, -0.02]];
  const moved = (a: number[], b: number[]) => Math.hypot(b[0] - a[0], b[2] - a[2]);

  it('do not slide a piece out from under a load, but do slide the load', () => {
    const stack = () => {
      const s = sim((r) => {
        r.box({ name: 'table', at: [0, 0.4, 0], size: [1.6, 0.8, 0.8], fixed: true, friction: 1 });
        r.box({ name: 'lower', at: [0, 0.83, 0], size: [0.6, 0.06, 0.2], mass: 3, carry: true, friction: 1 });
        r.box({ name: 'upper', at: [0, 0.89, 0], size: [0.6, 0.06, 0.2], mass: 3, carry: true, friction: 1 });
      });
      s.run(1);
      return s;
    };
    for (const by of dirs) {
      const s = stack();
      const at = s.position('lower');
      expect(s.nudge('lower', by).ok).toBe(false);
      s.run(0.5);
      expect(moved(at, s.position('lower'))).toBeLessThan(0.002);
      const t = stack();
      const up = t.position('upper');
      expect(t.nudge('upper', by).ok).toBe(true);
      t.run(0.5);
      expect(moved(up, t.position('upper'))).toBeGreaterThan(0.015);
    }
  });

  it('judge what a piece touches alike every way', () => {
    // A box with a lintel 2 mm over it and a wall against its +x side: it goes 2 cm every way but into the wall.
    for (const by of dirs) {
      const s = sim((r) => {
        r.box({ name: 'table', at: [0, 0.4, 0], size: [1.6, 0.8, 0.8], fixed: true, friction: 1 });
        r.box({ name: 'box', at: [0, 0.83, 0], size: [0.2, 0.06, 0.2], mass: 3, carry: true, friction: 1 });
        r.box({ name: 'lintel', at: [0, 0.882, 0], size: [0.6, 0.04, 0.6], fixed: true });
        r.box({ name: 'wall', at: [0.15, 0.9, 0], size: [0.1, 0.2, 0.6], fixed: true });
      });
      s.run(1);
      const at = s.position('box');
      expect(s.nudge('box', by).ok).toBe(by[0] <= 0);
      s.run(0.5);
      expect(moved(at, s.position('box'))).toBeCloseTo(by[0] <= 0 ? 0.018 : 0, 3);
    }
  });
});

describe('replays', () => {
  it('put a piece on top of a tall body whose origin is at its foot', () => {
    // A trestle 1.4 m to its top on four legs, its origin on the floor between them, and an urn to set on it.
    const s = sim((r) => {
      r.body({
        name: 'trestle', at: [0, 0.002, 0], mass: 20,
        parts: [part.box([0.5, 0.04, 0.4], { at: [0, 1.38, 0] }), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => part.box([0.04, 1.36, 0.04], { at: [x * 0.22, 0.68, z * 0.17] })))],
      });
      r.cylinder({ name: 'urn', at: [1.5, 0.15, 1], radius: 0.1, height: 0.3, mass: 2, carry: true });
    });
    s.run(0.5);
    replay(s, [{ take: 'urn' }, { put: 'urn', on: 'trestle' }]);
    expect(s.position('urn')[1]).toBeCloseTo(1.4 + 0.15, 1);
  });
});

// The cable solver, held to what it must do: each test is one problem it must solve.
const cableSim = (b: (r: Builder) => void, size: [number, number, number] = [6, 3.5, 6], physics?: Partial<Physics>) => new Sim(build(defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size,
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, physics, build: (r) => { b(r); r.goal(() => false); },
})));
/** How much longer a cable's path is than the cable: positive when it stretches. */
const stretch = (s: Sim, cable: string, wound = 0) => {
  const c = s.desc.cables.find((x) => x.id === cable)!;
  const p = s.cablePath(cable);
  let path = 0;
  for (let i = 1; i < p.length; i++) path += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]);
  return path - (c.length - wound);
};
const drumJoint = (s: Sim) => s.desc.joints.find((j) => j.b === 'drum')!.id;

describe('the cable solve', () => {
  it('let a light drum wind a load within its strength', () => {
    // A 1.5 kg drum of radius 0.1, its motor good for 22 kg, winds a 15 kg load six quarter turns.
    const s = cableSim((r) => {
      const frame = r.box({ at: [-1, 1, 0], size: [0.1, 0.3, 0.3], fixed: true });
      const drum = r.body({ name: 'drum', at: [-1, 1, 0.25], mass: 1.5, parts: [part.cylinder(0.1, 0.05, { rot: [90, 0, 0] })] });
      const winch = r.hinge(frame, drum, { at: [-1, 1, 0.25], axis: [0, 0, 1], stops: Array.from({ length: 21 }, (_, i) => (i * Math.PI) / 2), stiffness: 300, damping: 60, maxForce: 22 * 9.81 * 0.1 });
      const load = r.box({ name: 'load', at: [0, 0.1, 0.25], size: [0.2, 0.2, 0.2], mass: 15 });
      r.cable({ points: [[r.room, [-1.1, 1, 0.25]], [r.room, [-1.1, 3.2, 0.25]], [r.room, [0, 3.2, 0.25]], [load, [0, 0.2, 0.25]]], drum: { joint: winch, radius: 0.1 } });
    });
    s.run(1);
    for (let i = 0; i < 6; i++) { s.click(s.handle('drum').id, 1); s.settle(4); }
    expect(s.position('load')[1] - 0.1).toBeGreaterThan(0.9); // 0.942 wound in
  });

  it('keep their length when the load hangs on the tied body through a joint', () => {
    // A 60 kg block on a guide, the cable tied to a 2 kg hook welded on top of it.
    const s = cableSim((r) => {
      const frame = r.box({ at: [-1, 1, 0], size: [0.1, 0.3, 0.3], fixed: true });
      const drum = r.body({ name: 'drum', at: [-1, 1, 0.25], mass: 2, parts: [part.cylinder(0.1, 0.2, { rot: [90, 0, 0] })] });
      const winch = r.hinge(frame, drum, { at: [-1, 1, 0.25], axis: [0, 0, 1], stops: Array.from({ length: 9 }, (_, i) => (i * Math.PI) / 2), maxForce: 2000, stiffness: 5000, damping: 500 });
      const block = r.box({ name: 'load', at: [0.5, 1.0, 0.25], size: [0.3, 0.3, 0.3], mass: 60 });
      r.slide(r.room, block, { at: [0.5, 1.0, 0.25], axis: [0, 1, 0], friction: 1 });
      const hook = r.box({ name: 'hook', at: [0.5, 1.2, 0.25], size: [0.05, 0.05, 0.05], mass: 2 });
      r.weld(block, hook);
      r.cable({ name: 'line', points: [[r.room, [-1, 1.1, 0.25]], [r.room, [-1, 2.8, 0.25]], [r.room, [0.5, 2.8, 0.25]], [hook, [0.5, 1.2, 0.25]]], drum: { joint: winch, radius: 0.1 } });
    });
    s.run(3);
    expect(Math.abs(stretch(s, 'line', 0.1 * s.jointPosition(drumJoint(s))))).toBeLessThan(0.01);
    // And winding it in lifts the load by what is wound in.
    const y0 = s.position('load')[1];
    for (let i = 0; i < 4; i++) { s.click(s.handle('drum').id, 1); s.settle(4); }
    expect(s.position('load')[1] - y0).toBeCloseTo(0.1 * 2 * Math.PI, 1);
  });

  it('leave a body friction holds where it is under a steady pull', () => {
    // A 20 kg box held by 118 N of slide friction, pulled by a 6 kg weight (59 N) hung over a fixed point.
    const s = cableSim((r) => {
      const box = r.box({ name: 'box', at: [0, 0.3, 0], size: [0.5, 0.5, 0.5], mass: 20 });
      r.slide(r.room, box, { at: [0, 0.3, 0], axis: [1, 0, 0], limits: [-1, 1], friction: 1e6, maxForce: 118 });
      const weight = r.box({ name: 'weight', at: [2, 0.15, 0], size: [0.15, 0.15, 0.15], mass: 6 });
      r.cable({ points: [[box, [0.25, 0.3, 0]], [r.room, [2, 0.3, 0]], [weight, [2, 0.225, 0]]] });
    });
    s.run(10);
    expect(Math.abs(s.position('box')[0])).toBeLessThan(0.005);
  });

  it('leave a body friction holds where it is under a light pull, however many substeps the room asks for', () => {
    // The same box pulled by a 1 kg weight (10 N), with the engine at 32 substeps a step, in each of which the slide's
    // friction holds a thirty-second of its 118 N. Taken as an eighth, as at the default eight, it would let the pull
    // in at once and kick the box along.
    const s = cableSim((r) => {
      const box = r.box({ name: 'box', at: [0, 0.3, 0], size: [0.5, 0.5, 0.5], mass: 20 });
      r.slide(r.room, box, { at: [0, 0.3, 0], axis: [1, 0, 0], limits: [-1, 1], friction: 1e6, maxForce: 118 });
      const weight = r.box({ name: 'weight', at: [2, 0.15, 0], size: [0.15, 0.15, 0.15], mass: 1 });
      r.cable({ points: [[box, [0.25, 0.3, 0]], [r.room, [2, 0.3, 0]], [weight, [2, 0.225, 0]]] });
    }, undefined, { solverIterations: 32 });
    s.run(10);
    expect(Math.abs(s.position('box')[0])).toBeLessThan(0.0005);
  });

  it('let a drum stalled against a jammed load come to rest', () => {
    // A light drum with a soft, weak motor hauls a load up against its guide's top stop and is clicked on.
    const s = cableSim((r) => {
      const frame = r.box({ at: [-1, 0.5, 0], size: [0.1, 0.3, 0.3], fixed: true });
      const drum = r.body({ name: 'drum', at: [-1, 0.5, 0.25], mass: 1, parts: [part.cylinder(0.05, 0.16, { rot: [90, 0, 0] })] });
      const winch = r.hinge(frame, drum, { at: [-1, 0.5, 0.25], axis: [0, 0, 1], stops: Array.from({ length: 41 }, (_, i) => i * 0.26), stiffness: 10, damping: 0.3, maxForce: 0.6 });
      const load = r.box({ name: 'load', at: [0.5, 1.0, 0.25], size: [0.2, 0.2, 0.2], mass: 0.5 });
      r.slide(r.room, load, { at: [0.5, 1.0, 0.25], axis: [0, 1, 0], limits: [-0.5, 0.05], friction: 0.5 });
      r.cable({ points: [[r.room, [-1.05, 0.5, 0.25]], [r.room, [-1.05, 2.8, 0.25]], [r.room, [0.5, 2.8, 0.25]], [load, [0.5, 1.1, 0.25]]], drum: { joint: winch, radius: 0.05 } });
    });
    s.run(1);
    for (let i = 0; i < 8; i++) { s.click(s.handle('drum').id, 1); s.run(0.3); }
    expect(s.position('load')[1]).toBeGreaterThan(1.04);
    s.run(2);
    for (let i = 0; i < 60; i++) { s.step(); expect(s.atRest()).toBe(true); }
  });

  it('share a body between two cables, so it rises level', () => {
    // A 1 kg bar with 10 kg welded under it, hung by a cable at each end from two winches wound together.
    const s = cableSim((r) => {
      const frame = r.box({ at: [0, 0.5, -1], size: [0.3, 0.3, 0.1], fixed: true });
      const winch = (name: string, x: number) => {
        const drum = r.body({ name, at: [x, 0.5, -0.8], mass: 1, parts: [part.cylinder(0.1, 0.2, { rot: [90, 0, 0] })] });
        return r.hinge(frame, drum, { at: [x, 0.5, -0.8], axis: [0, 0, 1], stops: Array.from({ length: 9 }, (_, i) => (i * Math.PI) / 2), maxForce: 200 });
      };
      const left = winch('left winch', 0), right = winch('right winch', 0.6);
      const bar = r.box({ name: 'bar', at: [0, 1.2, 0], size: [1.2, 0.06, 0.1], mass: 1 });
      r.weld(bar, r.box({ at: [0, 1.0, 0], size: [0.2, 0.2, 0.2], mass: 10 }));
      r.cable({ points: [[r.room, [0, 0.6, -0.8]], [r.room, [0, 3.0, -0.8]], [r.room, [-0.55, 3.0, 0]], [bar, [-0.55, 1.23, 0]]], drum: { joint: left, radius: 0.1 } });
      r.cable({ points: [[r.room, [0.6, 0.6, -0.8]], [r.room, [0.6, 3.0, -0.8]], [r.room, [0.55, 3.0, 0]], [bar, [0.55, 1.23, 0]]], drum: { joint: right, radius: 0.1 } });
    });
    const tilt = () => { const q = s.rotation('bar'); return (Math.abs(Math.asin(Math.max(-1, Math.min(1, 2 * (q[0] * q[1] + q[3] * q[2]))))) * 180) / Math.PI; };
    s.run(2);
    expect(tilt()).toBeLessThan(1);
    for (let i = 0; i < 4; i++) { s.click(s.handle('left winch').id, 1); s.click(s.handle('right winch').id, 1); s.settle(4); }
    expect(s.position('bar')[1]).toBeGreaterThan(1.6);
    expect(tilt()).toBeLessThan(1);
  });

  it('draw a piece set down beyond their reach back in, not fling it', () => {
    // A 1 m cable from a post top to a 2 kg weight; the weight is set down on the floor 2 m beyond its reach.
    const s = cableSim((r) => {
      r.box({ at: [0, 0.6, 0], size: [0.1, 1.2, 0.1], fixed: true });
      r.box({ name: 'weight', at: [0.4, 0.1, 0], size: [0.2, 0.2, 0.2], mass: 2, carry: true });
      r.cable({ points: [[r.room, [0.05, 1.2, 0]], [{ id: 'weight' }, [0.4, 0.2, 0]]], length: 1.06 });
    }, [8, 3, 6]);
    s.run(1);
    s.take('weight');
    if (!s.place([2.9, 0, 0]).ok) return; // refused outright: nothing to fling
    let peak = 0, last = s.position('weight');
    for (let k = 0; k < 180; k++) {
      s.step();
      const p = s.position('weight');
      peak = Math.max(peak, Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]) / (1 / 60));
      last = p;
    }
    expect(peak).toBeLessThan(2);
    expect(Math.hypot(last[0] - 0.05, last[1] - 1.2)).toBeLessThan(1.1);
  });
});

describe('ratchets', () => {
  // A crank drives a 5 kg block up a slide through a clutch; a pawl ratchets the slide.
  const lift = () => sim((r) => {
    const crank = r.body({ name: 'crank', at: [-1, 1, 0], mass: 0.5, parts: [part.cylinder(0.05, 0.05, { rot: [90, 0, 0] })] });
    const c = r.hinge(r.room, crank, { at: [-1, 1, 0], axis: [0, 0, 1], stops: Array.from({ length: 21 }, (_, i) => (i - 10) * 0.5), start: 10 });
    const clutch = r.body({ name: 'clutch', at: [-1, 0.4, 0], mass: 0.2, parts: [part.cylinder(0.04, 0.04, { rot: [90, 0, 0] })] });
    const k = r.hinge(r.room, clutch, { at: [-1, 0.4, 0], axis: [0, 0, 1], stops: [0, 0.4], start: 0 });
    const pawl = r.body({ name: 'pawl', at: [0.5, 0.4, 0], mass: 0.2, parts: [part.cylinder(0.04, 0.04, { rot: [90, 0, 0] })] });
    const p = r.hinge(r.room, pawl, { at: [0.5, 0.4, 0], axis: [0, 0, 1], stops: [0, 0.4], start: 0 });
    const block = r.box({ name: 'block', at: [0, 0.3, 0], size: [0.3, 0.3, 0.3], mass: 5 });
    const sl = r.slide(r.room, block, { at: [0, 0.3, 0], axis: [0, 1, 0], limits: [0, 1], friction: 50, stiffness: 20000, damping: 3000, maxForce: 400, ratchet: { dir: 1, pawl: p, engaged: 1 } });
    r.couple(c, sl, 0.1, 0, { clutch: { joint: k, engaged: 1 } });
  });

  it('hold where a coupling left the joint, not where it was before the coupling took it back', () => {
    const s = lift();
    s.run(0.5);
    work(s, 'clutch', 1); work(s, 'crank', 1, 6); work(s, 'pawl', 1); work(s, 'clutch', -1);
    expect(s.jointPosition(jointOf(s, 'block'))).toBeCloseTo(0.3, 1);
    work(s, 'clutch', 1); work(s, 'crank', -1, 6);
    expect(s.jointPosition(jointOf(s, 'block'))).toBeLessThan(0.02);
    work(s, 'clutch', -1); s.run(1);
    expect(s.jointPosition(jointOf(s, 'block'))).toBeLessThan(0.02);
  });

  it('come to rest under a light load instead of catching and slipping over and over', () => {
    // A block on a ratcheted slide, pulled back by a spring with less than half a millimetre's worth of the
    // ratchet's stiffness.
    for (const pull of [5, 8, 9.5]) {
      const s = sim((r) => {
        const base = r.box({ at: [0, 0.5, 0], size: [2, 0.1, 0.2], fixed: true });
        const block = r.body({ name: 'block', at: [0, 0.7, 0], mass: 4, parts: [part.box([0.2, 0.2, 0.2])] });
        r.slide(base, block, { at: [0, 0.7, 0], axis: [1, 0, 0], friction: 40, ratchet: { dir: 1 }, stiffness: 20000, damping: 1000 });
        r.spring(r.room, block, { anchorA: [-1, 0.7, 0], anchorB: [0, 0.7, 0], stiffness: 100, rest: 1 - pull / 100 });
      });
      s.run(2);
      const x0 = s.position('block')[0];
      let moved = 0;
      for (let i = 0; i < 60; i++) { s.step(); moved = Math.max(moved, Math.abs(s.position('block')[0] - x0)); }
      expect(moved).toBeLessThan(0.00005);
    }
  });
});

describe('slides', () => {
  // A clicked slide whose body's only solid part sits away from the slide's line.
  const offset = (axis: [number, number, number], core: [number, number, number]) => sim((r) => {
    const b = r.body({ name: 'b', at: [0, 1.5, 0], mass: 0.4, parts: [part.box([0.04, 0.04, 0.03], { at: core })] });
    r.slide(r.room, b, { at: [0, 1.5, 0], axis, stops: [-0.1, 0, 0.1], start: 1, stiffness: 2500, damping: 400, maxForce: 200 });
  });

  it('hold a body whose centre of mass is off the slide line, and take it to a clicked stop', () => {
    for (const [axis, core] of [[[0, 1, 0], [0, 0, -0.18]], [[0, 1, 0], [0.18, 0, 0]], [[0.906, -0.424, 0], [0, 0, -0.18]]] as const) {
      const s = offset([...axis], [...core]);
      const j = jointOf(s, 'b');
      s.run(1);
      expect(Math.abs(s.jointPosition(j))).toBeLessThan(0.003);
      s.click(s.handle('b').id, 1); s.run(1.5);
      expect(s.jointPosition(j)).toBeCloseTo(0.1, 2);
    }
  });

  it('still measure and stop where the room put them', () => {
    // A slide anchored well off the body: its stops and limits still count from where it was built.
    const s = sim((r) => {
      const b = r.body({ name: 'b', at: [0, 1.5, 0], mass: 0.6, parts: [part.box([0.04, 0.04, 0.04], { at: [0, 0, 0.5] })] });
      r.slide(r.room, b, { at: [0, 1.5, 0], axis: [0, -1, 0], stops: [0, 0.065], start: 0, stiffness: 2500, damping: 500, maxForce: 200 });
      const c = r.box({ name: 'c', at: [1, 1.5, 0], size: [0.1, 0.1, 0.1], mass: 1 });
      r.slide(r.room, c, { at: [1.3, 1.5, 0.2], axis: [0, 1, 0], limits: [-0.2, 0.1], friction: 1 });
    });
    s.run(1);
    expect(Math.abs(s.jointPosition(jointOf(s, 'b')))).toBeLessThan(0.003);
    s.click(s.handle('b').id, 1); s.settle(3);
    expect(s.jointPosition(jointOf(s, 'b'))).toBeCloseTo(0.065, 2);
    expect(s.position('b')[1]).toBeCloseTo(1.5 - 0.065, 2);
    expect(s.jointPosition(jointOf(s, 'c'))).toBeCloseTo(-0.2, 2);
    expect(s.position('c')[1]).toBeCloseTo(1.3, 2);
  });
});

describe('hinge limits', () => {
  // The engine measures a hinge's angle within one turn, so limits a turn or more apart are held by the core.
  it('hold a clicked hinge at limits a turn or more apart', () => {
    for (const lim of [6.5, 8]) {
      const s = sim((r) => {
        const b = r.body({ name: 'wheel', at: [0, 1.5, 0], mass: 2, parts: [part.cylinder(0.1, 0.05, { rot: [90, 0, 0] })] });
        r.hinge(r.room, b, { at: [0, 1.5, 0], axis: [0, 0, 1], stops: [0, 10], start: 0, limits: [-0.5, lim] });
      });
      s.click(s.handle('wheel').id, 1); s.run(6);
      expect(s.jointPosition(jointOf(s, 'wheel'))).toBeCloseTo(lim, 1);
    }
  });

  it('stop a free arm swinging round past such a limit', () => {
    // A heavy arm built pointing nearly straight up falls over and swings round through the bottom; its limit is
    // 4 rad round, past the bottom, and 7 rad from its other limit.
    const s = sim((r) => {
      const arm = r.body({ name: 'arm', at: [0, 1.5, 0], mass: 1, parts: [part.box([0.06, 0.06, 0.06], { at: [-0.05, 0.3, 0] }), part.box([0.02, 0.3, 0.02], { at: [0, 0.15, 0] })] });
      r.hinge(r.room, arm, { at: [0, 1.5, 0], axis: [0, 0, 1], limits: [-3, 4], friction: 0.05 });
    });
    let most = 0;
    for (let i = 0; i < 240; i++) { s.step(); most = Math.max(most, s.jointPosition(jointOf(s, 'arm'))); }
    expect(most).toBeGreaterThan(3.8);
    expect(most).toBeLessThan(4.15);
  });

  it('hold a clicked drum at its end stop a turn and a half round, and refuse to wind it on', () => {
    // A drum of radius 0.1 winds a 5 kg load up to its last stop, 3 pi round.
    const s = cableSim((r) => {
      const frame = r.box({ at: [-1, 1, 0], size: [0.1, 0.3, 0.3], fixed: true });
      const drum = r.body({ name: 'drum', at: [-1, 1, 0.25], mass: 3, parts: [part.cylinder(0.1, 0.05, { rot: [90, 0, 0] })] });
      const winch = r.hinge(frame, drum, { at: [-1, 1, 0.25], axis: [0, 0, 1], stops: Array.from({ length: 7 }, (_, i) => (i * Math.PI) / 2), maxForce: 30 });
      const load = r.box({ name: 'load', at: [0, 0.1, 0.25], size: [0.2, 0.2, 0.2], mass: 5 });
      r.cable({ points: [[r.room, [-1.1, 1, 0.25]], [r.room, [-1.1, 3.2, 0.25]], [r.room, [0, 3.2, 0.25]], [load, [0, 0.2, 0.25]]], drum: { joint: winch, radius: 0.1 } });
    });
    s.run(1);
    for (let i = 0; i < 6; i++) { s.click(s.handle('drum').id, 1); s.settle(4); }
    expect(s.click(s.handle('drum').id, 1).ok).toBe(false);
    s.run(2);
    expect(s.jointPosition(jointOf(s, 'drum'))).toBeCloseTo(3 * Math.PI, 1);
    expect(s.position('load')[1] - 0.1).toBeCloseTo(0.3 * Math.PI, 1);
  });

  it('keep a follower inside such limits', () => {
    const s = sim((r) => {
      const crank = r.body({ name: 'crank', at: [0, 1, 0], mass: 0.5, parts: [part.box([0.3, 0.04, 0.04])] });
      const c = r.hinge(r.room, crank, { at: [0, 1, 0], axis: [0, 0, 1], stops: Array.from({ length: 9 }, (_, i) => (i * Math.PI) / 2), start: 0 });
      const wheel = r.body({ name: 'wheel', at: [0.8, 1, 0], mass: 0.5, parts: [part.box([0.3, 0.04, 0.04])] });
      const w = r.hinge(r.room, wheel, { at: [0.8, 1, 0], axis: [0, 0, 1], limits: [-3, 8], friction: 0.5 });
      r.couple(c, w, 1);
    });
    for (let i = 0; i < 4; i++) { s.click(s.handle('crank').id, 1, 2); s.settle(3); }
    expect(s.jointPosition(jointOf(s, 'crank'))).toBeCloseTo(4 * Math.PI, 1);
    expect(s.jointPosition(jointOf(s, 'wheel'))).toBeCloseTo(8, 1);
  });
});

describe('welds made when the room is built', () => {
  // A hinged tray with a counterweight behind the hinge, and a ball resting on the tray in front: the counterweight
  // outweighs the ball, so the tray stays on its stop.
  const tray = (welded: boolean) => sim((r) => {
    const plate = part.box([0.3, 0.02, 0.2], { at: [0, 0, 0.1] });
    if (welded) {
      const t = r.body({ name: 'tray', at: [0, 1, 0], mass: 0.5, parts: [plate] });
      r.hinge(r.room, t, { at: [0, 1, 0], axis: [1, 0, 0], limits: [0, 0.6], friction: 0.25 });
      r.weld(t, r.box({ name: 'cw', at: [0, 1, -0.1], size: [0.24, 0.1, 0.1], mass: 1 }));
    } else {
      const t = r.body({ name: 'tray', at: [0, 1, 0], mass: 1.5, parts: [plate, part.box([0.24, 0.1, 0.1], { at: [0, 0, -0.1] })] });
      r.hinge(r.room, t, { at: [0, 1, 0], axis: [1, 0, 0], limits: [0, 0.6], friction: 0.25 });
    }
    r.ball({ name: 'ball', at: [0, 1.051, 0.1], radius: 0.04, mass: 0.4 });
  });

  it('hold a welded counterweight as firmly as one built into the body', () => {
    for (const welded of [true, false]) {
      const s = tray(welded);
      let most = 0;
      for (let k = 0; k < 120; k++) { s.step(); most = Math.max(most, s.jointPosition(jointOf(s, 'tray'))); }
      expect(most).toBeLessThan(0.02);
    }
  });

  it('let a clicked hinge turn an arm carrying a heavy welded weight', () => {
    const s = sim((r) => {
      const post = r.box({ at: [0, 0.5, 0], size: [0.1, 1, 0.1], fixed: true });
      const arm = r.body({ name: 'arm', at: [0.1, 1.2, 0], mass: 1, parts: [part.box([0.04, 0.06, 1.2], { at: [0, 0, 0.3] })] });
      r.weld(arm, r.body({ at: [0.1, 1.2, -0.27], mass: 20, parts: [part.cylinder(0.08, 0.1, { rot: [0, 0, 90] })] }));
      r.hinge(post, arm, { at: [0.1, 1.2, 0], axis: [-1, 0, 0], stops: [0, 0.26, 0.52], start: 0, stiffness: 150, damping: 110, maxForce: 30 });
      const load = r.box({ at: [0.2, 1.2, 1.1], size: [0.1, 0.1, 0.1], mass: 5 });
      r.hinge(arm, load, { at: [0.2, 1.2, 1.1], axis: [1, 0, 0], friction: 0.1 });
    });
    s.run(0.5);
    s.click(s.handle('arm').id, 1);
    s.run(1.5);
    expect(s.jointPosition(jointOf(s, 'arm'))).toBeGreaterThan(0.2);
  });

  it('still answer for the welded body by name: its pose, its outline, and handles and joints on it', () => {
    // A beam on a clicked hinge with a block welded at its end and a second block welded to that one, and a flap
    // hinged to the end block, worked by a handle on the end block.
    let there!: ReturnType<Builder['outline']>;
    const s = sim((r) => {
      const beam = r.body({ name: 'beam', at: [0, 1.5, 0], mass: 1, parts: [part.box([1, 0.05, 0.05], { at: [0.5, 0, 0] })] });
      r.hinge(r.room, beam, { at: [0, 1.5, 0], axis: [0, 0, 1], stops: [0, 0.4], start: 0, stiffness: 600, damping: 100 });
      const end = r.box({ name: 'end', at: [1, 1.5, 0], rot: [0, 30, 0], size: [0.1, 0.1, 0.1], mass: 0.5 });
      r.weld(beam, end);
      r.weld(end, r.box({ name: 'tip', at: [1, 1.6, 0], size: [0.05, 0.1, 0.05], mass: 0.2 }));
      const flap = r.box({ name: 'flap', at: [1, 1.5, 0.1], size: [0.1, 0.1, 0.02], mass: 0.1 });
      const j = r.hinge(end, flap, { at: [1, 1.55, 0.1], axis: [1, 0, 0], stops: [0, 0.5], start: 0, handle: false });
      r.handle(end, j, { name: 'flap', sign: 1, at: [0, 0.05, 0] });
      there = r.outline(end, { at: [Math.cos(0.4), 1.5 + Math.sin(0.4), 0], angle: 180 });
    });
    s.click(s.handle('beam').id, 1); s.settle(3);
    s.click(s.handle('flap').id, 1); s.settle(3);
    const a = s.jointPosition(jointOf(s, 'beam'));
    expect(a).toBeCloseTo(0.4, 1);
    const end = s.position('end'), tip = s.position('tip');
    expect(end[0]).toBeCloseTo(Math.cos(a), 2);
    expect(end[1]).toBeCloseTo(1.5 + Math.sin(a), 2);
    expect(tip[0]).toBeCloseTo(Math.cos(a) - 0.1 * Math.sin(a), 2);
    expect(tip[1]).toBeCloseTo(1.5 + Math.sin(a) + 0.1 * Math.cos(a), 2);
    expect(s.jointPosition(jointOf(s, 'flap'))).toBeGreaterThan(0.35);
    expect(s.handlesOn('end')).toHaveLength(1);
    expect(there(s)).toBe(true);
  });

  it('let a cable tied to the welded body wind up the pair as one', () => {
    // A light hook welded on top of a 30 kg load, the cable tied to the hook: the load comes up what the drum
    // winds in, and the cable keeps its length.
    const s = cableSim((r) => {
      const frame = r.box({ at: [-1, 1, 0], size: [0.1, 0.3, 0.3], fixed: true });
      const drum = r.body({ name: 'drum', at: [-1, 1, 0.25], mass: 3, parts: [part.cylinder(0.1, 0.05, { rot: [90, 0, 0] })] });
      const winch = r.hinge(frame, drum, { at: [-1, 1, 0.25], axis: [0, 0, 1], stops: Array.from({ length: 5 }, (_, i) => (i * Math.PI) / 2), maxForce: 60, stiffness: 2000, damping: 200 });
      const load = r.box({ name: 'load', at: [0, 0.15, 0.25], size: [0.3, 0.3, 0.3], mass: 30 });
      const hook = r.box({ name: 'hook', at: [0, 0.35, 0.25], size: [0.05, 0.1, 0.05], mass: 0.3 });
      r.weld(load, hook);
      r.cable({ name: 'line', points: [[r.room, [-1.1, 1, 0.25]], [r.room, [-1.1, 3.2, 0.25]], [r.room, [0, 3.2, 0.25]], [hook, [0, 0.4, 0.25]]], drum: { joint: winch, radius: 0.1 } });
    });
    s.run(1);
    const y0 = s.position('load')[1];
    for (let i = 0; i < 4; i++) { s.click(s.handle('drum').id, 1); s.settle(4); }
    expect(s.position('load')[1] - y0).toBeCloseTo(0.2 * Math.PI, 1);
    expect(s.position('hook')[1] - s.position('load')[1]).toBeCloseTo(0.2, 3);
    expect(Math.abs(stretch(s, 'line', 0.1 * s.jointPosition(drumJoint(s))))).toBeLessThan(0.005);
  });

  it('leave a carryable piece welded with a joint, so it can still be taken', () => {
    const s = sim((r) => {
      const base = r.box({ name: 'base', at: [0, 0.05, 0], size: [0.3, 0.1, 0.3], mass: 2 });
      r.weld(base, r.box({ name: 'peg', at: [0, 0.15, 0], size: [0.05, 0.1, 0.05], mass: 0.1, carry: true }));
    });
    s.run(0.5);
    expect(s.take('peg').ok).toBe(true);
  });
});

describe('a ratchet whose pawl is a seat', () => {
  // A loaded arm ratcheted by a pin that turns in a seat: until a pin is put in the seat there is no pawl.
  const arm = () => sim((r) => {
    const post = r.box({ at: [0, 0.5, 0], size: [0.1, 1, 0.1], fixed: true });
    const a = r.body({ name: 'arm', at: [0.3, 1.05, 0], mass: 2, parts: [part.box([0.6, 0.05, 0.05])] });
    r.hinge(post, a, { at: [0, 1.05, 0], axis: [0, 0, 1], limits: [-1.2, 1.2], ratchet: { dir: 1, pawl: { id: 'seat:socket', body: 'pin' }, engaged: 0 } });
    r.box({ name: 'pin', at: [-1, 0.05, 1], size: [0.04, 0.1, 0.04], carry: true });
    r.seat({ name: 'socket', body: post, at: [0, 1.2, 0.08], attach: 'hinge', axis: [0, 0, 1] });
  });

  it('is out while the seat is empty, and in once a piece is seated', () => {
    const empty = arm();
    empty.run(2);
    expect(empty.jointPosition(jointOf(empty, 'arm'))).toBeLessThan(-0.8);
    const s = arm();
    expect(s.take('pin').ok).toBe(true);
    expect(s.place([0, 1.15, 0.08]).ok).toBe(true);
    s.run(2);
    expect(s.seated('socket')).toBe('pin');
    expect(s.jointPosition(jointOf(s, 'arm'))).toBeGreaterThan(-0.08);
  });
});

describe('outlines', () => {
  // A body standing fixed where it is built, turned by `rot`, judged against an outline on the same spot unturned.
  const inside = (parts: PartDef[], rot: Vec3, angle = 6) => {
    let check!: ReturnType<Builder['outline']>;
    const s = sim((r) => { check = r.outline(r.body({ at: [0, 1, 0], rot, fixed: true, parts }), { at: [0, 1, 0], angle }); });
    return check(s);
  };
  const cube = part.box([0.3, 0.3, 0.3]), bar = part.box([0.2, 0.8, 0.2]), crate = part.box([0.3, 0.2, 0.4]);

  it('take a body turned any way that leaves its shape looking as its ghost does', () => {
    expect(inside([cube], [0, 90, 0])).toBe(true);
    expect(inside([cube], [90, 0, 90])).toBe(true);
    expect(inside([cube], [0, 93, 0])).toBe(true);
    // Its ghost is drawn without the parts that are only drawn, so they do not count.
    expect(inside([cube, part.box([0.05, 0.05, 0.05], { at: [0.15, 0, 0], visualOnly: true })], [0, 90, 0])).toBe(true);
    expect(inside([bar], [0, 90, 0])).toBe(true);
    expect(inside([bar], [180, 90, 0])).toBe(true);
    expect(inside([part.cylinder(0.1, 0.4)], [0, 37, 0])).toBe(true);
    expect(inside([part.cylinder(0.1, 0.4, { rot: [0, 0, 90] })], [37, 0, 0])).toBe(true);
    expect(inside([part.gear(0.1, 0.05, 12)], [0, 50, 0])).toBe(true);
    expect(inside([part.ball(0.1)], [20, 50, 70])).toBe(true);
  });

  it('refuse one turned so it looks otherwise', () => {
    expect(inside([cube], [0, 45, 0])).toBe(false);
    expect(inside([cube], [0, 100, 0])).toBe(false);
    expect(inside([bar], [0, 0, 90])).toBe(false);
    expect(inside([crate], [0, 90, 0])).toBe(false);
    expect(inside([part.cylinder(0.1, 0.4)], [0, 0, 30])).toBe(false);
    expect(inside([part.cylinder(0.1, 0.4, { rot: [0, 0, 90] })], [0, 37, 0])).toBe(false);
  });

  it('take only a half turn about one of its axes as the same pose for any other body', () => {
    // Two parts, a part off the body's origin, a wedge: a quarter turn is refused even where the shape looks the
    // same after it, and a half turn is taken even where it does not (a wedge's slope then faces the other way).
    const pair = [cube, part.box([0.3, 0.3, 0.3], { at: [0, 0.3, 0] })];
    const off = [part.box([0.3, 0.3, 0.3], { at: [0.2, 0, 0] })];
    const wedge = [part.wedge([0.4, 0.2, 0.4])];
    for (const parts of [pair, off, wedge, [crate]]) {
      expect(inside(parts, [0, 90, 0])).toBe(false);
      expect(inside(parts, [0, 180, 0])).toBe(true);
      expect(inside(parts, [180, 0, 0])).toBe(true);
      expect(inside(parts, [0, 3, 0])).toBe(true);
    }
  });

  it('open a room for a cube set down a quarter turn round from its ghost', () => {
    const s = sim((r) => {
      const block = r.box({ name: 'block', at: [-1, 0.15, 0], size: [0.3, 0.3, 0.3], mass: 2, carry: true });
      r.goal(r.outline(block, { at: [1, 0.15, 0] }));
    });
    expect(s.take('block').ok).toBe(true);
    s.turnCarried(Math.PI / 2);
    expect(s.place(s.surfaceBelow(1, 0)!).ok).toBe(true);
    s.run(2);
    expect(s.solved).toBe(true);
  });
});

describe('shift gates', () => {
  // A gimbal: a frame tipped towards or away about x, a table inside it tipped left or right about z, a grip on each
  // edge of the table.
  const STOPS = [-0.1, 0, 0.1];
  const gimbal = () => sim((r) => {
    const frame = r.body({ name: 'frame', at: [0, 1, 0], mass: 20, parts: [part.box([1, 0.04, 1])] });
    const table = r.body({ name: 'table', at: [0, 1.05, 0], mass: 20, parts: [part.box([0.8, 0.04, 0.8])] });
    const tune = { stops: STOPS, start: 1, stiffness: 3000, damping: 800, maxForce: 400, handle: false as const };
    const pitch = r.hinge(r.room, frame, { at: [0, 1, 0], axis: [1, 0, 0], ...tune });
    const roll = r.hinge(frame, table, { at: [0, 1.05, 0], axis: [0, 0, 1], ...tune });
    r.shiftGate(pitch, roll);
    r.handle(table, pitch, { name: 'near edge', sign: 1, at: [0, 0.02, 0.4] });
    r.handle(table, pitch, { name: 'far edge', sign: -1, at: [0, 0.02, -0.4] });
    r.handle(table, roll, { name: 'right edge', sign: -1, at: [0.4, 0.02, 0] });
    r.handle(table, roll, { name: 'left edge', sign: 1, at: [-0.4, 0.02, 0] });
  });
  const angles = (s: Sim) => [s.jointPosition(jointOf(s, 'frame')), s.jointPosition(jointOf(s, 'table'))];

  it('level one axis before the other tips, as one click, and never move both at once', () => {
    const s = gimbal();
    work(s, 'near edge', 1);
    expect(angles(s)[0]).toBeCloseTo(0.1, 2);
    s.click(s.handle('right edge').id, 1);
    let both = 0;
    for (let i = 0; i < 240; i++) {
      s.step();
      const [p, r] = angles(s);
      if (Math.abs(p) > 0.002 && Math.abs(r) > 0.002) both++;
    }
    expect(both).toBe(0);
    const [p, r] = angles(s);
    expect(p).toBeCloseTo(0, 2);
    expect(r).toBeCloseTo(-0.1, 2);
    expect(s.actions).toBe(2);
  });

  it('go on through level with a left click on the far side, and step back to it with a right click', () => {
    const s = gimbal();
    work(s, 'near edge', 1);
    work(s, 'far edge', 1);
    expect(angles(s)[0]).toBeCloseTo(-0.1, 2);
    work(s, 'far edge', -1);
    expect(angles(s)[0]).toBeCloseTo(0, 2);
    expect(s.click(s.handle('far edge').id, -1, 5).ok).toBe(true);
    s.settle(3);
    expect(angles(s)[0]).toBeCloseTo(0.1, 2);
  });

  it('keep the room from resting while a tilt waits, and drop it for a later click on the other axis', () => {
    const s = gimbal();
    work(s, 'near edge', 1);
    s.click(s.handle('left edge').id, 1);
    s.run(0.05);
    expect(s.atRest()).toBe(false);
    s.click(s.handle('near edge').id, 1);
    s.settle(4);
    const [p, r] = angles(s);
    expect(p).toBeCloseTo(0.1, 2);
    expect(r).toBeCloseTo(0, 2);
  });

  it('are refused between a joint and itself, or on a joint that steps with another', () => {
    expect(() => sim((r) => {
      const b = r.body({ name: 'b', at: [0, 1, 0], mass: 1, parts: [part.box([0.2, 0.2, 0.2])] });
      const j = r.hinge(r.room, b, { at: [0, 1, 0], axis: [1, 0, 0], stops: STOPS, start: 1 });
      r.shiftGate(j, j);
    })).toThrow(/between two joints/);
    expect(() => sim((r) => {
      const a = r.body({ name: 'a', at: [0, 1, 0], mass: 1, parts: [part.box([0.2, 0.2, 0.2])] });
      const b = r.body({ name: 'b', at: [1, 1, 0], mass: 1, parts: [part.box([0.2, 0.2, 0.2])] });
      const ja = r.hinge(r.room, a, { at: [0, 1, 0], axis: [1, 0, 0], stops: STOPS, start: 1 });
      const jb = r.hinge(r.room, b, { at: [1, 1, 0], axis: [1, 0, 0], stops: STOPS, start: 1, with: ja });
      r.shiftGate(ja, jb);
    })).toThrow(/steps with no other/);
  });
});

describe('two actions before the next step', () => {
  // Three loose boxes, and two actions with no step between them, as a script can take them. The engine's queries see
  // bodies where they were at the last step, so the second action has to see what the first did some other way.
  const boxes = () => {
    const s = sim((r) => {
      r.box({ name: 'a', at: [-1, 0.15, 0], size: [0.3, 0.3, 0.3], mass: 1, carry: true });
      r.box({ name: 'b', at: [1, 0.15, 0], size: [0.3, 0.3, 0.3], mass: 1, carry: true });
      r.box({ name: 'c', at: [0, 0.15, 1], size: [0.3, 0.3, 0.3], mass: 1, carry: true });
      r.goal(() => false);
    });
    s.settle(2);
    return s;
  };
  const apart = (s: Sim, one: string, other: string) => length(sub(s.position(one), s.position(other)));

  it('do not put a piece inside one just put down', () => {
    const s = boxes();
    s.take('a');
    s.place([0, 0, 0]);
    s.take('b');
    s.place([0, 0, 0]);
    expect(apart(s, 'a', 'b')).toBeGreaterThan(0.29);
  });

  it('put a piece where one stood before it was taken away', () => {
    const s = boxes();
    s.take('a');
    s.place([0, 0, -1]);
    s.take('b');
    expect(s.place([-1, 0, 0]).ok).toBe(true);
    expect(s.position('b')[0]).toBeCloseTo(-1, 2);
  });

  it('do not put a piece inside one just nudged there', () => {
    const s = boxes();
    s.nudge('c', [0, 0, -1]);
    s.take('b');
    s.place([0, 0, 0]);
    expect(apart(s, 'b', 'c')).toBeGreaterThan(0.29);
  });

  it('stop a nudge at a piece just put down', () => {
    const s = boxes();
    s.take('a');
    s.place([0, 0, 0]);
    s.nudge('c', [0, 0, -1]);
    expect(apart(s, 'a', 'c')).toBeGreaterThan(0.29);
  });

  it('let a nudge through where a piece stood before it was taken away', () => {
    const s = boxes();
    s.nudge('c', [-1, 0, -0.4]);
    s.settle(1);
    s.take('a');
    s.place([1, 0, 1]);
    s.nudge('c', [0, 0, -1.2]);
    expect(s.position('c')[2]).toBeLessThan(-0.5);
  });

  it('find the top of a piece just put down, and the floor where one was just taken', () => {
    const s = boxes();
    s.take('a');
    expect(s.surfaceBelow(-1, 0)![1]).toBeCloseTo(0, 2);
    s.place([0, 0, 0]);
    expect(s.surfaceBelow(0, 0)![1]).toBeCloseTo(0.3, 2);
  });
});

describe('rest', () => {
  it('waits for a clicked part still on its way to its stop, however slowly', () => {
    // A soft, heavily damped slide crawls toward the stop five clicks on at about 15 mm a second: slow enough that the
    // sled alone would count as at rest, but still getting closer.
    const s = sim((r) => {
      const sled = r.box({ name: 'sled', at: [0, 0.3, 0], size: [0.2, 0.2, 0.2], mass: 1 });
      r.slide(r.room, sled, { at: [0, 0.3, 0], axis: [1, 0, 0], stops: Array.from({ length: 11 }, (_, i) => i * 0.1), start: 0, stiffness: 3, damping: 100 });
      r.goal(() => false);
    });
    s.settle(2);
    s.click(s.handle('sled').id, 1, 5);
    s.run(1);
    expect(s.atRest()).toBe(false);
    expect(s.settle(2)).toBeGreaterThan(1.9);
  });
});

describe('shift gates', () => {
  it('send the waiting tilt only once the other axis is nearly still', async () => {
    // In flag-door-tilt-table, one axis tilted two stops, and the other clicked 0.5 s later: the first comes home
    // swinging through level, and the gate holds the second until the first is nearly still, not letting it go
    // mid-swing.
    const room = (await import('../src/rooms/flag-door-tilt-table.ts')).default as RoomFile;
    const desc = build(room, 0);
    const s = new Sim(desc);
    s.settle(4);
    type Gated = { def: { id: string; gate?: string; stops?: number[] }; queued?: number; speed: number; target?: number };
    const joints = (s as unknown as { joints: Map<string, Gated> }).joints;
    const [first, second] = [...joints.values()].filter((e) => e.def.gate);
    const handleOf = (e: Gated) => desc.handles.find((h) => h.joint === e.def.id)!.id;
    const stops = first.def.stops!;
    const pitch = Math.min(...stops.slice(1).map((at, i) => Math.abs(at - stops[i])));
    for (let k = 0; k < 2; k++) s.click(handleOf(first), 1, 1);
    s.run(0.5);
    s.click(handleOf(second), 1, 1);
    let speedAtRelease: number | null = null;
    for (let step = 0; step < 360; step++) {
      const waiting = second.queued !== undefined;
      s.step();
      if (waiting && second.queued === undefined) speedAtRelease = first.speed;
    }
    expect(speedAtRelease).not.toBeNull();
    expect(speedAtRelease!).toBeLessThan(0.1 * pitch);
    expect(Math.abs(s.jointPosition(second.def.id) - second.target!)).toBeLessThan(0.01);
  }, 30_000);
});

describe('ratchets', () => {
  it('keep a caught load where it caught, with no creep from each catch', async () => {
    // pump-handle-portcullis three strokes up, with the loose gear taken out, so that only the pawl holds the
    // portcullis. With the drum ratchet's damping at 300 rather than the room's own, the hold does not take each
    // catch's overshoot, so the portcullis does not creep up.
    const room = (await import('../src/rooms/pump-handle-portcullis.ts')).default as RoomFile;
    const desc = build(room, 0);
    for (const joint of desc.joints) if (joint.ratchet) joint.damping = 300;
    const s = new Sim(desc);
    replay(s, solutionOf(room, 0).slice(0, 11));
    s.take('loose gear');
    s.run(2);
    const start = s.position('portcullis')[1];
    s.run(60);
    expect(s.position('portcullis')[1] - start).toBeLessThan(0.002);
  }, 60_000);
});
