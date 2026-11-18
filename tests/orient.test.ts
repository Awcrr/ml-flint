//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Turning a carried piece about any axis, and seats that take a piece only the way round it fits, each in a tiny room.

import { beforeAll, describe, expect, it } from 'vitest';
import { checkRoom, defineRoom, describe as build, part, solutionOf, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics, type SimCall } from '../src/core/sim.ts';
import { fingerprint, playBack, replay, type Recorded } from '../src/core/replay.ts';
import { rollAxis, shapeSymmetry, tiltAxis, turnBetween } from '../src/core/orient.ts';
import { quatAngle, quatFromEuler, rotate, type Vec3 } from '../src/core/math.ts';
import type { SolutionStep } from '../src/core/types.ts';

beforeAll(async () => {
  await initPhysics();
});

const room = (build: (r: Builder) => void, solution?: SolutionStep[]) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, build, solution,
});
const sim = (b: (r: Builder) => void) => new Sim(build(room(b)));
const deg = (d: number) => (d * Math.PI) / 180;
/** Where a piece's own axis points, turned as it is. */
const axisOf = (s: Sim, body: string, v: Vec3): Vec3 => rotate(s.rotation(body), v);
const near = (a: Vec3, b: Vec3, digits = 2) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], digits));
/** The level axis a player facing down -Z (yaw 0) tilts a piece forward about: their left, -X. */
const FORWARD = tiltAxis(0);

describe('tilting a carried piece', () => {
  // A tall block, standing.
  const block = () => sim((r) => {
    r.box({ name: 'block', at: [-1, 0.2, 0], size: [0.1, 0.4, 0.2], mass: 1, carry: true });
  });

  it('turns it about the level axis square to the line of sight, forward (top away) and back', () => {
    expect(tiltAxis(0)).toEqual([-1, 0, 0]);
    expect(tiltAxis(-Math.PI / 2)).toEqual([0, 0, -1]);
    const s = block();
    s.run(0.5);
    s.take('block');
    // Facing down -Z, a 15 degree tilt forward leans its top towards -Z.
    s.turnCarried(deg(15), FORWARD);
    near(rotate(s.carriedRotation(), [0, 1, 0]), [0, Math.cos(deg(15)), -Math.sin(deg(15))], 4);
    // Facing down +X (yaw -90 degrees), forward is +X.
    s.turnCarried(deg(-15), FORWARD);
    s.turnCarried(deg(90), tiltAxis(-Math.PI / 2));
    near(rotate(s.carriedRotation(), [0, 1, 0]), [1, 0, 0], 4);
  });

  it('tilts about an axis rounded to the nearest 15 degrees round, so turns in 15 degree steps come out alike anywhere', () => {
    expect(tiltAxis(deg(37))).toEqual(tiltAxis(deg(30)));
    expect(tiltAxis(deg(38))).toEqual(tiltAxis(deg(45)));
    near(tiltAxis(deg(30)), [-Math.cos(deg(30)), 0, Math.sin(deg(30))], 9);
  });

  it('rolls it about the level line of sight, its top to the left, and to the right the other way', () => {
    expect(rollAxis(0)).toEqual([0, 0, 1]);
    expect(rollAxis(-Math.PI / 2)).toEqual([-1, 0, 0]);
    expect(rollAxis(deg(37))).toEqual(rollAxis(deg(30)));
    const s = block();
    s.run(0.5);
    s.take('block');
    // Facing down -Z, a quarter roll left lays its top along -X, the player's left; its face stays toward them.
    s.turnCarried(deg(90), rollAxis(0));
    near(rotate(s.carriedRotation(), [0, 1, 0]), [-1, 0, 0], 4);
    near(rotate(s.carriedRotation(), [0, 0, 1]), [0, 0, 1], 4);
    // Facing down +X (yaw -90 degrees), a roll right lays it along +Z, their right.
    s.turnCarried(deg(-90), rollAxis(0));
    s.turnCarried(deg(-90), rollAxis(-Math.PI / 2));
    near(rotate(s.carriedRotation(), [0, 1, 0]), [0, 0, 1], 4);
  });

  it('sets a piece down after a quarter tilt lying on its side, on its lowest face, and it stays there', () => {
    const s = block();
    s.run(0.5);
    s.take('block');
    s.turnCarried(deg(90), FORWARD);
    expect(s.place([1, 0, 0]).ok).toBe(true);
    s.settle(3);
    // Its 0.4 m height now lies along -Z, its 0.2 m depth stands up: it rests 0.1 m high.
    expect(s.position('block')[1]).toBeCloseTo(0.1, 2);
    near(axisOf(s, 'block', [0, 1, 0]), [0, 0, -1]);
    const at = s.position('block');
    s.run(3);
    expect(Math.hypot(...s.position('block').map((v, i) => v - at[i]))).toBeLessThan(0.002);
  });

  it('sets a piece tilted part way down on its lowest corner, from where it falls onto a face', () => {
    const s = block();
    s.run(0.5);
    s.take('block');
    s.turnCarried(deg(30), FORWARD);
    const pose = s.placement([1, 0, 0])!;
    expect(quatAngle(pose.rot, s.carriedRotation())).toBeLessThan(1e-9);
    s.place([1, 0, 0]);
    s.settle(6);
    const up = axisOf(s, 'block', [0, 1, 0]);
    // Upright or on its side, not leaning.
    expect(Math.min(Math.abs(up[1]), Math.hypot(up[0], up[2]))).toBeLessThan(0.03);
  });
});

