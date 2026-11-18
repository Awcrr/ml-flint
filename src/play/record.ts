//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What a person does in a room, kept in the browser for them to download and send back: each action on the room at
// the step it came (enough to play the room again on the same build), where they looked, when they paused, their
// time, and their notes and rating. It is all in the page's local storage, so nothing is lost when a room is left or
// the tab closed, and it stays until they clear it.

import { fingerprint } from '../core/replay.ts';
import { DT, type ActResult, type Sim, type SimCall } from '../core/sim.ts';
import type { Lit } from '../view/scene.ts';
import type { Player } from './player.ts';
import { isResults, results, seriesOf } from './results.ts';
import { WEBSITE } from './website.ts';

/**
 * The code a page was built from: see vite.config.ts. `variants`, by room id, is the one variant (from 0) a release
 * offers of each room it names one for; it offers every variant of the rest (some results files lack it).
 * `label` is the release's label (see scripts/release.ts), which its play carries over under (see seriesOf); some
 * results files lack it.
 */
export interface Build { commit: string; dirty: boolean; release: string | null; label?: string | null; rooms: string[] | null; variants?: Record<string, number> | null }
declare const __BUILD__: Build;
export const BUILD: Build = __BUILD__;

// Kept so that play a browser already holds is still found.
const PREFIX = 'machine-rooms:';
/** About what a browser keeps for a page, in characters. */
export const ROOM_FOR = 5_000_000;

function read<T>(key: string): T | null {
  try {
    const s = localStorage.getItem(PREFIX + key);
    return s ? (JSON.parse(s) as T) : null;
  } catch {
    return null;
  }
}

/** False when the browser would not keep it (full, or storage refused), which `onRefused`'s listeners hear the first time. */
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    if (!refused) {
      refused = true;
      for (const listener of refusedListeners) listener();
    }
    return false;
  }
}

/** Whether the browser has refused to keep something since the page loaded (or since the last clear). */
let refused = false;
const refusedListeners: (() => void)[] = [];

/** Hear when the browser first refuses to keep what is played: at once, if it already has. */
export function onRefused(listener: () => void): void {
  refusedListeners.push(listener);
  if (refused) listener();
}

function keys(prefix = ''): string[] {
  const out: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k?.startsWith(PREFIX + prefix)) out.push(k.slice(PREFIX.length));
  }
  return out;
}

const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');

/** Who is playing in this browser: an id made the first time, and the name they give when they download. */
export interface Tester { id: string; name: string }

export function tester(): Tester {
  let t = read<Tester>('tester');
  if (!t) write('tester', (t = { id: uid(), name: '' }));
  return t;
}

export function setName(name: string): void {
  write('tester', { ...tester(), name });
}

/** The rooms this page offers, in the order offered: a release's in the order it named them, else every room. */
export function order(every: string[]): string[] {
  return BUILD.rooms ? [...BUILD.rooms] : every;
}

/**
 * The variants of a room of `count` this page offers, from 0: the one a release named for it, else on the website the
 * first alone (see website.ts), else all of them.
 */
export function variantsOffered({ roomId, count }: { roomId: string; count: number }): number[] {
  const named = BUILD.variants?.[roomId] ?? (WEBSITE ? 0 : undefined);
  return named === undefined ? Array.from({ length: count }, (_, variant) => variant) : [named];
}

// --- notes and ratings ------------------------------------------------------------------------------

/**
 * What a person tells us about a room on this build (or, with no room, about the build): notes, and a rating. Each of a
 * room's variants has its own (`variant`: absent about the build, and in files that do not keep notes by variant,
 * whose notes are all about a room's first). On a release under a label, they are kept for every build under it (see
 * seriesOf), `commit` the one they were last written on.
 */
export interface Feedback { commit: string; label?: string; room: string | null; variant?: number; notes: string; rating: number | null; edited: string | null }

