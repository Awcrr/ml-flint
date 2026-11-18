//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The building blocks, each in a tiny room.

import { beforeAll, describe, expect, it } from 'vitest';
import { defineRoom, describe as build, part, type BodyRef, type Builder, type RoomFile } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { fingerprint, playBack, replay, type Recorded } from '../src/core/replay.ts';
import type { SolutionStep } from '../src/core/types.ts';

beforeAll(async () => {
  await initPhysics();
});

const room = (build: (r: Builder) => void) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, build,
});
const sim = (b: (r: Builder) => void) => new Sim(build(room(b)));
const deg = (d: number) => (d * Math.PI) / 180;

describe('cables', () => {
  // A block hung in a loop of cable, the cable running up over a fixed pulley and down to a counterweight.
  const tackle = (counterweight: number) => sim((r) => {
    const block = r.box({ name: 'block', at: [0, 1.5, 0], size: [0.3, 0.2, 0.2], mass: 10, linearDamping: 1 });
    const weight = r.box({ name: 'weight', at: [0.8, 1.5, 0], size: [0.2, 0.2, 0.2], mass: counterweight, linearDamping: 1 });
    r.cable({ points: [[r.room, [-0.15, 2.8, 0]], [block, [-0.15, 1.6, 0]], [block, [0.15, 1.6, 0]], [r.room, [0.15, 2.8, 0]], [r.room, [0.8, 2.8, 0]], [weight, [0.8, 1.6, 0]]] });
  });

  it('gives a block in a loop twice the pull, so a counterweight over half its mass lifts it', () => {
    const s = tackle(5.6);
    s.run(1.5);
    expect(s.position('block')[1]).toBeGreaterThan(1.6);
    // Travel is halved: the counterweight falls twice as far as the block rises.
    const up = s.position('block')[1] - 1.5, down = 1.5 - s.position('weight')[1];
    expect(down / up).toBeCloseTo(2, 0);
  });

  it('lets the block fall when the counterweight is under half its mass', () => {
    const s = tackle(4.4);
    s.run(1.5);
    expect(s.position('block')[1]).toBeLessThan(1.4);
  });

  it('keeps its length with a load hanging in it', () => {
    // A block hung in a loop of cable tied to the ceiling at both ends.
    const s = sim((r) => {
      const block = r.box({ name: 'block', at: [0, 1.5, 0], size: [0.3, 0.2, 0.2], mass: 10, linearDamping: 1 });
      r.cable({ points: [[r.room, [-0.15, 2.8, 0]], [block, [-0.15, 1.6, 0]], [block, [0.15, 1.6, 0]], [r.room, [0.15, 2.8, 0]]] });
    });
    s.run(2);
    const cable = s.desc.cables[0];
    const path = s.cablePath(cable.id);
    const span = path.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - path[i][0], p[1] - path[i][1], p[2] - path[i][2]), 0);
    expect(Math.abs(span - cable.length)).toBeLessThan(0.005);
  });

  it('winds in on a drum, by the drum radius per radian', () => {
    const s = sim((r) => {
      const frame = r.box({ at: [-1, 1, 0], size: [0.1, 0.3, 0.3], fixed: true });
      const drum = r.body({ name: 'drum', at: [-1, 1, 0.25], role: 'worked', mass: 1, parts: [part.cylinder(0.1, 0.2, { rot: [90, 0, 0] })] });
      const winch = r.hinge(frame, drum, { at: [-1, 1, 0.25], axis: [0, 0, 1], stops: Array.from({ length: 9 }, (_, i) => (i * Math.PI) / 2), start: 0 });
      const load = r.box({ name: 'load', at: [0.5, 1.2, 0.25], size: [0.2, 0.2, 0.2], mass: 2, linearDamping: 1 });
      r.cable({ points: [[r.room, [-1, 1.1, 0.25]], [r.room, [-1, 2.8, 0.25]], [r.room, [0.5, 2.8, 0.25]], [load, [0.5, 1.3, 0.25]]], drum: { joint: winch, radius: 0.1 } });
    });
    s.run(1);
    const before = s.position('load')[1];
    for (let i = 0; i < 4; i++) { s.click(s.handle('drum').id, 1); s.settle(3); }
    expect(s.position('load')[1] - before).toBeCloseTo(0.1 * 2 * Math.PI, 1);
  });

  it('rides over an edge only while its straight run would pass beneath it', () => {
    // A sill on the floor, and beyond it a block roped to a point on the far wall: low, the rope rides over the sill.
    const rig = (anchorY: number) => sim((r) => {
      const sill = r.box({ name: 'sill', at: [0, 0.15, 0], size: [0.2, 0.3, 0.6], fixed: true });
      const block = r.box({ name: 'block', at: [-1, 0.1, 0], size: [0.2, 0.2, 0.2], mass: 2, linearDamping: 1 });
      r.cable({ points: [[r.room, [1.5, anchorY, 0]], [sill, [0, 0.31, 0], { over: true }], [block, [-0.9, 0.1, 0]]] });
    });
    const span = (p: number[][]) => p.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - p[i][0], q[1] - p[i][1], q[2] - p[i][2]), 0);
    // From 0.4 m up the straight run would pass 10 cm under the sill's edge: the rope bends over it, and is built as long.
    const low = rig(0.4);
    low.run(1);
    const bent = low.cablePath(low.desc.cables[0].id);
    expect(bent[1][1]).toBeCloseTo(0.31, 3);
    expect(Math.abs(bent[1][0])).toBeLessThan(0.005);
    expect(Math.abs(span(bent) - low.desc.cables[0].length)).toBeLessThan(0.005);
    // From 1.2 m up it clears the edge and runs straight: the edge lies on it and does nothing.
    const high = rig(1.2);
    high.run(1);
    const straight = high.cablePath(high.desc.cables[0].id);
    const [a, p, b] = straight;
    const across = Math.hypot(...[0, 1, 2].map((k) => (p[k] - a[k]) - ((b[k] - a[k]) * (p[0] - a[0])) / (b[0] - a[0])));
    expect(across).toBeLessThan(1e-6);
    expect(straight[1][1]).toBeGreaterThan(0.5);
    expect(Math.abs(span(straight) - Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))).toBeLessThan(1e-9);
  });

  it('runs over a pulley carried from peg to peg, its weight dragging the load toward the peg it stands on', () => {
    // Two pegs on the floor, and a far one; a pulley block seated on the first, which goes only on a peg. A cable runs
    // level from a crate pressed against the first peg, over the block, up over a fixed pulley and down to a weight.
    const PEG = 0.06, EYE = PEG + 0.05;
    const pegs: Record<string, [number, number]> = { 'peg A': [-1, 0], 'peg B': [1, 0], 'far peg': [2.6, 2.6] };
    const s = sim((r) => {
      const block = r.body({ name: 'block', at: [-1, EYE, 0], mass: 1, carry: true, seatsOnly: true, parts: [part.box([0.1, 0.1, 0.1])] });
      for (const [name, [x, z]] of Object.entries(pegs)) {
        r.box({ at: [x, PEG / 2, z], size: [0.3, PEG, 0.3], fixed: true });
        r.seat({ name, at: [x, EYE, z], accepts: [block], attach: 'hinge', holding: name === 'peg A' ? block : undefined });
      }
      const crate = r.box({ name: 'crate', at: [-0.69, 0.15, 0], size: [0.3, 0.3, 0.3], mass: 3, friction: 0.5, linearDamping: 1 });
      const weight = r.box({ name: 'weight', at: [0, 0.6, -1.5], size: [0.14, 0.18, 0.14], mass: 2.5, linearDamping: 0.5 });
      r.cable({ points: [[crate, [-0.69, EYE, 0]], [block, [-1, EYE, 0]], [r.room, [0, 2.6, -1.5]], [weight, [0, 0.69, -1.5]]] });
    });
    const cable = s.desc.cables[0];
    const path = () => { const p = s.cablePath(cable.id); return p.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - p[i][0], q[1] - p[i][1], q[2] - p[i][2]), 0); };
    const put = (peg: string) => s.place([pegs[peg][0], PEG, pegs[peg][1]]);
    expect(s.seated('peg A')).toBe('block');
    s.run(2);
    expect(s.position('crate')[0]).toBeCloseTo(-0.7, 2);
    const hanging = s.position('weight')[1];

    // While the block is carried, the cable is held where it was taken from: nothing moves.
    expect(s.take('block').ok).toBe(true);
    s.run(1);
    expect(s.position('weight')[1]).toBeCloseTo(hanging, 2);
    expect(s.place([0, 0, 1]).ok).toBe(false); // only on a peg
    expect(put('far peg').ok).toBe(false); // the weight cannot rise far enough to give the cable
    // Seated farther along the cable, the block lifts the weight by what it takes up, and the weight drags the crate
    // to it; carried back, the same the other way.
    expect(put('peg B').ok).toBe(true);
    expect(s.seated('peg B')).toBe('block');
    expect(s.position('weight')[1] - hanging).toBeGreaterThan(1);
    expect(Math.abs(path() - cable.length)).toBeLessThan(0.01);
    s.run(5);
    expect(s.position('crate')[0]).toBeCloseTo(0.7, 2);
    expect(s.take('block').ok && put('peg A').ok).toBe(true);
    s.run(5);
    expect(s.position('crate')[0]).toBeCloseTo(-0.7, 2);
    expect(s.position('weight')[1]).toBeCloseTo(hanging, 2);
  });
});

