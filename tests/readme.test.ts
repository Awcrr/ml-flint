//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The number of tasks README.md gives, counted again from the room files: every room but the tutorial's, which the
// evaluation leaves out. A room added or retired fails this until the README says so too.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TUTORIAL_ORDER } from '../src/core/builder.ts';
import { ROOMS } from '../src/rooms/index.ts';

const readme = readFileSync(join(import.meta.dirname, '..', 'README.md'), 'utf8');

describe('the numbers in README.md', () => {
  it('counts the tasks', () => {
    const match = readme.match(/a benchmark of (\d+) tasks/);
    if (!match) throw new Error('README.md no longer says how many tasks there are');
    expect(Number(match[1])).toBe(ROOMS.filter((room) => !TUTORIAL_ORDER.includes(room.id)).length);
  });
});