/** A room's variant's notes and rating, or the build's, read and written as the person types and clicks; `onRate` hears each rating. */
export function feedback({ room, variant = 0, onRate }: { room: string | null; variant?: number; onRate?: (rating: number) => void }) {
  const series = seriesOf(BUILD);
  const key = room === null ? `feedback:${series}:` : `feedback:${series}:${room}:${variant}`;
  const now: Feedback = read<Feedback>(key)
    ?? { commit: BUILD.commit, ...(BUILD.label ? { label: BUILD.label } : {}), room, ...(room === null ? {} : { variant }), notes: '', rating: null, edited: null };
  const keep = () => { now.commit = BUILD.commit; now.edited = new Date().toISOString(); write(key, now); };
  return {
    get notes() { return now.notes; },
    get rating() { return now.rating; },
    write(notes: string) { now.notes = notes; keep(); },
    rate(rating: number) { now.rating = rating; keep(); onRate?.(rating); },
  };
}
export type RoomFeedback = ReturnType<typeof feedback>;

// --- attempts --------------------------------------------------------------------------------------

/**
 * Something that happened, at the step play had run to (Sim.ran, which an undo does not take back, so a recording's
 * steps never go back) and the milliseconds since the room was opened.
 */
export interface Event {
  step: number;
  ms: number;
  /** What happened; `seen` is a frame an agent was shown, all it ever sees of the room, not the room as it moves between. */
  kind: 'start' | 'pause' | 'resume' | 'act' | 'miss' | 'hint' | 'solution' | 'solved' | 'rate' | 'leave' | 'reply' | 'seen' | 'note';
  /** An action on the room (`act`); what the room said, if it says; and where every body was after it. */
  call?: SimCall;
  ok?: boolean;
  reason?: string;
  print?: string;
  /** A click or push that reached nothing in the room (`miss`), or was refused before it did: which, and why. */
  input?: string;
  /** The rating given (`rate`). */
  rating?: number;
  /** What a hint said and lit (`hint`). Watching the solution (`solution`) stops the room and the clock until `resume`. */
  told?: string;
  lit?: Lit;
  /**
   * What an agent thought and said (`reply`), and the actions it asked for, before the first of them: in an agent's run,
   * which harness/play.ts notes in the record, never in a person's.
   */
  said?: string;
  asked?: string[];
  /** Whether the room was still moving when a frame an agent was shown was taken (`seen`). */
  moving?: boolean;
  /**
   * A note a person wrote mid-room (`note`, the N key), at the room's timer then, as it showed it (with the attempt's
   * `timerStart`): what it says, the part or piece the crosshair was on and the piece carried, if any, and the view as
   * they saw it, a small JPEG with the crosshair on it.
   */
  note?: string;
  clock?: number;
  aimed?: string;
  carried?: string;
  picture?: string;
}

/**
 * Whether an event is an action as the room counts them: every one it was told of but walking and the turns made for
 * the player (a put fitting the piece to its seat), and every miss (see Sim.missed and turnCarried). A recording played
 * again counts its actions by this, since a miss never reaches the room played again.
 */
export const countsAsAction = ({ event }: { event: Event }): boolean => event.kind === 'miss'
  || (event.kind === 'act' && !['walk', 'walkTo'].includes(event.call?.act ?? '') && (event.call?.act !== 'turn' || event.call.counted === true));

/** Where an attempt stands in an agent's memento run: see Attempt. */
export interface Memento { play: number; of: number; limit: number; given?: string; written?: string; truncated?: boolean }

/**
 * An agent's run (harness/play.ts), as its record keeps it, which a page of a suite's runs carries for its overview (see
 * harness/share.ts and overview.ts): how it ended (play.ts's word for it), the model's own time and what the run cost,
 * its resets and the undos that took something back, whether it was solved at a first try (null if not solved), its
 * replies, the actions the room's recorded solution takes, in a room with a route how far it walked and its SPL, the
 * limits it played under (a budget of null for none), and the commit of the harness that played it. Then the run's
 * wall-clock seconds and those of them spent waiting on requests refused as busy or over quota, its empty replies and
 * the nudges after them (players.ts), and when its old frames were cleared (harness/clearing.ts), where its transcript
 * says.
 */
export interface AgentRun {
  status: string; modelSeconds: number; costUsd: number; resets: number; undos: number; firstTry: boolean | null; commit: string;
  replies: number; solutionActions: number; walked?: number; spl?: number;
  limits: { budget: number | null; walkBudget?: number; costLimitUsd: number; timeoutSeconds: number };
  wallSeconds: number; waitedSeconds: number; emptyReplies: number; nudges: number;
  clearing?: { server: { reply: number; minute: number } | null; harness: { reply: number; minute: number }[] };
}

