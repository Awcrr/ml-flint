//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The results file: what a person downloads from the room list and sends back (see record.ts), and what an agent's run
// keeps (see harness/play.ts), read by the watch page, scripts/watch.ts and scripts/report.ts. No browser here, so the
// scripts and the agent's driver can use it too.

import type { Attempt, Build, Feedback, Tester } from './record.ts';

// A fixed name, not the project's, that every results file carries, a person's or a run's, so that each reads as one
// (isResults).
const FORMAT = 'machine-rooms-results';

export interface Results {
  format: typeof FORMAT;
  version: 1;
  /** When it was made (ISO). */
  exported: string;
  tester: Tester;
  /** The page it was made on, and the order that page gave its rooms in (a release's), or null. */
  page: Build;
  order: string[] | null;
  /** What it was played in (some files lack it). */
  browser?: string;
  attempts: Attempt[];
  feedback: Feedback[];
}

export const results = (r: Omit<Results, 'format' | 'version' | 'exported'>): Results =>
  ({ format: FORMAT, version: 1, exported: new Date().toISOString(), ...r });

/** Whether what was read is a results file. */
export const isResults = (x: unknown): x is Results => (x as Results | null)?.format === FORMAT;

/**
 * What a person's play carries over between (see record.ts): every build released under one label (the first page a
 * playtester is sent and each revised one after it), so that on a revised page the rooms solved are solved, the notes
 * and ratings are there, and a room's timer goes on from where it was, as if nothing had changed; else the one build.
 */
export const seriesOf = ({ commit, label }: { commit: string; label?: string | null }): string => label ? `label:${label}` : commit;
