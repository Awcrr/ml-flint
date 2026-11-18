//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The rug the view lays in a room. Only drawn, so nothing in the simulation feels it: these check where it goes, inside
// the walls and off whatever stands on the floor, in every room and in tiny rooms. How it looks is checked by eye.

import { describe, expect, it } from 'vitest';
import { defineRoom, describe as build, variantCount, type Builder } from '../src/core/builder.ts';
import type { Dressing } from '../src/core/types.ts';
import { ROOMS } from '../src/rooms/index.ts';
import { RUG_CLEAR, placeRug } from '../src/view/shell.ts';

/** A room 6 m square with what `furnish` builds in it, the player starting at `start` (1.5 m in front of its middle). */
const room = ({ furnish = () => {}, start = [0, 1.5], dressing = { plants: false } }: {
  furnish?: (builder: Builder) => void; start?: [number, number]; dressing?: Partial<Dressing>;
} = {}) => build(defineRoom({
  id: 'rug', title: 'rug', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: start, look: [0, 1, 0] }, dressing, build: furnish,
}));

describe('the rug', () => {
  it('lies in every room that has one, in every variant, RUG_CLEAR inside the walls', () => {
    for (const file of ROOMS) {
      for (let variant = 0; variant < variantCount(file); variant++) {
        const desc = build(file, variant), rug = placeRug({ desc }), [roomWidth, , roomDepth] = desc.size;
        if (!desc.dressing.rug) {
          expect(rug, desc.id).toBeNull();
          continue;
        }
        expect(rug, `${desc.id} v${variant} has no rug`).not.toBeNull();
        expect(Math.abs(rug!.x) + rug!.width / 2, `${desc.id} v${variant}`).toBeLessThanOrEqual(roomWidth / 2 - RUG_CLEAR + 1e-9);
        expect(Math.abs(rug!.z) + rug!.depth / 2, `${desc.id} v${variant}`).toBeLessThanOrEqual(roomDepth / 2 - RUG_CLEAR + 1e-9);
      }
    }
  });

  it('lies under the start, full size, where the floor there is clear', () => {
    expect(placeRug({ desc: room() })).toEqual({ x: 0, z: 1.5, width: 2.4, depth: 1.6 });
    // A shelf on a post stands on the floor only by its post, so the rug lies under the shelf, clear of the post.
    const shelf = room({ furnish: (builder) => {
      builder.box({ at: [0, 0.4, 2.8], size: [0.1, 0.8, 0.1], fixed: true });
      builder.box({ at: [0, 0.85, 1.5], size: [1, 0.1, 2.8], fixed: true });
    } });
    expect(placeRug({ desc: shelf })).toEqual({ x: 0, z: 1.5, width: 2.4, depth: 1.6 });
  });

  it('moves off a fixed part standing on the floor, to the nearest place clear of it', () => {
    // A chest 1 m across stands beside the start: the rug moves left until its edge is RUG_CLEAR short of the chest.
    const chest = room({ furnish: (builder) => { builder.box({ at: [1.5, 0.3, 1.5], size: [1, 0.6, 1], fixed: true }); } });
    const rug = placeRug({ desc: chest })!;
    expect(rug.z).toBe(1.5);
    expect(rug.x + rug.width / 2).toBeLessThanOrEqual(1 - RUG_CLEAR + 1e-9);
    expect(rug.x + rug.width / 2).toBeGreaterThan(1 - RUG_CLEAR - 0.05);
  });

  it('keeps off the plants and a zone painted on the floor', () => {
    // The plants' pots, 15 cm round, stand 38 cm in from the side and front walls: a start in a front corner puts the
    // rug beside the pot there, or in front of it.
    const corner = placeRug({ desc: room({ start: [2.5, 2.5], dressing: { plants: true } }) })!;
    const potEdge = 3 - 0.38 - 0.15 - RUG_CLEAR + 1e-9;
    expect(corner.x + corner.width / 2 <= potEdge || corner.z + corner.depth / 2 <= potEdge).toBe(true);
    const painted = placeRug({ desc: room({ furnish: (builder) => { builder.zone({ at: [0, 0.2, 1.5], size: [0.6, 0.4, 0.6], look: 'paint' }); } }) })!;
    const clearOfZone = painted.x - painted.width / 2 >= 0.3 + RUG_CLEAR - 1e-9 || painted.x + painted.width / 2 <= -0.3 - RUG_CLEAR + 1e-9
      || painted.z - painted.depth / 2 >= 1.8 + RUG_CLEAR - 1e-9 || painted.z + painted.depth / 2 <= 1.2 - RUG_CLEAR + 1e-9;
    expect(clearOfZone).toBe(true);
  });

  it('shrinks where it fits nowhere clear full size, and is left out where it fits nowhere at all', () => {
    // Rows of posts 1.8 m apart leave strips 1.54 m across clear of them by RUG_CLEAR: too narrow for a full rug, 1.6 m.
    const posts = (spacing: number) => room({ furnish: (builder) => {
      for (let x = -3 + spacing / 2; x < 3; x += spacing) {
        for (let z = -3 + spacing / 2; z < 3; z += spacing) builder.box({ at: [x, 0.5, z], size: [0.1, 1, 0.1], fixed: true });
      }
    } });
    expect(placeRug({ desc: posts(1.8) })!.depth).toBeCloseTo(1.6 * 0.85);
    expect(placeRug({ desc: posts(0.5) })).toBeNull();
    expect(placeRug({ desc: room({ dressing: { rug: false } }) })).toBeNull();
  });
});
