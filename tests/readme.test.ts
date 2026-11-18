//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The number of rooms README.md gives, counted again from the room files. A room added or retired fails this until the
// README says so too.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOMS } from '../src/rooms/index.ts';

const readme = readFileSync(join(import.meta.dirname, '..', 'README.md'), 'utf8');

describe('the numbers in README.md', () => {
  it('counts the rooms', () => {
    const match = readme.match(/(\d+) small first-person puzzle rooms/);
    if (!match) throw new Error('README.md no longer says how many rooms there are');
    expect(Number(match[1])).toBe(ROOMS.length);
  });
});
