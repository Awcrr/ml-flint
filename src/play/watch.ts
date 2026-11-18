//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Watching an attempt at a room again (?watch): the room played in the page as it went, at its own sixty steps a
// second, through the game's own view and display, the camera on the path the person looked along. Their actions are
// applied at the steps they came, so the room moves as it moved for them, on the build they played; the page says when
// the attempt comes from another build, and checks that each action left every body where it left it then.
//
// The results come from the address (`?watch=<url>`, as scripts/watch.ts serves them), are dropped on the page, which
// keeps them for the tab, or are carried in the page itself, made to send (scripts/watch.ts --html), which opens on
// them. Without `&attempt=<id>` the page lists the attempts, by family as the room list has them, a solved one green (a
// page of a suite's runs, harness/share.ts's, opens instead on their overview: see overview.ts); with it, it plays that
// one (from `&at=<step>`, paused there, where given), and with `&solution` too, the room's own solution beside it (see solution.ts), seen from
// above with each part lit as it is worked, to set against what the person did. At the end of an attempt a card says
// how it ended. An agent's run is watched here too (its
// results file, from harness/play.ts): each reply is a line in the list, and the one the playing actions came from is
// shown in full under the view, as what it was thinking. Each frame the agent was shown is marked along the timeline;
// those taken while the room moved blink the view's edge as the playing passes them, and the playing can pause on each a
// moment: it saw only those, not the room moving between. An agent's memento run (harness/memento.ts) is a row of the
// list, its plays in order as columns with the note each left between them; a play says which play it was, shows beside
// the room the note it began with, and on the card at the end the note it left, with the plays before and after it a
// click away.
//
// Free camera puts the view in the watcher's hands, orbiting what it looked at (drag, scroll, right-drag), while the room
// goes on as it went; the player's robot stands where they stood, looking where they looked.

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { describe, solutionOf } from '../core/builder.ts';
import { apply, fingerprint } from '../core/replay.ts';
import { DT, Sim, initPhysics, moveOnly } from '../core/sim.ts';
import type { RoomDesc } from '../core/types.ts';
import { ROOMS, roomById } from '../rooms/index.ts';
import type { Help } from '../view/figure.ts';
import { buildView, type Lit } from '../view/scene.ts';
import { Hud, helpSaid } from './hud.ts';
import { BUILD, type Attempt, type Event } from './record.ts';
import { isResults, seriesOf, type Results } from './results.ts';
import { litAt, overview, playSolution } from './solution.ts';
import { stage } from './stage.ts';
import { median, plain, tickStep } from './axes.ts';
import { isSuite, runsOf, runsOverview } from './overview.ts';


/** Where a dropped results file is kept for the tab, so the list and each attempt can be pages of their own. */
const KEPT = 'flint:watching';
const SPEEDS = [0.5, 1, 2, 4, 8];
/** Steps run at most in one frame while catching up after a jump, so the page keeps drawing. */
const CATCH_UP = 2500;
/** What the page's panels cover of the view, watching the solution from above (pixels): the side, the title, the timeline. */
const COVER = { right: 336, top: 100, bottom: 80 };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const when = (iso: string) => new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const played = (a: Attempt) => a.events.some((e) => e.kind === 'start');

/** The results the page carries in itself, made to send (scripts/watch.ts --html), or null. */
export const carried = (): string | null => document.getElementById('results')?.textContent ?? null;

export async function watch(params: URLSearchParams): Promise<void> {
  const source = params.get('watch') ?? '';
  let read: unknown = null;
  let problem = '';
  try {
    if (carried()) read = JSON.parse(carried()!);
    else if (source) read = await (await fetch(source)).json();
    else read = JSON.parse(sessionStorage.getItem(KEPT) ?? 'null');
  } catch (e) {
    problem = `Could not read ${source || 'the results'}: ${e}`;
  }
  if (read !== null && !isResults(read)) problem = 'That is not a results file.';
  if (!isResults(read)) { dropZone(problem); return; }
  const results = read;
  // A page carrying one attempt opens straight on it.
  const attempt = results.attempts.find((a) => a.id === params.get('attempt')) ?? (carried() && results.attempts.length === 1 ? results.attempts[0] : undefined);
  const at = Number(params.get('at'));
  if (attempt) await playBack(results, attempt, source, params.has('solution'), params.has('at') && Number.isFinite(at) ? at : null);
  else {
    // A page of a suite's runs opens on their overview; any other on the list of attempts.
    const runs = runsOf({ results });
    if (runs) runsOverview({ results, runs, linkOf: (shown) => address(shown, source) });
    else list(results, source);
  }
}

/**
 * An attempt's address: this page, or the kept page of the release it was played on, if it was another build; always
 * this page if it carries the results, since it is all there is.
 */
const address = (a: Attempt | null, source: string) => {
  const q = `?watch=${encodeURIComponent(source)}${a ? `&attempt=${a.id}` : ''}`;
  return !a || carried() || a.build.commit === BUILD.commit || !a.build.release ? q : `../${a.build.release}/index.html${q}`;
};

function dropZone(problem: string): void {
  const app = document.getElementById('app')!;
  app.innerHTML = `<div class="menu"><h1>Watching</h1>
    <p>Drop a results file here, or choose one, to watch the attempts in it. <code>node scripts/watch.ts &lt;file&gt;</code>
      opens each on the build it was played on.</p>
    ${problem ? `<p class="warn">${esc(problem)}</p>` : ''}
    <div class="results"><input type="file" accept=".json,application/json" data-file></div></div>`;
  const take = async (f: File | undefined) => {
    if (!f) return;
    const text = await f.text();
    try {
      if (!isResults(JSON.parse(text))) { dropZone(`${f.name} is not a results file.`); return; }
      sessionStorage.setItem(KEPT, text);
    } catch (e) {
      dropZone(`Could not keep ${f.name} for this tab (${e}). Open it with node scripts/watch.ts instead.`);
      return;
    }
    location.search = '?watch';
  };
  app.querySelector<HTMLInputElement>('[data-file]')!.addEventListener('change', (e) => void take((e.target as HTMLInputElement).files?.[0]));
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => { e.preventDefault(); void take(e.dataTransfer?.files[0]); });
}