/** One opening of a room, from the page loading to the person leaving it. */
export interface Attempt {
  id: string;
  room: string;
  /** Which of the room's variants was played (0 for a room without, and where absent). */
  variant?: number;
  build: Omit<Build, 'rooms'>;
  tester: string;
  /** When it was opened (ISO), and in what. */
  opened: string;
  browser: string;
  screen: [number, number, number];
  /** Where the room came in the order its release gives its rooms, from 1. */
  position: number | null;
  outcome: 'open' | 'solved' | 'left';
  /** Seconds played: the room's clock, which stops while paused and before the person's first click into the room. */
  clock: number;
  /**
   * Seconds the room's timer started from: the clocks of this person's earlier attempts at this variant of the room,
   * on this build or the builds released under its label (see seriesOf), so that it shows all their time on the room.
   * Absent where it started from nothing.
   */
  timerStart?: number;
  /** Seconds the room was open. */
  wall: number;
  actions: number;
  solved: { step: number; clock: number; actions: number } | null;
  /**
   * The length of the room's shortest route, metres, in a room that gives one (RoomFile.route): what SPL is reckoned by.
   * How far the player walked is not kept: scripts/report.ts reckons it from the camera's path and the walking.
   */
  route?: number;
  /** Why it ended unsolved, when the record says: an agent's run (see harness/play.ts) ran out of time, say. */
  ended?: string;
  /**
   * Played with the room's goal hidden (see hidesGoal in core/builder.ts): the
   * player was told to work out from the room what it wants. Absent where the goal was shown, a room that keeps its
   * goal too.
   */
  goalHidden?: true;
  /**
   * In an agent's memento run (harness/memento.ts), one room played in turn in several of its variants, each play
   * remembering nothing of the one before but a note: which play this was, of how many, the most characters a note
   * may have, the note it was given (none in the first play), and the note it left (none from the last), and whether
   * that was cut to the limit.
   */
  memento?: Memento;
  /** In a page of a suite's runs (harness/share.ts), the agent's run as its record keeps it: see AgentRun. */
  agent?: AgentRun;
  events: Event[];
  /** Where the camera was: see `Track`. */
  camera: { units: number[]; deltas: number[] };
}

/**
 * The camera's path, kept only so closely as to be drawn again: a sample (the step, x, z, yaw, pitch) is kept when the
 * straight line from the last one kept would pass further than TOLERANCE from where the camera has been since. Drawn
 * again by straight lines between them, the path is within it all along, while a steady turn or walk keeps two samples
 * and standing still none. Each is kept as its difference from the one before, in UNITS: steps, centimetres, and
 * two-milliradian turns. In a room whose view turns with what the robot rides, the yaw is the player's own turning
 * (Player.ownYaw), without the ride's, which the room played again gives to the step: the watch page adds it back.
 */
const TOLERANCE = [0.02, 0.02, 0.009, 0.009];
const UNITS = [1, 0.01, 0.01, 0.002, 0.002];
/** Samples looked back over at most, so a long steady stretch keeps one now and then. */
const SPAN = 120;

class Track {
  private deltas: number[] = [];
  private last = [0, 0, 0, 0, 0];
  /** The last sample kept, as kept, and those since. */
  private kept: number[] | null = null;
  private since: number[][] = [];

  add(s: number[]): void {
    if (!this.kept) { this.keep(s); return; }
    const n = this.since.length;
    // Standing still, only the ends of the stillness matter to whether a line fits.
    if (n >= 2 && same(this.since[n - 1], s) && same(this.since[n - 2], s)) { this.since[n - 1] = s; return; }
    this.since.push(s);
    if (this.since.length > SPAN) { this.keep(s); this.since = []; }
    else if (!this.fits()) { this.keep(this.since[this.since.length - 2]); this.since = [s]; }
  }