describe('seats that care which way round', () => {
  // A flat bar, 3 cm by 12 cm across, and a slot 5 cm by 14 cm in a lock on a pedestal: it fits standing on end, along
  // the slot, either face forward and either end up.
  const bar = { size: [0.03, 0.2, 0.12] as Vec3 };
  const slot = (orient?: Parameters<Builder['seat']>[0]['orient']) => sim((r) => {
    const piece = r.box({ name: 'bar', at: [-1, 0.1, 0], size: bar.size, mass: 0.5, carry: true });
    r.body({
      name: 'lock', at: [0.8, 0, 0], fixed: true,
      parts: [
        part.box([0.25, 0.3, 0.3], { at: [0, 0.15, 0] }),
        ...[-1, 1].map((x) => part.box([0.1, 0.1, 0.3], { at: [x * 0.075, 0.35, 0] })),
        ...[-1, 1].map((z) => part.box([0.05, 0.1, 0.08], { at: [0, 0.35, z * 0.11] })),
      ],
    });
    r.seat({ name: 'slot', at: [0.8, 0.402, 0], accepts: [piece], orient });
  });
  const SLOT: Vec3 = [0.8, 0.3, 0];

  it('a seat for any way round sets a piece in its own turn, whichever way round it was carried', () => {
    const s = slot('any');
    s.run(0.5);
    s.take('bar');
    s.turnCarried(deg(90));
    expect(s.place(SLOT).ok).toBe(true);
    expect(s.seated('slot')).toBe('bar');
    expect(quatAngle(s.rotation('bar'), quatFromEuler([0, 0, 0]))).toBeLessThan(deg(1));
  });

  it('refuse a piece the wrong way round where it does not fit, and take it the right way round', () => {
    const s = slot({ tolerance: 10, symmetry: [[0, 180, 0], [180, 0, 0]] });
    s.run(0.5);
    s.take('bar');
    s.turnCarried(deg(90));
    expect(s.openSeats()).toEqual([]);
    expect(s.place(SLOT)).toMatchObject({ ok: false, reason: 'blocked' });
    expect(s.held()).toBe('bar');
    s.turnCarried(deg(-90));
    expect(s.openSeats().map((x) => x.id)).toEqual(['slot']);
    expect(s.place(SLOT).ok).toBe(true);
    s.settle(3);
    expect(s.seated('slot')).toBe('bar');
  });

  it('take every turn the symmetry makes the same, and set the piece at the nearest of them', () => {
    const s = slot({ tolerance: 10, symmetry: [[0, 180, 0], [180, 0, 0]] });
    s.run(0.5);
    s.take('bar');
    // End over end (a half turn forward), then about the vertical: four ways in all, all the same to the slot.
    for (const [tilt, turn] of [[0, 0], [180, 0], [0, 180], [180, 180]]) {
      const q = s.carriedRotation();
      s.turnCarried(deg(tilt), FORWARD);
      s.turnCarried(deg(turn));
      const seat = s.openSeats()[0];
      expect(seat?.id).toBe('slot');
      expect(quatAngle(seat.rot, s.carriedRotation())).toBeLessThan(deg(0.5));
      s.turnCarried(deg(-turn));
      s.turnCarried(deg(-tilt), FORWARD);
      expect(quatAngle(s.carriedRotation(), q)).toBeLessThan(1e-9);
    }
    // A quarter turn either way, or a quarter tilt, is not.
    for (const [axis, a] of [[[0, 1, 0], 90], [[0, 1, 0], -90], [FORWARD, 90]] as [Vec3, number][]) {
      s.turnCarried(deg(a), axis);
      expect(s.openSeats()).toEqual([]);
      s.turnCarried(deg(-a), axis);
    }
  });

  // A square peg and a socket in the open floor: a peg the wrong way round goes down where aimed.
  const socket = (tolerance: number) => sim((r) => {
    const peg = r.box({ name: 'peg', at: [-1, 0.15, 0], size: [0.1, 0.3, 0.1], mass: 0.5, carry: true });
    r.seat({ name: 'socket', at: [0.8, 0.152, 0], accepts: [peg], orient: { tolerance, symmetry: [[0, 90, 0]] } });
  });

  it('take a square peg four ways round, within the tolerance, and not lying down', () => {
    const s = socket(10);
    s.run(0.5);
    s.take('peg');
    const takes = (a: number) => {
      s.turnCarried(deg(a));
      const yes = s.openSeats().length === 1;
      s.turnCarried(deg(-a));
      return yes;
    };
    expect([0, 90, 180, 270, -90].map(takes)).toEqual([true, true, true, true, true]);
    expect([8, 82, -8, 98].map(takes)).toEqual([true, true, true, true]);
    expect([12, 45, 78, -12].map(takes)).toEqual([false, false, false, false]);
    s.turnCarried(deg(90), FORWARD);
    expect(s.openSeats()).toEqual([]);
  });

  it('let a piece the wrong way round go down where aimed, and seat it turned as carried when it is right', () => {
    const s = socket(10);
    s.run(0.5);
    s.take('peg');
    s.turnCarried(deg(30));
    expect(s.place([0.83, 0, 0.02]).ok).toBe(true);
    s.settle(3);
    expect(s.seated('socket')).toBe(null);
    expect(s.position('peg')[0]).toBeCloseTo(0.83, 2);
    expect(s.take('peg').ok).toBe(true);
    s.turnCarried(deg(60));
    expect(s.place([0.83, 0, 0.02]).ok).toBe(true);
    s.settle(3);
    expect(s.seated('socket')).toBe('peg');
    near(s.position('peg'), [0.8, 0.15, 0]);
    // At the nearest of the four ways, a quarter turn from the seat's own: as carried.
    near(axisOf(s, 'peg', [1, 0, 0]), [0, 0, -1]);
  });

  it('keep the turn a piece was carried in, and let its shape decide whether it fits', () => {
    const s = slot('keep');
    s.run(0.5);
    s.take('bar');
    s.turnCarried(deg(90));
    // Across the slot, the lock's sides stand in the room it would fill as carried.
    expect(s.place(SLOT)).toMatchObject({ ok: false, reason: 'in the way' });
    s.turnCarried(deg(15));
    expect(s.place(SLOT)).toMatchObject({ ok: false, reason: 'in the way' });
    s.turnCarried(deg(75));
    expect(s.place(SLOT).ok).toBe(true);
    s.settle(3);
    expect(s.seated('slot')).toBe('bar');
    // Turned a half turn, as carried.
    near(axisOf(s, 'bar', [0, 0, 1]), [0, 0, -1]);
  });

  it('take a piece tilted onto its side only when tilted the right way', () => {
    const s = sim((r) => {
      const peg = r.box({ name: 'peg', at: [-1, 0.15, 0], size: [0.1, 0.3, 0.1], mass: 0.5, carry: true });
      // Lying along +Z (its own +Y), as turned 90 degrees about X.
      r.seat({ name: 'cradle', at: [0.8, 0.052, 0], rot: [90, 0, 0], accepts: [peg], orient: { tolerance: 10, symmetry: [] } });
    });
    s.run(0.5);
    s.take('peg');
    s.turnCarried(deg(90), FORWARD);
    expect(s.openSeats()).toEqual([]);
    s.turnCarried(deg(-180), FORWARD);
    expect(s.openSeats().length).toBe(1);
    expect(s.place([0.8, 0, 0]).ok).toBe(true);
    s.settle(3);
    expect(s.seated('cradle')).toBe('peg');
    near(axisOf(s, 'peg', [0, 1, 0]), [0, 0, 1]);
  });

  it('are emptied by the reset, and the piece is taken again turned as it was built, not as it was last tilted', () => {
    const s = socket(10);
    s.run(0.5);
    s.take('peg');
    s.turnCarried(deg(90));
    s.place([0.8, 0, 0]);
    s.settle(3);
    expect(s.seated('socket')).toBe('peg');
    s.take('peg');
    s.turnCarried(deg(90), FORWARD);
    s.reset();
    expect(s.held()).toBe(null);
    expect(s.seated('socket')).toBe(null);
    near(s.position('peg'), [-1, 0.15, 0], 3);
    s.run(0.5);
    s.take('peg');
    expect(quatAngle(s.carriedRotation(), quatFromEuler([0, 0, 0]))).toBeLessThan(deg(0.1));
    expect(s.openSeats().length).toBe(1);
  });
});

