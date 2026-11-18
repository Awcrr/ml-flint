//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Fire, each in a tiny room: a flint lock that strikes sparks only off its steel, tinder they light, a flame that
// lights what stands in it, fuses that burn both ways from where they are lit, a rope that burns through and drops
// its load, and a toggle a knock throws over.

import { beforeAll, describe, expect, it } from 'vitest';
import { burnt, checkRoom, defineRoom, describe as build, part, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { fingerprint, playBack, type Recorded } from '../src/core/replay.ts';
import { standingOf } from '../src/play/solution.ts';
import { ROPE_BURN, ROPE_CATCH } from '../src/core/fire.ts';
import type { Vec3 } from '../src/core/math.ts';

beforeAll(async () => {
  await initPhysics();
});

const room = (builder: (r: Builder) => void) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, build: builder,
});
const sim = (builder: (r: Builder) => void) => new Sim(build(room(builder)));

/** Light a body's parts that burn, as a spark or a flame would, so a test can start a fire without striking one. */
const light = ({ s, body }: { s: Sim; body: string }) => { for (const burner of s.fire!.burners) if (burner.body === body) burner.caught = s.steps; };

/**
 * A flint lock as Match cord has it, on a fixed block: a cock with a flint in its jaws, built cocked, and a frizzen
 * that is its pan's cover and the steel its flint strikes, a toggle. With `tinder`, tinder lies in the pan.
 */
function lock({ r, tinder, maxForce = 8, damping = 3 }: { r: Builder; tinder: boolean; maxForce?: number; damping?: number }): void {
  const block = r.body({ name: 'block', at: [0, 0, 0], fixed: true, parts: [
    part.box([0.6, 0.94, 0.2], { at: [-0.25, 0.47, -0.03] }),
    // The pan, its floor and its sides, between the block and the frizzen's pivot.
    part.box([0.1, 0.015, 0.1], { at: [0.08, 0.9475, 0], metal: 'iron' }),
    ...[0.035, 0.125].map((x) => part.box([0.01, 0.03, 0.1], { at: [x, 0.97, 0], metal: 'iron' })),
  ] });
  const cock = r.body({
    name: 'cock', at: [-0.23, 1.05, 0], rot: [0, 0, 20], mass: 1.2, metal: 'iron', ccd: true,
    parts: [
      part.cylinder(0.03, 0.05, { rot: [90, 0, 0] }),
      part.box([0.04, 0.25, 0.035], { at: [0, 0.135, 0] }),
      part.box([0.085, 0.018, 0.05], { at: [0.03, 0.255, 0] }),
      part.box([0.085, 0.018, 0.05], { at: [0.03, 0.305, 0] }),
      part.hull([[0.035, 0.264, -0.028], [0.035, 0.296, -0.028], [0.035, 0.264, 0.028], [0.035, 0.296, 0.028], [0.11, 0.276, -0.024], [0.11, 0.284, -0.024], [0.11, 0.276, 0.024], [0.11, 0.284, 0.024]], { flint: true }),
    ],
  });
  r.hinge(block, cock, { at: [-0.23, 1.05, 0], axis: [0, 0, 1], stops: [0, -(81 * Math.PI) / 180], stiffness: 2000, damping, maxForce, handle: { name: 'cock' } });
  const frizzen = r.body({
    name: 'frizzen', at: [0.14, 0.985, 0], mass: 0.35, metal: 'iron',
    parts: [part.box([0.11, 0.012, 0.09], { at: [-0.05, 0.006, 0] }), part.box([0.015, 0.195, 0.09], { at: [-0.0825, 0.1095, 0] })],
  });
  r.hinge(block, frizzen, { at: [0.14, 0.985, 0], axis: [0, 0, 1], stops: [0, -(80 * Math.PI) / 180], toggle: true, stiffness: 10, damping: 0.5, maxForce: 0.3, handle: { name: 'frizzen' } });
  if (tinder) r.body({ name: 'tinder', at: [0.08, 0.966, 0], fixed: true, parts: [part.box([0.06, 0.022, 0.05])], burns: { catches: 'spark', lasts: 6, flame: 0.09 } });
}