  /** Whether every sample since the last kept lies near the line from it to the newest. */
  private fits(): boolean {
    const a = this.kept!, b = this.since[this.since.length - 1];
    for (const p of this.since.slice(0, -1)) {
      const f = (p[0] - a[0]) / (b[0] - a[0]);
      for (let d = 1; d < 5; d++) if (Math.abs(a[d] + (b[d] - a[d]) * f - p[d]) > TOLERANCE[d - 1]) return false;
    }
    return true;
  }

  private keep(s: number[]): void {
    const q = s.map((v, d) => Math.round(v / UNITS[d]));
    this.deltas.push(...q.map((v, d) => v - this.last[d]));
    this.last = q;
    this.kept = q.map((v, d) => v * UNITS[d]);
  }

  /** The samples kept, and the newest, which ends the path so far. */
  data(): Attempt['camera'] {
    const end = this.since[this.since.length - 1];
    const tail = end ? end.map((v, d) => Math.round(v / UNITS[d]) - this.last[d]) : [];
    return { units: UNITS, deltas: [...this.deltas, ...tail] };
  }
}

const same = (a: number[], b: number[]) => a.every((v, d) => d === 0 || Math.round(v / UNITS[d]) === Math.round(b[d] / UNITS[d]));

/** The longest an agent's step or turn is kept taking the camera (steps): it is made at once, and kept as a glide there. */
const GLIDE = 60;

/**
 * Records a person's attempt at a room, saving it as it goes. It stops at the solve: once the goal is met, only their
 * rating and their leaving are kept, not the room, the camera or the clock running on behind the solved card.
 *
 * An agent's too (`agent`), which the agent's driver keeps rather than the page: its camera is kept as it acts (see
 * moved), not as frames are drawn, since the room only moves when it acts.
 */
export class Recorder {
  readonly attempt: Attempt;
  private opened = performance.now();
  private track = new Track();
  private sampledAt = -Infinity;
  /** Whether the room was clicked, taken from, put on or nudged since the last input. */
  private acted = false;
  private changed = true;

