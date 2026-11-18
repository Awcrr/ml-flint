//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Which of the tree's files a play loads, so that a change to the rest (a README, a suite or a tally, the batches, the
// plots) neither marks a run as played on a tree with changes (play.ts) nor starts a suite's folders again on a new
// commit (suite.ts). Every file plays but those named here: a play loads play.ts and what it imports (the backends,
// the site, the quizzes, prices.json) and the rooms in src/, from which the build is made, a build being kept by a
// digest of its own. These are the tools run beside the plays, and the words about them, and where the servers
// elsewhere that play open models are, which change whenever one is started again; the site names its own (site.ts).

import { execFileSync } from 'node:child_process';
import { site } from './site.ts';

/** The files no play loads, as git pathspecs from the tree's root, in which a * matches across folders. */
export const UNPLAYED = [
  '*.md', 'LICENSE', '.gitignore', '*/.gitignore', 'requirements.txt', 'linux-install.sh',
  'docs', 'scripts', 'tests',
  'harness/suite.ts', 'harness/eval.ts', 'harness/quiz-suite.ts', 'harness/quiz-after.ts', 'harness/machine.ts',
  'harness/order.ts', 'harness/tally.ts', 'harness/*-tally.ts', 'harness/share.ts', 'harness/clearing.ts',
  'harness/frames.ts', 'harness/serve.ts', 'harness/route.ts', 'harness/viewer.html', 'harness/*.py',
];
const played = ['--', '.', ...[...UNPLAYED, ...(site.unplayed ?? [])].map((path) => `:(exclude)${path}`)];

/** The files of the tree at `root` with uncommitted changes to what plays, new ones among them. */
export function uncommittedPlayed({ root }: { root: string }): string[] {
  return execFileSync('git', ['status', '--porcelain', ...played], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean).map((line) => line.slice(3));
}

/** Whether the tree at `root` has changes to what plays, uncommitted or untracked. */
export function playedChanged({ root }: { root: string }): boolean {
  return uncommittedPlayed({ root }).length > 0;
}

/** The files that play which changed between `commit` and HEAD, or nothing if the tree has no such commit. */
export function playedChangesSince({ root, commit }: { root: string; commit: string }): string[] | undefined {
  try {
    return execFileSync('git', ['diff', '--name-only', commit, 'HEAD', ...played], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n').filter(Boolean);
  } catch {
    return undefined;
  }
}

/** Whether what plays at HEAD is as it was at `commit`: whether every change since was to files no play loads. */
export function playsAsAt({ root, commit }: { root: string; commit: string }): boolean {
  return playedChangesSince({ root, commit })?.length === 0;
}