/** How an attempt ended, as the list marks it. */
const endMark = ({ attempt }: { attempt: Attempt }) => (attempt.solved
  ? `<i class="solved">Solved in ${time(attempt.solved.clock)}</i>`
  : `<i>${played(attempt) ? 'Not solved' : 'Not started'}</i>`);
/** A solved attempt's card is green, so the solves stand out down the list and across a memento run's plays. */
const solvedClass = ({ attempt }: { attempt: Attempt }) => (attempt.solved ? ' class="solved"' : '');

/**
 * A small line chart of one measure at each play of a page's memento runs: a dot a play, joined, on an axis from zero,
 * the last value labelled at the line's end. Each dot, hovered or focused, says its value and what it is of (see
 * list); the same numbers are in the table under the charts.
 */
function playChart({ title, about, values, format, formatTick = plain, tips, top, step }: {
  title: string; about: string; values: (number | null)[]; format: (value: number) => string; formatTick?: (value: number) => string;
  tips: string[]; top?: number; step?: number;
}): string {
  const width = 300, height = 160, left = 36, right = 48, above = 10, below = 26, inset = 14;
  const plotHeight = height - above - below;
  const highest = Math.max(0, ...values.filter((value): value is number => value !== null));
  const tick = step ?? tickStep({ most: top ?? highest });
  const axisTop = top ?? Math.max(tick, Math.ceil(highest / tick) * tick);
  const xOf = (index: number) => left + inset + (values.length > 1 ? (index * (width - left - right - 2 * inset)) / (values.length - 1) : 0);
  const yOf = (value: number) => above + plotHeight * (1 - value / axisTop);
  const grid = Array.from({ length: Math.round(axisTop / tick) + 1 }, (_, index) => index * tick).map((value) =>
    `<line class="grid" x1="${left}" x2="${width - right}" y1="${yOf(value)}" y2="${yOf(value)}"/>`
    + `<text x="${left - 6}" y="${yOf(value) + 4}" text-anchor="end">${formatTick(value)}</text>`).join('');
  const plays = values.map((_, index) => `<text x="${xOf(index)}" y="${height - 6}" text-anchor="middle">Play ${index + 1}</text>`).join('');
  // A play no run reached leaves a gap in the line.
  const line = values.map((value, index) => (value === null ? '' : `${index && values[index - 1] !== null ? 'L' : 'M'}${xOf(index)},${yOf(value)}`)).join(' ');
  const points = values.map((value, index) => (value === null ? '' : `<g class="point"><circle class="dot" cx="${xOf(index)}" cy="${yOf(value)}" r="4"/>`
    + `<circle class="hit" cx="${xOf(index)}" cy="${yOf(value)}" r="14" tabindex="0" data-value="${format(value)}" data-label="${esc(tips[index])}"`
    + ` aria-label="${format(value)}, ${esc(tips[index])}"/></g>`)).join('');
  const last = Math.max(-1, ...values.map((value, index) => (value === null ? -1 : index)));
  const end = last < 0 ? '' : `<text class="end" x="${xOf(last) + 10}" y="${yOf(values[last]!) + 4}">${format(values[last]!)}</text>`;
  return `<figure><figcaption><b>${title}</b><small>${about}</small></figcaption>`
    + `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title} at each play">`
    + `${grid}${plays}<path class="line" d="${line}"/>${points}${end}</svg></figure>`;
}

/**
 * Over a page of memento runs, how the plays went, play by play: how many of the rooms played each solved, and of those
 * it solved, the median actions and minutes it took, as the plays' cards give them; charted, and in a table.
 */
function playCharts({ runs, columns }: { runs: Attempt[][]; columns: number }): string {
  const byPlay = Array.from({ length: columns }, (_, column) => {
    const played = runs.map((plays) => plays.find((attempt) => attempt.memento!.play === column + 1)).filter((attempt) => attempt !== undefined);
    const solves = played.flatMap((attempt) => (attempt.solved ? [attempt.solved] : []));
    return {
      play: column + 1, played: played.length, solved: solves.length, rate: played.length ? solves.length / played.length : null,
      actions: median({ values: solves.map((solve) => solve.actions) }), minutes: median({ values: solves.map((solve) => solve.clock / 60) }),
    };
  });
  const percent = (value: number) => `${Math.round(100 * value)}%`;
  const ofSolved = (at: (typeof byPlay)[number]) => `at play ${at.play}, the median of ${at.solved} plays solved`;
  const charts = [
    playChart({ title: 'Solve rate', about: 'of the rooms played', values: byPlay.map((at) => at.rate), format: percent, formatTick: percent, top: 1, step: 0.25,
      tips: byPlay.map((at) => `solved at play ${at.play}: ${at.solved} of ${at.played} rooms played`) }),
    playChart({ title: 'Actions when solved', about: 'median, of the plays solved', values: byPlay.map((at) => at.actions), format: plain,
      tips: byPlay.map((at) => `actions ${ofSolved(at)}`) }),
    playChart({ title: 'Minutes when solved', about: 'median, of the plays solved', values: byPlay.map((at) => at.minutes),
      format: (value) => value.toFixed(1), tips: byPlay.map((at) => `minutes ${ofSolved(at)}`) }),
  ];
  const cell = (value: number | null, format: (value: number) => string) => `<td>${value === null ? '–' : format(value)}</td>`;
  const table = `<details class="numbers"><summary>The numbers</summary><table><tr><th>Play</th><th>Rooms played</th><th>Solved</th>`
    + '<th>Solve rate</th><th>Median actions when solved</th><th>Median minutes when solved</th></tr>'
    + byPlay.map((at) => `<tr><td>${at.play}</td><td>${at.played}</td><td>${at.solved}</td>${cell(at.rate, percent)}`
      + `${cell(at.actions, plain)}${cell(at.minutes, (value) => value.toFixed(1))}</tr>`).join('') + '</table></details>';
  return `<div class="charts">${charts.join('')}<div class="tip" data-tip hidden><b></b><span></span></div></div>${table}`;
}

