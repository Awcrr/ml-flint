//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The brief each room was built from, in a debug page made by `scripts/release.ts --debug` for a person looking for
// bugs rather than playing for us: shown on the pause card, under the notes. It gives the answers away, so a page to be
// played for results has none. The briefs (docs/briefs*.json) are not in this repository, so here a debug page has none
// either.

export interface Brief { title: string; brief: string; crux: string; trap: string }

declare const __BRIEFS__: Record<string, Brief> | null;
/** Each room's that had one, by id, in a debug page; else null. The diagnostic and seed rooms had none. */
export const BRIEFS = __BRIEFS__;