/** Click a handle and run the room on for a while, counting the sparks it strikes. */
const strike = ({ s, handle, dir = 1 }: { s: Sim; handle: string; dir?: 1 | -1 }) => {
  s.click(s.handle(handle).id, dir, 1);
  let struck = 0;
  for (let step = 0; step < 90; step++) { s.step(); struck += s.fire!.sparks.filter((spark) => spark.struck === s.steps - 1).length; }
  return struck;
};

describe('a flint lock', () => {
  it('strikes sparks off its frizzen and throws the frizzen open', () => {
    const s = sim((r) => lock({ r, tinder: false }));
    s.settle(4);
    expect(strike({ s, handle: 'cock' })).toBeGreaterThan(30);
    expect(s.stop('hinge2')).toBe(1);
  });

  it('strikes none with its frizzen open: the flint meets no steel', () => {
    const s = sim((r) => lock({ r, tinder: false }));
    s.settle(4);
    strike({ s, handle: 'frizzen' });
    expect(s.stop('hinge2')).toBe(1);
    expect(strike({ s, handle: 'cock' })).toBe(0);
  });

  it('strikes none worked slowly: a gentle scrape throws no sparks', () => {
    // Its cock driven to a crawl, it scrapes the frizzen too slowly to spark.
    const slow = sim((r) => lock({ r, tinder: false, maxForce: 3, damping: 400 }));
    slow.settle(4);
    expect(strike({ s: slow, handle: 'cock' })).toBe(0);
  });

  it('lights tinder in its pan, which burns its time and goes out', () => {
    const s = sim((r) => lock({ r, tinder: true }));
    s.settle(4);
    strike({ s, handle: 'cock' });
    expect(s.alight('tinder')).toBe(true);
    s.run(6.5);
    expect(s.alight('tinder')).toBe(false);
    expect(s.burnt('tinder')).toBe(true);
  });

  it('is put back unlit by the reset', () => {
    const s = sim((r) => lock({ r, tinder: true }));
    s.settle(4);
    strike({ s, handle: 'cock' });
    expect(s.alight('tinder')).toBe(true);
    s.reset();
    expect(s.alight('tinder')).toBe(false);
    expect(s.fire!.sparks).toHaveLength(0);
    expect(s.stop('hinge2')).toBe(0);
  });

  it('plays back from a recording to the same sparks, flames and digests', () => {
    const recorded: Recorded[] = [];
    const prints: string[] = [];
    const first = sim((r) => lock({ r, tinder: true }));
    first.onAct = (call) => recorded.push({ step: first.steps, call });
    first.settle(2);
    first.click(first.handle('cock').id, 1, 1);
    for (let step = 0; step < 120; step++) { first.step(); if (step % 10 === 0) prints.push(fingerprint(first)); }
    const again = sim((r) => lock({ r, tinder: true }));
    playBack(again, recorded);
    const replayed: string[] = [];
    for (let step = 0; step < 120; step++) { again.step(); if (step % 10 === 0) replayed.push(fingerprint(again)); }
    expect(replayed).toEqual(prints);
    expect(again.alight('tinder')).toBe(true);
  });
});

describe('flames', () => {
  /** A tuft of tinder under a log, the log a hand's breadth off to one side or not. */
  const stack = ({ r, aside }: { r: Builder; aside: number }) => {
    r.body({ name: 'tuft', at: [0, 0.5, 0], fixed: true, parts: [part.box([0.06, 0.02, 0.06])], burns: { catches: 'spark', lasts: 5, flame: 0.12 } });
    r.body({ name: 'log', at: [aside, 0.6, 0], fixed: true, parts: [part.cylinder(0.03, 0.3, { rot: [90, 0, 0] })], burns: { catches: 'flame', lasts: 30, flame: 0.3 } });
  };

  it('light what stands in them once it has stood there a while, and nothing outside them', () => {
    const near = sim((r) => stack({ r, aside: 0 }));
    light({ s: near, body: 'tuft' });
    near.run(0.3);
    expect(near.alight('log')).toBe(false);
    near.run(0.5);
    expect(near.alight('log')).toBe(true);
    const far = sim((r) => stack({ r, aside: 0.25 }));
    light({ s: far, body: 'tuft' });
    far.run(6);
    expect(far.alight('log')).toBe(false);
  });

  it('keep the room from rest while something heats in them, but not while they burn steadily', () => {
    const s = sim((r) => stack({ r, aside: 0 }));
    light({ s, body: 'tuft' });
    s.step();
    expect(s.atRest()).toBe(false);
    s.run(1);
    expect(s.alight('log')).toBe(true);
    s.run(0.5);
    expect(s.atRest()).toBe(true);
  });

  it('are still on their way for a hint while something heats in them, and not once all they reach has caught', () => {
    const s = sim((r) => stack({ r, aside: 0 }));
    light({ s, body: 'tuft' });
    s.step();
    expect(standingOf(s).burning).toBe(true);
    s.run(1.5);
    // The log burns on for half a minute, but has nothing left to light: a hint no longer says to wait.
    expect(s.alight('log')).toBe(true);
    expect(standingOf(s).burning).toBe(false);
  });

  it('hold a piece alight where it is: it cannot be taken', () => {
    const s = sim((r) => r.body({ name: 'brand', at: [0, 0.05, 0], carry: true, parts: [part.box([0.2, 0.05, 0.05])], burns: { catches: 'flame', lasts: 20 } }));
    s.settle(1);
    light({ s, body: 'brand' });
    expect(s.take('brand').ok).toBe(false);
  });
});