/**
 * The attempts by family, as the room list has them, in its order of rooms. An attempt is a line; a memento run's plays
 * are one row, in the order played, as columns, each but the last followed by the note it left, which the next began
 * with.
 */
function list(results: Results, source: string): void {
  const line = ({ attempt }: { attempt: Attempt }) => {
    const room = roomById(attempt.room);
    const feedback = results.feedback.find((entry) => seriesOf(entry) === seriesOf(attempt.build) && entry.room === attempt.room);
    const hints = attempt.events.filter((event) => event.kind === 'hint').length;
    const facts = [when(attempt.opened), `${time(attempt.clock)} played`, `${attempt.actions} actions`, hints ? `${hints} ${hints === 1 ? 'hint' : 'hints'}` : '',
      attempt.events.some((event) => event.kind === 'solution') ? 'watched the solution' : '', feedback?.rating ? `rated ${feedback.rating}` : '',
      attempt.build.commit === BUILD.commit ? '' : `played on ${attempt.build.commit.slice(0, 7)}${attempt.build.release ? '' : ', not a release'}`].filter(Boolean);
    return `<a href="${address(attempt, source)}"${solvedClass({ attempt })}>${endMark({ attempt })}<b>${esc(room?.title ?? attempt.room)}</b><span>${facts.join(' · ')}</span></a>`;
  };
  // A memento run is a room's plays by one player at one note limit; any other attempt stands alone. In the room list's
  // order, and a room's in the order they came.
  const byRun = new Map<string, Attempt[]>();
  for (const attempt of results.attempts) {
    const key = attempt.memento ? `${attempt.room} ${attempt.tester} ${attempt.memento.of} ${attempt.memento.limit}` : attempt.id;
    byRun.set(key, [...(byRun.get(key) ?? []), attempt]);
  }
  const listed = ({ roomId }: { roomId: string }) => {
    const position = ROOMS.findIndex((room) => room.id === roomId);
    return position < 0 ? ROOMS.length : position;
  };
  const entries = [...byRun.values()].sort((first, second) => listed({ roomId: first[0].room }) - listed({ roomId: second[0].room }));
  const isRun = (attempts: Attempt[]) => attempts[0].memento !== undefined;
  const runs = entries.filter(isRun);
  const columns = Math.max(0, ...runs.map((plays) => plays[0].memento!.of));
  const playOf = ({ plays, play }: { plays: Attempt[]; play: number }) => plays.find((attempt) => attempt.memento!.play === play);
  const noted = runs.some((plays) => plays[0].memento!.limit > 0);
  const solvedAt = ({ these }: { these: Attempt[][] }) =>
    Array.from({ length: columns }, (_, column) => these.filter((plays) => playOf({ plays, play: column + 1 })?.solved).length);
  // The note a play left, after it: in full, or cut short if long, when a click opens it (see below).
  const noteAfter = ({ attempt }: { attempt?: Attempt }) => {
    const memento = attempt?.memento;
    if (!memento || memento.play >= memento.of) return '<span></span>';
    if (!memento.limit) return '<span class="none">&rarr;</span>';
    if (!memento.written) return `<span class="none">No note for play ${memento.play + 1}</span>`;
    return `<div class="memo"><blockquote>${esc(memento.written)}</blockquote>`
      + `<small>${[...memento.written].length} characters${memento.truncated ? `, cut to ${memento.limit}` : ''}</small></div>`;
  };
  const row = ({ plays }: { plays: Attempt[] }) => {
    const room = roomById(plays[0].room);
    const cells = Array.from({ length: columns }, (_, column) => {
      const attempt = playOf({ plays, play: column + 1 });
      const cell = attempt
        ? `<a href="${address(attempt, source)}"${solvedClass({ attempt })}${attempt.ended ? ` title="${esc(attempt.ended)}"` : ''}>${endMark({ attempt })}`
          + `<b>Variant ${attempt.variant ?? 0}</b><span>${attempt.actions} actions · ${time(attempt.clock)}</span></a>`
        : `<span class="none">${column < plays[0].memento!.of ? 'Not played' : ''}</span>`;
      return column === columns - 1 ? cell : cell + noteAfter({ attempt });
    });
    return `<div class="run"><b${room ? ` title="${esc(room.goal)}"` : ''}>${esc(room?.title ?? plays[0].room)}</b>${cells.join('')}</div>`;
  };
  // Over a family's runs, the plays' columns, each with how many of its rooms that play solved.
  const heading = ({ these }: { these: Attempt[][] }) => `<div class="run head"><span></span>${solvedAt({ these })
    .map((solved, column) => `<span>Play ${column + 1}<small>${solved} of ${these.length} solved</small></span>`).join('<span></span>')}</div>`;
  const familyOf = (attempts: Attempt[]) => roomById(attempts[0].room)?.group ?? 'Other rooms';
  const sections = [...new Set(entries.map(familyOf))].map((family) => {
    const inFamily = entries.filter((attempts) => familyOf(attempts) === family);
    const familyRuns = inFamily.filter(isRun);
    return `<section><h2>${esc(family)}</h2>${familyRuns.length ? heading({ these: familyRuns }) : ''}`
      + inFamily.map((attempts) => (isRun(attempts) ? row({ plays: attempts }) : line({ attempt: attempts[0] }))).join('') + '</section>';
  });
  // Every play there is counts, those of runs not played to the end too (a suite's solvedAtPlay counts finished runs only).
  const unfinished = runs.filter((plays) => plays.length < plays[0].memento!.of).length;
  const tally = runs.length
    ? `<p>Of ${runs.length} rooms, solved at ${solvedAt({ these: runs }).map((solved, column) => `play ${column + 1}: ${solved}`).join(', ')}`
      + `${unfinished ? ` (${unfinished} not played to the end)` : ''}.</p>` : '';
  // The columns line up from row to row: the room, then the plays, with a note's width between them, or an arrow's.
  const playColumns = Array.from({ length: columns }, () => 'minmax(7em, 1fr)').join(noted ? ' minmax(10em, 1.6fr) ' : ' 1.5em ');
  const general = results.feedback.filter((entry) => entry.room === null && entry.notes.trim());
  const app = document.getElementById('app')!;
  app.innerHTML = `<div class="menu${noted ? ' noted' : ''}" style="--runs: minmax(8em, 0.9fr) ${playColumns}"><h1>Watching</h1>
    <p>${esc(results.tester.name || results.tester.id)}'s results, downloaded ${when(results.exported)}. This page is ${BUILD.release ?? 'not a release'}, built from ${BUILD.commit.slice(0, 7)}${BUILD.dirty ? ' with changes' : ''}.</p>
    ${general.map((entry) => `<div class="results"><p>On the whole:</p><blockquote>${esc(entry.notes)}</blockquote></div>`).join('')}
    ${tally}${runs.length ? playCharts({ runs, columns }) : ''}<button class="notes" data-notes hidden>Show all notes</button>${sections.join('')}</div>`;
  // A chart's dot, hovered or focused, says its value and what it is of, above it.
  const tip = app.querySelector<HTMLElement>('[data-tip]');
  for (const hit of app.querySelectorAll<SVGCircleElement>('.charts .hit')) {
    const show = () => {
      const box = hit.getBoundingClientRect(), frame = tip!.parentElement!.getBoundingClientRect();
      tip!.querySelector('b')!.textContent = hit.dataset.value!;
      tip!.querySelector('span')!.textContent = hit.dataset.label!;
      tip!.style.left = `${box.left + box.width / 2 - frame.left}px`;
      tip!.style.top = `${box.top + box.height / 2 - 12 - frame.top}px`;
      tip!.hidden = false;
    };
    const hide = () => { tip!.hidden = true; };
    hit.addEventListener('pointerenter', show);
    hit.addEventListener('focus', show);
    hit.addEventListener('pointerleave', hide);
    hit.addEventListener('blur', hide);
  }
  // A note too long for its column is cut short, and opened by a click; or every one at once, and closed again.
  const longNotes = [...app.querySelectorAll<HTMLElement>('.run .memo')].filter((note) => {
    const quote = note.querySelector('blockquote')!;
    return quote.scrollHeight > quote.clientHeight + 1;
  });
  for (const note of longNotes) {
    note.classList.add('long');
    note.addEventListener('click', () => note.classList.toggle('open'));
  }
  const toggle = app.querySelector<HTMLButtonElement>('[data-notes]')!;
  toggle.hidden = !longNotes.length;
  toggle.addEventListener('click', () => {
    const open = toggle.textContent === 'Show all notes';
    for (const note of longNotes) note.classList.toggle('open', open);
    toggle.textContent = open ? 'Hide all notes' : 'Show all notes';
  });
}

