//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The overview a page of a suite's runs opens on (harness/share.ts makes the page; watch.ts shows this in place of its
// list of attempts when every attempt carries its agent's run): each run a card with its room's picture, as the room list
// shows rooms, saying how it ended and what it took; or in a table the same, a row a run, with its details a click away
// (the model's last words, the room's goal, which the model was not told, the variant played, its time on the clock and
// waiting, its clicks on nothing, and when its old frames were cleared); or as dots on a scatter of any two of what the
// runs took, coloured by how each ended, a dot a run; or as every reply in them that says what is searched for, each
// opening the run's replay paused at that reply. Each is sorted by the room or by what the run took, and narrowed by how
// the runs ended (solved in fewer actions than the room's recorded solution among them), the tutorial or the puzzles, what the rooms test (ABILITIES), their family, their solution's
// length, whether and how the runs' frames were cleared, what is flagged in them (empty replies, nudges, waiting on a
// busy API), or a name looked for. Over them, the totals of the runs shown and how many of them were solved within so
// many actions, dollars and minutes, charted, each chart a crosshair under the pointer that says the share there. What is
// chosen is kept for the tab, so coming back from watching a run finds the overview as it was left.

import { ABILITIES, TUTORIAL_ORDER, listOrder, variantCount, type Ability, type RoomFile } from '../core/builder.ts';
import { DT } from '../core/sim.ts';
import { roomById } from '../rooms/index.ts';
import { median, plain, tickStep } from './axes.ts';
import { pictureOf } from './pictures.ts';
import type { AgentRun, Attempt } from './record.ts';
import type { Results } from './results.ts';
import { FAMILY_DOTS, LENGTHS, lengthOf, stepsOfRoom, type Length } from './room-facts.ts';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
/** Where what is chosen is kept for the tab, and how far down the overview was scrolled. */
const KEPT = 'flint:overview';

/** How a run ended, in words, by harness/play.ts's word for it. */
const ENDINGS: Record<string, string> = {
  solved: 'Solved', timeout: 'Ran out of time', 'gave-up': 'Gave up', refused: 'Refused', 'out-of-money': 'Ran out of money',
  'budget-exhausted': 'Ran out of actions', 'walk-exhausted': 'Walked its limit', 'cut-off': 'Cut off', error: 'Error',
};
const endingOf = ({ status }: { status: string }) => ENDINGS[status] ?? status;

/** A run as the overview shows it: its attempt and record, its room, and what it is sorted and narrowed by. */
export interface Run {
  attempt: Attempt;
  agent: AgentRun;
  room: RoomFile;
  solved: boolean;
  minutes: number;
  /** Its minutes on the clock: the model's, the room's stepping and drawing, and any waiting on a busy API. */
  wallMinutes: number;
  /** Its actions over those the room's recorded solution takes, or null for a room whose solution takes none. */
  overSolution: number | null;
  /** Its clicks on nothing (Sim.missed), which count as actions as a person's do. */
  misses: number;
  /** The model's minutes before the server first cleared its old frames, or null if it never did; and how many times
   * the harness cleared older thinking to keep a request under the API's limits. */
  firstClear: number | null;
  harnessClears: number;
  /** What is flagged in it: empty replies, nudges after them, waiting on requests refused as busy or over quota. */
  flags: Flag[];
  /** The steps the room's solution takes as a person would tell them over (stepsOf), and how long that is. */
  steps: number;
  length: Length;
  tutorial: boolean;
  /** What the model said in its last reply. */
  lastWords: string;
  /** Every reply that said anything, in order, and the step the run's replay starts from, which their times count from. */
  replies: Said[];
  start: number;
}
/** A reply as the overview searches it: which it was (from 1), the step it came at, what it said, and that in lower case. */
interface Said { reply: number; step: number; said: string; lowered: string }

/** What can be flagged in a run, and how it is said. */
const FLAGS = { empty: 'Empty replies', nudged: 'Nudged', waited: 'Waited on a busy API' } as const;
type Flag = keyof typeof FLAGS;

/** Whether a page is a suite's runs: its every attempt carries its agent's run and is no memento run's play. */
export const isSuite = ({ results }: { results: Results }) =>
  results.attempts.length > 0 && results.attempts.every((attempt) => attempt.agent && !attempt.memento);

/** The runs of a page of a suite's runs (see isSuite), or null for any other. */
export const runsOf = ({ results }: { results: Results }): Run[] | null => {
  if (!isSuite({ results })) return null;
  return results.attempts.flatMap((attempt) => {
    const room = roomById(attempt.room);
    if (!room) return [];
    const agent = attempt.agent!;
    const said = attempt.events.filter((event) => event.kind === 'reply');
    const replies = said.flatMap((event, index) => (event.said ? [{ reply: index + 1, step: event.step, said: event.said, lowered: event.said.toLowerCase() }] : []));
    const flags: Flag[] = [...(agent.emptyReplies ? ['empty' as const] : []), ...(agent.nudges ? ['nudged' as const] : []), ...(agent.waitedSeconds ? ['waited' as const] : [])];
    return [{
      attempt, agent, room, solved: agent.status === 'solved', minutes: agent.modelSeconds / 60, wallMinutes: agent.wallSeconds / 60,
      overSolution: agent.solutionActions > 0 ? attempt.actions / agent.solutionActions : null,
      misses: attempt.events.filter((event) => event.kind === 'miss').length,
      firstClear: agent.clearing?.server?.minute ?? null, harnessClears: agent.clearing?.harness.length ?? 0, flags,
      steps: stepsOfRoom({ room }).middle, length: lengthOf({ room }), tutorial: TUTORIAL_ORDER.includes(room.id),
      lastWords: replies.at(-1)?.said ?? '', replies, start: attempt.events.find((event) => event.kind === 'start')?.step ?? 0,
    }];
  });
};

/** Where a run's result sorts: solved at a first try, solved, then the endings unsolved, the commonest first. */
const RESULT_ORDER = ['first-try', 'solved', 'timeout', 'gave-up', 'out-of-money', 'budget-exhausted', 'walk-exhausted', 'refused', 'cut-off', 'error'];
const resultRank = ({ run }: { run: Run }) => {
  const key = run.solved ? (run.agent.firstTry ? 'first-try' : 'solved') : run.agent.status;
  const rank = RESULT_ORDER.indexOf(key);
  return rank < 0 ? RESULT_ORDER.length : rank;
};
/**
 * What the runs can be sorted by: its label, the value sorted on (null for a run without one, which goes last either
 * way), whether the highest comes first when it is chosen, and how each way is said where lowest and highest first would
 * not say it. The room list's own order (by family, then title) breaks ties, and is a sort of its own.
 */