describe('fuses', () => {
  /** A fuse a metre and a half long along the floor, from x = -0.75 to 0.75, a tuft at the point `at` along it. */
  const cord = ({ r, at }: { r: Builder; at: number }) => {
    r.body({ name: 'tuft', at: [at, 0.01, 0], fixed: true, parts: [part.box([0.04, 0.02, 0.04])], burns: { catches: 'spark', lasts: 3, flame: 0.05 } });
    return r.fuse({ name: 'fuse', points: [[r.room, [-0.75, 0.005, 0]], [r.room, [0, 0.005, 0]], [r.room, [0.75, 0.005, 0]]], speed: 0.5 });
  };
  /** When each end of the fuse flares: the first step each end's flame is there. */
  const ends = (s: Sim) => {
    const reached: (number | null)[] = [null, null];
    for (let step = 0; step < 60 * 5; step++) {
      s.step();
      const view = s.fire!.fuseViews()[0].view;
      for (const end of view.flaring) reached[end] ??= s.steps;
    }
    return reached;
  };

  it('lit at their middle burn to both ends at once', () => {
    const s = sim((r) => cord({ r, at: 0 }));
    light({ s, body: 'tuft' });
    const [left, right] = ends(s);
    expect(left).not.toBeNull();
    expect(left).toBe(right);
    // 0.75 m at 0.5 m/s, less the tuft's flame's reach: a second and a half.
    expect((left! - 1) / 60).toBeCloseTo(1.5 - 0.1, 0);
  });

  it('lit off their middle reach the nearer end first, by twice the distance off over their speed', () => {
    const s = sim((r) => cord({ r, at: -0.25 }));
    light({ s, body: 'tuft' });
    const [left, right] = ends(s);
    expect((right! - left!) / 60).toBeCloseTo((2 * 0.25) / 0.5, 1);
  });

  it('are alight while they burn, and burnt when they have burnt their length', () => {
    const fuseRoom = (r: Builder) => { const fuse = cord({ r, at: 0 }); r.goal(burnt(fuse)); };
    const s = sim(fuseRoom);
    light({ s, body: 'tuft' });
    s.run(0.5);
    expect(s.alight('fuse')).toBe(true);
    expect(s.atRest()).toBe(false);
    s.run(4);
    expect(s.alight('fuse')).toBe(false);
    expect(s.burnt('fuse')).toBe(true);
    expect(s.solved).toBe(true);
  });
});

