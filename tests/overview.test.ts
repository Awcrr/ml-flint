//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The overview a page of a suite's runs opens on (src/play/overview.ts, made by harness/share.ts): which pages get it,
// and the runs it shows, narrowed, sorted and summed as its filters, sorts and tiles have them. Three runs, made up for
// the purpose on real rooms: Lever row (the tutorial's first, number 1) solved at a first try, Balance (number 13,
// experimentation and quantitative reasoning) solved after a reset and an empty reply that was nudged, and Grocer's
// scale (number 186, the same family as Balance, out-of-the-box too) out of time, its old frames cleared by the server
// at minute 30 and its thinking by the harness at minute 95. And what harness/clearing.ts reads of when a transcript's
// frames were cleared.

import { describe, expect, it } from 'vitest';
import type { AgentRun, Attempt } from '../src/play/record.ts';
import { results } from '../src/play/results.ts';
import { isSuite, mentionsOf, narrowed, runsOf, sorted, summaryOf, type Narrowing } from '../src/play/overview.ts';
import { clearingOf } from '../harness/clearing.ts';

const LIMITS: AgentRun['limits'] = { budget: null, costLimitUsd: 100, timeoutSeconds: 7200 };
const run = ({ room, actions, agent }: { room: string; actions: number; agent: Partial<AgentRun> & { status: string } }): Attempt => ({
  id: room, room, variant: 0, build: { commit: 'f8dfc97', dirty: false, release: null, label: null, variants: null }, tester: 'claude-opus-5-5-high',
  opened: '2026-10-20T01:33:00.000Z', browser: 'test', screen: [1024, 640, 1], position: null,
  outcome: agent.status === 'solved' ? 'solved' : 'open', clock: 60, wall: 60, actions,
  solved: agent.status === 'solved' ? { step: 100, clock: 60, actions } : null, goalHidden: true,
  events: [{ step: 31, ms: 0, kind: 'start' }, { step: 40, ms: 0, kind: 'reply', said: 'The crate looks Stuck behind the lever.', asked: ['wait'] },
    { step: 100, ms: 0, kind: 'reply', asked: ['left_click'] }, { step: 400, ms: 0, kind: 'reply', said: `What I made of ${room}.`, asked: ['wait'] }],
  camera: { units: [], deltas: [] },
  agent: { modelSeconds: 600, costUsd: 5, resets: 0, undos: 0, firstTry: null, commit: 'f8dfc97', replies: 10, solutionActions: 4, limits: LIMITS,
    wallSeconds: 700, waitedSeconds: 0, emptyReplies: 0, nudges: 0, clearing: { server: null, harness: [] }, ...agent },
});
const suite = results({
  tester: { id: 'claude-opus-5-5-high', name: 'claude-opus-5-5 (high)' }, page: { commit: 'f8dfc97', dirty: false, release: null, label: null, rooms: null, variants: null },
  order: null, feedback: [],
  attempts: [
    run({ room: 'diagnostic-reach', actions: 2, agent: { status: 'solved', firstTry: true, modelSeconds: 48, costUsd: 0.1, solutionActions: 3 } }),
    run({ room: 'balance', actions: 12, agent: { status: 'solved', firstTry: false, resets: 1, modelSeconds: 900, costUsd: 7, solutionActions: 4, emptyReplies: 1, nudges: 1 } }),
    run({ room: 'grocers-scale', actions: 97, agent: { status: 'timeout', modelSeconds: 7258, costUsd: 56, undos: 3, solutionActions: 0,
      clearing: { server: { reply: 40, minute: 30 }, harness: [{ reply: 170, minute: 95 }] } } }),
  ],
});
const NONE: Narrowing = { result: null, part: null, ability: null, family: null, length: null, context: null, flag: null, search: '' };
const roomsOf = (runs: { room: { id: string } }[]) => runs.map((shown) => shown.room.id);