describe('plain seats, which go by the piece\'s shape', () => {
  const symmetry = (...parts: ReturnType<typeof part.box>[]) => shapeSymmetry({ parts } as never);

  it('find the turns a solid looks the same by, and the line it is round about', () => {
    expect(symmetry(part.box([0.1, 0.2, 0.3])).turns.length).toBe(4);
    expect(symmetry(part.box([0.1, 0.3, 0.1])).turns.length).toBe(8);
    expect(symmetry(part.box([0.2, 0.2, 0.2])).turns.length).toBe(24);
    // An L, of two boxes: only the identity.
    expect(symmetry(part.box([0.3, 0.1, 0.1]), part.box([0.1, 0.2, 0.1], { at: [-0.1, 0.15, 0] })).turns.length).toBe(1);
    // A wheel on its side, end for end alike; the teeth on a gear are only drawn.
    const wheel = symmetry(part.gear(0.1, 0.03, 12, { rot: [90, 0, 0] }));
    near(wheel.axis as Vec3, [0, 0, 1], 9);
    expect(wheel.turns.some((q) => quatAngle(q, quatFromEuler([180, 0, 0])) < 1e-6)).toBe(true);
    // A bevel gear is round, but its ends differ.
    const bevel = shapeSymmetry({ parts: [{ shape: { kind: 'bevel', radius: 0.1, height: 0.04, teeth: 16, cone: 45 }, at: [0, 0, 0], rot: [0, 0, 0] }] } as never);
    near(bevel.axis as Vec3, [0, 1, 0], 9);
    expect(bevel.turns.every((q) => Math.abs(rotate(q, [0, 1, 0])[1] - 1) < 1e-9)).toBe(true);
    // A wheel of twelve solid teeth round a hub looks the same a tooth round, and end for end; a cone of 32 facets is round.
    const teeth = Array.from({ length: 12 }, (_, k) => part.box([0.03, 0.04, 0.03], { at: [0.12 * Math.cos(k * Math.PI / 6), 0, 0.12 * Math.sin(k * Math.PI / 6)], rot: [0, -k * 30, 0] }));
    const toothed = symmetry(part.cylinder(0.1, 0.04), ...teeth);
    expect(toothed.axis).toBeUndefined();
    expect(toothed.turns.length).toBe(24);
    const ring = Array.from({ length: 32 }, (_, k) => [0.1 * Math.cos(k * Math.PI / 16), 0, 0.1 * Math.sin(k * Math.PI / 16)] as Vec3);
    const cone = shapeSymmetry({ parts: [{ shape: { kind: 'hull', points: [...ring, [0, 0.15, 0]] }, at: [0, 0, 0], rot: [0, 0, 0] }] } as never);
    near(cone.axis as Vec3, [0, 1, 0], 9);
    // A ball any way at all; a mark painted on a box does not count.
    expect(symmetry(part.ball(0.05)).axis).toBe('any');
    expect(symmetry(part.box([0.1, 0.2, 0.3]), part.box([0.02, 0.02, 0.01], { at: [0, 0, 0.15], visualOnly: true })).turns.length).toBe(4);
  });

  // A wheel lying on the floor, and an axle along Z standing out of a post: it goes on the axle only stood up.
  const axle = () => sim((r) => {
    const wheel = r.body({ name: 'wheel', at: [-1, 0.015, 0], mass: 0.5, carry: true, parts: [part.gear(0.1, 0.03, 12)] });
    r.box({ name: 'post', at: [0.8, 0.3, -0.1], size: [0.06, 0.6, 0.06], fixed: true });
    r.seat({ name: 'axle', at: [0.8, 0.5, 0], rot: [90, 0, 0], attach: 'hinge', axis: [0, 0, 1], accepts: [wheel], radius: 0.2 });
  });

  it('take a wheel onto an axle only stood up on it, whichever way it faces and however it is turned on it', () => {
    const s = axle();
    s.run(0.5);
    s.take('wheel');
    expect(s.openSeats()).toEqual([]);
    // Turned about its own axis, lying flat, it is no nearer.
    s.turnCarried(deg(37));
    expect(s.openSeats()).toEqual([]);
    // Stood up facing the player (its axis along Z), either way: it goes on.
    s.turnCarried(deg(90), FORWARD);
    expect(s.openSeats().map((x) => x.id)).toEqual(['axle']);
    s.turnCarried(deg(180), FORWARD);
    expect(s.openSeats().map((x) => x.id)).toEqual(['axle']);
    // Leaning 15 degrees is near enough; turned a quarter about the vertical, it faces along the axle's side.
    s.turnCarried(deg(15), rollAxis(0));
    expect(s.openSeats().length).toBe(1);
    s.turnCarried(deg(-15), rollAxis(0));
    s.turnCarried(deg(90));
    expect(s.openSeats()).toEqual([]);
    s.turnCarried(deg(-90));
    expect(s.place([0.8, 0.5, 0]).ok).toBe(true);
    s.settle(2);
    expect(s.seated('axle')).toBe('wheel');
  });

  // A plank of three different sides, and a cradle on the floor for it lying across the room.
  const plank = (orient?: Parameters<Builder['seat']>[0]['orient']) => sim((r) => {
    const piece = r.box({ name: 'plank', at: [-1, 0.1, 0], size: [0.6, 0.2, 0.04], mass: 1, carry: true });
    r.seat({ name: 'cradle', at: [0.8, 0.021, 0], rot: [-90, 0, -90], accepts: [piece], radius: 0.2, orient });
  });

  it('take a plank at any of its half turns, and not at a quarter turn or standing', () => {
    const s = plank();
    s.run(0.5);
    s.take('plank');
    // On edge along X: it must lie flat along Z, face up or face down, either end first.
    expect(s.openSeats()).toEqual([]);
    s.turnCarried(deg(90), FORWARD);
    expect(s.openSeats()).toEqual([]);
    s.turnCarried(deg(90));
    expect(s.openSeats().length).toBe(1);
    s.turnCarried(deg(180));
    expect(s.openSeats().length).toBe(1);
    s.turnCarried(deg(180), rollAxis(0));
    expect(s.openSeats().length).toBe(1);
    expect(quatAngle(s.openSeats()[0].rot, quatFromEuler([-90, 0, -90]))).toBeLessThan(1e-6);
  });

  it('take a piece any way round about a spin the seat allows, and not tipped off it', () => {
    const s = plank({ spin: [0, 1, 0] });
    s.run(0.5);
    s.take('plank');
    s.turnCarried(deg(90), FORWARD);
    for (const a of [0, 37, 90, 145]) {
      s.turnCarried(deg(a));
      expect(s.openSeats().length).toBe(1);
      s.turnCarried(deg(-a));
    }
    s.turnCarried(deg(30), FORWARD);
    expect(s.openSeats()).toEqual([]);
  });

  it('take an L block only the one way round', () => {
    const s = sim((r) => {
      const ell = r.body({ name: 'ell', at: [-1, 0.05, 0], mass: 1, carry: true, parts: [part.box([0.3, 0.1, 0.1]), part.box([0.1, 0.2, 0.1], { at: [-0.1, 0.15, 0] })] });
      r.seat({ name: 'pocket', at: [0.8, 0.052, 0], rot: [0, 0, 180], accepts: [ell], radius: 0.2 });
    });
    s.run(0.5);
    s.take('ell');
    for (const [axis, a] of [[[0, 1, 0], 180], [FORWARD, 180], [rollAxis(0), 90]] as [Vec3, number][]) {
      s.turnCarried(deg(a), axis);
      expect(s.openSeats()).toEqual([]);
      s.turnCarried(deg(-a), axis);
    }
    s.turnCarried(deg(180), rollAxis(0));
    expect(s.openSeats().length).toBe(1);
  });
});

