//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The order the suites are given the rooms in (--order, to suite.ts and tally.ts): a rooms file, a room id a line, or a
// folder of batches, its batch-<n>.txt one after another.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** The rooms in the order at `path`, or nothing if there is no rooms file or folder there. */
export function orderIn({ path }: { path: string }): string[] | undefined {
  if (!existsSync(path)) return undefined;
  const batchNumber = (name: string) => Number(/^batch-(\d+)\.txt$/.exec(name)?.[1]);
  const files = statSync(path).isDirectory()
    ? readdirSync(path).filter((name) => batchNumber(name) >= 0).sort((first, second) => batchNumber(first) - batchNumber(second)).map((name) => join(path, name))
    : [path];
  return files.flatMap((file) => readFileSync(file, 'utf8').split('\n').map((line) => line.replace(/#.*/, '').trim()).filter(Boolean));
}