describe('the overview of a suite\'s runs', () => {
  it('is for a page whose every attempt carries its agent\'s run, and no memento run\'s plays', () => {
    expect(isSuite({ results: suite })).toBe(true);
    const person = { ...suite, attempts: suite.attempts.map(({ agent: _agent, ...attempt }) => attempt) };
    expect(isSuite({ results: person })).toBe(false);
    expect(runsOf({ results: person })).toBeNull();
    const memento = { ...suite, attempts: suite.attempts.map((attempt) => ({ ...attempt, memento: { play: 1, of: 3, limit: 1000 } })) };
    expect(runsOf({ results: memento })).toBeNull();
  });

  it('reads each run: solved or not, the model\'s minutes, its actions over the solution\'s, the tutorial, its last words', () => {
    const [reach, balance, grocers] = runsOf({ results: suite })!;
    expect([reach.solved, balance.solved, grocers.solved]).toEqual([true, true, false]);
    expect(balance.minutes).toBe(15);
    expect(balance.overSolution).toBe(3);
    // A room whose solution takes no actions has no ratio to give.
    expect(grocers.overSolution).toBeNull();
    expect([reach.tutorial, balance.tutorial]).toEqual([true, false]);
    expect(grocers.lastWords).toBe('What I made of grocers-scale.');
    // Its replies that said anything, numbered among all its replies, and where its replay starts.
    expect(grocers.replies.map((said) => said.reply)).toEqual([1, 3]);
    expect(grocers.start).toBe(31);
  });

  it('finds every reply that says what is searched for, in any case, where the words first come in it', () => {
    const runs = runsOf({ results: suite })!;
    const mentions = mentionsOf({ runs, words: 'stuck ' });
    expect(mentions.map((mention) => [mention.run.room.id, mention.said.reply, mention.said.step, mention.at]))
      .toEqual([['diagnostic-reach', 1, 40, 16], ['balance', 1, 40, 16], ['grocers-scale', 1, 40, 16]]);
    expect(mentionsOf({ runs, words: 'made of balance' }).map((mention) => mention.run.room.id)).toEqual(['balance']);
    expect(mentionsOf({ runs, words: '  ' })).toEqual([]);
  });

  it('narrows by how runs ended, the tutorial or the puzzles, ability, family, and a name or number looked for', () => {
    const runs = runsOf({ results: suite })!;
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, result: 'solved' } }))).toEqual(['diagnostic-reach', 'balance']);
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, result: 'first-try' } }))).toEqual(['diagnostic-reach']);
    // Solved in fewer actions than the room's recorded solution: Lever row in 2 of its 3, not Balance in 12 of its 4.
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, result: 'beat-solution' } }))).toEqual(['diagnostic-reach']);
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, result: 'unsolved' } }))).toEqual(['grocers-scale']);
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, result: 'timeout' } }))).toEqual(['grocers-scale']);
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, part: 'puzzles' } }))).toEqual(['balance', 'grocers-scale']);
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, ability: 'out-of-the-box' } }))).toEqual(['grocers-scale']);
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, family: 'Levers and weights', result: 'solved' } }))).toEqual(['balance']);
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, search: 'GROCER' } }))).toEqual(['grocers-scale']);
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, search: '#13' } }))).toEqual(['balance']);
  });

  it('narrows by whether and how old frames were cleared, and by what is flagged', () => {
    const runs = runsOf({ results: suite })!;
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, context: 'server' } }))).toEqual(['grocers-scale']);
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, context: 'harness' } }))).toEqual(['grocers-scale']);
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, context: 'none' } }))).toEqual(['diagnostic-reach', 'balance']);
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, flag: 'nudged' } }))).toEqual(['balance']);
    expect(roomsOf(narrowed({ runs, narrowing: { ...NONE, flag: 'waited' } }))).toEqual([]);
  });

  it('sorts by what the runs took, either way, and by result, a first try first', () => {
    const runs = runsOf({ results: suite })!;
    expect(roomsOf(sorted({ runs, sort: 'cost', descending: true }))).toEqual(['grocers-scale', 'balance', 'diagnostic-reach']);
    expect(roomsOf(sorted({ runs, sort: 'cost', descending: false }))).toEqual(['diagnostic-reach', 'balance', 'grocers-scale']);
    expect(roomsOf(sorted({ runs, sort: 'resets', descending: true }))[0]).toBe('balance');
    expect(roomsOf(sorted({ runs, sort: 'result', descending: false }))).toEqual(['diagnostic-reach', 'balance', 'grocers-scale']);
    expect(roomsOf(sorted({ runs, sort: 'number', descending: true }))).toEqual(['grocers-scale', 'balance', 'diagnostic-reach']);
    // A run without the value sorted on goes last, whichever way.
    expect(roomsOf(sorted({ runs, sort: 'overSolution', descending: false })).at(-1)).toBe('grocers-scale');
    expect(roomsOf(sorted({ runs, sort: 'overSolution', descending: true })).at(-1)).toBe('grocers-scale');
    expect(roomsOf(sorted({ runs, sort: 'firstClear', descending: true }))[0]).toBe('grocers-scale');
  });

  it('sums the runs shown: solved, at a first try, the medians of the solves, and what they all took', () => {
    const summary = summaryOf({ runs: runsOf({ results: suite })! });
    expect(summary).toMatchObject({ runs: 3, solved: 2, firstTry: 1, medianActions: 7, medianCost: 3.55, cost: 63.1 });
    expect(summary.medianMinutes).toBeCloseTo(7.9);
    expect(summary.hours).toBeCloseTo((48 + 900 + 7258) / 3600);
  });
});

describe('when a transcript\'s old frames were cleared', () => {
  const reply = (seconds: number, extra: object = {}) => ({ kind: 'reply', seconds, ...extra });
  const serverCleared = { raw: { context_management: { applied_edits: [{ type: 'clear_tool_uses_20250919', cleared_tool_uses: 40 }] } } };

  it('finds the first request the server cleared and each the harness cleared, with the model\'s minutes before them', () => {
    const transcript = [{ kind: 'setup' }, { kind: 'opening' }, reply(60), { kind: 'results' }, reply(60, serverCleared), { kind: 'results' },
      reply(120, { ...serverCleared, cleared: { results: 30, tokens: 1000 } }), { kind: 'results' }, reply(30, serverCleared)];
    expect(clearingOf({ transcript })).toEqual({ server: { reply: 2, minute: 1 }, harness: [{ reply: 3, minute: 2 }] });
  });

  it('finds none in a run whose requests stayed under the point where frames are cleared', () => {
    expect(clearingOf({ transcript: [{ kind: 'opening' }, reply(10, { raw: { context_management: { applied_edits: [] } } }), reply(10)] }))
      .toEqual({ server: null, harness: [] });
  });
});