  constructor(room: string, variant: number, private sim: Sim, position: number | null, private agent = false) {
    const { rooms: _, ...build } = BUILD;
    this.attempt = {
      id: `${Date.now().toString(36)}-${uid()}`, room, variant, build, tester: agent ? 'agent' : tester().id,
      opened: new Date().toISOString(), browser: navigator.userAgent,
      screen: [window.innerWidth, window.innerHeight, window.devicePixelRatio], position,
      outcome: 'open', clock: 0, wall: 0, actions: 0, solved: null, ...(sim.desc.route === undefined ? {} : { route: sim.desc.route }),
      events: [], camera: { units: UNITS, deltas: [] },
    };
    sim.onAct = (call: SimCall, result?: ActResult) => {
      // The room knows it is solved a frame or so before the page says so.
      if (sim.solved) return;
      // Turning a carried piece is no click, push or pull, so it never answers one; nor is walking, in a room with a body,
      // which is kept, to play the room again, but without a digest, as it comes often.
      const moving = call.act === 'walk' || call.act === 'walkTo';
      if (call.act !== 'turn' && !moving) this.acted = true;
      this.log('act', moving ? { call } : { call, ok: result?.ok, reason: result?.reason, print: fingerprint(sim) });
    };
    if (agent) return;
    // Kept every few seconds, and as the page goes: leaving a room, closing the tab, or switching away.
    window.addEventListener('pagehide', () => this.leave());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.save(); });
    window.setInterval(() => { if (this.changed) this.save(); }, 3000);
    this.save();
  }

  log(kind: Event['kind'], more: Partial<Event> = {}): void {
    this.attempt.events.push({ step: this.sim.ran, ms: Math.round(performance.now() - this.opened), kind, ...more });
    this.changed = true;
  }

  /**
   * A click, push or pull: if it reached nothing in the room, or was refused before it did, a miss, which the room counts
   * as an action (see Sim.missed).
   */
  input(kind: string, result?: ActResult): void {
    if (this.sim.solved) return;
    // A reset or an undo is a key, not a click: one refused (nothing to undo) reached nothing, but missed nothing
    // either.
    if (!this.acted && kind !== 'reset' && kind !== 'undo') {
      this.sim.missed();
      this.log('miss', { input: kind, reason: result?.reason });
    }
    this.acted = false;
  }

  /** Each frame: where the camera is (every other step at most), and the clock. Not an agent's: see moved. */
  frame(player: Player, clock: number): void {
    if (this.sim.solved || this.agent) return;
    if (this.sim.ran - this.sampledAt >= 2) {
      this.sampledAt = this.sim.ran;
      this.track.add([this.sim.ran, player.x, player.z, player.ownYaw, player.pitch]);
      this.changed = true;
    }
    this.attempt.clock = clock;
    this.attempt.actions = this.sim.actions;
  }

  /**
   * An agent's action, played at step `at` with the camera at `from` (x, z, yaw, pitch; the yaw its own, see
   * Player.ownYaw), once the room has come to rest after it: its step or turn, which is made at once and kept as a glide
   * there while the room ran on after it, so that it is watched as a move rather than a jump. A turn a ride gave it is
   * not its own, and is watched as the room played again gives it, to the step.
   */
  moved(at: number, from: number[], player: Player): void {
    const to = [player.x, player.z, player.ownYaw, player.pitch];
    this.track.add([at, ...from]);
    if (to.some((v, d) => v !== from[d])) this.track.add([Math.min(this.sim.ran, at + GLIDE), ...to]);
    this.attempt.actions = this.sim.actions;
  }

  solved(clock: number): void {
    if (this.attempt.solved) return;
    // The step the goal was met at, which may be a frame or so before this one.
    const step = this.sim.ran - Math.round((this.sim.time - (this.sim.solvedAt ?? this.sim.time)) / DT);
    // The actions up to the solve, as the room counts them.
    const actions = this.attempt.events.filter((event) => countsAsAction({ event })).length;
    this.attempt.outcome = 'solved';
    this.attempt.solved = { step, clock, actions };
    this.attempt.clock = clock;
    this.attempt.actions = actions;
    this.log('solved', { step });
    this.save();
  }

  private leave(): void {
    if (this.attempt.outcome === 'open') this.attempt.outcome = 'left';
    this.log('leave');
    this.save();
  }

  /** The attempt as it stands: what the page keeps of a person's, and the agent's driver of an agent's. */
  get record(): Attempt {
    this.attempt.wall = Math.round(performance.now() - this.opened) / 1000;
    this.attempt.camera = this.track.data();
    return this.attempt;
  }

  save(): void {
    if (this.agent) return;
    write(`attempt:${this.attempt.id}`, this.record);
    this.changed = false;
  }
}

// --- what is sent back -----------------------------------------------------------------------------

/** Every note and rating kept in this browser, from every build played in it. */
export function feedbacks(): Feedback[] {
  return keys('feedback:').map((k) => read<Feedback>(k)!).filter(Boolean);
}

export function attempts(): Attempt[] {
  return keys('attempt:').map((k) => read<Attempt>(k)!).filter(Boolean).sort((a, b) => a.opened.localeCompare(b.opened));
}

/**
 * How a room's variant went on one build, or on the builds released under one label (see seriesOf): started, the
 * timer at its first solve, and each attempt's clock, by its id, for the timer to go on from (absent in marks that do
 * not keep it). Kept apart from the attempts it was counted from, under PLAYED, so that the room list still marks the
 * rooms, and the timer goes on, after `clear`: a few dozen characters an attempt, beside the attempts' thousands.
 * `commit` is a build it was played on.
 */
export interface Played { room: string; variant: number; commit: string; label?: string; solved: number | null; clocks?: Record<string, number> }
const PLAYED = 'played';
const kept = (): Played[] => read<Played[]>(PLAYED) ?? [];

/**
 * `played` with the `attempts` that were started counted in, each room's variant once for each build or label: the same
 * however often an attempt is counted, so that a results file can be loaded twice, or while its attempts are still
 * kept. Its first solve is the least of the timer at each solve, which only goes on.
 */