describe('seats', () => {
  it('snap a piece set down near them into place', () => {
    let seat!: ReturnType<Builder['seat']>;
    const s = sim((r) => {
      r.box({ name: 'peg', at: [-1, 0.15, 1], size: [0.1, 0.3, 0.1], carry: true });
      seat = r.seat({ name: 'socket', at: [0.5, 0.15, 0], radius: 0.12 });
    });
    s.run(0.5);
    replay(s, [{ take: 'peg' }, { put: 'peg', at: [0.56, 0, 0.04] }] as SolutionStep[]);
    expect(s.position('peg')[0]).toBeCloseTo(0.5, 2);
    expect(s.position('peg')[2]).toBeCloseTo(0, 2);
    expect(seat.holds()(s)).toBe(true);
  });

  // A crank gear and an output gear with an empty peg between them; an idler gear sits on the peg.
  const train = () => sim((r) => {
    const gear = (name: string, x: number, carry: boolean) => r.body({
      name, at: [x, 1, 0], mass: 0.5, carry, role: carry ? 'loose' : 'worked',
      parts: [part.gear(0.1, 0.04, 16, { rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.03, 0.05, { rot: [90, 0, 0] })],
    });
    const crank = gear('crank', 0, false);
    r.hinge(r.room, crank, { at: [0, 1, 0], axis: [0, 0, 1], stops: Array.from({ length: 9 }, (_, i) => (i * Math.PI) / 4), start: 0 });
    const out = gear('out', 0.4, false);
    r.hinge(r.room, out, { at: [0.4, 1, 0], axis: [0, 0, 1], friction: 0.1 });
    gear('idler', -1.2, true);
    r.box({ at: [-1.2, 0.45, 0], size: [0.3, 0.9, 0.3], fixed: true });
    r.seat({ name: 'peg', at: [0.2, 1, 0], attach: 'hinge', axis: [0, 0, 1], radius: 0.1 });
  });

  it('mesh seated gears, and an idler turns the output the same way as the crank', () => {
    const s = train();
    s.run(0.5);
    const out = s.desc.joints.find((j) => j.b === 'out')!.id;
    s.click(s.handle('crank').id, 1, 2); s.settle(3);
    expect(Math.abs(s.jointPosition(out))).toBeLessThan(0.05);
    replay(s, [{ take: 'idler' }, { put: 'idler', at: [0.2, 1, 0] }] as SolutionStep[]);
    s.click(s.handle('crank').id, 1, 2); s.settle(3);
    expect(s.jointPosition(out)).toBeCloseTo(Math.PI / 2, 1);
  });
});

describe('coils', () => {
  // A live spring platform in two storeys: a base on the floor, a deck floating on the lower storey's coils and a
  // platform on the upper storey's, each on a slide, resting on stops 10 cm tall while its storey is empty. Two spring
  // seats to a storey, the upper ones over the lower; three alike coils and a shorter one standing on the floor; a 1 kg
  // block on the platform and a 3 kg weight on the floor.
  const L = 0.3, SHORT = 0.2, K = 200, G = 9.81, BASE = 0.1, STOP = 0.1, DECK_T = 0.04, PLAT_T = 0.08;
  const M_DECK = 0.4, M_PLAT = 0.5, M_BLOCK = 1, M_WEIGHT = 3;
  const DECK_Y = BASE + L + DECK_T / 2, PLAT_Y = DECK_Y + DECK_T / 2 + L + PLAT_T / 2;
  const X = [-0.13, 0.13];
  // Where the room builds each seat: 'lower 0' on the base, 'upper 1' on the deck.
  const seatAt = (seat: string): [number, number, number] => {
    const [storey, i] = seat.split(' ');
    return [X[Number(i)], storey === 'lower' ? BASE : DECK_Y + DECK_T / 2, 0];
  };
  const stack = (held?: string) => sim((r) => {
    const base = r.box({ name: 'base', at: [0, BASE / 2, 0], size: [0.8, BASE, 0.3], fixed: true });
    for (const x of [-0.33, 0.33]) r.box({ at: [x, BASE + STOP / 2, 0], size: [0.06, STOP, 0.2], fixed: true });
    const stops = [-0.33, 0.33].map((x) => part.box([0.06, STOP, 0.2], { at: [x, DECK_T / 2 + STOP / 2, 0] }));
    const deck = r.body({ name: 'deck', at: [0, DECK_Y, 0], mass: M_DECK, parts: [part.box([0.72, DECK_T, 0.24]), ...stops] });
    r.slide(r.room, deck, { at: [0, DECK_Y, 0], axis: [0, 1, 0], limits: [-0.25, 0.1], friction: 8 });
    const platform = r.box({ name: 'platform', at: [0, PLAT_Y, 0], size: [0.72, PLAT_T, 0.24], mass: M_PLAT });
    r.slide(r.room, platform, { at: [0, PLAT_Y, 0], axis: [0, 1, 0], limits: [-0.5, 0.1], friction: 8 });
    r.box({ name: 'block', at: [0, PLAT_Y + PLAT_T / 2 + 0.05, 0], size: [0.1, 0.1, 0.1], mass: M_BLOCK, carry: true });
    // A seat that holds a coil has it built standing in the seat.
    const coils = [0, 1, 2].map((i) => r.coil({ name: `coil ${i}`, at: i === 2 && held ? seatAt(held) : [-1 + 0.3 * i, 0, 1], radius: 0.05, length: L, stiffness: K, mass: 0.15 }));
    r.coil({ name: 'short coil', at: [0.2, 0, 1], radius: 0.05, length: SHORT, stiffness: K, mass: 0.1 });
    r.box({ name: 'weight', at: [1, 0.1, -1], size: [0.2, 0.2, 0.2], mass: M_WEIGHT, carry: true });
    X.forEach((_, i) => {
      for (const [storey, body, under] of [['lower', base, deck], ['upper', deck, platform]] as const) {
        const name = `${storey} ${i}`;
        r.seat({ name, body, at: seatAt(name), attach: 'spring', under, holding: held === name ? coils[2] : undefined });
      }
    });
  });
  // Each storey's height now: how far its coils are squeezed, from the free length.
  const squeeze = (s: Sim) => {
    const deck = s.position('deck')[1], platform = s.position('platform')[1];
    return { lower: L - (deck - DECK_T / 2 - BASE), upper: L - (platform - PLAT_T / 2 - deck - DECK_T / 2) };
  };
  // Put a coil into a seat (taking it first unless it is in hand): aimed at the seat's point where it is now (the
  // upper seats ride on the deck).
  const seatIn = (s: Sim, coil: string, seat: string) => {
    const [storey, i] = seat.split(' ');
    const y = storey === 'lower' ? BASE : s.position('deck')[1] + DECK_T / 2;
    replay(s, [...(s.held() === coil ? [] : [{ take: coil }]), { put: coil, at: [X[Number(i)], y, 0] }] as SolutionStep[]);
    expect(s.seated(seat)).toBe(coil);
  };
  const hooke = (measured: number, kg: number, k: number) => expect(Math.abs(measured / ((kg * G) / k) - 1)).toBeLessThan(0.03);

  it('hold up a loaded platform by Hooke\'s law: two side by side stiffer, two stacked softer and a storey taller', () => {
    const s = stack();
    s.run(1);
    // Nothing seated: both storeys sit on their stops.
    expect(squeeze(s).lower).toBeCloseTo(L - STOP, 2);
    expect(squeeze(s).upper).toBeCloseTo(L - STOP, 2);

    seatIn(s, 'coil 0', 'upper 0');
    s.run(2);
    const one = squeeze(s), h1 = s.position('platform')[1];
    hooke(one.upper, M_PLAT + M_BLOCK, K);
    expect(s.springLength('coil 0')).toBeCloseTo(L - one.upper, 3);

    // Side by side, the two share the load: each squeezed half as far, and the platform stands higher.
    seatIn(s, 'coil 1', 'upper 1');
    s.run(2);
    const two = squeeze(s);
    hooke(two.upper, M_PLAT + M_BLOCK, 2 * K);
    expect(s.position('platform')[1]).toBeGreaterThan(h1 + 0.03);

    // Stacked, one in each storey, each carries everything above it: together squeezed further than one alone.
    seatIn(s, 'coil 1', 'lower 1');
    s.run(2);
    const stacked = squeeze(s);
    hooke(stacked.lower, M_DECK + M_PLAT + M_BLOCK, K);
    hooke(stacked.upper, M_PLAT + M_BLOCK, K);
    expect(stacked.lower + stacked.upper).toBeGreaterThan(1.8 * one.upper);
    // Under this light a load the stack stands taller still, being a storey taller.
    expect(s.position('platform')[1]).toBeGreaterThan(h1 + L - STOP - stacked.lower - 0.005);
  });

  it('let a loaded platform down onto its stops when one is taken out, and lift it again when it goes back', () => {
    const s = stack();
    const recorded: (Recorded & { print: string })[] = [];
    s.onAct = (call) => recorded.push({ step: s.steps, call, print: fingerprint(s) });
    seatIn(s, 'coil 0', 'upper 0');
    s.run(2);
    const h1 = s.position('platform')[1];
    s.take('coil 0');
    s.run(2);
    expect(s.held()).toBe('coil 0');
    expect(s.seated('upper 0')).toBe(null);
    expect(squeeze(s).upper).toBeCloseTo(L - STOP, 2);
    // It goes in although the platform is down on its stops, squeezed into the gap there.
    expect(s.placement([X[0], s.position('deck')[1] + DECK_T / 2, 0])?.length).toBeCloseTo(STOP, 2);
    seatIn(s, 'coil 0', 'upper 0');
    s.run(2);
    expect(s.position('platform')[1]).toBeCloseTo(h1, 3);
    // A plain piece does not go into a spring seat.
    expect(s.take('block').ok).toBe(true);
    expect(s.openSeats()).toEqual([]);
    s.run(1);

    // Played back from its recorded actions, it goes as it went.
    const again = stack();
    playBack(again, recorded, (r) => expect(fingerprint(again)).toBe((r as (typeof recorded)[number]).print));
    while (again.steps < s.steps) again.step();
    expect(fingerprint(again)).toBe(fingerprint(s));
  });

  it('only push: a short coil stands free under the platform until a heavier load brings it down onto it', () => {
    const s = stack();
    seatIn(s, 'coil 0', 'upper 0');
    seatIn(s, 'short coil', 'upper 1');
    s.run(2);
    // The long coil alone holds the platform, above the short one's reach, and the short one is drawn its own length.
    hooke(squeeze(s).upper, M_PLAT + M_BLOCK, K);
    expect(s.springLength('short coil')).toBeCloseTo(SHORT, 6);
    // With the weight on too, both push: k (L - gap) + k (SHORT - gap) = the load.
    replay(s, [{ take: 'weight' }, { put: 'weight', on: 'platform', offset: [0.2, 0] }] as SolutionStep[]);
    s.run(2);
    const gap = L - squeeze(s).upper, expected = (K * (L + SHORT) - (M_PLAT + M_BLOCK + M_WEIGHT) * G) / (2 * K);
    expect(Math.abs(gap - expected)).toBeLessThan(0.003);
    expect(s.springLength('short coil')).toBeCloseTo(gap, 2);
  });

  it('start the room in a seat when it holds one, and again after a reset', () => {
    const s = stack('lower 0');
    expect(s.seated('lower 0')).toBe('coil 2');
    expect(s.position('coil 2')[0]).toBeCloseTo(X[0], 6);
    s.run(2);
    hooke(squeeze(s).lower, M_DECK + M_PLAT + M_BLOCK, K);
    s.take('coil 2');
    s.run(2);
    expect(squeeze(s).lower).toBeCloseTo(L - STOP, 2);
    s.reset();
    expect(s.seated('lower 0')).toBe('coil 2');
    s.run(2);
    hooke(squeeze(s).lower, M_DECK + M_PLAT + M_BLOCK, K);
  });

  it('are refused by the builder where they could not work', () => {
    expect(() => sim((r) => {
      const plank = r.box({ at: [0, 0.5, 0], size: [0.4, 0.04, 0.2], carry: true });
      r.seat({ at: [0, 0.1, 0], attach: 'spring', under: plank });
    })).toThrow(/cannot carry/);
    expect(() => sim((r) => {
      const plank = r.box({ at: [0, 0.5, 0], size: [0.4, 0.04, 0.2] });
      const peg = r.box({ at: [0, 0.1, 0], size: [0.04, 0.2, 0.04], carry: true });
      r.seat({ at: [0, 0.1, 0], attach: 'spring', under: plank, holding: peg });
    })).toThrow(/holds a coil/);
  });
});

describe('wrapping hinges', () => {
  // A wheel on the wall that clicks round a quarter turn at a time, on round without end.
  const wheel = () => sim((r) => {
    const w = r.body({ name: 'wheel', at: [0, 1.2, -2], mass: 2, role: 'worked', parts: [part.cylinder(0.3, 0.05, { rot: [90, 0, 0] })] });
    r.hinge(r.room, w, { at: [0, 1.2, -2], axis: [0, 0, 1], stops: [0, 1, 2, 3].map((i) => (i * Math.PI) / 2), wrap: true });
  });

  it('clicks round and round either way, never coming to an end', () => {
    const s = wheel();
    s.run(0.5);
    const h = s.handle('wheel').id, joint = s.desc.joints[0].id;
    for (let i = 0; i < 10; i++) { expect(s.click(h, 1).ok).toBe(true); s.settle(3); }
    expect(s.jointPosition(joint)).toBeCloseTo(10 * (Math.PI / 2), 1);
    for (let i = 0; i < 25; i++) { expect(s.click(h, -1).ok).toBe(true); s.settle(3); }
    expect(s.jointPosition(joint)).toBeCloseTo(-15 * (Math.PI / 2), 1);
    // Five at once, as Shift gives, goes on round too.
    s.click(h, 1, 5); s.settle(4);
    expect(s.jointPosition(joint)).toBeCloseTo(-10 * (Math.PI / 2), 1);
  });

  it('is only a clicked hinge whose stops rise within one turn', () => {
    const build = (o: Record<string, unknown>, slide = false) => () => sim((r) => {
      const b = r.box({ at: [0, 1, 0], size: [0.2, 0.2, 0.2], mass: 1 });
      (slide ? r.slide : r.hinge).call(r, r.room, b, { at: [0, 1, 0], axis: [0, 0, 1], ...o });
    });
    expect(build({ stops: [0, 1], wrap: true }, true)).toThrow(/clicked hinge/);
    expect(build({ stops: [0, 4, 7], wrap: true })).toThrow(/within one turn/);
    expect(build({ stops: [0, 2, 1], wrap: true })).toThrow(/within one turn/);
    expect(build({ stops: [0, 1, 2], wrap: true, limits: [0, 2] })).toThrow(/no limits/);
  });
});

describe('ratchets', () => {
  it('hold a loaded arm while the pawl is in, and let it fall when the pawl is lifted', () => {
    const s = sim((r) => {
      const post = r.box({ at: [0, 0.5, 0], size: [0.1, 1, 0.1], fixed: true });
      const pawl = r.body({ name: 'pawl', at: [0.2, 1.15, 0.1], role: 'worked', mass: 0.2, parts: [part.box([0.15, 0.03, 0.03])] });
      const lever = r.hinge(post, pawl, { at: [0.15, 1.15, 0.1], axis: [0, 0, 1], stops: [0, deg(30)], start: 0 });
      const arm = r.body({ name: 'arm', at: [0.3, 1.05, 0], mass: 2, parts: [part.box([0.6, 0.05, 0.05])] });
      r.hinge(post, arm, { at: [0, 1.05, 0], axis: [0, 0, 1], limits: [-1.2, 1.2], ratchet: { dir: 1, pawl: lever, engaged: 0 } });
    });
    const arm = s.desc.joints.find((j) => j.b === 'arm')!.id;
    s.run(2);
    expect(s.jointPosition(arm)).toBeGreaterThan(-0.08);
    s.click(s.handle('pawl').id, 1); s.run(2);
    expect(s.jointPosition(arm)).toBeLessThan(-0.8);
  });
});

describe('notches', () => {
  // A flag: a balanced arm on a level pin, with a lip at each end, notched level and tipped 0.3 rad down.
  const flag = (notches: { at: number[]; hold: number }, o: { stops?: number[]; ratchet?: { dir: 1 | -1 } } = {}) => sim((r) => {
    const post = r.box({ at: [0, 0.55, -0.15], size: [0.1, 1.1, 0.1], fixed: true });
    const lip = (x: number) => part.box([0.02, 0.06, 0.16], { at: [x, 0.05, 0] });
    const arm = r.body({ name: 'arm', at: [0, 1.2, 0], mass: 0.6, parts: [part.box([0.9, 0.04, 0.16]), lip(-0.44), lip(0.44)] });
    r.hinge(post, arm, { name: 'pin', at: [0, 1.2, 0], axis: [0, 0, 1], limits: [-0.35, 0.05], notches, ...o });
    r.box({ name: 'small', at: [-1.5, 0.05, 1], size: [0.1, 0.1, 0.1], mass: 0.4, carry: true });
    r.box({ name: 'big', at: [-1.2, 0.06, 1], size: [0.12, 0.12, 0.12], mass: 1, carry: true });
  });

  it('hold a flag against a light push, give way to a heavier one, and keep it in the next notch', () => {
    const s = flag({ at: [0, -0.3], hold: 2 });
    // 0.4 kg 35 cm out is 1.4 N·m, under the 2 N·m hold: it only leans the flag.
    replay(s, [{ take: 'small' }, { put: 'small', at: [0.35, 1.22, 0] }] as SolutionStep[]);
    s.run(2);
    expect(Math.abs(s.jointPosition('pin'))).toBeLessThan(0.01);
    // Another 1 kg 20 cm out makes 3.3 N·m: it gives way, and goes on down to its limit.
    replay(s, [{ take: 'big' }, { put: 'big', at: [0.2, 1.22, 0] }] as SolutionStep[]);
    expect(s.jointPosition('pin')).toBeLessThan(-0.33);
    expect(s.position('small')[1]).toBeGreaterThan(1);
    // Unloaded, it stays down in its second notch.
    replay(s, [{ take: 'big' }, { put: 'big', at: [-1.2, 0, 1] }, { take: 'small' }, { put: 'small', at: [-1.5, 0, 1] }] as SolutionStep[]);
    s.run(2);
    expect(s.jointPosition('pin')).toBeCloseTo(-0.3, 2);
  });

  it('go on a passive joint without a ratchet, inside its limits', () => {
    expect(() => flag({ at: [0], hold: 2 }, { stops: [0, 0.2] })).toThrow(/passive/);
    expect(() => flag({ at: [0], hold: 2 }, { ratchet: { dir: 1 } })).toThrow(/ratchet/);
    expect(() => flag({ at: [0, -0.5], hold: 2 })).toThrow(/outside its limits/);
  });
});

describe('beams', () => {
  it('split at a splitter and light both targets', () => {
    let a!: ReturnType<Builder['receiver']>, b!: ReturnType<Builder['receiver']>;
    const s = sim((r) => {
      r.emitter({ at: [-1.5, 1, 0], dir: [1, 0, 0] });
      r.body({ at: [0, 1, 0], rot: [0, 45, 0], fixed: true, parts: [part.box([0.02, 0.3, 0.3], { splitter: true })] });
      a = r.receiver({ at: [1.5, 1, 0], facing: [-1, 0, 0] });
      b = r.receiver({ at: [0, 1, 1.5], facing: [0, 0, -1] });
    });
    s.run(0.1);
    expect(a.lit(s)).toBe(true);
    expect(b.lit(s)).toBe(true);
  });
});

describe('couplings', () => {
  it('run free while the clutch is out, and pick up from there when it goes in', () => {
    const s = sim((r) => {
      const crank = r.box({ name: 'crank', at: [0, 1, 0], size: [0.3, 0.04, 0.04], role: 'worked', mass: 0.5 });
      const c = r.hinge(r.room, crank, { at: [0, 1, 0], axis: [0, 0, 1], stops: Array.from({ length: 9 }, (_, i) => (i * Math.PI) / 4), start: 0 });
      const wheel = r.box({ name: 'wheel', at: [0.8, 1, 0], size: [0.3, 0.04, 0.04], mass: 0.5 });
      const w = r.hinge(r.room, wheel, { at: [0.8, 1, 0], axis: [0, 0, 1], friction: 0.5 });
      const lever = r.box({ name: 'clutch', at: [0.4, 0.5, 0], size: [0.04, 0.3, 0.04], role: 'worked', mass: 0.2 });
      const k = r.hinge(r.room, lever, { at: [0.4, 0.4, 0], axis: [0, 0, 1], stops: [0, deg(25)], start: 0 });
      r.couple(c, w, 1, 0, { clutch: { joint: k, engaged: 1 } });
    });
    const w = s.desc.joints.find((j) => j.b === 'wheel')!.id;
    s.click(s.handle('crank').id, 1, 2); s.settle(3);
    expect(Math.abs(s.jointPosition(w))).toBeLessThan(0.05);
    s.click(s.handle('clutch').id, 1); s.settle(2);
    s.click(s.handle('crank').id, 1, 2); s.settle(3);
    expect(s.jointPosition(w)).toBeCloseTo(Math.PI / 2, 1);
  });

  it('add two drivers for a mix, like an adding lever', () => {
    const s = sim((r) => {
      const slider = (name: string, z: number, clicked: boolean) => {
        const b = r.box({ name, at: [0, 1, z], size: [0.1, 0.1, 0.1], role: 'worked', mass: 0.5 });
        return r.slide(r.room, b, { at: [0, 1, z], axis: [1, 0, 0], ...(clicked ? { stops: [0, 0.1, 0.2, 0.3], start: 0 } : {}) });
      };
      const a = slider('a', -0.5, true), b = slider('b', 0, true), c = slider('c', 0.5, false);
      r.mix(c, [[a, 0.5], [b, 0.5]]);
    });
    const c = s.desc.joints.find((j) => j.b === 'c')!.id;
    s.click(s.handle('a').id, 1, 2); s.settle(3);
    expect(s.jointPosition(c)).toBeCloseTo(0.1, 2);
    s.click(s.handle('b').id, 1, 3); s.settle(3);
    expect(s.jointPosition(c)).toBeCloseTo(0.25, 2);
  });
});

describe('jaws', () => {
  // Two jaws on a crosspiece (fixed, unless given one), the right stepping with the left: closed, each one's face
  // stands 11 mm inside the box, so each motor squeezes it.
  const tune = { stiffness: 2500, damping: 300, maxForce: 120 };
  const jaws = (r: Builder, stops: [number, number], cross: BodyRef = r.box({ at: [0, 1.29, 0], size: [1, 0.08, 0.22], fixed: true })) => {
    const jaw = (side: -1 | 1, name: string) => r.box({ name, at: [side * 0.215, 1, 0], size: [0.03, 0.5, 0.3], role: 'worked', mass: 0.8, friction: 0.8 });
    const left = r.slide(cross, jaw(-1, 'left jaw'), { at: [-0.215, 1, 0], axis: [1, 0, 0], stops, ...tune });
    r.slide(cross, jaw(1, 'right jaw'), { at: [0.215, 1, 0], axis: [1, 0, 0], stops: [0, -stops[1]], with: left, ...tune });
  };

  it('closed together, grip a load by friction alone and hold it off its stand without creeping', () => {
    const s = sim((r) => {
      jaws(r, [0, 0.111]);
      const stand = r.box({ name: 'stand', at: [0, 0.45, 0], size: [0.12, 0.9, 0.12], role: 'worked', mass: 3 });
      r.slide(r.room, stand, { at: [0, 0.45, 0], axis: [0, 1, 0], stops: [-0.3, 0], start: 1, stiffness: 30000, damping: 3000, maxForce: 300 });
      // Heavier than jaws joined by r.couple hold: the follower squeezes only as hard as the load pushes it.
      r.box({ name: 'box', at: [0, 1, 0], size: [0.2, 0.2, 0.2], mass: 3, friction: 0.8 });
    });
    // One handle works both jaws.
    expect(s.desc.handles.map((h) => h.name)).toEqual(['left jaw', 'stand']);
    s.run(0.5);
    s.click(s.handle('left jaw').id, 1); s.settle(3);
    s.click(s.handle('stand').id, -1); s.settle(3);
    const held = s.position('box');
    expect(held[1]).toBeGreaterThan(0.99);
    expect(Math.abs(held[0])).toBeLessThan(0.001);
    s.run(20);
    const now = s.position('box');
    expect(Math.hypot(now[0] - held[0], now[1] - held[1], now[2] - held[2])).toBeLessThan(1e-4);
  });

  it('give up together when one is held back, so the other does not push on alone', () => {
    const s = sim((r) => {
      jaws(r, [0, 0.1]);
      r.box({ at: [-0.15, 1, 0], size: [0.04, 0.2, 0.1], fixed: true }); // a post 3 cm into the left jaw's way
    });
    const right = s.desc.joints.find((j) => j.b === 'right jaw')!.id;
    s.click(s.handle('left jaw').id, 1);
    s.run(0.4);
    expect(s.jointPosition(right)).toBeLessThan(-0.09);
    s.run(1);
    expect(Math.abs(s.jointPosition(right))).toBeLessThan(0.005);
  });

  it('on a crosspiece lifted from a travelling carriage hold a load by friction once the room asks more of the solver', () => {
    // A 1 kg box gripped, lifted 30 cm by a clicked slide under a carriage, and carried 2 m in 20 clicks: how far it
    // has moved between the jaws. At the engine's default settings it climbs them till it meets the crosspiece.
    const carried = (physics?: RoomFile['physics']) => {
      const s = new Sim(build({ ...room((r) => {
        const carriage = r.box({ name: 'carriage', at: [0, 2.4, 0], size: [0.3, 0.1, 0.3], role: 'worked', mass: 10 });
        r.slide(r.room, carriage, { at: [0, 2.4, 0], axis: [1, 0, 0], stops: Array.from({ length: 21 }, (_, i) => i / 10), stiffness: 3000, damping: 2600, maxForce: 150 });
        const cross = r.box({ name: 'crosspiece', at: [0, 1.29, 0], size: [0.6, 0.08, 0.22], role: 'worked', mass: 2 });
        r.slide(carriage, cross, { at: [0, 1.29, 0], axis: [0, 1, 0], stops: [0, 0.3], stiffness: 15000, damping: 10000, maxForce: 300 });
        jaws(r, [0, 0.111], cross);
        r.box({ at: [0, 0.45, 0], size: [0.12, 0.9, 0.12], fixed: true });
        r.box({ name: 'box', at: [0, 1, 0], size: [0.2, 0.2, 0.2], mass: 1, friction: 0.8 });
      }), physics }));
      const inJaws = () => [0, 1, 2].map((k) => s.position('box')[k] - s.position('crosspiece')[k]);
      s.run(0.5);
      s.click(s.handle('left jaw').id, 1); s.settle(3);
      s.click(s.handle('crosspiece').id, 1); s.settle(3);
      const lifted = inJaws();
      for (let i = 0; i < 20; i++) { s.click(s.handle('carriage').id, 1); s.settle(4); }
      expect(s.position('carriage')[0]).toBeGreaterThan(1.95);
      const now = inJaws();
      return Math.hypot(now[0] - lifted[0], now[1] - lifted[1], now[2] - lifted[2]);
    };
    expect(carried()).toBeGreaterThan(0.02);
    expect(carried({ pgsIterations: 12 })).toBeLessThan(0.0005);
    expect(() => carried({ pgsIterations: 0 })).toThrow(/whole number/);
  });
});