describe('recordings with tilts', () => {
  const key = () => room((r) => {
    const peg = r.box({ name: 'peg', at: [-1, 0.15, 0], size: [0.1, 0.3, 0.1], mass: 0.5, carry: true });
    const seat = r.seat({ name: 'cradle', at: [0.8, 0.052, 0], rot: [90, 0, 0], accepts: [peg], orient: { tolerance: 10, symmetry: [] } });
    r.goal(seat.holds(peg));
  }, [{ take: 'peg' }, { put: 'peg', at: [0.8, 0, 0], rot: [90, 0, 0] }]);

  it('play back to the same fingerprint after every action, and solve at the same step', () => {
    const file = key();
    const s = new Sim(build(file));
    const recorded: (Recorded & { print: string })[] = [];
    s.onAct = (call) => recorded.push({ step: s.steps, call: JSON.parse(JSON.stringify(call)), print: fingerprint(s) });
    s.run(0.5);
    s.take('peg');
    s.turnCarried(deg(45), tiltAxis(deg(20)));
    s.run(0.2);
    s.place([0, 0, 0.5]);
    s.settle(3);
    s.take('peg');
    s.turnCarried(deg(-90), FORWARD);
    s.turnCarried(deg(15));
    s.place([0.8, 0, 0]);
    s.settle(3);
    s.reset();
    s.run(0.3);
    s.take('peg');
    s.turnCarried(deg(-90), FORWARD);
    s.place([0.8, 0, 0]);
    s.settle(3);
    s.run(1.5);
    expect(s.solved).toBe(true);
    // A tilt is kept with its axis; a turn about the vertical with none.
    expect(recorded.map((r) => r.call).filter((c) => c.act === 'turn')).toEqual([
      { act: 'turn', radians: deg(45), axis: tiltAxis(deg(20)) },
      { act: 'turn', radians: deg(-90), axis: [-1, 0, 0] },
      { act: 'turn', radians: deg(15) },
      { act: 'turn', radians: deg(-90), axis: [-1, 0, 0] },
    ]);

    const again = new Sim(build(file));
    playBack(again, recorded, (r) => expect(fingerprint(again)).toBe((r as (typeof recorded)[number]).print));
    while (again.steps < s.steps) again.step();
    expect(fingerprint(again)).toBe(fingerprint(s));
    expect(again.solvedAt).toBe(s.solvedAt);
  });

  it('still play back a turn recorded before tilts, about the vertical', () => {
    const file = key();
    const calls: SimCall[] = [{ act: 'take', body: 'peg' }, { act: 'turn', radians: 0.4 }, { act: 'place', at: [0.3, 0, 0.5] }];
    const recorded: Recorded[] = calls.map((call, i) => ({ step: 30 + 10 * i, call }));
    const old = new Sim(build(file));
    playBack(old, recorded);
    const now = new Sim(build(file));
    while (now.steps < 30) now.step();
    now.take('peg');
    while (now.steps < 40) now.step();
    now.turnCarried(0.4, [0, 1, 0]);
    while (now.steps < 50) now.step();
    now.place([0.3, 0, 0.5]);
    expect(quatAngle(old.rotation('peg'), now.rotation('peg'))).toBe(0);
    old.run(2); now.run(2);
    expect(fingerprint(old)).toBe(fingerprint(now));
  });

  it('replay a solution that puts a piece down turned to a rotation, as a turn about one axis', () => {
    const file = key();
    const s = new Sim(build(file));
    const turns: SimCall[] = [];
    s.onAct = (call) => { if (call.act === 'turn') turns.push(call); };
    replay(s, solutionOf(file));
    expect(s.solved).toBe(true);
    expect(turns.length).toBe(1);
    near((turns[0] as { axis: Vec3 }).axis.map(Math.abs) as Vec3, [1, 0, 0], 3);
  });
});

