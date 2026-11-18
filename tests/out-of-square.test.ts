//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A field gate racks once it is swung unbraced, and nothing but the reset brings it back square. A brace taken on a top
// pin of a racked gate would lie past the far pin to the floor, with nothing to say why, so a top pin (a seat with
// `square`) refuses a brace while its gate stands out of square, saying so.

import { beforeAll, describe, expect, it } from 'vitest';
import { describe as build, solutionOf, variantCount } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import type { Vec3 } from '../src/core/math.ts';
import braceTheGate from '../src/rooms/brace-the-gate.ts';

beforeAll(async () => {
  await initPhysics();
});

/** The variant's own brace and the point its solution puts it at. */
function answer({ variant }: { variant: number }): { brace: string; at: Vec3 } {
  const put = solutionOf(braceTheGate, variant).find((step) => 'put' in step) as { put: string; at: Vec3 };
  return { brace: put.put, at: put.at };
}

describe('a top pin of a racked gate', () => {
  it.each(Array.from({ length: variantCount(braceTheGate) }, (_, v) => v))('in v%i refuses a brace, saying the frame is out of square, and takes it on a square gate', (variant) => {
    const { brace, at } = answer({ variant });
    // Square, as built: the brace goes on.
    const square = new Sim(build(braceTheGate, variant));
    square.settle(2);
    square.take(brace);
    expect(square.place(at).ok).toBe(true);
    const pin = square.desc.seats.find((seat) => square.seated(seat.id) === brace)!.id;
    // Swung bare, the gate racks: a put at the same pin, where it now stands, is refused, and says why.
    const racked = new Sim(build(braceTheGate, variant));
    racked.settle(2);
    racked.click(racked.handle('gate').id, 1);
    racked.settle(4);
    racked.take(brace);
    expect(racked.refusingSeats().map((seat) => seat.reason)).toEqual(['out of square', 'out of square']);
    expect(racked.place(racked.refusingSeats().find((seat) => seat.id === pin)!.at)).toEqual({ ok: false, reason: 'out of square', flash: brace });
    expect(racked.held()).toBe(brace);
  });
});