const ALPHABETICAL: [string, string] = ['A–Z', 'Z–A'];
const SORTS = {
  list: { label: 'Room list', value: () => 0, highFirst: false, ways: ALPHABETICAL },
  number: { label: 'Room number', value: (run: Run) => run.room.number ?? null, highFirst: false },
  title: { label: 'Title', value: (run: Run) => run.room.title, highFirst: false, ways: ALPHABETICAL },
  result: { label: 'Result', value: (run: Run) => resultRank({ run }), highFirst: false, ways: ['Solved first', 'Unsolved first'] as [string, string] },
  actions: { label: 'Actions', value: (run: Run) => run.attempt.actions, highFirst: true },
  overSolution: { label: 'Actions over the solution’s', value: (run: Run) => run.overSolution, highFirst: true },
  misses: { label: 'Clicks on nothing', value: (run: Run) => run.misses, highFirst: true },
  minutes: { label: 'Model time', value: (run: Run) => run.minutes, highFirst: true },
  wall: { label: 'Time on the clock', value: (run: Run) => run.wallMinutes, highFirst: true },
  cost: { label: 'Cost', value: (run: Run) => run.agent.costUsd, highFirst: true },
  resets: { label: 'Resets', value: (run: Run) => run.agent.resets, highFirst: true },
  undos: { label: 'Undos', value: (run: Run) => run.agent.undos, highFirst: true },
  replies: { label: 'Replies', value: (run: Run) => run.agent.replies, highFirst: true },
  firstClear: { label: 'First clear of old frames', value: (run: Run) => run.firstClear, highFirst: false, ways: ['Soonest first', 'Latest first'] as [string, string] },
  variant: { label: 'Variant', value: (run: Run) => run.attempt.variant ?? 0, highFirst: false },
  steps: { label: 'Solution length', value: (run: Run) => run.steps, highFirst: true },
} satisfies Record<string, { label: string; value: (run: Run) => number | string | null; highFirst: boolean; ways?: [string, string] }>;
export type Sort = keyof typeof SORTS;

export const sorted = ({ runs, sort, descending }: { runs: Run[]; sort: Sort; descending: boolean }): Run[] => [...runs].sort((first, second) => {
  const sign = descending ? -1 : 1;
  if (sort === 'list') return sign * listOrder(first.room, second.room);
  const [a, b] = [SORTS[sort].value(first), SORTS[sort].value(second)];
  if (a === null || b === null) return a === b ? listOrder(first.room, second.room) : a === null ? 1 : -1;
  const order = typeof a === 'string' ? a.localeCompare(b as string) : (a as number) - (b as number);
  return sign * order || listOrder(first.room, second.room);
});

/** What the runs shown are narrowed to: each a choice, null for any, and a name looked for, '' for none. */
export interface Narrowing {
  result: string | null; part: 'puzzles' | 'tutorial' | null; ability: Ability | null; family: string | null; length: Length | null;
  context: 'server' | 'harness' | 'none' | null; flag: Flag | null; search: string;
}
/** The results a run counts under in the Result filter: solved (at a first try, and in fewer actions than the room's
 * recorded solution, where it was), or not solved and how it ended. */
const resultKeysOf = ({ run }: { run: Run }) => (run.solved
  ? ['solved', ...(run.agent.firstTry ? ['first-try'] : []), ...(run.overSolution !== null && run.overSolution < 1 ? ['beat-solution'] : [])]
  : ['unsolved', run.agent.status]);
/** How a run's frames were cleared, as the Context filter narrows by: by the server, by the harness too, or never. */
const contextKeysOf = ({ run }: { run: Run }) => (run.firstClear === null && !run.harnessClears ? ['none']
  : [...(run.firstClear !== null ? ['server'] : []), ...(run.harnessClears ? ['harness'] : [])]);
