//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { beforeAll, describe, expect, it } from 'vitest';
import room from '../../src/rooms/capstones.ts';
import { describe as build, solutionOf, variantCount } from '../../src/core/builder.ts';
import { IDENTITY, deg, quatAngle, type Vec3 } from '../../src/core/math.ts';
import { Sim, initPhysics } from '../../src/core/sim.ts';
import { replay } from '../../src/core/replay.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { roomTests } from '../room-tests.ts';

roomTests(room);

beforeAll(async () => {
  await initPhysics();
});

// A beam looks the same laid either face up, and a player turns a carried piece 15 degrees a step, so a beam may go
// onto a pillar or a block upside down or a step askew. Set down as carried, the places for a capstone on its ends
// would be underneath it or 10 cm to one side (see the room's build). Each variant's solution, its beams carried each
// of these ways, still opens its door with every beam laid square and face up, and still opens no other variant.
type Turn = { rot: Vec3; yaw?: number };
const TURNS: [string, Turn][] = [
  ['upside down over its length', { rot: [0, 0, 180] }],
  ['upside down end over end', { rot: [180, 0, 0] }],
  ['turned 10 degrees', { rot: [0, 10, 0] }],
  ['turned 15 degrees', { rot: [0, 15, 0] }],
  ['turned 15 degrees the other way', { rot: [0, -15, 0] }],
  ['upside down and turned 15 degrees', { rot: [0, 0, 180], yaw: 15 }],
];
const BEAMS = ['beam 8', 'beam 12', 'beam 20'];

/** A variant's solution with every beam carried turned so as it is put down. */
function withBeamsTurned({ variant, turn }: { variant: number; turn: Turn }): SolutionStep[] {
  return solutionOf(room, variant).map((step) => ('put' in step && BEAMS.includes(step.put) ? { ...step, ...turn } : step));
}

const variants = Array.from({ length: variantCount(room) }, (_, variant) => variant);

describe('beams carried upside down or a little askew', () => {
  const solves = variants.flatMap((variant) => TURNS.map(([label, turn]) => [`v${variant}, ${label}`, variant, turn] as const));
  it.each(solves)('%s: the solution opens the door', (_name, variant, turn) => {
    const sim = new Sim(build(room, variant));
    replay(sim, withBeamsTurned({ variant, turn }));
    expect(sim.solved).toBe(true);
    for (const beam of BEAMS) expect(quatAngle(sim.rotation(beam), IDENTITY)).toBeLessThan(deg(1));
  });

  const others = variants.flatMap((answer) => variants.filter((variant) => variant !== answer).flatMap((variant) =>
    TURNS.map(([label, turn]) => [`v${answer}'s solution on v${variant}, ${label}`, answer, variant, turn] as const)));
  it.each(others)('%s stays shut', (_name, answer, variant, turn) => {
    const sim = new Sim(build(room, variant));
    replay(sim, withBeamsTurned({ variant: answer, turn }), undefined, { tolerant: true });
    expect(sim.solved).toBe(false);
  });
});

// A beam turned a quarter about the vertical reaches no ghost, and one on its side is 32 cm tall: neither goes into a
// pillar's or a block's place, and every variant's solution played with its beams so stays shut.
describe('beams carried turned a quarter or on their sides', () => {
  const wrongWays: [string, Turn][] = [['turned a quarter', { rot: [0, 90, 0] }], ['on their sides', { rot: [0, 0, 90] }]];
  const plays = variants.flatMap((variant) => wrongWays.map(([label, turn]) => [`v${variant}, ${label}`, variant, turn] as const));
  it.each(plays)('%s stays shut', (_name, variant, turn) => {
    const sim = new Sim(build(room, variant));
    replay(sim, withBeamsTurned({ variant, turn }), undefined, { tolerant: true });
    expect(sim.solved).toBe(false);
  });
});
