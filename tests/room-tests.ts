//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The tests every room passes, called by its own file in tests/rooms/, so that the rooms are tested in parallel and one
// room is tested by path: `npx vitest run tests/rooms/<id>.test.ts`.

import { beforeAll, describe, expect, it } from 'vitest';
import { checkRoom, describe as build, solutionOf, variantCount, type RoomFile } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { replay } from '../src/core/replay.ts';

// Every room has three variants or more, except these, each with why. A room that
// gains its variants comes off the list.
export const WITHOUT_VARIANTS: Record<string, string> = {
  'diagnostic-carry': 'a tutorial room, for learning the controls',
  'diagnostic-slide': 'a tutorial room, for learning the controls',
  'diagnostic-stand': 'a tutorial room, for learning the robot\'s body',
  'diagnostic-reach': 'a tutorial room, for learning the controls',
  'diagnostic-shift': 'a tutorial room, for learning the controls',
  'diagnostic-turn': 'a tutorial room, for learning the controls',
  'diagnostic-tilt': 'a tutorial room, for learning the controls',
  'diagnostic-pole': 'a tutorial room, for learning the controls',
  'diagnostic-hook': 'a tutorial room, for learning the controls',
  'diagnostic-rack': 'a tutorial room, for learning the controls',
  'diagnostic-climb': 'a tutorial room, for learning the robot\'s body',
  'diagnostic-marks': 'a tutorial room, for learning to read a room by its marks',
  'equal-pull': 'gave up: only a two-way choice, which carriage comes in',
  'counterweight-crane': 'gave up: one procedure solves any masses',
  'trice-in': 'gave up: two routes to the answer that no variant separates',
  'spreader-bar': 'gave up: spread or not, and the widest rig is always safe',
  'corner-beam': 'gave up: one procedure, pushing until held, solves any corner',
  'ball-clock': 'unresolved: a ball can be put into the feed by hand',
  'carry-the-one': 'unresolved: a carried ball can be caught and the trap played again',
  'climbing-cone': 'unresolved: a timed crank excursion opens v0 and v1',
  'leading-shoe': "unresolved: an aimed put reaches past the stand's pin",
  'plunger-and-gate': 'unresolved: a timed leash click throws the cargo back out',
  'ring-of-gears': 'unresolved: one version only',
  'twin-mirror': 'unresolved: v0 opens by chasing the beam',
  'two-line-grab': 'unresolved: a timed crab click drops the load',
  'yard-and-stay': 'unresolved: brisk hauling opens the dead stops',
  'scale-and-shelf': 'two only: the throw saturates, and a softer third let a beam bounced off the catch toss the ball in',
  'scale-and-shelf-toy': 'two only, as Scale and shelf: built unchanged, its variants the original\'s',
};

export function roomTests(room: RoomFile): void {
  beforeAll(async () => {
    await initPhysics();
  });

  // Each variant of a room that has them, named 'balance v1'.
  const numberOfVariants = variantCount(room);
  const versions = Array.from({ length: numberOfVariants },
    (_, v) => [numberOfVariants > 1 ? `${room.id} v${v}` : room.id, v] as const);

  describe.each(versions)('%s', (_name, v) => {
    it('stays unsolved when nobody touches it', () => {
      const sim = new Sim(build(room, v));
      sim.run(8);
      expect(sim.solved).toBe(false);
    });

    it('opens its door when its solution is played', () => {
      const sim = new Sim(build(room, v));
      replay(sim, solutionOf(room, v));
      expect(sim.solved).toBe(true);
    });

    it('is well formed', () => {
      expect(checkRoom(build(room, v))).toEqual([]);
    });
  });

  // No variant's solution may open another, or the room could be solved by knowing it rather than by finding out which
  // version this is. Each is played on every other tolerantly, past the steps that version refuses, so a refusal never
  // passes for a shut door.
  const pairs = Array.from({ length: numberOfVariants * numberOfVariants },
    (_, k) => [Math.floor(k / numberOfVariants), k % numberOfVariants] as const)
    .filter(([a, b]) => a !== b)
    .map(([a, b]) => [`${room.id}: v${a}'s solution on v${b}`, a, b] as const);

  if (pairs.length) {
    describe('variants', () => {
      it.each(pairs)('%s stays shut', (_name, a, b) => {
        const sim = new Sim(build(room, b));
        replay(sim, solutionOf(room, a), undefined, { tolerant: true });
        expect(sim.solved).toBe(false);
      });
    });
  }

  it(`${room.id} has three variants or says why not`, () => {
    if (Object.hasOwn(WITHOUT_VARIANTS, room.id)) {
      expect(numberOfVariants, `${room.id} has ${numberOfVariants} variants now: take it off WITHOUT_VARIANTS`)
        .toBeLessThan(3);
    } else {
      expect(numberOfVariants, `${room.id} needs three variants, or a line in WITHOUT_VARIANTS saying why not`)
        .toBeGreaterThanOrEqual(3);
    }
  });
}