/** The camera's kept samples, each [step, x, z, yaw, pitch]: see Track in record.ts. The theater plays them too. */
export function cameraPath(c: Attempt['camera']): number[][] {
  const out: number[][] = [];
  const sum = [0, 0, 0, 0, 0];
  for (let i = 0; i + 5 <= c.deltas.length; i += 5) {
    for (let d = 0; d < 5; d++) sum[d] += c.deltas[i + d];
    out.push(sum.map((v, d) => v * c.units[d]));
  }
  return out;
}

/** The index of the last entry whose step is at or before `step`, or -1. */
export function before<T>(xs: T[], step: number, stepOf: (x: T) => number): number {
  let lo = 0, hi = xs.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (stepOf(xs[mid]) <= step) lo = mid + 1;
    else hi = mid;
  }
  return lo - 1;
}

interface Row { step: number; text: string; kind: string; turned?: number }

/** What each event was, as the list beside the room says it. */
function describeEvents(desc: RoomDesc, events: Event[]): Row[] {
  const handle = (id: string) => desc.handles.find((h) => h.id === id)?.name ?? id;
  const refused = (e: Event) => (e.ok === false ? ` (refused${e.reason ? `: ${e.reason}` : ''})` : '');
  const input: Record<string, string> = { left_click: 'Click', right_click: 'Right click', put: 'Put down', push: 'Push', pull: 'Pull', drag: 'Drag', grab: 'Press on a part' };
  const out: Row[] = [];
  let holding: string | null = null;
  events.forEach((e, i) => {
    const c = e.call;
    let text = '', kind: string = e.kind;
    if (c?.act === 'click') { text = `Worked ${handle(c.handle)}${c.dir < 0 ? ' back' : ''}${c.n > 1 ? `, ${c.n} stops` : ''}${refused(e)}`; kind = 'work'; }
    else if (c?.act === 'take') { text = `Took ${c.body}${refused(e)}`; if (e.ok) holding = c.body; kind = 'carry'; }
    else if (c?.act === 'place') { text = `Put ${holding ?? 'it'} down${refused(e)}`; if (e.ok) holding = null; kind = 'carry'; }
    else if (c?.act === 'nudge') { text = `Nudged ${c.body}${refused(e)}`; kind = 'carry'; }
    else if (c?.act === 'stroke') { text = `${c.kind === 'push' ? 'Thrust' : 'Hooked with'} ${holding ?? 'the tool'}${c.long ? ', far' : ''}${refused(e)}`; kind = 'work'; }
    else if (c?.act === 'turn') {
      // A wheel turns a piece a notch at a time: one line for a run of turns, or of tilts (about a level axis).
      const prev = out[out.length - 1];
      const k = c.axis && Math.abs(c.axis[1]) < 0.99 ? 'tilt' : 'turn';
      const turned = (prev?.kind === k ? prev.turned! : 0) + (c.radians * 180) / Math.PI;
      if (prev?.kind === k) out.pop();
      out.push({ step: prev?.kind === k ? prev.step : e.step, kind: k, turned, text: `${k === 'tilt' ? 'Tilted' : 'Turned'} the piece ${Math.round(turned)}°` });
      return;
    }
    else if (c?.act === 'reset') { text = 'Put the room back'; holding = null; kind = 'reset'; }
    // An undo takes the room back to just before the last action it took (see Sim.undo), marked as a reset is.
    else if (c?.act === 'undo') { text = 'Undid the last action'; holding = null; kind = 'reset'; }
    // Walking, in a room with a body: a solution's walk to a point is listed, a person's keys are not.
    else if (c?.act === 'walkTo') { text = `Walked to ${c.at.map((v) => v.toFixed(1)).join(', ')}`; kind = 'walk'; }
    else if (c?.act === 'walk') return;
    else if (e.kind === 'miss') text = `${input[e.input ?? ''] ?? e.input} on nothing${e.reason ? ` (${e.reason})` : ''}`;
    else if (e.kind === 'pause') {
      const back = events.slice(i + 1).find((x) => x.kind === 'resume' || x.kind === 'leave');
      text = `Paused${back ? ` for ${time((back.ms - e.ms) / 1000)}` : ''}`;
    }
    // Not `hint`, the class of the controls along the foot of the view.
    else if (e.kind === 'hint') { text = `Hint: ${e.told ?? ''}`; kind = 'asked'; }
    else if (e.kind === 'solution') {
      const back = events.slice(i + 1).find((x) => x.kind === 'resume' || x.kind === 'leave');
      text = `Watched the solution${back ? ` for ${time((back.ms - e.ms) / 1000)}` : ''}`;
    }
    else if (e.kind === 'reply') text = e.said?.split('\n')[0] || (e.asked ?? []).join(', ');
    else if (e.kind === 'start') text = 'Started';
    else if (e.kind === 'solved') text = 'Solved';
    else if (e.kind === 'rate') text = `Rated it ${e.rating}`;
    else if (e.kind === 'note') text = `Note: ${e.note ?? ''}`;
    else if (e.kind === 'leave') text = 'Left';
    else return;
    out.push({ step: e.step, text, kind });
  });
  return out;
}

