//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What the suites on this machine share: the spend of the billed runs played here in a day, which a daily limit holds
// them at (suite.ts --daily-limit, eval.ts), and which of them is playing which folder, so that two never play one
// folder at once, each setting aside the runs the other is playing.

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { hostname } from 'node:os';
import { join, resolve } from 'node:path';
import { MODELS } from './models.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Every run's record under `dir`, leaving out what a suite keeps beside them. */
const recordsUnder = (dir: string): string[] => (!existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
  entry.isDirectory() ? (['builds', 'html', 'logs'].includes(entry.name) ? [] : recordsUnder(join(dir, entry.name)))
    : entry.name === 'run.json' ? [join(dir, entry.name)] : []));

/** What the billed runs under `roots` have spent since the time `since` (in ms): every model's and every suite's, those
 * played by hand among them, but not an open model's, which bills nothing. A run's spend is taken to fall evenly over
 * the time it has played (its record is saved after each action), so a run that started before then counts for its
 * share. */
export function spentSince({ roots, since }: { roots: string[]; since: number }): number {
  let total = 0;
  for (const file of new Set(roots.flatMap(recordsUnder))) {
    let run: { player?: string; startedAt?: string; seconds?: number; costUsd?: number };
    // A record saved more than a day ago spent nothing since; one set aside or being written as it is read is counted
    // at the next look.
    try {
      if (statSync(file).mtimeMs < since) continue;
      run = JSON.parse(readFileSync(file, 'utf8'));
    } catch { continue; }
    if (!run.player || !run.costUsd || !run.startedAt || MODELS[run.player]?.weights) continue;
    const startedMs = Date.parse(run.startedAt), savedMs = startedMs + (run.seconds ?? 0) * 1000;
    total += run.costUsd * (savedMs > startedMs ? Math.max(0, savedMs - Math.max(startedMs, since)) / (savedMs - startedMs) : Number(savedMs >= since));
  }
  return total;
}

/** What the billed runs under `roots` have spent in the last 24 hours, as spentSince counts it. */
export function spentInLastDay({ roots }: { roots: string[] }): number {
  return spentSince({ roots, since: Date.now() - DAY_MS });
}

// A folder a suite or an eval is playing holds its suite.lock: the process, its machine and what it is. One whose
// process has ended is taken by the next to want the folder.
const LOCK = 'suite.lock';
type Lock = { pid: number; host: string; by: string };
const alive = (pid: number) => {
  try { process.kill(pid, 0); return true; } catch (e) { return (e as NodeJS.ErrnoException).code === 'EPERM'; }
};
const lockIn = (dir: string): Lock | undefined => {
  try { return JSON.parse(readFileSync(join(dir, LOCK), 'utf8')); } catch { return undefined; }
};
const mine = (lock: Lock) => lock.pid === process.pid && lock.host === hostname();

/** Whether the process `pid` on the machine `host` may still be running: on another machine, it is taken to be. */
export function isRunning({ pid, host }: { pid: number; host: string }): boolean {
  return host !== hostname() || alive(pid);
}

/** Each process on this machine and its arguments: from /proc where there is one, each argument whole, else from ps
 * (macOS), split at spaces. Nothing if they cannot be listed. */
const processes = (): { pid: number; args: string[] }[] | undefined => {
  if (existsSync('/proc/self/cmdline')) {
    return readdirSync('/proc').filter((name) => /^\d+$/.test(name)).flatMap((name) => {
      try { return [{ pid: Number(name), args: readFileSync(`/proc/${name}/cmdline`, 'utf8').split('\0').filter(Boolean) }]; } catch { return []; }
    });
  }
  try {
    return execFileSync('ps', ['-ww', '-eo', 'pid=,args='], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }).split('\n').filter(Boolean)
      .map((line) => { const [pid, ...args] = line.trim().split(/\s+/); return { pid: Number(pid), args }; });
  } catch { return undefined; }
};

/** The suites playing on this machine that were started before suites took their folders, by the folder each was
 * given with --folder (relative to the tree's root, where suites are started); nothing if they cannot be told. */
const unlockedSuites = ({ root }: { root: string }): { pid: number; dir: string }[] | undefined => processes()?.flatMap(({ pid, args }) => {
  const at = args.indexOf('--folder');
  return pid !== process.pid && args.some((arg) => arg.endsWith('harness/suite.ts')) && at > 0 && args[at + 1] ? [{ pid, dir: resolve(root, args[at + 1]) }] : [];
});

/** Who else is playing the folder `dir`, if anyone: a suite or an eval that took it, or a suite started before suites
 * took their folders, playing it with --folder. Where the machine's processes cannot be listed, any might be. */
export function playerOf({ root, dir }: { root: string; dir: string }): string | undefined {
  const lock = lockIn(dir);
  if (lock && !mine(lock) && isRunning(lock)) return `${lock.by} (pid ${lock.pid}${lock.host === hostname() ? '' : ` on ${lock.host}`})`;
  const suites = unlockedSuites({ root });
  if (!suites) return 'a suite, perhaps: the processes on this machine could not be listed';
  const suite = suites.find((each) => each.dir === resolve(dir));
  return suite && `a suite (pid ${suite.pid})`;
}

/** Take the folder `dir` for this process, `by` saying what it is. Says who has it instead, if another does. */
export function claimFolder({ root, dir, by }: { root: string; dir: string; by: string }): string | undefined {
  const other = playerOf({ root, dir });
  if (other) return other;
  const lock = lockIn(dir);
  if (lock && mine(lock)) return undefined;
  // A lock left by a process that has ended, or one not whole, is taken; two taking one at once, one of them has it.
  rmSync(join(dir, LOCK), { force: true });
  try {
    writeFileSync(join(dir, LOCK), JSON.stringify({ pid: process.pid, host: hostname(), by }), { flag: 'wx' });
    return undefined;
  } catch {
    return playerOf({ root, dir }) ?? 'another process, taking it at the same moment';
  }
}

/** Give up the folder `dir`, if this process has it. */
export function releaseFolder({ dir }: { dir: string }): void {
  const lock = lockIn(dir);
  if (lock && mine(lock)) rmSync(join(dir, LOCK), { force: true });
}
