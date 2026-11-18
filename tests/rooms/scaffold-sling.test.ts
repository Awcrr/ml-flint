//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { beforeAll, expect, it } from 'vitest';
import room from '../../src/rooms/scaffold-sling.ts';
import { describe as build } from '../../src/core/builder.ts';
import { Sim, initPhysics } from '../../src/core/sim.ts';
import { roomTests } from '../room-tests.ts';

roomTests(room);

beforeAll(async () => {
  await initPhysics();
});

// The answer's hooks, then clicks of the hand wheel (W) and the trolley (T), each run to rest; [handle, direction, n],
// n = 5 a Shift click.
function play(variant: number, eye: number, clicks: ['W' | 'T', 1 | -1, number][]): Sim {
  const sim = new Sim(build(room, variant));
  sim.run(1);
  const y = [0.485, 0.545, 0.585][variant];
  sim.take('left hook'); sim.settle(40); sim.place([-eye, y, 0.6]); sim.settle(40);
  sim.take('right hook'); sim.settle(40); sim.place([eye, y, 0.6]); sim.settle(40);
  const wheel = sim.handle('hand wheel').id, trolley = sim.handle('trolley').id;
  for (const [handle, dir, n] of clicks) {
    sim.click(handle === 'W' ? wheel : trolley, dir, n);
    sim.settle(40);
  }
  return sim;
}

it('holds the right pair hoisted with the trolley standing off over the gantry', () => {
  // Wound 13, the trolley out and back, let down to 3, out again, then Shift clicks: neither leg parts.
  const sim = play(1, 0.94, [['W', 1, 5], ['W', 1, 5], ['W', 1, 1], ['W', 1, 1], ['W', 1, 1], ['T', 1, 5], ['T', -1, 5],
    ['W', -1, 5], ['W', -1, 5], ['T', 1, 5], ['W', 1, 5], ['W', 1, 5], ['W', 1, 5]]);
  expect(sim.broken('left leg') || sim.broken('right leg')).toBe(false);
});

it('holds the right pair lowered beside the trestles and brought back', () => {
  const sim = play(0, 1.2, [...Array(8).fill(['W', 1, 1]), ['T', 1, 1], ...Array(8).fill(['W', -1, 1]), ['T', -1, 1],
    ...Array(5).fill(['W', 1, 1])]);
  expect(sim.broken('left leg') || sim.broken('right leg')).toBe(false);
});

it('keeps the girder in its saddles when the trolley is run out and back with it barely lifted', () => {
  // Wound until the girder just leaves the saddles' floors, the trolley out and back, let down, run out, wound again:
  // the girder stays in its saddles and neither leg parts.
  const sim = play(0, 1.2, [['T', 1, 1], ['T', -1, 1], ['W', 1, 1], ['W', 1, 5], ['W', 1, 1], ['T', 1, 1], ['T', -1, 1],
    ['W', 1, 1], ['W', 1, 1], ['W', -1, 5], ['T', 1, 5], ['W', -1, 1], ['W', -1, 1], ['W', -1, 1], ['T', 1, 5], ['W', 1, 1]]);
  expect(sim.broken('left leg') || sim.broken('right leg')).toBe(false);
  const [x, y, z] = sim.position('girder');
  expect(Math.abs(x)).toBeLessThan(0.01);
  expect(Math.abs(y - 0.4)).toBeLessThan(0.003);
  expect(Math.abs(z - 0.6)).toBeLessThan(0.008);
});

it('holds the right pair hoisted up a sawhorse it was drawn against', () => {
  // The girder let down a stop out and drawn back against a sawhorse, the trolley pushing on just short of its first
  // stop, then a Shift click: its edge does not catch on the saddle's walls, and neither leg parts.
  const sim = play(1, 0.94, [['W', 1, 5], ...Array(7).fill(['W', 1, 1]), ['W', 1, 5], ['W', 1, 1], ['W', -1, 1], ['T', -1, 5],
    ['T', -1, 1], ['T', 1, 1], ['W', -1, 5], ['W', 1, 1], ['W', -1, 1], ['T', -1, 5], ['W', -1, 1], ['W', 1, 1], ['T', -1, 1],
    ['W', -1, 1], ['W', 1, 5]]);
  expect(sim.broken('left leg') || sim.broken('right leg')).toBe(false);
});