describe('room checks on seats that care which way round', () => {
  const problems = (orient: Parameters<Builder['seat']>[0]['orient'], rot: Vec3 = [0, 0, 0], accepts = true) => checkRoom(build(room((r) => {
    const peg = r.box({ name: 'peg', at: [-1, 0.15, 0], size: [0.1, 0.3, 0.1], carry: true });
    r.seat({ name: 'socket', at: [0.8, 0.152, 0], rot, accepts: accepts ? [peg] : undefined, orient });
    r.goal(() => false);
  })));

  it('pass a seat any piece can be lined up with', () => {
    expect(problems({ tolerance: 10, symmetry: [] }, [90, 0, 45])).toEqual([]);
    expect(problems(undefined, [90, 0, 45])).toEqual([]);
    expect(problems({ symmetry: [[0, 90, 0], [180, 0, 0]] }, [0, 15, 0])).toEqual([]);
    expect(problems('keep', [0, 7, 0], false)).toEqual([]);
  });

  it('report a tolerance that takes a quarter turn either way, symmetry that never closes, or no accepts', () => {
    expect(problems({ tolerance: 50 })).toEqual(['seat "socket" has a tolerance of 50°: give it more than 0° and less than 45°']);
    expect(problems({ symmetry: [[0, 7, 0]] })).toEqual(['seat "socket" has symmetry turns that are not whole fractions of a turn']);
    expect(problems({ symmetry: [] }, [0, 0, 0], false)).toEqual(['seat "socket" cares which way round a piece goes but takes any piece: give it accepts']);
    // A plain seat goes by each piece's own shape, so it may take any.
    expect(problems(undefined, [0, 0, 0], false)).toEqual([]);
  });

  it('report a seat turned where turns and tilts of 15 degrees cannot line the piece up with it', () => {
    expect(problems({ tolerance: 10, symmetry: [] }, [0, 7, 0])).toEqual(['seat "socket" is turned so that peg cannot be lined up with it by turns and tilts of 15°']);
    // Unless the tolerance allows for it.
    expect(problems({ tolerance: 16, symmetry: [] }, [0, 7, 0])).toEqual([]);
    // A plain seat as well: the square peg looks the same a quarter turn round, but 7 degrees is more than 4.
    expect(problems({ tolerance: 8 }, [0, 7, 0])).toEqual(['seat "socket" is turned so that peg cannot be lined up with it by turns and tilts of 15°']);
    expect(problems(undefined, [0, 7, 0])).toEqual([]);
  });

  it('report a seat that holds a piece, when the room is built, turned so it would not take it back', () => {
    const holding = (rot: Vec3) => checkRoom(build(room((r) => {
      const peg = r.box({ name: 'peg', at: [0.8, 0.152, 0], rot, size: [0.1, 0.3, 0.1], carry: true });
      r.seat({ name: 'socket', at: [0.8, 0.152, 0], holding: peg });
      r.goal(() => false);
    })));
    expect(holding([0, 90, 0])).toEqual([]);
    expect(holding([90, 0, 0])).toEqual(['seat "socket" holds peg turned so that it would not take it back: build it turned as the seat\'s rot']);
  });
});

