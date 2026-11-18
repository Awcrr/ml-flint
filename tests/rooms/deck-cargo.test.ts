//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { beforeAll, describe, expect, it } from 'vitest';
import room from '../../src/rooms/deck-cargo.ts';
import { describe as build, variantCount } from '../../src/core/builder.ts';
import { Sim, initPhysics } from '../../src/core/sim.ts';
import { replay } from '../../src/core/replay.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { roomTests } from '../room-tests.ts';

roomTests(room);

// The hold's three bays and the rack's three places, as offsets on the barge; the crates stand one before each.
const PLACES: [number, number][] = [[-0.44, 0], [-0.27, 0], [-0.1, 0], [0.09, 0.02], [0.27, 0.02], [0.45, 0.02]];
const heavyPairs = (room.variants as readonly { heavy: readonly number[] }[]).map((variant) => variant.heavy);

describe('deck-cargo loads', () => {
  beforeAll(async () => {
    await initPhysics();
  });

  // No three crates on the rack may open two variants: two variants' light crates must share at most two.
  it('has heavy pairs that share no crate, each with one crate before the hold and one before the rack', () => {
    const all = heavyPairs.flat();
    expect(new Set(all).size).toBe(all.length);
    for (const pair of heavyPairs) expect(pair.filter((crate) => crate < 3)).toHaveLength(1);
  });

  // Loading straight across, each crate into the place in front of it, racks the last three; filling the hold first
  // from the right racks the first three. Each three holds one crate of every heavy pair, so the barge rolls over in all.
  const loads: [string, number[]][] = [['straight across', [0, 1, 2, 3, 4, 5]], ['the first three on the rack', [3, 4, 5, 0, 1, 2]]];
  const plays = loads.flatMap(([label, placeOf]) => Array.from({ length: variantCount(room) }, (_, v) => [`${label} on v${v}`, placeOf, v] as const));
  it.each(plays)('%s stays shut', (_name, placeOf, v) => {
    const sim = new Sim(build(room, v));
    const steps: SolutionStep[] = placeOf.flatMap((place, crate) => [
      { take: `crate ${crate + 1}` },
      { put: `crate ${crate + 1}`, on: 'barge', offset: PLACES[place] },
    ]);
    replay(sim, steps, undefined, { tolerant: true });
    expect(sim.solved).toBe(false);
  });

  // The barge stays level fore and aft only because both pins are on one rigid frame, so the frame must be there to
  // see: solid, over the barge from pin to pin, and clear of all the barge and its crates sweep as it rolls on the pins.
  it('holds its pins on a solid frame over the barge, clear of all a rolling barge sweeps', () => {
    const desc = build(room, 0);
    const mooring = desc.bodies.find((body) => body.id === 'mooring')!;
    expect(mooring.parts.every((part) => !part.visualOnly)).toBe(true);
    const boxes = mooring.parts.flatMap((part) => (part.shape.kind === 'box' ? [{ at: part.at, size: part.shape.size }] : []));
    const bar = boxes.find((box) => box.size[0] > 1)!;
    const legs = boxes.filter((box) => box !== bar);
    expect(legs).toHaveLength(2);
    for (const leg of legs) {
      // From below the pins' line up into the bar.
      expect(leg.at[1] - leg.size[1] / 2).toBeLessThan(0);
      expect(leg.at[1] + leg.size[1] / 2).toBeGreaterThanOrEqual(bar.at[1]);
    }
    const barUnderside = bar.at[1] - bar.size[1] / 2;
    const [, pinY, pinZ] = mooring.at;
    // The farthest any part of the barge, its rack or a crate in a place on it comes from the pins' line.
    const fromPins = (y: number, z: number) => Math.hypot(y - pinY, z - pinZ);
    let reach = 0, farthestAlong = 0;
    for (const body of desc.bodies.filter((each) => ['barge', 'rack', 'ballast'].includes(each.id))) {
      for (const part of body.parts) {
        if (part.shape.kind !== 'box') continue;
        const [sizeX, sizeY, sizeZ] = part.shape.size;
        for (const signY of [-1, 1]) for (const signZ of [-1, 1]) {
          reach = Math.max(reach, fromPins(body.at[1] + part.at[1] + (signY * sizeY) / 2, body.at[2] + part.at[2] + (signZ * sizeZ) / 2));
        }
        farthestAlong = Math.max(farthestAlong, Math.abs(part.at[0]) + sizeX / 2);
      }
    }
    const crateCorner = Math.SQRT2 * (0.14 / 2 + 0.003);
    for (const seat of desc.seats.filter((each) => each.body === 'barge')) reach = Math.max(reach, fromPins(seat.at[1], seat.at[2]) + crateCorner);
    expect(reach).toBeLessThan(barUnderside - 0.04);
    for (const leg of legs) expect(Math.abs(leg.at[0]) - leg.size[0] / 2).toBeGreaterThan(farthestAlong + 0.05);
  });

  // Solid, the frame takes no crate through it: not on a post's top, where its legs come up, nor on a racked crate.
  it('sets no crate down through the frame', () => {
    const sim = new Sim(build(room, 0));
    replay(sim, [{ take: 'crate 2' }, { put: 'crate 2', on: 'barge', offset: PLACES[4] }, { take: 'crate 3' }]);
    for (const postX of [-0.63, 0.63]) {
      const postTop = sim.surfaceBelow(postX, -1.04, 1.5)!;
      expect(postTop[1]).toBeGreaterThan(1);
      expect(sim.placement(postTop)).toBeNull();
    }
    const racked = sim.position('crate 2');
    const onRacked = sim.surfaceBelow(racked[0], racked[2], 1.5)!;
    expect(onRacked[1]).toBeGreaterThan(racked[1]);
    expect(sim.placement(onRacked)).toBeNull();
  });
});
