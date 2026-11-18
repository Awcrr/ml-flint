//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Every room says what solving it takes (its abilities, see ABILITIES in src/core/builder.ts), for the room list to be
// narrowed by, each once and from ABILITIES: a puzzle room as many as it needs (none, where understanding its one
// machine is all), and a tutorial room none.
import { describe, expect, it } from 'vitest';
import { ABILITIES } from '../src/core/builder.ts';
import { ROOMS } from '../src/rooms/index.ts';

describe('what each room tests', () => {
  for (const room of ROOMS) {
    it(`${room.id} names what solving it takes`, () => {
      expect(room.abilities).toBeDefined();
      const abilities = [...(room.abilities ?? [])];
      expect(abilities.filter((ability) => !(ability in ABILITIES))).toEqual([]);
      expect(new Set(abilities).size).toBe(abilities.length);
      if (room.group === 'Tutorial') expect(abilities).toEqual([]);
    });
  }
});