function tally({ played, attempts }: { played: Played[]; attempts: Attempt[] }): Played[] {
  const bySeries = new Map<string, Played>();
  const keyOf = ({ room, variant, commit, label }: { room: string; variant: number; commit: string; label?: string | null }) =>
    `${seriesOf({ commit, label })}:${room}:${variant}`;
  const earliest = (first: number | null, second: number | null) => first === null ? second : second === null ? first : Math.min(first, second);
  for (const entry of played) {
    const key = keyOf(entry), before = bySeries.get(key);
    bySeries.set(key, before
      ? { ...before, solved: earliest(before.solved, entry.solved), clocks: { ...before.clocks, ...entry.clocks } }
      : { ...entry, clocks: { ...entry.clocks } });
  }
  for (const attempt of attempts) {
    if (!attempt.events.some((event) => event.kind === 'start')) continue;
    const variant = attempt.variant ?? 0, { commit, label } = attempt.build;
    const key = keyOf({ room: attempt.room, variant, commit, label });
    const entry = bySeries.get(key) ?? { room: attempt.room, variant, commit, ...(label ? { label } : {}), solved: null, clocks: {} };
    if (attempt.solved) entry.solved = earliest(entry.solved, (attempt.timerStart ?? 0) + attempt.solved.clock);
    entry.clocks = { ...entry.clocks, [attempt.id]: attempt.clock };
    bySeries.set(key, entry);
  }
  return [...bySeries.values()];
}

/**
 * How a room has gone, on every build played in this browser, cleared or not, if it was ever started: the timer at its
 * first solve on this build (or under its label), and whether it was solved on an earlier one (which may have changed
 * it since).
 */
export interface Standing { solved: number | null; solvedBefore: boolean }

/** How each room has gone, counted together by `keyOf`: by room, all its variants as one, unless told otherwise. */
export function standing({ keyOf = (played: Played) => played.room } = {}): Map<string, Standing> {
  const out = new Map<string, Standing>();
  const here = seriesOf(BUILD);
  for (const played of tally({ played: kept(), attempts: attempts() })) {
    const key = keyOf(played);
    const progress = out.get(key) ?? { solved: null, solvedBefore: false };
    if (played.solved !== null && seriesOf(played) === here) progress.solved ??= played.solved;
    if (played.solved !== null && seriesOf(played) !== here) progress.solvedBefore = true;
    out.set(key, progress);
  }
  return out;
}

/**
 * Where a room's variant's timer starts for this person: the seconds they have played it on this build, or on the
 * builds released under its label, cleared or not (but for play cleared from marks that keep no clocks).
 */
export function timerStart({ room, variant }: { room: string; variant: number }): number {
  const here = seriesOf(BUILD);
  const entry = tally({ played: kept(), attempts: attempts() })
    .find((played) => played.room === room && played.variant === variant && seriesOf(played) === here);
  return Object.values(entry?.clocks ?? {}).reduce((total, clock) => total + clock, 0);
}

/**
 * Mark the rooms played in a results file this person downloaded before (see `download`), in this browser or another:
 * how each went is counted into what `clear` keeps, but not the attempts themselves, so that loading neither fills the
 * browser again nor puts them in the next download. False if what was read is not a results file.
 */
export function load({ text }: { text: string }): boolean {
  let file: unknown;
  try { file = JSON.parse(text); } catch { return false; }
  if (!isResults(file)) return false;
  write(PLAYED, tally({ played: kept(), attempts: file.attempts }));
  return true;
}

/** How full the browser's storage for the page is, 0 to 1, about. */
export function used(): number {
  let n = 0;
  for (const k of keys()) n += k.length + PREFIX.length + (localStorage.getItem(PREFIX + k)?.length ?? 0);
  return n / ROOM_FOR;
}

/** Everything kept in this browser, from every build played in it, as one file for the person to send. */
export function download(offered: string[]): void {
  const t = tester();
  const file = results({
    tester: t, page: BUILD, order: BUILD.rooms ? offered : null, browser: navigator.userAgent,
    attempts: attempts(), feedback: feedbacks(),
  });
  const name = t.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || t.id;
  const day = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(file)], { type: 'application/json' }));
  a.download = `flint-${name}-${day}-${BUILD.commit.slice(0, 7)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

/** Forget every attempt, note and rating, keeping who is playing and, counted from the attempts, how each room went. */
export function clear(): void {
  const played = tally({ played: kept(), attempts: attempts() });
  for (const k of keys()) if (k !== 'tester') localStorage.removeItem(PREFIX + k);
  refused = false;
  write(PLAYED, played);
}
