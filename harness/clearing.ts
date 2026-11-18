//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// When a Claude run's old frames were cleared, from its transcript (harness/claude.ts): the first request the server's
// context editing cleared results from (CLEARING in players.ts), and each the harness cleared itself to keep a request
// under the API's limits (LIMITS in claude.ts), each with the reply it brought and the model's minutes before it was
// sent. A run of another backend clears none here. What the server says it cleared is not counted: through the site's
// gateway (site.ts) its cleared_input_tokens run to millions for a few dozen results, and are no measure of tokens.

/** A clear: the reply whose request was the first cleared (from 1), and the model's minutes before that request. */
export interface Clear { reply: number; minute: number }
export interface Clearing { server: Clear | null; harness: Clear[] }

interface Reply { kind: 'reply'; seconds?: number; cleared?: unknown; raw?: { context_management?: { applied_edits?: unknown[] } } }

export const clearingOf = ({ transcript }: { transcript: { kind: string }[] }): Clearing => {
  const replies = transcript.filter((entry): entry is Reply => entry.kind === 'reply');
  let seconds = 0, server: Clear | null = null;
  const harness: Clear[] = [];
  replies.forEach((reply, index) => {
    const at = { reply: index + 1, minute: Math.round((seconds / 60) * 10) / 10 };
    if (!server && reply.raw?.context_management?.applied_edits?.length) server = at;
    if (reply.cleared) harness.push(at);
    seconds += reply.seconds ?? 0;
  });
  return { server, harness };
};
