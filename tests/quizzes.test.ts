//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Every puzzle room has a quiz (harness/quiz/<id>.ts) and a test that holds it to its checks (tests/quiz/<id>.test.ts),
// and every quiz is a puzzle room's: a tutorial room teaches a control and has none.

import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TUTORIAL_ORDER } from '../src/core/builder.ts';

const root = resolve(import.meta.dirname, '..');
const idsIn = ({ folder, suffix }: { folder: string; suffix: string }): string[] =>
  readdirSync(resolve(root, folder)).filter((name) => name.endsWith(suffix) && name !== 'index.ts').map((name) => name.slice(0, -suffix.length)).sort();

describe('the quizzes', () => {
  const puzzles = idsIn({ folder: 'src/rooms', suffix: '.ts' }).filter((id) => !TUTORIAL_ORDER.includes(id) && !id.startsWith('diagnostic-'));
  const quizzes = idsIn({ folder: 'harness/quiz', suffix: '.ts' });

  it('cover every puzzle room', () => {
    expect(puzzles.filter((id) => !quizzes.includes(id)), 'puzzle rooms without a quiz').toEqual([]);
    expect(puzzles.filter((id) => !existsSync(resolve(root, 'tests/quiz', `${id}.test.ts`))), 'quizzes without a test').toEqual([]);
  });

  it('are only for puzzle rooms', () => {
    expect(quizzes.filter((id) => !puzzles.includes(id)), 'quizzes for no puzzle room').toEqual([]);
  });
});