/** A name looked for finds a room by its title or id, or by its number (with or without its #). */
const found = ({ run, search }: { run: Run; search: string }) => {
  const sought = search.trim().toLowerCase();
  return run.room.title.toLowerCase().includes(sought) || run.room.id.includes(sought) || String(run.room.number ?? '') === sought.replace(/^#/, '');
};
export const narrowed = ({ runs, narrowing }: { runs: Run[]; narrowing: Narrowing }): Run[] => runs.filter((run) =>
  (!narrowing.result || resultKeysOf({ run }).includes(narrowing.result))
  && (!narrowing.part || (narrowing.part === 'tutorial') === run.tutorial)
  && (!narrowing.ability || (run.room.abilities ?? []).includes(narrowing.ability))
  && (!narrowing.family || run.room.group === narrowing.family)
  && (!narrowing.length || run.length === narrowing.length)
  && (!narrowing.context || contextKeysOf({ run }).includes(narrowing.context))
  && (!narrowing.flag || run.flags.includes(narrowing.flag))
  && (!narrowing.search.trim() || found({ run, search: narrowing.search })));

/** The runs shown, in sum: how many, solved and at a first try, the medians of the solves, and what they all took. */
export const summaryOf = ({ runs }: { runs: Run[] }) => {
  const solves = runs.filter((run) => run.solved);
  return {
    runs: runs.length, solved: solves.length, firstTry: solves.filter((run) => run.agent.firstTry).length,
    medianMinutes: median({ values: solves.map((run) => run.minutes) }), medianActions: median({ values: solves.map((run) => run.attempt.actions) }),
    medianCost: median({ values: solves.map((run) => run.agent.costUsd) }),
    cost: runs.reduce((total, run) => total + run.agent.costUsd, 0), hours: runs.reduce((total, run) => total + run.minutes, 0) / 60,
  };
};

const dollars = (value: number) => `$${value < 10 ? value.toFixed(2) : Math.round(value).toLocaleString('en-US')}`;
const minutesSaid = (value: number) => `${value < 10 ? value.toFixed(1) : Math.round(value)} min`;
const tenth = (value: number) => plain(Math.round(value * 10) / 10);

/**
 * What the solve rate is charted against: what a run had taken when it ended (when it solved, for a run solved), how a
 * share there is said, an axis's ticks, and the limit the runs played under, which the axis runs to.
 */
const MEASURES = [
  { title: 'Actions', about: 'solved within so many actions', value: (run: Run) => run.attempt.actions,
    said: (value: number) => `${Math.round(value)} actions`, tick: plain, limit: (agent: AgentRun) => agent.limits.budget },
  { title: 'Dollars', about: 'solved within so many dollars', value: (run: Run) => run.agent.costUsd,
    said: dollars, tick: (value: number) => `$${plain(value)}`, limit: (agent: AgentRun) => agent.limits.costLimitUsd },
  { title: 'Model time', about: 'solved within so many minutes', value: (run: Run) => run.minutes,
    said: minutesSaid, tick: plain, limit: (agent: AgentRun) => agent.limits.timeoutSeconds / 60 },
];
type Measure = (typeof MEASURES)[number];
/** An axis's step, from zero to its end: one that divides the end into three to six, where one does (30 minutes of two
 * hours, $25 of $100), else a round one (tickStep). */
const stepOf = ({ extent }: { extent: number }) => {
  const power = 10 ** Math.floor(Math.log10(extent));
  const steps = [0.1, 0.2, 0.25, 0.5, 1, 1.5, 2, 2.5, 3, 5].map((multiple) => multiple * power);
  return steps.find((step) => Math.abs(extent / step - Math.round(extent / step)) < 1e-9 && extent / step >= 3 && extent / step <= 6)
    ?? tickStep({ most: extent });
};
/** An axis's end past the most any run took, at a round step. */
const roundedUp = ({ most }: { most: number }) => {
  const step = tickStep({ most: Math.max(most, 1e-6) });
  return Math.max(step, Math.ceil(most / step) * step);
};
/** How far a measure's axis runs: to the limit every run played under, else past the most any run took. */
const extentOf = ({ measure, runs }: { measure: Measure; runs: Run[] }) => {
  const limits = new Set(runs.map((run) => measure.limit(run.agent)));
  const [limit] = limits;
  return limits.size === 1 && limit ? limit : roundedUp({ most: Math.max(...runs.map((run) => measure.value(run))) });
};
const CHART = { width: 300, height: 170, left: 38, right: 16, above: 12, below: 26 };
/** How many of the runs were solved having taken at most so much. */
const solvedWithin = ({ measure, runs, amount }: { measure: Measure; runs: Run[]; amount: number }) =>
  runs.filter((run) => run.solved && measure.value(run) <= amount).length;

/**
 * A measure's chart: the share of the runs shown that were solved within each amount, a step up at each solve from
 * nothing taken to the axis's end, on an axis of all the rooms shown, the share it ends at labelled there; a crosshair
 * the pointer moves (see bindCharts) says the share at any amount.
 */
function curve({ measure, runs, extent, index }: { measure: Measure; runs: Run[]; extent: number; index: number }): string {
  const { width, height, left, right, above, below } = CHART;
  const xOf = (amount: number) => left + ((width - left - right) * Math.min(amount, extent)) / extent;
  const yOf = (share: number) => above + (height - above - below) * (1 - share);
  const solves = runs.filter((run) => run.solved).map((run) => measure.value(run)).sort((first, second) => first - second);
  const total = Math.max(1, runs.length);
  const steps = solves.map((amount, solved) => `H${xOf(amount)}V${yOf((solved + 1) / total)}`).join('');
  const line = `M${xOf(0)},${yOf(0)}${steps}H${xOf(extent)}`;
  const wash = `${line}V${yOf(0)}Z`;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((share) => `<line class="grid" x1="${left}" x2="${width - right}" y1="${yOf(share)}" y2="${yOf(share)}"/>`
    + `<text x="${left - 6}" y="${yOf(share) + 4}" text-anchor="end">${Math.round(share * 100)}%</text>`).join('');
  const step = stepOf({ extent });
  const xTicks = Array.from({ length: Math.floor(extent / step + 1e-9) + 1 }, (_, tick) => tick * step)
    .map((amount) => `<text x="${xOf(amount)}" y="${height - 8}" text-anchor="middle">${measure.tick(amount)}</text>`).join('');
  const final = solves.length / total;
  return `<figure data-measure="${index}"><figcaption><b>${measure.title}</b><small>${measure.about}</small></figcaption>`
    + `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(`${measure.title}: ${Math.round(final * 100)}% of the ${runs.length} rooms shown solved`)}">`
    + `${yTicks}${xTicks}<path class="wash" d="${wash}"/><path class="line" d="${line}"/>`
    + `<text class="end" x="${width - right}" y="${yOf(final) - 8}" text-anchor="end">${Math.round(final * 100)}%</text>`
    + `<line class="cross" x1="0" x2="0" y1="${above}" y2="${height - below}" hidden/>`
    + `<rect class="hit" x="${left}" y="${above}" width="${width - left - right}" height="${height - above - below}"/></svg></figure>`;
}

/**
 * What the scatter's axes can be: what a run took, each with how it is said; a run without one (a room whose solution
 * takes no actions has no ratio, a run never cleared no first clear) is left off a scatter on it.
 */
const AXES = {
  minutes: { label: 'Model time (minutes)', value: (run: Run) => run.minutes, said: minutesSaid },
  wall: { label: 'Time on the clock (minutes)', value: (run: Run) => run.wallMinutes, said: minutesSaid },
  actions: { label: 'Actions', value: (run: Run) => run.attempt.actions, said: (value: number) => `${Math.round(value)} actions` },
  overSolution: { label: 'Actions over the solution’s', value: (run: Run) => run.overSolution, said: (value: number) => `${tenth(value)}× the solution` },
  misses: { label: 'Clicks on nothing', value: (run: Run) => run.misses, said: (value: number) => `${Math.round(value)} clicks on nothing` },
  cost: { label: 'Cost (dollars)', value: (run: Run) => run.agent.costUsd, said: dollars },
  resets: { label: 'Resets', value: (run: Run) => run.agent.resets, said: (value: number) => `${Math.round(value)} resets` },
  undos: { label: 'Undos', value: (run: Run) => run.agent.undos, said: (value: number) => `${Math.round(value)} undos` },
  replies: { label: 'Replies', value: (run: Run) => run.agent.replies, said: (value: number) => `${Math.round(value)} replies` },
  firstClear: { label: 'First clear of old frames (minute)', value: (run: Run) => run.firstClear, said: (value: number) => `first cleared at ${minutesSaid(value)}` },
  steps: { label: 'Solution steps', value: (run: Run) => run.steps, said: (value: number) => `${Math.round(value)} solution steps` },
} satisfies Record<string, { label: string; value: (run: Run) => number | null; said: (value: number) => string }>;
type Axis = keyof typeof AXES;
/**
 * How each run's dot is coloured on the scatter, by how it ended: the first three of the reference categorical palette,
 * which stay apart for every pair and under colour blindness on the chart's card, and a grey for the rest. The legend
 * names each, so a colour never says it alone.
 */
const GROUPS = { solved: 'Solved', timeout: 'Ran out of time', 'gave-up': 'Gave up', other: 'Other endings' } as const;
type Group = keyof typeof GROUPS;
const groupOf = ({ run }: { run: Run }): Group => (run.solved ? 'solved' : run.agent.status === 'timeout' || run.agent.status === 'gave-up' ? run.agent.status : 'other');
const SCATTER = { width: 1000, height: 460, left: 64, right: 20, above: 16, below: 52 };

/** The scatter of the runs shown on two of the axes, a dot a run linked to its watching, and a legend over it. */
function scatter({ runs, x, y, linkOf }: { runs: Run[]; x: Axis; y: Axis; linkOf: (attempt: Attempt) => string }): string {
  const { width, height, left, right, above, below } = SCATTER;
  const placed = runs.flatMap((run) => {
    const [across, up] = [AXES[x].value(run), AXES[y].value(run)];
    return across === null || up === null ? [] : [{ run, across, up }];
  });
  const xEnd = roundedUp({ most: Math.max(0, ...placed.map((point) => point.across)) });
  const yEnd = roundedUp({ most: Math.max(0, ...placed.map((point) => point.up)) });
  const xOf = (value: number) => left + ((width - left - right) * value) / xEnd;
  const yOf = (value: number) => above + (height - above - below) * (1 - value / yEnd);
  const ticks = ({ end }: { end: number }) => {
    const step = stepOf({ extent: end });
    return Array.from({ length: Math.floor(end / step + 1e-9) + 1 }, (_, tick) => tick * step);
  };
  const grid = ticks({ end: yEnd }).map((value) => `<line class="grid" x1="${left}" x2="${width - right}" y1="${yOf(value)}" y2="${yOf(value)}"/>`
    + `<text x="${left - 8}" y="${yOf(value) + 4}" text-anchor="end">${plain(value)}</text>`).join('')
    + ticks({ end: xEnd }).map((value) => `<text x="${xOf(value)}" y="${height - below + 18}" text-anchor="middle">${plain(value)}</text>`).join('');
  const labels = `<text class="axis" x="${(left + width - right) / 2}" y="${height - 8}" text-anchor="middle">${esc(AXES[x].label)}</text>`
    + `<text class="axis" x="14" y="${(above + height - below) / 2}" text-anchor="middle" transform="rotate(-90 14 ${(above + height - below) / 2})">${esc(AXES[y].label)}</text>`;
  const points = placed.map(({ run, across, up }) => `<a href="${linkOf(run.attempt)}" class="point" data-run="${run.attempt.id}">`
    + `<circle class="dot ${groupOf({ run })}" cx="${xOf(across)}" cy="${yOf(up)}" r="4.5"/><circle class="hit" cx="${xOf(across)}" cy="${yOf(up)}" r="10"/></a>`).join('');
  const counts = (Object.keys(GROUPS) as Group[]).map((group) => ({ group, count: placed.filter(({ run }) => groupOf({ run }) === group).length })).filter(({ count }) => count);
  const legend = counts.map(({ group, count }) => `<span><i class="${group}"></i>${GROUPS[group]}<small>${count}</small></span>`).join('');
  const leftOut = runs.length - placed.length;
  return `<div class="legend">${legend}${leftOut ? `<span class="left-out">${leftOut} run${leftOut === 1 ? '' : 's'} without a value left off</span>` : ''}</div>`
    + `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(`${AXES[y].label} against ${AXES[x].label}, a dot a run`)}">`
    + `<line class="baseline" x1="${left}" x2="${width - right}" y1="${yOf(0)}" y2="${yOf(0)}"/>${grid}${labels}${points}</svg>`
    + '<div class="tip" data-scatter-tip hidden><b></b><span></span></div>';
}

/** A reply that says what is searched for: its run, the reply, and where in what it said the words first come. */
export interface Mention { run: Run; said: Said; at: number }
/** Every reply in the runs that says the words (in any case), in the runs' order and each run's replies in theirs. */
export const mentionsOf = ({ runs, words }: { runs: Run[]; words: string }): Mention[] => {
  const sought = words.trim().toLowerCase();
  if (!sought) return [];
  return runs.flatMap((run) => run.replies.flatMap((said) => {
    const at = said.lowered.indexOf(sought);
    return at < 0 ? [] : [{ run, said, at }];
  }));
};
/** The time a step comes at in a run's replay, as its list of replies gives it. */
const replayTime = ({ run, step }: { run: Run; step: number }) => {
  const seconds = Math.max(0, step - run.start) * DT;
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
};
/** What a reply said around where the words come, each time they come in it marked, cut at words either side. */
const snippet = ({ said, at, length }: { said: Said; at: number; length: number }) => {
  const SPAN = 110;
  let from = Math.max(0, at - SPAN), to = Math.min(said.said.length, at + length + SPAN);
  if (from > 0) from = said.said.indexOf(' ', from) + 1 || from;
  if (to < said.said.length) to = said.said.lastIndexOf(' ', to) > at + length ? said.said.lastIndexOf(' ', to) : to;
  const text = said.said.slice(from, to), lowered = said.lowered.slice(from, to), sought = said.lowered.slice(at, at + length);
  let marked = '', last = 0;
  for (let found = lowered.indexOf(sought); found >= 0; found = lowered.indexOf(sought, found + length)) {
    marked += `${esc(text.slice(last, found))}<mark>${esc(text.slice(found, found + length))}</mark>`;
    last = found + length;
  }
  return `${from > 0 ? '…' : ''}${marked}${esc(text.slice(last))}${to < said.said.length ? '…' : ''}`;
};
/** The most replies listed at once: a search that finds more says so, to be narrowed. */
const MOST_MENTIONS = 400;
/**
 * The replies in the runs shown that say what is searched for, a run's under its room, each with its time in the replay
 * and what it said around the words, opening the replay paused at it; over them, how many replies and runs say it, and of
 * those runs how many were solved and how many not, against all of each shown.
 */
function wordsSaid({ runs, words, linkOf, endingSaid }: {
  runs: Run[]; words: string; linkOf: (attempt: Attempt) => string; endingSaid: ({ run }: { run: Run }) => string;
}): string {
  if (!words.trim()) return '<p class="words-note">Search every reply the model gave in the runs shown, a word or a phrase: each reply that says it opens the run&rsquo;s replay paused there.</p>';
  const mentions = mentionsOf({ runs, words });
  const quoted = `&ldquo;${esc(words.trim())}&rdquo;`;
  if (!mentions.length) return `<p class="words-note">No reply in the ${runs.length} runs shown says ${quoted}.</p>`;
  const saying = [...new Set(mentions.map((mention) => mention.run))];
  const [solved, unsolved] = [runs.filter((run) => run.solved).length, runs.filter((run) => !run.solved).length];
  const summary = `<p class="summary"><b>${quoted}</b> in ${mentions.length.toLocaleString('en-US')} repl${mentions.length === 1 ? 'y' : 'ies'} of ${saying.length} run${saying.length === 1 ? '' : 's'}: `
    + `${saying.filter((run) => run.solved).length} of the ${solved} solved, ${saying.filter((run) => !run.solved).length} of the ${unsolved} not solved.</p>`;
  const listed = mentions.slice(0, MOST_MENTIONS);
  const length = words.trim().length;
  const sections = [...new Set(listed.map((mention) => mention.run))].map((run) => {
    const own = listed.filter((mention) => mention.run === run);
    const all = mentions.filter((mention) => mention.run === run).length;
    return `<section><h3><a href="${linkOf(run.attempt)}">${run.room.number ? `<span class="number">#${run.room.number}</span> ` : ''}${esc(run.room.title)}</a>`
      + `<span class="ending${run.solved ? ' solved' : ''}">${endingSaid({ run })}</span><small>${all} of ${run.replies.length} replies</small></h3><ol>`
      + own.map(({ said, at }) => `<li><a href="${linkOf(run.attempt)}&at=${said.step}"><time>${replayTime({ run, step: said.step })}</time>`
        + `<small>Reply ${said.reply}</small><span>${snippet({ said, at, length })}</span></a></li>`).join('') + '</ol></section>';
  }).join('');
  const capped = mentions.length > MOST_MENTIONS
    ? `<p class="words-note">These are the first ${MOST_MENTIONS} of ${mentions.length.toLocaleString('en-US')} replies: narrow the search or the runs to see the rest.</p>` : '';
  return summary + sections + capped;
}

/** What is chosen: how the runs are narrowed, sorted (and which way), shown (as cards, a table, a scatter or the words
 * searched for), the scatter's axes, and the words. */
interface Chosen extends Narrowing { sort: Sort; descending: boolean; view: View; across: Axis; up: Axis; words: string }
type View = 'cards' | 'table' | 'scatter' | 'words';
const NOTHING_CHOSEN: Chosen = {
  result: null, part: null, ability: null, family: null, length: null, context: null, flag: null, search: '',
  sort: 'list', descending: false, view: 'cards', across: 'minutes', up: 'actions', words: '',
};
/** What was chosen in this tab, so far as it still holds, and how far down the overview was. */
const kept = (): { chosen: Chosen; scrolled: number } => {
  try {
    const { chosen, scrolled } = JSON.parse(sessionStorage.getItem(KEPT) ?? 'null') ?? {};
    const valid = { ...NOTHING_CHOSEN, ...chosen } as Chosen;
    if (!(valid.sort in SORTS)) valid.sort = 'list';
    if (valid.ability && !(valid.ability in ABILITIES)) valid.ability = null;
    if (valid.length && !(valid.length in LENGTHS)) valid.length = null;
    if (valid.flag && !(valid.flag in FLAGS)) valid.flag = null;
    if (!(valid.across in AXES)) valid.across = NOTHING_CHOSEN.across;
    if (!(valid.up in AXES)) valid.up = NOTHING_CHOSEN.up;
    if (!['cards', 'table', 'scatter', 'words'].includes(valid.view)) valid.view = 'cards';
    if (typeof valid.words !== 'string') valid.words = '';
    return { chosen: valid, scrolled: Number(scrolled) || 0 };
  } catch {
    return { chosen: { ...NOTHING_CHOSEN }, scrolled: 0 };
  }
};

/** The overview of a page's runs (see runsOf), in the page's app, each run linked to its watching by `linkOf`. */
export function runsOverview({ results, runs, linkOf }: { results: Results; runs: Run[]; linkOf: (attempt: Attempt) => string }): void {
  const families = [...new Set([...runs].sort((first, second) => listOrder(first.room, second.room)).map((run) => run.room.group))];
  const dotOf = ({ group }: { group: string }) => FAMILY_DOTS[families.indexOf(group) % FAMILY_DOTS.length];
  const extents = MEASURES.map((measure) => extentOf({ measure, runs }));
  const first = runs[0].agent.limits;
  const sameLimits = runs.every((run) => JSON.stringify(run.agent.limits) === JSON.stringify(first));
  const limitsSaid = sameLimits ? [
    first.timeoutSeconds >= 3600 ? `${first.timeoutSeconds / 3600} h` : `${first.timeoutSeconds / 60} min`, `$${first.costLimitUsd}`,
    first.budget === null ? 'no action budget' : runs.every((run) => run.agent.limits.budget === first.budget) ? `${first.budget} actions` : 'each room’s action budget',
  ].join(', ') : 'limits that differ from run to run';
  const goalsKept = runs.filter((run) => !run.attempt.goalHidden).length;
  const goalHidden = goalsKept === runs.length ? '' : ` · goals hidden from the model${goalsKept ? `, but in the ${goalsKept} rooms that keep theirs` : ''}`;
  // The commit most runs were played on, and any others with how many.
  const byCommit = new Map<string, number>();
  for (const run of runs) byCommit.set(run.agent.commit.slice(0, 7), (byCommit.get(run.agent.commit.slice(0, 7)) ?? 0) + 1);
  const [[commit], ...otherCommits] = [...byCommit].sort((a, b) => b[1] - a[1]);
  const playedOn = `played on ${commit}${otherCommits.length ? ` (${otherCommits.map(([other, count]) => `${count} on ${other}`).join(', ')})` : ''}`;

  // A run's card: its room's picture with how it ended over it, its family and title, what it took, and what it tests.
  const facts = ({ run }: { run: Run }) => [
    minutesSaid(run.minutes), `${run.attempt.actions} action${run.attempt.actions === 1 ? '' : 's'}`
      + (run.overSolution !== null ? ` (${tenth(run.overSolution)}× solution)` : ''),
    dollars(run.agent.costUsd), `${run.agent.resets} reset${run.agent.resets === 1 ? '' : 's'}`,
  ].join(' · ');
  const endingSaid = ({ run }: { run: Run }) => (run.solved ? (run.agent.firstTry ? 'Solved first try' : 'Solved') : endingOf({ status: run.agent.status }));
  const lastWordsCut = ({ run }: { run: Run }) => (run.lastWords.length > 400 ? `${run.lastWords.slice(0, 400)}…` : run.lastWords);
  const card = ({ run, index }: { run: Run; index: number }) => {
    const shown = pictureOf({ roomId: run.room.id });
    const picture = shown ? `<img src="${shown}" alt="" width="768" height="480" loading="lazy" decoding="async">` : '<i class="unshot"></i>';
    const tags = (run.room.abilities ?? []).map((ability) => `<small class="tag">${ABILITIES[ability]}</small>`).join('');
    const title = `${endingSaid({ run })}. ${run.lastWords ? `Its last words: ${lastWordsCut({ run })}` : ''}`;
    return `<a href="${linkOf(run.attempt)}" data-run="${index}"${run.solved ? ' class="solved"' : ''} title="${esc(title)}">${picture}`
      + `<i class="ending${run.solved ? ' solved' : ''}">${endingSaid({ run })}</i><div class="about">`
      + `<small class="family" style="--dot: ${dotOf({ group: run.room.group })}">${esc(run.room.group)}</small>`
      + `<b>${run.room.number ? `<span class="number">#${run.room.number}</span> ` : ''}${esc(run.room.title)}</b>`
      + `<span class="facts">${facts({ run })}</span>${tags ? `<span class="tags">${tags}</span>` : ''}</div></a>`;
  };
  // A run's rows in the table: what it took, sortable by each heading, and under it, opened from its last cell, its
  // details, with what the table has no room for (its undos, the room's solution), which the sorts and scatter have.
  const COLUMNS: { sort: Sort; label: string; cell: (run: Run) => string; number?: true; about?: string }[] = [
    { sort: 'number', label: '#', cell: (run) => String(run.room.number ?? ''), number: true },
    { sort: 'title', label: 'Room', cell: (run) => `<a href="${linkOf(run.attempt)}">${esc(run.room.title)}</a>` },
    { sort: 'list', label: 'Family', cell: (run) => `<span class="family" style="--dot: ${dotOf({ group: run.room.group })}">${esc(run.room.group)}</span>` },
    { sort: 'result', label: 'Result', cell: (run) => `<span class="ending${run.solved ? ' solved' : ''}">${endingSaid({ run })}</span>` },
    { sort: 'variant', label: 'Var.', about: 'The variant played, of the room’s', cell: (run) => `${(run.attempt.variant ?? 0) + 1}/${variantCount(run.room)}`, number: true },
    { sort: 'actions', label: 'Actions', cell: (run) => String(run.attempt.actions), number: true },
    { sort: 'overSolution', label: '× solution', about: 'Its actions over those the room’s recorded solution takes', cell: (run) => (run.overSolution === null ? '–' : tenth(run.overSolution)), number: true },
    { sort: 'minutes', label: 'Minutes', about: 'The model’s minutes', cell: (run) => tenth(run.minutes), number: true },
    { sort: 'cost', label: 'Cost', cell: (run) => dollars(run.agent.costUsd), number: true },
    { sort: 'resets', label: 'Resets', cell: (run) => String(run.agent.resets), number: true },
    { sort: 'replies', label: 'Replies', cell: (run) => String(run.agent.replies), number: true },
    { sort: 'firstClear', label: 'Cleared', about: 'The model’s minute when the server first cleared old frames (H: the harness cleared older thinking too)',
      cell: (run) => (run.firstClear === null ? '–' : `${Math.round(run.firstClear)}${run.harnessClears ? ' H' : ''}`), number: true },
  ];
  const detail = ({ title, said }: { title: string; said: string }) => `<p><b>${title}</b> ${said}</p>`;
  const details = ({ run }: { run: Run }) => {
    const waited = run.agent.waitedSeconds ? `, ${tenth(run.agent.waitedSeconds / 60)} of them waiting on a busy API` : '';
    const clearing = run.agent.clearing;
    const cleared = !clearing ? 'Not recorded.' : !clearing.server && !clearing.harness.length ? 'Never: its requests stayed under the point where old frames are cleared.'
      : [clearing.server ? `The server first cleared its old frames before reply ${clearing.server.reply}, at minute ${tenth(clearing.server.minute)}.` : '',
        clearing.harness.length ? `The harness cleared older frames and thinking before ${clearing.harness.map((at) => `reply ${at.reply} (minute ${tenth(at.minute)})`).join(', ')}.` : '',
        run.solved && clearing.server ? `It solved ${minutesSaid(run.minutes - clearing.server.minute)} after the first clear.` : ''].filter(Boolean).join(' ');
    const flagged = run.agent.emptyReplies || run.agent.nudges ? detail({ title: 'Empty replies', said: `${run.agent.emptyReplies}, and ${run.agent.nudges} nudge${run.agent.nudges === 1 ? '' : 's'} after them.` }) : '';
    const walked = run.agent.walked === undefined || run.attempt.route === undefined ? ''
      : detail({ title: 'Walking', said: `${tenth(run.agent.walked)} m over a route of ${tenth(run.attempt.route)} m${run.agent.spl !== undefined ? `, SPL ${run.agent.spl.toFixed(2)}` : ''}.` });
    return `<p><b>Its last words</b></p><blockquote>${esc(run.lastWords || 'It said nothing.')}</blockquote>`
      + detail({ title: 'The room’s goal', said: `${run.attempt.goalHidden ? '(which the model was not told) ' : ''}${esc(run.room.goal)}` })
      + detail({ title: 'Variant', said: `${(run.attempt.variant ?? 0) + 1} of the room’s ${variantCount(run.room)}.` })
      + detail({ title: 'Time', said: `${minutesSaid(run.minutes)} of the model’s; ${minutesSaid(run.wallMinutes)} on the clock${waited}.` })
      + detail({ title: 'Clicks on nothing', said: `${run.misses}, of its ${run.attempt.actions} actions; ${run.agent.undos} undo${run.agent.undos === 1 ? '' : 's'} that took something back.` })
      + detail({ title: 'The room’s solution', said: `${run.agent.solutionActions} actions, ${run.steps} step${run.steps === 1 ? '' : 's'} as a person would tell them over.` })
      + detail({ title: 'Old frames cleared', said: cleared }) + flagged + walked;
  };
  const rows = ({ run, index }: { run: Run; index: number }) => `<tbody data-run="${index}"><tr>`
    + COLUMNS.map((column) => `<td${column.number ? ' class="number"' : ''}>${column.cell(run)}</td>`).join('')
    + `<td><button data-said="${index}" aria-expanded="false">Details</button></td></tr>`
    + `<tr class="said" hidden><td colspan="${COLUMNS.length + 1}"><div>${details({ run })}</div></td></tr></tbody>`;

  // The filters beside the runs, each choice with how many runs it holds (and of those how many were solved, where
  // the choice is a kind of room or run): how they ended, the tutorial or the puzzles, what the rooms test, their family,
  // how long their solutions are, how the runs' frames were cleared, and what is flagged in them, where anything is.
  const solvedOf = (these: Run[]) => `<small title="${these.filter((run) => run.solved).length} of ${these.length} solved">${these.filter((run) => run.solved).length}/${these.length}</small>`;
  const choice = ({ facet, value, label, count, extra = '' }: { facet: string; value: string; label: string; count: string; extra?: string }) =>
    `<button data-facet="${facet}" data-value="${esc(value)}" data-label="${esc(label)}"${extra}>${esc(label)}${count}</button>`;
  const endings = RESULT_ORDER.filter((status) => !['first-try', 'solved'].includes(status) && runs.some((run) => !run.solved && run.agent.status === status));
  const resultChoices = choice({ facet: 'result', value: '', label: 'All', count: `<small>${runs.length}</small>` })
    + [['solved', 'Solved'], ['first-try', 'Solved first try'], ['beat-solution', 'Beat the solution'], ['unsolved', 'Not solved'], ...endings.map((status) => [status, endingOf({ status })])]
      .map(([value, label]) => choice({ facet: 'result', value, label, count: `<small>${runs.filter((run) => resultKeysOf({ run }).includes(value)).length}</small>`,
        extra: value === 'beat-solution' ? ' title="Solved in fewer actions than the room’s recorded solution"' : '' })).join('');
  const parts = runs.some((run) => run.tutorial) && runs.some((run) => !run.tutorial);
  const partChoices = choice({ facet: 'part', value: '', label: 'All', count: solvedOf(runs) })
    + choice({ facet: 'part', value: 'puzzles', label: 'Puzzles', count: solvedOf(runs.filter((run) => !run.tutorial)) })
    + choice({ facet: 'part', value: 'tutorial', label: 'Tutorial', count: solvedOf(runs.filter((run) => run.tutorial)) });
  const abilityChoices = choice({ facet: 'ability', value: '', label: 'All', count: solvedOf(runs) })
    + (Object.keys(ABILITIES) as Ability[]).filter((ability) => runs.some((run) => run.room.abilities?.includes(ability)))
      .map((ability) => choice({ facet: 'ability', value: ability, label: ABILITIES[ability], count: solvedOf(runs.filter((run) => run.room.abilities?.includes(ability))) })).join('');
  const familyChoices = choice({ facet: 'family', value: '', label: 'All mechanisms', count: solvedOf(runs), extra: ' data-family=""' })
    + families.map((family) => choice({ facet: 'family', value: family, label: family, count: solvedOf(runs.filter((run) => run.room.group === family)),
      extra: ` data-family="${esc(family)}" style="--dot: ${dotOf({ group: family })}"` })).join('');
  const lengthChoices = choice({ facet: 'length', value: '', label: 'All', count: solvedOf(runs) })
    + (Object.keys(LENGTHS) as Length[]).map((length) => choice({ facet: 'length', value: length, label: LENGTHS[length], count: solvedOf(runs.filter((run) => run.length === length)) })).join('');
  const contextChoices = choice({ facet: 'context', value: '', label: 'All', count: solvedOf(runs) })
    + [['server', 'Server cleared old frames'], ['harness', 'Harness cleared thinking'], ['none', 'Never cleared']]
      .map(([value, label]) => choice({ facet: 'context', value, label, count: solvedOf(runs.filter((run) => contextKeysOf({ run }).includes(value))) })).join('');
  const flagged = (Object.keys(FLAGS) as Flag[]).filter((flag) => runs.some((run) => run.flags.includes(flag)));
  const flagChoices = choice({ facet: 'flag', value: '', label: 'All', count: solvedOf(runs) })
    + flagged.map((flag) => choice({ facet: 'flag', value: flag, label: FLAGS[flag], count: solvedOf(runs.filter((run) => run.flags.includes(flag))) })).join('');
  const facet = ({ kind, title, choices, folded }: { kind: string; title: string; choices: string; folded: boolean }) => folded
    ? `<details class="facet"><summary>${title}<em></em></summary><div class="filter ${kind}">${choices}</div></details>`
    : `<div class="facet"><h3>${title}</h3><div class="filter ${kind}">${choices}</div></div>`;
  const anyClearing = runs.some((run) => run.agent.clearing);
  const facets = '<nav class="facets">'
    + facet({ kind: 'result', title: 'Result', choices: resultChoices, folded: false })
    + (parts ? facet({ kind: 'part', title: 'Rooms', choices: partChoices, folded: false }) : '')
    + facet({ kind: 'ability', title: 'Ability', choices: abilityChoices, folded: false })
    + facet({ kind: 'family', title: 'Mechanisms', choices: familyChoices, folded: true })
    + facet({ kind: 'length', title: 'Solution length', choices: lengthChoices, folded: true })
    + (anyClearing ? facet({ kind: 'context', title: 'Old frames cleared', choices: contextChoices, folded: true }) : '')
    + (flagged.length ? facet({ kind: 'flag', title: 'Flagged', choices: flagChoices, folded: true }) : '')
    + '</nav>';
  const FACET_TITLES: Record<string, string> = { result: 'Result', part: 'Rooms', ability: 'Ability', family: 'Mechanisms', length: 'Solution length', context: 'Old frames cleared', flag: 'Flagged' };
  const sortChoices = (Object.keys(SORTS) as Sort[]).map((sort) => `<option value="${sort}">${SORTS[sort].label}</option>`).join('');
  const axisChoices = (Object.keys(AXES) as Axis[]).map((axis) => `<option value="${axis}">${AXES[axis].label}</option>`).join('');

  const app = document.getElementById('app')!;
  app.innerHTML = `<div class="menu overview"><div class="browse">${facets}<div class="top">
      <h1>${esc(results.tester.name || results.tester.id)}</h1>
      <p>${runs.length} runs, one a room · limits ${limitsSaid}${goalHidden} · ${playedOn}</p>
      <div class="tiles" data-tiles></div><div class="charts" data-charts></div></div>
    <div class="listing"><div class="shown" data-shown hidden></div>
      <div class="arrange"><label data-sorting>Sort by <select data-sort>${sortChoices}</select></label><button data-direction></button>
        <label data-axes hidden>Across <select data-across>${axisChoices}</select></label><label data-axes hidden>Up <select data-up>${axisChoices}</select></label>
        <input type="search" data-search placeholder="Find a room" aria-label="Find a room by its title or number">
        <input type="search" data-words placeholder="Search what the model said" aria-label="Search what the model said in the runs shown" hidden>
        <span class="views"><button data-view="cards">Cards</button><button data-view="table">Table</button><button data-view="scatter">Scatter</button><button data-view="words">Words</button></span></div>
      <div class="rooms" data-cards>${runs.map((run, index) => card({ run, index })).join('')}</div>
      <div class="table" data-table hidden><table class="runs"><thead><tr>${COLUMNS.map((column) => `<th data-sort="${column.sort}"${column.number ? ' class="number"' : ''}${column.about ? ` title="${esc(column.about)}"` : ''}>${column.label}</th>`).join('')}<th></th></tr></thead>
        ${runs.map((run, index) => rows({ run, index })).join('')}</table></div>
      <div class="scatter" data-scatter hidden></div>
      <div class="words" data-words-view hidden></div>
      <p class="none" data-none hidden>No run is in all of those at once.</p></div></div></div>`;

  const menu = app.querySelector<HTMLElement>('.menu')!;
  const cardsBox = app.querySelector<HTMLElement>('[data-cards]')!;
  const tableBox = app.querySelector<HTMLElement>('[data-table]')!;
  const table = tableBox.querySelector('table')!;
  const scatterBox = app.querySelector<HTMLElement>('[data-scatter]')!;
  const wordsBox = app.querySelector<HTMLElement>('[data-words-view]')!;
  const wordsInput = app.querySelector<HTMLInputElement>('[data-words]')!;
  const cards = [...cardsBox.querySelectorAll<HTMLElement>('[data-run]')];
  const indexOf = new Map(runs.map((run, index) => [run, index]));
  const byId = new Map(runs.map((run) => [run.attempt.id, run]));
  const bodies = [...table.querySelectorAll<HTMLElement>('tbody[data-run]')];
  const search = app.querySelector<HTMLInputElement>('[data-search]')!;
  const sortSelect = app.querySelector<HTMLSelectElement>('[data-sort]')!;
  const acrossSelect = app.querySelector<HTMLSelectElement>('[data-across]')!;
  const upSelect = app.querySelector<HTMLSelectElement>('[data-up]')!;
  // A picture that will not load is a blank, as on the room list.
  cardsBox.addEventListener('error', (event) => {
    if (event.target instanceof HTMLImageElement) event.target.replaceWith(Object.assign(document.createElement('i'), { className: 'unshot' }));
  }, true);

  const { chosen, scrolled } = kept();
  const keep = () => sessionStorage.setItem(KEPT, JSON.stringify({ chosen, scrolled: menu.scrollTop }));
  const labelOf = ({ facetName, value }: { facetName: string; value: string }) =>
    app.querySelector<HTMLElement>(`.facets button[data-facet="${facetName}"][data-value="${CSS.escape(value)}"]`)?.dataset.label ?? value;

  const update = () => {
    const shown = sorted({ runs: narrowed({ runs, narrowing: chosen }), sort: chosen.sort, descending: chosen.descending });
    const showing = new Set(shown);
    // The cards and rows shown, in order, the rest hidden after them.
    for (const run of [...shown, ...runs.filter((other) => !showing.has(other))]) {
      const index = indexOf.get(run)!;
      cards[index].hidden = !showing.has(run);
      bodies[index].hidden = !showing.has(run);
      cardsBox.append(cards[index]);
      table.append(bodies[index]);
    }
    const summary = summaryOf({ runs: shown });
    const rate = summary.runs ? Math.round((100 * summary.solved) / summary.runs) : 0;
    app.querySelector('[data-tiles]')!.innerHTML = [
      ['Solved', `${summary.solved} of ${summary.runs}`, `${rate}%`],
      ['First try', String(summary.firstTry), `of ${summary.solved} solve${summary.solved === 1 ? '' : 's'}, with no reset or undo`],
      ['Median solve', summary.medianMinutes === null ? '–' : minutesSaid(summary.medianMinutes),
        summary.medianActions === null ? 'none solved' : `${plain(summary.medianActions)} actions · ${dollars(summary.medianCost!)}`],
      ['Spent', dollars(summary.cost), `${tenth(summary.hours)} hours of the model’s time`],
    ].map(([label, value, about]) => `<div><small>${label}</small><b>${value}</b><span>${about}</span></div>`).join('');
    app.querySelector('[data-charts]')!.innerHTML = MEASURES.map((measure, index) => curve({ measure, runs: shown, extent: extents[index], index })).join('')
      + '<div class="tip" data-tip hidden><b></b><span></span></div>';
    bindCharts({ shown });
    // The filters as chosen, a folded one saying on its heading what is chosen in it; over the runs, what narrows them,
    // each undone by a click.
    for (const button of app.querySelectorAll<HTMLElement>('.facets button[data-facet]')) {
      button.classList.toggle('chosen', (chosen[button.dataset.facet as keyof Narrowing] ?? '') === button.dataset.value);
    }
    for (const folded of app.querySelectorAll<HTMLElement>('.facets details')) {
      const facetName = folded.querySelector<HTMLElement>('button[data-facet]')!.dataset.facet as keyof Narrowing;
      folded.querySelector('em')!.textContent = chosen[facetName] ? labelOf({ facetName, value: String(chosen[facetName]) }) : '';
    }
    const narrowings = (Object.keys(FACET_TITLES) as (keyof Narrowing)[]).filter((facetName) => chosen[facetName])
      .map((facetName) => `<button data-undo="${facetName}">${FACET_TITLES[facetName]}: ${esc(labelOf({ facetName, value: String(chosen[facetName]) }))} <span>✕</span></button>`);
    if (chosen.search.trim()) narrowings.push(`<button data-undo="search">“${esc(chosen.search.trim())}” <span>✕</span></button>`);
    const shownBar = app.querySelector<HTMLElement>('[data-shown]')!;
    shownBar.hidden = !narrowings.length;
    shownBar.innerHTML = `<span>Showing ${shown.length} of ${runs.length} runs</span>${narrowings.join('')}<button class="all" data-undo="all">Show all</button>`;
    app.querySelector<HTMLElement>('[data-none]')!.hidden = shown.length > 0;
    // How they are sorted and shown: a scatter has its axes in place of a sort.
    sortSelect.value = chosen.sort;
    const sort = SORTS[chosen.sort];
    const words = 'ways' in sort ? sort.ways : ['Lowest first', 'Highest first'];
    app.querySelector<HTMLElement>('[data-direction]')!.textContent = `${chosen.descending ? '↓' : '↑'} ${chosen.descending ? words[1] : words[0]}`;
    for (const heading of table.querySelectorAll<HTMLElement>('th[data-sort]')) {
      const sortedBy = heading.dataset.sort === chosen.sort;
      heading.classList.toggle('sorted', sortedBy);
      heading.setAttribute('aria-sort', sortedBy ? (chosen.descending ? 'descending' : 'ascending') : 'none');
    }
    const scattering = chosen.view === 'scatter';
    app.querySelector<HTMLElement>('[data-sorting]')!.hidden = scattering;
    app.querySelector<HTMLElement>('[data-direction]')!.hidden = scattering;
    for (const label of app.querySelectorAll<HTMLElement>('[data-axes]')) label.hidden = !scattering;
    acrossSelect.value = chosen.across;
    upSelect.value = chosen.up;
    cardsBox.hidden = chosen.view !== 'cards' || !shown.length;
    tableBox.hidden = chosen.view !== 'table' || !shown.length;
    scatterBox.hidden = !scattering || !shown.length;
    if (scattering && shown.length) {
      scatterBox.innerHTML = scatter({ runs: shown, x: chosen.across, y: chosen.up, linkOf });
      bindScatter();
    }
    const wording = chosen.view === 'words';
    wordsInput.hidden = !wording;
    wordsBox.hidden = !wording || !shown.length;
    if (wording && shown.length) wordsBox.innerHTML = wordsSaid({ runs: shown, words: chosen.words, linkOf, endingSaid });
    for (const button of app.querySelectorAll<HTMLElement>('[data-view]')) button.classList.toggle('chosen', button.dataset.view === chosen.view);
    keep();
  };

  // Each chart's crosshair, under the pointer: the share of the runs shown solved within the amount there.
  const bindCharts = ({ shown }: { shown: Run[] }) => {
    const tip = app.querySelector<HTMLElement>('[data-tip]')!;
    for (const figure of app.querySelectorAll<HTMLElement>('.charts figure')) {
      const measure = MEASURES[Number(figure.dataset.measure)];
      const extent = extents[Number(figure.dataset.measure)];
      const svg = figure.querySelector('svg')!;
      const cross = svg.querySelector<SVGLineElement>('.cross')!;
      const { width, left, right } = CHART;
      const show = (event: PointerEvent) => {
        const box = svg.getBoundingClientRect();
        const x = Math.min(width - right, Math.max(left, ((event.clientX - box.left) * width) / box.width));
        const amount = ((x - left) / (width - left - right)) * extent;
        const solved = solvedWithin({ measure, runs: shown, amount });
        cross.setAttribute('x1', String(x));
        cross.setAttribute('x2', String(x));
        cross.removeAttribute('hidden');
        tip.querySelector('b')!.textContent = `${shown.length ? Math.round((100 * solved) / shown.length) : 0}%`;
        tip.querySelector('span')!.textContent = `${solved} of ${shown.length} solved within ${measure.said(amount)}`;
        const frame = tip.parentElement!.getBoundingClientRect();
        tip.style.left = `${box.left + (x * box.width) / width - frame.left}px`;
        tip.style.top = `${box.top + 8 - frame.top}px`;
        tip.hidden = false;
      };
      const hide = () => { cross.setAttribute('hidden', ''); tip.hidden = true; };
      svg.querySelector('.hit')!.addEventListener('pointermove', show as EventListener);
      svg.querySelector('.hit')!.addEventListener('pointerleave', hide);
    }
  };
  // A scatter's dot, hovered or focused, says its room, how it ended and where it stands, over it.
  const bindScatter = () => {
    const tip = scatterBox.querySelector<HTMLElement>('[data-scatter-tip]')!;
    const show = (point: Element) => {
      const run = byId.get((point as HTMLElement).dataset.run!)!;
      const [across, up] = [AXES[chosen.across].value(run)!, AXES[chosen.up].value(run)!];
      tip.querySelector('b')!.textContent = `${run.room.number ? `#${run.room.number} ` : ''}${run.room.title}`;
      tip.querySelector('span')!.textContent = `${endingSaid({ run })} · ${AXES[chosen.across].said(across)} · ${AXES[chosen.up].said(up)}`;
      const box = point.querySelector('.dot')!.getBoundingClientRect(), frame = scatterBox.getBoundingClientRect();
      tip.style.left = `${box.left + box.width / 2 - frame.left}px`;
      tip.style.top = `${box.top - 6 - frame.top}px`;
      tip.hidden = false;
    };
    for (const point of scatterBox.querySelectorAll('.point')) {
      point.addEventListener('pointerenter', () => show(point));
      point.addEventListener('focus', () => show(point));
      point.addEventListener('pointerleave', () => { tip.hidden = true; });
      point.addEventListener('blur', () => { tip.hidden = true; });
    }
  };

  app.querySelector('.facets')!.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('button[data-facet]');
    if (!button) return;
    Object.assign(chosen, { [button.dataset.facet!]: button.dataset.value || null });
    update();
  });
  app.querySelector('[data-shown]')!.addEventListener('click', (event) => {
    const undo = (event.target as HTMLElement).closest<HTMLElement>('button[data-undo]')?.dataset.undo;
    if (!undo) return;
    if (undo === 'all') Object.assign(chosen, { ...NOTHING_CHOSEN, sort: chosen.sort, descending: chosen.descending, view: chosen.view, across: chosen.across, up: chosen.up });
    else if (undo === 'search') chosen.search = '';
    else Object.assign(chosen, { [undo]: null });
    search.value = chosen.search;
    update();
  });
  const sortBy = ({ sort }: { sort: Sort }) => {
    chosen.descending = sort === chosen.sort ? !chosen.descending : SORTS[sort].highFirst;
    chosen.sort = sort;
    update();
  };
  sortSelect.addEventListener('change', () => sortBy({ sort: sortSelect.value as Sort }));
  app.querySelector('[data-direction]')!.addEventListener('click', () => { chosen.descending = !chosen.descending; update(); });
  table.querySelector('thead')!.addEventListener('click', (event) => {
    const sort = (event.target as HTMLElement).closest<HTMLElement>('th[data-sort]')?.dataset.sort as Sort | undefined;
    if (sort) sortBy({ sort });
  });
  acrossSelect.addEventListener('change', () => { chosen.across = acrossSelect.value as Axis; update(); });
  upSelect.addEventListener('change', () => { chosen.up = upSelect.value as Axis; update(); });
  for (const button of app.querySelectorAll<HTMLElement>('[data-view]')) {
    button.addEventListener('click', () => { chosen.view = button.dataset.view as View; update(); if (chosen.view === 'words') wordsInput.focus(); });
  }
  search.value = chosen.search;
  search.addEventListener('input', () => { chosen.search = search.value; update(); });
  // What the model said is searched a moment after the typing stops, there being so much of it.
  wordsInput.value = chosen.words;
  let typing: ReturnType<typeof setTimeout> | undefined;
  wordsInput.addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(() => { chosen.words = wordsInput.value; update(); }, 200);
  });
  table.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('button[data-said]');
    if (!button) return;
    const said = button.closest('tbody')!.querySelector<HTMLElement>('tr.said')!;
    said.hidden = !said.hidden;
    button.setAttribute('aria-expanded', String(!said.hidden));
  });
  // Leaving to watch a run keeps how far down the overview was, to come back to.
  menu.addEventListener('click', (event) => { if ((event.target as HTMLElement).closest('a[href]')) keep(); });
  update();
  menu.scrollTop = scrolled;
}