describe('a fuse on a piece', () => {
  /**
   * Two fuses along the floor with a 16 cm gap between them, a tuft at the first's start, and a stick with a fuse along
   * it, a bridge, lying on the floor beside the gap, and a seat across the gap that takes it.
   */
  const gap = ({ r }: { r: Builder }) => {
    r.body({ name: 'tuft', at: [-0.6, 0.01, 0], fixed: true, parts: [part.box([0.04, 0.02, 0.04])], burns: { catches: 'spark', lasts: 3, flame: 0.05 } });
    r.fuse({ name: 'before', points: [[r.room, [-0.6, 0.005, 0]], [r.room, [-0.08, 0.005, 0]]], speed: 1 });
    r.fuse({ name: 'after', points: [[r.room, [0.08, 0.005, 0]], [r.room, [0.6, 0.005, 0]]], speed: 1 });
    const bridge = r.body({ name: 'bridge', at: [0, 0.01, 0.4], mass: 0.1, carry: true, seatsOnly: 'strict', parts: [part.box([0.2, 0.02, 0.02])] });
    r.fuse({ name: 'bridge fuse', points: [[bridge, [-0.1, 0.022, 0.4]], [bridge, [0.1, 0.022, 0.4]]], speed: 1 });
    r.seat({ name: 'across', at: [0, 0.01, 0], accepts: [bridge], orient: 'any', attach: 'weld' });
    r.seat({ name: 'aside', at: [0, 0.01, 0.4], accepts: [bridge], orient: 'any', attach: 'weld', holding: bridge });
  };
  const burntAlong = (s: Sim, id: string) => s.fire!.fuseViews().find((fuse) => fuse.id === id)?.view.burnt.length ?? 0;

  it('set across a gap carries the fire over it', () => {
    const s = sim((r) => gap({ r }));
    s.settle(1);
    s.take('bridge');
    expect(s.place([0, 0, 0]).ok).toBe(true);
    light({ s, body: 'tuft' });
    // Its two half-metres at a metre a second, and the far end's flare.
    s.run(3.5);
    expect(s.burnt('after')).toBe(true);
  });

  it('left aside, lets the fire stop at the gap', () => {
    const s = sim((r) => gap({ r }));
    light({ s, body: 'tuft' });
    s.run(2);
    expect(s.burnt('before')).toBe(true);
    expect(burntAlong(s, 'after')).toBe(0);
  });

  it('carried, is neither lit nor drawn, and burning cannot be taken', () => {
    const s = sim((r) => {
      gap({ r });
      // A flame by where the bridge lies, which lights its fuse there but not in the hand.
      r.body({ name: 'brand', at: [0, 0.01, 0.45], fixed: true, parts: [part.box([0.04, 0.02, 0.04])], burns: { catches: 'spark', lasts: 20, flame: 0.1 } });
    });
    s.settle(1);
    expect(s.take('bridge').ok).toBe(true);
    light({ s, body: 'brand' });
    s.run(0.5);
    expect(burntAlong(s, 'bridge fuse')).toBe(0);
    expect(s.fire!.fuseViews().some((fuse) => fuse.id === 'bridge fuse')).toBe(false);
    // Set back by the flame, it catches, and while it burns it stays where it is.
    expect(s.place([0, 0, 0.4]).ok).toBe(true);
    s.run(0.05);
    expect(s.alight('bridge fuse')).toBe(true);
    expect(s.take('bridge').ok).toBe(false);
  });
});

describe('a rope that burns', () => {
  /** A weight hung from a beam by a rope that burns, a fuse along the beam ending at the rope's knot. */
  const gallows = (r: Builder) => {
    const beam = r.box({ name: 'beam', at: [0, 2, 0], size: [1.2, 0.05, 0.05], fixed: true });
    const weight = r.box({ name: 'weight', at: [0.5, 1.3, 0], size: [0.1, 0.1, 0.1], mass: 2 });
    const rope = r.cable({ name: 'rope', points: [[beam, [0.5, 1.97, 0]], [weight, [0.5, 1.35, 0]]], burns: true });
    r.body({ name: 'tuft', at: [-0.5, 2.035, 0], fixed: true, parts: [part.box([0.04, 0.02, 0.04])], burns: { catches: 'spark', lasts: 3, flame: 0.05 } });
    r.fuse({ name: 'fuse', points: [[r.room, [-0.5, 2.03, 0]], [r.room, [0.5, 2.03, 0]], [r.room, [0.5, 1.97, 0]]], speed: 1 });
    r.goal(burnt(rope));
    return weight;
  };

  it('holds its load until the fire reaches it, then burns through and drops it', () => {
    const s = sim(gallows);
    s.settle(2);
    expect(s.position('weight')[1]).toBeCloseTo(1.3, 1);
    light({ s, body: 'tuft' });
    let parted: number | null = null, flared: number | null = null;
    for (let step = 0; step < 60 * 4 && parted === null; step++) {
      s.step();
      if (flared === null && s.fire!.fuseViews()[0].view.flaring.includes(1)) flared = s.steps;
      if (s.broken('rope')) parted = s.steps;
    }
    expect(flared).not.toBeNull();
    expect(parted).not.toBeNull();
    // It catches once it has stood in the end's flare a moment, and parts a moment after.
    expect((parted! - flared!) / 60).toBeCloseTo(ROPE_CATCH + ROPE_BURN, 1);
    s.run(1);
    expect(s.position('weight')[1]).toBeCloseTo(0.05, 1);
    expect(s.burnt('rope')).toBe(true);
    s.reset();
    expect(s.broken('rope')).toBe(false);
    expect(s.burnt('rope')).toBe(false);
  });
});

