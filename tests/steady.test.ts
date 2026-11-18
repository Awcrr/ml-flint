//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drawing bodies steady (see src/view/steady.ts) draws a body where the room has it when the room goes back to an
// earlier step, as it does when a solution is watched again or stepped back through.

import { describe, expect, it } from 'vitest';
import { describe as build } from '../src/core/builder.ts';
import { roomById } from '../src/rooms/index.ts';
import { buildSteady } from '../src/view/steady.ts';

describe('steady drawing', () => {
  it('draws a body where the room has it once the room goes back to an earlier step', () => {
    const desc = build(roomById('balance')!);
    const body = desc.bodies.find((candidate) => !candidate.fixed)!;
    const steady = buildSteady(desc);
    for (let step = 100; step <= 110; step++) steady.pose(body.id, [0, 1 + step * 0.001, 0], [0, 0, 0, 1], step);
    const drawn = steady.pose(body.id, [0.5, 1, 0], [0, 0, 0, 1], 40);
    expect(drawn.at.toArray()).toEqual([0.5, 1, 0]);
    expect(drawn.rot.toArray()).toEqual([0, 0, 0, 1]);
  });
});