describe('a piece that turns only about one axis', () => {
  // A plank lying across a board's normal (+Z), as Marble drop's deflectors do, turning only about that normal in
  // eighths of a turn from a sixteenth past square.
  const plank = (rot: Vec3 = [0, 0, 0]) => sim((r) => {
    r.body({
      name: 'plank', at: [0, 0.01, 0], rot, mass: 0.5, carry: true, turnsOnly: { about: [0, 0, 1], step: 45, from: [0, 0, -22.5] },
      parts: [part.box([0.2, 0.02, 0.1])],
    });
  });
  /** How far round the board's normal the plank's length stands, in degrees, and how far its length is off the board. */
  const slant = (s: Sim) => {
    const along = rotate(s.carriedRotation(), [1, 0, 0]);
    return { degrees: (Math.atan2(along[1], along[0]) * 180) / Math.PI, off: along[2] };
  };

  it('is taken up at the nearest turn it may stand at, its tilt off that axis dropped', () => {
    const s = plank([20, 0, 30]);
    s.run(0.5);
    s.take('plank');
    const { degrees, off } = slant(s);
    expect(off).toBeCloseTo(0, 6);
    // Lying at whatever it settled to, it comes up a whole number of eighths from -22.5.
    expect(((degrees + 22.5) / 45) % 1).toBeCloseTo(0, 6);
  });

  it('turns a step at a time whatever turns it: about the vertical, a tilt, a roll, or a quarter turn', () => {
    const s = plank();
    s.run(0.5);
    s.take('plank');
    const start = slant(s).degrees;
    const turns: [number, Vec3 | undefined][] = [[deg(15), undefined], [deg(15), FORWARD], [deg(15), rollAxis(0)], [deg(90), undefined]];
    let expected = start;
    for (const [radians, axis] of turns) {
      s.turnCarried(radians, axis);
      expected += 45;
      expect(slant(s).off).toBeCloseTo(0, 6);
      expect(((slant(s).degrees - expected) % 360 + 540) % 360 - 180).toBeCloseTo(0, 6);
    }
    // The other way, a step back.
    s.turnCarried(deg(-15));
    expect(((slant(s).degrees - (expected - 45)) % 360 + 540) % 360 - 180).toBeCloseTo(0, 6);
  });

  it('comes exactly to a turn it may stand at when turned there in one turn, as a solution or a hint turns it', () => {
    const s = plank();
    s.run(0.5);
    s.take('plank');
    const target = quatFromEuler([0, 0, 67.5]);
    const { axis, radians } = turnBetween(s.carriedRotation(), target);
    s.turnCarried(radians, axis);
    expect(quatAngle(s.carriedRotation(), target)).toBeCloseTo(0, 6);
  });
});