describe('a toggle', () => {
  /** A flap on a clicked hinge with two stops, a quarter turn apart, and a hammer that knocks it from its first. */
  const flap = ({ r, reach }: { r: Builder; reach: number }) => {
    const leaf = r.body({ name: 'leaf', at: [0, 1, 0], mass: 0.1, parts: [part.box([0.02, 0.3, 0.1], { at: [0, 0.15, 0] })] });
    r.hinge(r.room, leaf, { at: [0, 1, 0], axis: [0, 0, 1], stops: [0, -Math.PI / 2], toggle: true, stiffness: 10, damping: 0.5, maxForce: 0.3, handle: { name: 'leaf' } });
    const hammer = r.body({ name: 'hammer', at: [-0.6, 1.2, 0], mass: 1, parts: [part.box([0.04, 0.04, 0.06], { at: [reach, 0, 0] })] });
    r.slide(r.room, hammer, { at: [-0.6, 1.2, 0], axis: [1, 0, 0], stops: [0, 0.4], stiffness: 4000, damping: 40, maxForce: 60, handle: { name: 'hammer' } });
  };
  const angle = (s: Sim) => (s.jointPosition('hinge1') * 180) / Math.PI;

  it('knocked past halfway goes on to its other stop and stays there', () => {
    const s = sim((r) => flap({ r, reach: 0.45 }));
    s.settle(2);
    s.click(s.handle('hammer').id, 1, 1);
    s.settle(4);
    expect(s.stop('hinge1')).toBe(1);
    expect(angle(s)).toBeCloseTo(-90, 0);
  });

  it('knocked less than halfway comes back to where it was', () => {
    const s = sim((r) => flap({ r, reach: 0.2 }));
    s.settle(2);
    s.click(s.handle('hammer').id, 1, 1);
    s.settle(4);
    expect(s.stop('hinge1')).toBe(0);
  });

  it('is clicked from stop to stop as any part is', () => {
    const s = sim((r) => flap({ r, reach: 0 }));
    s.settle(2);
    s.click(s.handle('leaf').id, 1, 1);
    s.settle(3);
    expect(s.stop('hinge1')).toBe(1);
    s.click(s.handle('leaf').id, -1, 1);
    s.settle(3);
    expect(s.stop('hinge1')).toBe(0);
  });

  it('is only for a clicked joint with two stops', () => {
    expect(() => build(room((r) => {
      const leaf = r.box({ at: [0, 1, 0], size: [0.1, 0.1, 0.1] });
      r.hinge(r.room, leaf, { at: [0, 1, 0], axis: [0, 0, 1], stops: [0, 0.5, 1], toggle: true });
    }))).toThrow(/toggle/);
  });
});

describe('a room with fire', () => {
  it('is checked for a flint with nothing to strike, tinder only drawn, and a fuse with nowhere to run', () => {
    const desc = build(room((r) => {
      r.box({ at: [0, 0.1, 0], size: [0.1, 0.1, 0.1], fixed: true, color: '#333' });
      r.body({ name: 'stone', at: [0.5, 0.1, 0], fixed: true, parts: [part.box([0.05, 0.05, 0.05], { flint: true })] });
      r.body({ name: 'drawn', at: [1, 0.1, 0], fixed: true, parts: [part.box([0.05, 0.05, 0.05], { visualOnly: true, burns: { catches: 'spark' } })] });
      const at: Vec3 = [0, 0.01, 1];
      r.fuse({ name: 'stub', points: [[r.room, at], [r.room, at]] });
      r.goal(() => false);
    }));
    const problems = checkRoom(desc);
    expect(problems.some((problem) => problem.includes('flint'))).toBe(true);
    expect(problems.some((problem) => problem.includes('only drawn'))).toBe(true);
    expect(problems.some((problem) => problem.includes('stub'))).toBe(true);
  });
});
