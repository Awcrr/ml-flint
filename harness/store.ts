//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Runs kept where the site keeps them (site.ts) as well as in runs/: each folder under runs/ is copied there as it
// ends, at the same path. A site with nowhere else to keep them leaves them in runs/ alone. See harness/README.md.

import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { site } from './site.ts';

const runs = join(resolve(import.meta.dirname, '..'), 'runs');

/** Copy a folder under runs/ to where the site keeps runs, if it keeps them anywhere else. Never throws: a folder
 * that cannot be stored is said so on stderr, and stays in runs/. */
export function store(dir: string): void {
  const runStore = site.runStore;
  if (!runStore) return;
  const path = relative(runs, resolve(dir));
  if (!path || path.startsWith('..') || isAbsolute(path)) {
    console.warn(`not stored: ${dir} is not under runs/`);
    return;
  }
  // A store says itself what it could not copy; one that throws is said so here all the same, so that what called it
  // (a suite with other folders to store) goes on.
  try {
    runStore.store({ directory: dir, path: path.split(sep).join('/') });
  } catch (e) {
    console.warn(`not stored (${path}): ${(e instanceof Error ? e.message : String(e)).split('\n')[0]}`);
  }
}