describe('the seat a piece started in', () => {
  // The flat bar standing in its slot, which takes a bar only turned its way (or by its half turns), and a spare bar on
  // the floor beside it.
  const slotWithBar = () => sim((r) => {
    const bar = r.box({ name: 'bar', at: [0.8, 0.402, 0], size: [0.03, 0.2, 0.12], mass: 0.5, carry: true });
    const spare = r.box({ name: 'spare', at: [-1, 0.1, 0], size: [0.03, 0.2, 0.12], mass: 0.5, carry: true });
    r.body({
      name: 'lock', at: [0.8, 0, 0], fixed: true,
      parts: [
        part.box([0.25, 0.3, 0.3], { at: [0, 0.15, 0] }),
        ...[-1, 1].map((x) => part.box([0.1, 0.1, 0.3], { at: [x * 0.075, 0.35, 0] })),
        ...[-1, 1].map((z) => part.box([0.05, 0.1, 0.08], { at: [0, 0.35, z * 0.11] })),
      ],
    });
    r.seat({ name: 'slot', at: [0.8, 0.402, 0], accepts: [bar, spare], holding: bar, orient: { tolerance: 10, symmetry: [[0, 180, 0], [180, 0, 0]] } });
  });
  const SLOT: Vec3 = [0.8, 0.3, 0];

  it('takes it back however it is carried, laid as it started', () => {
    const s = slotWithBar();
    s.run(0.5);
    s.take('bar');
    s.turnCarried(deg(90));
    s.turnCarried(deg(35), FORWARD);
    expect(s.openSeats().map((seat) => seat.id)).toEqual(['slot']);
    expect(s.place(SLOT).ok).toBe(true);
    s.settle(2);
    expect(s.seated('slot')).toBe('bar');
    expect(quatAngle(s.rotation('bar'), quatFromEuler([0, 0, 0]))).toBeLessThan(deg(1));
  });

  it('still takes another piece only turned its way', () => {
    const s = slotWithBar();
    s.run(0.5);
    s.take('bar');
    expect(s.place([0, 0, 1]).ok).toBe(true);
    s.settle(2);
    s.take('spare');
    s.turnCarried(deg(90));
    expect(s.openSeats()).toEqual([]);
    expect(s.refusingSeats().map((seat) => seat.reason)).toEqual([]);
    s.turnCarried(deg(-90));
    expect(s.openSeats().map((seat) => seat.id)).toEqual(['slot']);
  });

  it('goes by its own turns first: turned by one of them, it is set so, not as it started', () => {
    const s = slotWithBar();
    s.run(0.5);
    s.take('bar');
    s.turnCarried(deg(180));
    const seat = s.openSeats()[0];
    expect(seat?.id).toBe('slot');
    expect(quatAngle(seat.rot, quatFromEuler([0, 180, 0]))).toBeLessThan(deg(0.5));
  });
});
