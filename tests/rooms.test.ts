//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOMS } from '../src/rooms/index.ts';
import { WITHOUT_VARIANTS } from './room-tests.ts';

// Each room is tested by its own file in tests/rooms/ (see room-tests.ts); this checks every room has one, testing that
// room, and that the list of rooms without variants names only rooms there are.
const testFolder = join(import.meta.dirname, 'rooms');
// Each file in tests/rooms/ names its room.
const testedRooms = readdirSync(testFolder)
  .filter((name) => name.endsWith('.test.ts')).map((name) => name.slice(0, -'.test.ts'.length));

describe('room tests', () => {
  it('has a file in tests/rooms/ for every room, and none for a room there is not', () => {
    expect([...testedRooms].sort()).toEqual(ROOMS.map((room) => room.id).sort());
  });

  it.each(testedRooms)('tests/rooms/%s.test.ts tests that room', (id) => {
    expect(readFileSync(join(testFolder, `${id}.test.ts`), 'utf8')).toContain(`from '../../src/rooms/${id}.ts'`);
  });

  it('lists only rooms there are in WITHOUT_VARIANTS', () => {
    const roomIds = new Set(ROOMS.map((room) => room.id));
    expect(Object.keys(WITHOUT_VARIANTS).filter((id) => !roomIds.has(id))).toEqual([]);
  });
});

// Every room has a number for good (its `number`, see RoomFile in src/core/builder.ts), its own.
describe('room numbers', () => {
  const numbered = ROOMS;

  it('gives every room a number', () => {
    expect(numbered.filter((room) => !Number.isInteger(room.number) || room.number! < 1).map((room) => room.id)).toEqual([]);
  });

  it('gives no two rooms the same number', () => {
    const shared = numbered.filter((room) => room.number !== undefined && numbered.some((other) => other !== room && other.number === room.number))
      .map((room) => `${room.number}: ${room.id}`);
    expect(shared).toEqual([]);
  });
});