async function playBack(results: Results, attempt: Attempt, source: string, watchSolution: boolean, startAt: number | null): Promise<void> {
  const file = roomById(attempt.room);
  if (!file) { dropZone(`This build has no room ${attempt.room}.`); return; }
  await initPhysics();
  const desc = describe(file, attempt.variant ?? 0);
  let sim = new Sim(desc);
  const view = buildView(desc);
  const { renderer, player } = stage(desc, view, () => sim);
  // Nothing the viewer does reaches the room: no clicks, keys or pointer capture, and in a room with a body no walking.
  player.paused = true;
  player.watching = true;
  const hud = new Hud(desc);

  // The room's own solution, played here out of sight, as its events: the start, each action and the solve. It is
  // watched from above, not along a person's path.
  const sol = watchSolution ? playSolution(desc, solutionOf(file, attempt.variant ?? 0)) : null;
  const ms = (step: number) => Math.round((step - (sol?.start ?? 0)) * DT * 1000);
  const events: Event[] = !sol ? attempt.events : [
    { step: sol.start, ms: 0, kind: 'start' as const },
    ...sol.played.map((p) => ({ step: p.step, ms: ms(p.step), kind: 'act' as const, call: p.call, ok: p.ok, reason: p.reason, print: p.print })),
    ...(sol.solved !== null ? [{ step: sol.solved, ms: ms(sol.solved), kind: 'solved' as const }] : []),
  ].sort((a, b) => a.step - b.step);
  const solvedAt = sol ? sol.solved : attempt.solved?.step ?? null;
  const above = new THREE.PerspectiveCamera(62, 1, 0.05, 100);
  const frameAbove = () => { if (sol) { overview(above, sol, desc, COVER); view.cutAway(above.position); } };
  if (sol) hud.above();
  window.addEventListener('resize', frameAbove);
  frameAbove();

  const acts = events.filter((e) => e.kind === 'act' && e.call);
  const hints = events.filter((e) => e.kind === 'hint');
  /** The frames an agent was shown. */
  const seen = events.filter((e) => e.kind === 'seen');
  /** The help they had, which the card says; an agent has none. */
  const help: Help = { hints: hints.length, watched: events.some((e) => e.kind === 'solution') };
  const path = sol ? [] : cameraPath(attempt.camera);
  const start = events.find((e) => e.kind === 'start')?.step ?? 0;
  // It ends a moment after the goal is met, or once they left; what came after a solve (a rating, the leaving) is
  // listed but not played.
  const end = solvedAt !== null ? solvedAt + 90 : Math.max(start, ...events.map((e) => e.step), path[path.length - 1]?.[0] ?? 0) + 60;
  const rows = describeEvents(desc, events);
  const fb = results.feedback.find((f) => seriesOf(f) === seriesOf(attempt.build) && f.room === attempt.room);
  /**
   * What a hint they were given lit, up to their next action; or, once they took a piece it said to move, its copy, up
   * to the action after, as the page kept it lit for them to put it there (see stillLit).
   */
  const hintLit = (step: number): Lit | null => {
    const h = hints[before(hints, step, (e) => e.step)];
    if (!h?.lit) return null;
    const since = acts.filter((a) => a.step >= h.step && a.step <= step && !moveOnly(a.call!));
    if (!since.length) return h.lit;
    const first = since[0].call!;
    const taken = since.length === 1 && since[0].ok !== false && first.act === 'take' && first.body === h.lit.body;
    return taken && h.lit.put ? { put: h.lit.put } : null;
  };

  let head = start, playing = true, speed = 1, next = 0;
  /** The first action after which a body was not where it was for the person, and how many have been checked. */
  let drift: number | null = null, checked = 0;
  const rebuild = () => { sim = new Sim(desc); next = 0; };
  const advance = (to: number, quiet: boolean) => {
    for (;;) {
      while (next < acts.length && acts[next].step <= sim.ran) {
        const e = acts[next];
        const r = apply(sim, e.call!);
        // Walking, in a room with a body, is kept without a digest (see Recorder).
        if (e.print !== undefined && fingerprint(sim) !== e.print) drift = Math.min(drift ?? next, next);
        checked = Math.max(checked, next + 1);
        // Which button brings a part back is not kept: it went by where the person clicked (see src/play/push.ts), or the
        // part was dragged (see Player.grab), so the refusal is said without it.
        if (!quiet && r && !r.ok && (e.call!.act === 'place' || r.reason === 'end of travel' || r.reason === 'on its way')) hud.refused({ reason: r.reason });
        next++;
      }
      if (sim.ran >= to) return;
      sim.step();
      // What the room told the person of itself, as they were told it (see Sim.takeNotices).
      for (const notice of sim.takeNotices()) if (!quiet) hud.noticed({ notice });
    }
  };
  const pose = (step: number): number[] | null => {
    const i = before(path, step, (p) => p[0]);
    if (i < 0) return path[0] ?? null;
    if (i === path.length - 1) return path[i];
    const a = path[i], b = path[i + 1], f = (step - a[0]) / (b[0] - a[0]);
    return a.map((v, d) => v + (b[d] - v) * f);
  };
  const seek = (step: number) => { head = Math.max(start, Math.min(end, step)); held = 0; };

  // A play of a memento run: the plays before and after it, where the results hold them, and the notes it began with and
  // left, beside the room and on the card at the end.
  const memento = sol ? undefined : attempt.memento;
  const playOf = (n: number) => memento && results.attempts.find((a) => a.room === attempt.room && a.tester === attempt.tester
    && a.memento?.of === memento.of && a.memento.play === n);
  const earlier = memento && playOf(memento.play - 1), later = memento && playOf(memento.play + 1);
  const plays = memento ? `<nav class="plays">${earlier ? `<a href="${address(earlier, source)}">&larr; Play ${memento.play - 1}</a>` : '<span></span>'}`
    + `${later ? `<a href="${address(later, source)}">Play ${memento.play + 1} &rarr;</a>` : ''}</nav>` : '';
  const began = !memento || memento.play === 1 ? ''
    : !memento.limit ? `<small>A run without notes: it began knowing nothing of play ${memento.play - 1}.</small>`
    : memento.given ? `<small>The note it began with, from play ${memento.play - 1}</small><blockquote>${esc(memento.given)}</blockquote>`
    : `<small>It began with no note: play ${memento.play - 1} left none.</small>`;
  const left = !memento || memento.written === undefined ? ''
    : memento.written ? `<p>The note it left for play ${memento.play + 1}${memento.truncated ? `, cut to ${memento.limit} characters` : ''}:</p><div class="memo">${esc(memento.written)}</div>`
    : `<p>It left no note for play ${memento.play + 1}.</p>`;

  const ui = document.createElement('div');
  ui.className = 'watch';
  const outcome = attempt.solved ? `Solved in ${time(attempt.solved.clock)}, ${attempt.solved.actions} actions` : `${played(attempt) ? 'Not solved' : 'Not started'}: ${time(attempt.clock)}, ${attempt.actions} actions${attempt.ended ? `<br>${esc(attempt.ended)}` : ''}`;
  // How it ended, said on a card at the end, so the end is never taken for the playing having stuck.
  const had = helpSaid(help);
  const ending = attempt.solved
    ? `<h2>Solved</h2><p>${attempt.solved.actions} actions in ${time(attempt.solved.clock)}${had ? `, ${had}` : ''}.</p>`
    : `<h2>${played(attempt) ? 'Not solved' : 'Not started'}</h2><p>${esc(attempt.ended ?? (attempt.outcome === 'open' ? 'The room was still open when the results were sent.' : 'They left the room.'))}</p>`;
  const about = !sol
    ? `<b>${esc(results.tester.name || results.tester.id)}</b>, ${when(attempt.opened)}<br>${outcome}${fb?.rating ? `<br>Rated ${fb.rating} of 5` : ''}`
      + (memento ? `<br>Play ${memento.play} of ${memento.of} of a memento run${memento.limit ? '' : ' without notes'}, variant ${attempt.variant ?? 0}` : '')
    : `<b>The room's solution</b>, its recorded steps played from the room at rest${sol.paced ? ', with a pause before each to watch it by' : ''}<br>`
      + (sol.solved !== null ? `Solved in ${time((sol.solved - sol.start) * DT)}, ${sol.played.filter((p) => !moveOnly(p.call)).length} actions` : `Does not solve the room on this build: ${esc(sol.problem)}`);
  // The other of the two: the attempt, or the solution.
  const other = new URLSearchParams(location.search);
  if (sol) other.delete('solution');
  else other.set('solution', '');
  ui.innerHTML = `
    <div class="side">
      <a href="${address(null, source)}">&larr; ${isSuite({ results }) ? 'All runs' : 'Attempts'}</a>
      ${plays}
      <div class="about">${about}</div>
      ${began}
      ${!sol && fb?.notes.trim() ? `<blockquote>${esc(fb.notes)}</blockquote>` : ''}
      <div class="check" data-check></div>
      <ol>${rows.map((r) => `<li data-step="${r.step}" class="${r.kind}"><time>${time(Math.max(0, r.step - start) * DT)}</time><span>${esc(r.text)}</span></li>`).join('')}</ol>
    </div>
    <div class="timeline">
      <button data-play></button>
      ${SPEEDS.map((s) => `<button data-speed="${s}">${s}&times;</button>`).join('')}
      <span data-time></span>
      <div class="track" data-track>${rows.filter((r) => r.step <= end).map((r) => `<i class="${r.kind}" style="left:${(100 * (r.step - start)) / (end - start)}%"></i>`).join('')}${seen.map((e) => `<i class="seen" style="left:${(100 * (e.step - start)) / (end - start)}%"></i>`).join('')}<b data-head></b></div>
      ${seen.length ? '<label><input type="checkbox" data-pause-seen checked> Pause on frames the agent saw</label>' : ''}
      <button data-free title="Free camera (F): drag to turn round, scroll to zoom, right-drag to move">Free camera</button>
      <a class="other" href="?${other.toString().replace(/=(&|$)/g, '$1')}">${sol ? 'Their attempt' : 'Solution'}</a>
    </div>
    <div class="thought" data-thought hidden><small></small><p></p></div>
    <div class="ended" data-ended hidden>${ending}${left}<button data-again>Watch again</button>${later ? `<a class="next" href="${address(later, source)}">Watch play ${memento!.play + 1} &rarr;</a>` : ''}</div>`;
  document.body.appendChild(ui);
  const $ = <T extends Element>(q: string) => ui.querySelector<T>(q)!;
  const playButton = $<HTMLButtonElement>('[data-play]'), clock = $('[data-time]'), check = $('[data-check]');
  const track = $<HTMLElement>('[data-track]'), headMark = $<HTMLElement>('[data-head]');
  const items = [...ui.querySelectorAll<HTMLElement>('li')];
  playButton.addEventListener('click', () => { playing = !playing; if (playing && head >= end) seek(start); });
  const card = $<HTMLElement>('[data-ended]'), freeButton = $<HTMLButtonElement>('[data-free]');
  // Over the room and under every panel, so the panels stay crisp.
  const flash = document.createElement('div');
  flash.className = 'flash';
  document.getElementById('app')!.append(flash);
  ui.querySelector('[data-pause-seen]')?.addEventListener('change', (e) => { hold = (e.target as HTMLInputElement).checked; });
  const thought = $<HTMLElement>('[data-thought]'), thoughtHead = $('[data-thought] small'), thoughtText = $<HTMLElement>('[data-thought] p');
  $('[data-again]').addEventListener('click', () => { seek(start); playing = true; });
  ui.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach((b) => b.addEventListener('click', () => { speed = Number(b.dataset.speed); }));
  items.forEach((li) => li.addEventListener('click', () => seek(Number(li.dataset.step) - 30)));
  const scrub = (e: PointerEvent) => {
    const r = track.getBoundingClientRect();
    seek(start + ((e.clientX - r.left) / r.width) * (end - start));
  };
  track.addEventListener('pointerdown', (e) => { track.setPointerCapture(e.pointerId); scrub(e); });
  track.addEventListener('pointermove', (e) => { if (track.hasPointerCapture(e.pointerId)) scrub(e); });
  // The watcher's own camera, orbiting what the view looked at when it was taken up. From the player's eye it floats out
  // of the robot's head to stand behind it and above, and is the watcher's from there.
  const free = new THREE.PerspectiveCamera(62, 1, 0.05, 100), orbit = new OrbitControls(free, renderer.domElement);
  orbit.enabled = false;
  orbit.enableDamping = true;
  // Never from under what it looks at, and from near to about the room's width away.
  orbit.maxPolarAngle = Math.PI / 2;
  orbit.minDistance = 0.4;
  orbit.maxDistance = Math.hypot(desc.size[0], desc.size[2]);
  let freed = false;
  /** The camera floating out to where the watcher takes it over: from, to, and how far along (0 to 1). */
  let floating: { from: THREE.Vector3; to: THREE.Vector3; t: number } | null = null;
  const fitFree = () => { free.aspect = window.innerWidth / window.innerHeight; free.updateProjectionMatrix(); };
  const freeUp = (on: boolean) => {
    freed = orbit.enabled = on;
    floating = null;
    freeButton.classList.toggle('chosen', on);
    hud.above(on || !!sol);
    if (!on) { frameAbove(); return; }
    const from = sol ? above : player.camera;
    free.position.copy(from.position);
    free.quaternion.copy(from.quaternion);
    fitFree();
    const far = sol ? from.position.distanceTo(new THREE.Vector3(...sol.bounds.min).lerp(new THREE.Vector3(...sol.bounds.max), 0.5)) : 2.5;
    orbit.target.copy(from.position).addScaledVector(from.getWorldDirection(new THREE.Vector3()), far);
    orbit.update();
    if (sol) return;
    // 2.4 m behind the robot and 1.2 m over its eye, inside the walls and under the ceiling, and on the robot's side of
    // any interior wall (see view/walls.ts), 30 cm short of it; or, with a wall close behind, round to one side, where
    // it can stand clearly further off.
    const [w, h, d] = desc.size, inside = (v: number, half: number) => THREE.MathUtils.clamp(v, -half + 0.3, half - 0.3);
    const innerWalls = view.surfaces.filter((surface) => surface.userData.innerWall);
    /** How far back it may stand along the level heading `toward` (radians, as a yaw is) before an interior wall. */
    const backTo = ({ toward }: { toward: number }) => {
      if (!innerWalls.length) return 2.4;
      const eye = new THREE.Vector3(player.x, from.position.y, player.z);
      const hit = new THREE.Raycaster(eye, new THREE.Vector3(Math.sin(toward), 0, Math.cos(toward)), 0, 2.7).intersectObjects(innerWalls, false)[0];
      return hit ? Math.max(0, hit.distance - 0.3) : 2.4;
    };
    let to = new THREE.Vector3(), off = -1;
    for (const turn of [0, 0.6, -0.6, 1.2, -1.2]) {
      const a = player.yaw + turn, back = backTo({ toward: a });
      const at = new THREE.Vector3(inside(player.x + Math.sin(a) * back, w / 2), 0, inside(player.z + Math.cos(a) * back, d / 2));
      const away = Math.hypot(at.x - player.x, at.z - player.z);
      if (away > off + 0.3) { to = at; off = away; }
    }
    to.y = Math.min(h - 0.3, from.position.y + 1.2);
    floating = { from: free.position.clone(), to, t: 0 };
    orbit.enabled = false;
  };
  freeButton.addEventListener('click', () => freeUp(!freed));
  window.addEventListener('resize', fitFree);
  // Space plays, the arrows step two seconds, Shift and the arrows step to the action before or after, and Option and the
  // arrows to the frame the agent saw before or after, stopping there.
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); playButton.click(); }
    if (e.code === 'KeyF') freeUp(!freed);
    if (e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') return;
    e.preventDefault();
    const dir = e.code === 'ArrowRight' ? 1 : -1;
    if (e.altKey) {
      const to = dir > 0 ? seen.find((s) => s.step > head + 0.5) : [...seen].reverse().find((s) => s.step < head - 0.5);
      if (to) { playing = false; seek(to.step); }
      return;
    }
    if (!e.shiftKey) { seek(head + dir * 120); return; }
    const steps = acts.map((a) => a.step);
    const to = dir > 0 ? steps.find((s) => s > head + 1) : [...steps].reverse().find((s) => s < head - 31);
    if (to !== undefined) seek(to - 30);
  });

  const replies = events.filter((e) => e.kind === 'reply');
  let last = performance.now(), current = -1, reply = -1;
  /** Whether the playing pauses a moment on each frame the agent saw, and how long it has still to stay on one (s). */
  let hold = seen.length > 0, held = 0;
  /** The last frame the agent saw at or before the head, when the edge last blinked (ms), and its opacity. */
  let saw = -1, flashed = -Infinity, glow = '';
  const frame = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    // The head moves on only while the room has caught up with it.
    if (playing && sim.ran >= Math.floor(head) - 2) {
      if (held > 0) held -= dt;
      else {
        let to = Math.min(end, head + (dt * speed) / DT);
        // Stopped at the next frame the agent saw, for half a second at 1x.
        const next = hold ? seen[before(seen, head, (e) => e.step) + 1] : undefined;
        if (next && next.step <= to) { to = next.step; held = 0.5 / speed; }
        head = to;
      }
    }
    if (head >= end) playing = false;
    const target = Math.floor(head);
    if (target < sim.ran) rebuild();
    const behind = target - sim.ran;
    advance(Math.min(target, sim.ran + CATCH_UP), !playing || behind > 10);
    const at = sim.ran >= target ? head : sim.ran;
    // At the end, the card says how it ended; played again from before the end, it goes.
    const over = !sol && head >= end && sim.ran >= target;
    if (card.hidden === over) card.hidden = !over;
    if (!sol) {
      const p = pose(at);
      // The heading the recording keeps is the player's own turning; in a room whose view turns with what the robot
      // rides, the room played again to here turns it by the ride (see Player.faceAsRecorded).
      if (p) { [, player.x, player.z, , player.pitch] = p; player.faceAsRecorded({ ownYaw: p[3] }); }
      player.update(dt);
      // Seen from the watcher's camera, the robot stands where the player stood, looking where they looked.
      if (freed) view.setFigure({ x: player.x, y: player.feet, z: player.z, yaw: player.yaw, pitch: player.pitch, carrying: sim.held() !== null });
    }
    if (freed) {
      if (floating) {
        floating.t = Math.min(1, floating.t + dt / 0.8);
        free.position.lerpVectors(floating.from, floating.to, THREE.MathUtils.smoothstep(floating.t, 0, 1));
        free.lookAt(orbit.target);
        if (floating.t === 1) { floating = null; orbit.enabled = true; }
      } else orbit.update();
      view.cutAway(free.position);
    }
    view.setHint(sol ? litAt(sol, at) : hintLit(at));
    view.update(sim, dt);
    hud.update(Math.max(0, sim.ran - start) * DT, sim.actions);
    renderer.render(view.scene, freed ? free : sol ? above : player.camera);

    // Only when it changes: Safari loses a click on the button if its text is put back between the press and the release.
    const label = playing ? 'Pause' : 'Play';
    if (playButton.textContent !== label) playButton.textContent = label;
    ui.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach((b) => b.classList.toggle('chosen', Number(b.dataset.speed) === speed));
    clock.textContent = `${time(Math.max(0, at - start) * DT)} / ${time((end - start) * DT)}`;
    headMark.style.left = `${(100 * (at - start)) / (end - start)}%`;
    // Another build may still play it as it went: the digests say whether it does. The solution was played on this one,
    // out of sight, and is played again here as it went then.
    const build = sol || attempt.build.commit === BUILD.commit ? '' : `Played on ${attempt.build.commit.slice(0, 7)}, watched on ${BUILD.commit.slice(0, 7)}. `;
    const then = sol ? 'when it was played out of sight' : 'for them';
    check.textContent = sim.ran < target ? 'Catching up...'
      : build + (drift !== null ? `From action ${drift + 1} on (${time(Math.max(0, acts[drift].step - start) * DT)}), the room is not where it was ${then}.`
        : checked ? `All ${checked} actions so far left the room as they did ${then}.` : 'No actions yet.');
    check.classList.toggle('bad', drift !== null);
    const row = before(rows, at, (r) => r.step);
    if (row !== current) {
      items[current]?.classList.remove('now');
      items[row]?.classList.add('now');
      items[row]?.scrollIntoView({ block: 'nearest' });
      current = row;
    }
    // The edge blinks as the playing passes a frame the agent saw while the room moved: the gaps between those are what
    // it missed. (After each action it sees the room come to rest, every time, which would blink without end.) Easing in
    // over 40 ms and out over 250, it does not jump at the eye. It stays lit while the playing stands on any it saw.
    const k = before(seen, at + 0.5, (e) => e.step);
    const on = k >= 0 && Math.abs(at - seen[k].step) < 0.5;
    if ((k > saw && seen[k].moving) || on) flashed = on ? now - 40 : now;
    saw = k;
    const t = now - flashed, lit = (t < 40 ? t / 40 : Math.exp(-(t - 40) / 90)).toFixed(2);
    if (lit !== glow) flash.style.opacity = glow = lit;
    // What it was thinking: the reply the playing actions came from, and at the end the last, beside the card.
    const thinking = before(replies, at, (e) => e.step);
    if (thinking !== reply) {
      reply = thinking;
      const e = replies[reply];
      thought.hidden = !e;
      if (e) {
        thoughtHead.textContent = `Reply ${reply + 1} of ${replies.length}${e.asked?.length ? `  →  ${e.asked.join(', ')}` : ''}`;
        // Each paragraph on a line of its own, without a blank line between, to keep it short over the view.
        thoughtText.textContent = (e.said ?? '').replace(/\n\s*\n/g, '\n');
        thoughtText.hidden = !e.said;
        thoughtText.scrollTop = 0;
      }
    }
    requestAnimationFrame(frame);
  };
  // Opened at a moment (&at=<step>, as the overview links a reply it found): paused at it, the reply's words under the
  // view, to read and play on from.
  if (startAt !== null) { seek(startAt); playing = false; }
  requestAnimationFrame(frame);

  // A handle for scripted checks.
  Object.assign(window, {
    watching: {
      get steps() { return sim.ran; }, get head() { return head; }, get solved() { return sim.solved; },
      get drift() { return drift; }, get checked() { return checked; }, end, start, solution: sol,
      seek, play(on = true) { playing = on; }, speed(s: number) { speed = s; },
    },
  });
}
