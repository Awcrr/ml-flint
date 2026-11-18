//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The website's theater (?theater=<room>): models' runs of a room played again as they went, as the watch page plays
// one (watch.ts), on the room as it is now: the theater keeps only runs that still play as they went on it. Each is
// watched from the model's own eye, as it saw the room, or from outside the room, seen whole with the robot moving
// about in it, the other in a picture in the corner. One model at a time, chosen above the view, with the moves it
// asked for listed beside it, a reply a line, as the playing reaches each reply: never what it said or thought, which
// the runs leave out. The runs come from theater/<room>.json and, each when watched, theater/<room>/<model>.json, where
// THEATER (vite.config.ts) says it is. The address may name the run to open on
// (`&model=<id>`), the moment (`&at=<steps into it>`, as the front page's film links to its runs), whether to wait
// there (`&paused`) and whether to watch from outside the room (`&outside`); and `&embed`, for the theater held in the
// front page, leaves out the way home and opens a room to play in the whole window. Nothing the watcher does reaches
// the rooms, and the theater shows no solve's balloons or the robot's dances, which are kept for a person who solves
// the room.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { describe } from '../core/builder.ts';
import { apply } from '../core/replay.ts';
import { DT, Sim, initPhysics } from '../core/sim.ts';
import type { RoomDesc } from '../core/types.ts';
import { roomById } from '../rooms/index.ts';
import { buildView, type View } from '../view/scene.ts';
import { Player } from './player.ts';
import { countsAsAction, type Attempt, type Event } from './record.ts';
import { before, cameraPath } from './watch.ts';
import { WEBSITE } from './website.ts';

declare const __THEATER__: string;

/**
 * A model's run of the room, as theater/<room>.json lists it; the run itself, its attempt, is in
 * theater/<room>/<model>.json, fetched when it is watched, without what the page never reads of its events.
 */
export interface TheaterRun {
  model: string; name: string; maker: string; effort: string; status: string; replies: number; modelSeconds: number;
  /** Its model's colour, the same everywhere on the website. */
  colour: string;
  /** How it ended, in a word or two, and why (empty for a solve). */
  ended: { said: string; why: string };
  solutionActions: number;
  /** Whether it solved the room, and its actions: to the solve, or all it took. */
  solved: boolean; actions: number;
}
interface Showing { room: string; variant: number; runs: TheaterRun[] }

const SPEEDS = [1, 2, 4, 8, 16, 32, 64];
/** Steps run at most in one frame while catching up after a jump, so the page keeps drawing (as watch.ts's). */
const CATCH_UP = 2500;
/** Steps the playing goes on past a solve, to see the goal held, as the watch page's does. */
const AFTER_SOLVE = 90;
const esc = (text: string) => text.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]!);
/** A time on the room's clock: minutes and seconds, and hours before them once there are any. */
const time = (seconds: number) => {
  const [hours, minutesIn, secondsIn] = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), Math.floor(seconds % 60)];
  const tail = `${String(minutesIn).padStart(hours ? 2 : 1, '0')}:${String(secondsIn).padStart(2, '0')}`;
  return hours ? `${hours}:${tail}` : tail;
};
const actionsSaid = (count: number) => `${count} ${count === 1 ? 'action' : 'actions'}`;

/** A run played again: its room, seen from the model's eye, brought to any moment of the run. */
class Replay {
  sim: Sim;
  readonly view: View;
  readonly player: Player;
  /** The step the run started at, and how many steps from there the playing goes: a moment past the solve, or past
   * the run's last event. */
  readonly start: number;
  readonly length: number;
  /** The step it solved the room at, or null. */
  readonly solvedAt: number | null;
  /** Seconds on its page's clock, which ran on while the model thought, to its solve or its end. */
  readonly seconds: number;
  readonly replies: Event[];
  readonly desc: RoomDesc;
  readonly acts: Event[];
  /** The steps of the actions the record counts, misses among them, which a room played again is never told of. */
  private readonly counted: number[];
  private readonly seen: Event[];
  private readonly path: number[][];
  private next = 0;
  /** The last frame the model saw that the playing passed, and when the view's edge last blinked for one (ms). */
  private saw = -1;
  private flashed = -Infinity;

  constructor({ attempt, canvas }: { attempt: Attempt; canvas: HTMLCanvasElement }) {
    this.desc = describe(roomById(attempt.room)!, attempt.variant ?? 0);
    this.sim = new Sim(this.desc);
    this.view = buildView(this.desc);
    this.player = new Player(canvas, this.desc, this.view, () => this.sim);
    // Nothing the watcher does reaches the room.
    this.player.paused = true;
    this.player.watching = true;
    this.acts = attempt.events.filter((event) => event.kind === 'act' && event.call);
    this.counted = attempt.events.filter((event) => countsAsAction({ event })).map((event) => event.step);
    this.replies = attempt.events.filter((event) => event.kind === 'reply');
    this.seen = attempt.events.filter((event) => event.kind === 'seen');
    this.path = cameraPath(attempt.camera);
    this.start = attempt.events.find((event) => event.kind === 'start')?.step ?? 0;
    this.solvedAt = attempt.solved?.step ?? null;
    this.seconds = attempt.solved?.clock ?? attempt.clock;
    const end = attempt.solved ? attempt.solved.step + AFTER_SOLVE
      : Math.max(this.start, ...attempt.events.map((event) => event.step), this.path[this.path.length - 1]?.[0] ?? 0) + 60;
    this.length = end - this.start;
  }

  /** The step `at` steps into the run, no further than its end. */
  stepOf({ at }: { at: number }): number { return this.start + Math.min(at, this.length); }

  /**
   * Brings the room toward `at` steps into the run, at most CATCH_UP steps a frame, played again from the start if it
   * must go back; true once it is there.
   */
  bringTo({ at }: { at: number }): boolean {
    const target = Math.floor(this.stepOf({ at }));
    if (target < this.sim.ran) { this.sim = new Sim(this.desc); this.next = 0; }
    const to = Math.min(target, this.sim.ran + CATCH_UP);
    for (;;) {
      while (this.next < this.acts.length && this.acts[this.next].step <= this.sim.ran) {
        const event = this.acts[this.next];
        apply(this.sim, event.call!);
        this.next++;
      }
      if (this.sim.ran >= to) break;
      this.sim.step();
      // What the room says of itself the watcher is not told here; taken, so that it does not pile up.
      this.sim.takeNotices();
    }
    return this.sim.ran >= target;
  }

  /** Where the room stands shown: at `at` steps into the run, or as far as the room has caught up. */
  shownStep({ at }: { at: number }): number { return Math.min(this.stepOf({ at }), this.sim.ran); }

  /** The view from the model's eye where it looked at the step shown, `dt` the frame's seconds. */
  look({ at, dt }: { at: number; dt: number }): void {
    const step = this.shownStep({ at });
    const index = before(this.path, step, (sample) => sample[0]);
    const sample = index < 0 ? this.path[0] : index === this.path.length - 1 ? this.path[index]
      : this.path[index].map((value, part) => value + (this.path[index + 1][part] - value) * ((step - this.path[index][0]) / (this.path[index + 1][0] - this.path[index][0])));
    if (sample) {
      [, this.player.x, this.player.z, , this.player.pitch] = sample;
      this.player.faceAsRecorded({ ownYaw: sample[3] });
    }
    this.player.update(dt);
    this.view.update(this.sim, dt);
  }

  /** The actions taken by the step shown, as the record counts them, so that at the end it says what the record does. */
  actionsBy({ at }: { at: number }): number { return before(this.counted, this.shownStep({ at }), (step) => step) + 1; }

  /** The reply the playing has reached at `at`, by its index, or -1 before the first. */
  replyAt({ at }: { at: number }): number { return before(this.replies, this.shownStep({ at }), (event) => event.step); }

  /**
   * How lit the view's edge is (0 to 1) as the playing passes a frame the model saw while the room moved, as the watch
   * page blinks it: the gaps between those are what it missed.
   */
  glowAt({ at, now }: { at: number; now: number }): number {
    const step = this.shownStep({ at });
    const index = before(this.seen, step + 0.5, (event) => event.step);
    if (index < this.saw) this.saw = index;
    if (index > this.saw && this.seen[index].moving) this.flashed = now;
    this.saw = index;
    const since = now - this.flashed;
    return since < 40 ? since / 40 : Math.exp(-(since - 40) / 90);
  }
}

/**
 * The room seen whole from outside, standing still: from the front and to the right (`azimuth` degrees round from the
 * near wall) and above (`elevation`), through a long lens (`fov`), so that the room looks drawn rather than seen, its box
 * fitted to a view `aspect` wide to its height but for `margin`. Where the camera stands and what it looks at.
 */
const ROOM_VIEW = { azimuth: 38, elevation: 42, fov: 24, margin: 1.06 };
const roomView = ({ size, aspect }: { size: [number, number, number]; aspect: number }) => {
  const [width, height, depth] = size;
  const corners: THREE.Vector3[] = [];
  for (const x of [-width / 2, width / 2]) for (const y of [0, height]) for (const z of [-depth / 2, depth / 2]) corners.push(new THREE.Vector3(x, y, z));
  return viewOf({ points: corners, aspect });
};

/**
 * The camera outside the room, as ROOM_VIEW says, fitted to `points`: from that side and height and through that lens,
 * moved and brought in or back until they fill the view, but for its margin.
 */
const viewOf = ({ points, aspect }: { points: THREE.Vector3[]; aspect: number }) => {
  const { azimuth, elevation, fov, margin } = ROOM_VIEW;
  const round = THREE.MathUtils.degToRad(azimuth), up = THREE.MathUtils.degToRad(elevation);
  const toward = new THREE.Vector3(Math.sin(round) * Math.cos(up), Math.sin(up), Math.cos(round) * Math.cos(up));
  const across = new THREE.Vector3(Math.cos(round), 0, -Math.sin(round));
  const upward = new THREE.Vector3().crossVectors(toward, across);
  const halfTangent = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  // Found by trying: from where the camera is, how far across and up the view each point is; then the camera moved over
  // by how far the middle of that is from the middle of the view, and back or in by how much more than the view it
  // takes, until it fits.
  const box = new THREE.Box3().setFromPoints(points);
  const target = box.getCenter(new THREE.Vector3());
  let distance = box.getSize(new THREE.Vector3()).length() / halfTangent;
  for (let tries = 0; tries < 40; tries++) {
    const eye = target.clone().addScaledVector(toward, distance);
    const seen = points.map((corner) => {
      const offset = corner.clone().sub(eye), ahead = -offset.dot(toward);
      return { x: offset.dot(across) / (ahead * halfTangent * aspect), y: offset.dot(upward) / (ahead * halfTangent) };
    });
    const xs = seen.map((point) => point.x), ys = seen.map((point) => point.y);
    const middle = { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 };
    const fill = Math.max((Math.max(...xs) - Math.min(...xs)) / 2, (Math.max(...ys) - Math.min(...ys)) / 2) * margin;
    target.addScaledVector(across, middle.x * aspect * halfTangent * distance).addScaledVector(upward, middle.y * halfTangent * distance);
    distance *= fill ** 0.7;
  }
  return { eye: target.clone().addScaledVector(toward, distance), target, fov };
};

/**
 * Scrolls `within` just enough to show `item`, and nothing round it: scrollIntoView would scroll the front page too,
 * where the theater is held in it.
 */
const keepInSight = ({ item, within }: { item: HTMLElement; within: HTMLElement }) => {
  const box = item.getBoundingClientRect(), frame = within.getBoundingClientRect();
  if (box.top < frame.top) within.scrollTop += box.top - frame.top;
  else if (box.bottom > frame.bottom) within.scrollTop += box.bottom - frame.bottom;
  if (box.left < frame.left) within.scrollLeft += box.left - frame.left;
  else if (box.right > frame.right) within.scrollLeft += box.right - frame.right;
};

export async function theater(params: URLSearchParams): Promise<void> {
  const app = document.getElementById('app')!;
  const roomId = params.get('theater') ?? '';
  const nothing = (why: string) => { app.innerHTML = `<div class="menu"><h1>Theater</h1><p>${esc(why)}</p></div>`; };
  let showing: Showing;
  try {
    showing = await (await fetch(`${__THEATER__}${encodeURIComponent(roomId)}.json`)).json();
  } catch {
    nothing(`There are no models' runs of ${roomId || 'that room'} to watch.`);
    return;
  }
  const file = roomById(showing.room);
  if (!file) { nothing(`This build has no room ${showing.room}.`); return; }
  await initPhysics();
  app.querySelector('.loading')?.remove();
  const { runs } = showing;
  const colourOf = ({ index }: { index: number }) => runs[index].colour;

  const ui = document.createElement('div');
  const embedded = params.has('embed');
  ui.className = `theater${embedded ? ' embed' : ''}`;
  const home = WEBSITE ? '../#watch' : '?';
  // Held in the front page, a room to play opens in the whole window.
  const playTarget = embedded ? ' target="_top"' : '';
  const outcomeOf = ({ run }: { run: TheaterRun }) => `${run.ended.said} · ${actionsSaid(run.actions)}`;
  ui.innerHTML = `
    <header>
      <a class="home" href="${home}">&larr; Flint</a>
      <div class="title"><small>Theater</small><b>${esc(file.title)}</b></div>
      <nav class="models" aria-label="Whose run to watch">${runs.map((run, index) =>
        `<button type="button" data-run="${index}" style="--model: ${colourOf({ index })}"><i></i><b>${esc(run.name)}</b><span>${esc(outcomeOf({ run }))}</span></button>`).join('')}</nav>
    </header>
    <div class="stage" data-stage>
      <div class="view" data-view>
        <div class="flash" data-flash></div><i class="crosshair"></i>
        <div class="tag"><i></i><b data-name></b><span data-count></span></div>
        <div class="ended" data-ended hidden></div>
        <p class="waiting" data-waiting hidden></p>
        <button type="button" class="inset" data-inset><i class="crosshair"></i><span data-inset-name></span></button>
      </div>
      <div class="card" data-card hidden></div>
    </div>
    <aside class="mind" data-mind></aside>
    <footer class="timeline">
      <button type="button" data-play>Pause</button>
      <span class="speeds" role="group" aria-label="How fast it plays">${SPEEDS.map((speed) => `<button type="button" data-speed="${speed}">${speed}&times;</button>`).join('')}</span>
      <button type="button" class="speed-next" data-speed-next></button>
      <span class="views" role="group" aria-label="Where to watch from"><button type="button" data-watch-from="first">First person</button><button type="button" data-watch-from="third">Third person</button></span>
      <span data-time></span>
      <div class="track" data-track><b data-head></b></div>
    </footer>`;
  app.append(ui);
  const $ = <T extends Element>(selector: string) => ui.querySelector<T>(selector)!;
  const stageElement = $<HTMLElement>('[data-stage]'), view = $<HTMLElement>('[data-view]'), card = $<HTMLElement>('[data-card]');
  const nameText = $('[data-name]'), countText = $('[data-count]'), endedElement = $<HTMLElement>('[data-ended]'), flash = $<HTMLElement>('[data-flash]');
  const waiting = $<HTMLElement>('[data-waiting]'), inset = $<HTMLButtonElement>('[data-inset]'), insetName = $('[data-inset-name]');
  const mind = $<HTMLElement>('[data-mind]'), track = $<HTMLElement>('[data-track]'), headMark = $<HTMLElement>('[data-head]');
  const playButton = $<HTMLButtonElement>('[data-play]'), clockText = $('[data-time]'), modelsElement = $<HTMLElement>('.models');

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor('#2c2622');
  stageElement.prepend(renderer.domElement);
  const fit = () => renderer.setSize(stageElement.clientWidth, stageElement.clientHeight);
  new ResizeObserver(fit).observe(stageElement);
  fit();
  // Each run, fetched from theater/<room>/<model>.json when it is first watched, and its room made then.
  const replays = new Map<number, Promise<Replay>>();
  const replayOf = ({ index }: { index: number }) => {
    if (!replays.has(index)) {
      replays.set(index, fetch(`${__THEATER__}${encodeURIComponent(showing.room)}/${encodeURIComponent(runs[index].model)}.json`)
        .then((response) => { if (!response.ok) throw new Error(`${response.status}`); return response.json() as Promise<Attempt>; })
        .then((attempt) => new Replay({ attempt, canvas: renderer.domElement })));
      // A run that would not come is asked for again when next watched.
      replays.get(index)!.catch(() => replays.delete(index));
    }
    return replays.get(index)!;
  };

  // Whose run is shown, and its room once it has come; the moment, in steps into it; and how fast it plays.
  const named = runs.findIndex((run) => run.model === params.get('model'));
  let chosen = named >= 0 ? named : Math.max(0, Math.min(runs.length - 1, Number(params.get('run')) || 0));
  let replay: Replay | null = null;
  let clock = Math.max(0, Number(params.get('at')) || 0), playing = !params.has('paused'), speed = 2;
  // Where it is watched from: the model's own eye, as it saw the room; or outside the room, seen whole with the robot in
  // it as a third person would see it, as the address may ask (`&outside`). The other is in a picture in the corner. The buttons under the
  // view (where there is room for them: style.css), or F, or a click on the picture, switch between them. The camera outside stands still as the room plays, where
  // roomView puts it once the first run has come; watched from it, the watcher may turn it round the room by dragging,
  // move it by dragging with the right button or Shift, and bring it in or back with the wheel or a pinch, and a double
  // click puts it back. From the eye, the wheel and a finger scroll the page round the theater as anywhere; and held in
  // the front page, a finger swiped up or down over the room seen from outside scrolls the front page still, so that a
  // phone's screen, which the theater nearly fills, is never stuck on it, and turns the camera only round the room.
  let third = params.has('outside');
  const roomCamera = new THREE.PerspectiveCamera(ROOM_VIEW.fov, 1, 0.05, 400);
  const orbit = new OrbitControls(roomCamera, renderer.domElement);
  orbit.enableDamping = true;
  // Never from under the floor.
  orbit.maxPolarAngle = Math.PI / 2 - 0.02;
  let roomCameraPlaced = false;
  const placeRoomCamera = ({ size }: { size: [number, number, number] }) => {
    const { eye, target } = roomView({ size, aspect: stageElement.clientWidth / stageElement.clientHeight });
    roomCamera.position.copy(eye);
    orbit.target.copy(target);
    orbit.minDistance = 1;
    orbit.maxDistance = eye.distanceTo(target) * 3;
    orbit.update();
    roomCameraPlaced = true;
  };
  renderer.domElement.addEventListener('dblclick', () => { if (third && replay) placeRoomCamera({ size: replay.desc.size }); });
  const seek = ({ to }: { to: number }) => { if (replay) clock = Math.max(0, Math.min(replay.length, to)); };

  /**
   * The replies listed beside the view, and the one the playing has reached; the list, and whether it keeps to its end as
   * the newest reply comes, as it does until the watcher scrolls back from its end, and again once they scroll to it.
   */
  let feedItems: HTMLElement[] = [], reached = -2, feed: HTMLElement | null = null, following = true;

  /** The run chosen, said at once from its room's list, and played once it has come. */
  const show = async () => {
    for (const button of ui.querySelectorAll<HTMLButtonElement>('[data-run]')) button.classList.toggle('chosen', Number(button.dataset.run) === chosen);
    // On a phone, where the buttons are a row that scrolls, the one chosen in sight.
    keepInSight({ item: $<HTMLElement>('[data-run].chosen'), within: modelsElement });
    const index = chosen, run = runs[index];
    view.style.setProperty('--model', colourOf({ index }));
    nameText.textContent = run.name;
    countText.textContent = '';
    endedElement.hidden = true;
    card.hidden = true;
    track.querySelectorAll('i').forEach((mark) => mark.remove());
    const address = new URLSearchParams(location.search);
    for (const name of ['mode', 'at', 'paused', 'run']) address.delete(name);
    address.set('model', run.model);
    history.replaceState(null, '', `?${address}`);
    // Who played and how it went, at once, and how long it took, the model's thinking with it, once the run has come;
    // the moves it asked for, a reply a line, each shown when the playing reaches it.
    const facts = ({ said }: { said: string }) => `<h2 style="--model: ${colourOf({ index })}"><i></i>${esc(run.name)}<small>${esc(run.maker)} · ${esc(run.effort)} effort</small></h2>
      <p class="facts">${said}</p>`;
    const ending = run.solved ? `Solved in ${actionsSaid(run.actions)}.` : `${esc(run.ended.said)} after ${actionsSaid(run.actions)}. ${esc(run.ended.why)}`;
    mind.innerHTML = facts({ said: ending });
    feedItems = [];
    reached = -2;
    feed = null;
    replay = null;
    waiting.textContent = `Fetching ${run.name}'s run…`;
    waiting.hidden = false;
    let shown: Replay;
    try {
      shown = await replayOf({ index });
    } catch {
      if (chosen === index) waiting.textContent = `${run.name}'s run did not come. Choose it again to try once more.`;
      return;
    }
    // Another chosen while this one came.
    if (chosen !== index) return;
    waiting.hidden = true;
    const took = `${time(shown.seconds)} ${shown.seconds >= 3600 ? 'hours' : 'minutes'} with model thinking.`;
    mind.innerHTML = `${facts({ said: `${ending} ${took}` })}
      <ol class="feed" data-feed>${shown.replies.map((reply, number) => `<li data-step="${reply.step}" hidden><small>${number + 1}</small><span class="moves">${(reply.asked ?? []).length
        ? (reply.asked ?? []).map((move) => `<code>${esc(move)}</code>`).join(' ') : '<em>No move</em>'}</span></li>`).join('')}</ol>`;
    feedItems = [...mind.querySelectorAll<HTMLElement>('[data-feed] li')];
    for (const item of feedItems) item.addEventListener('click', () => { seek({ to: Number(item.dataset.step) - shown.start - 30 }); });
    const list = mind.querySelector<HTMLElement>('[data-feed]')!;
    list.addEventListener('scroll', () => { following = list.scrollTop + list.clientHeight >= list.scrollHeight - 24; }, { passive: true });
    feed = list;
    following = true;
    // Along the track, each reply of the run.
    track.insertAdjacentHTML('afterbegin', shown.replies.map((reply) => `<i style="left: ${(100 * (reply.step - shown.start)) / shown.length}%"></i>`).join(''));
    replay = shown;
    seek({ to: clock });
  };

  /** The card at the end: how the run went, and what to watch or do next. */
  const ending = () => {
    const run = runs[chosen];
    const next = (chosen + 1) % runs.length;
    card.innerHTML = `<h2 style="--model: ${colourOf({ index: chosen })}">${esc(run.ended.said)}</h2>
      <p>${esc(run.name)}, ${run.solved ? `in ${actionsSaid(run.actions)}` : `after ${actionsSaid(run.actions)}. ${esc(run.ended.why)}`}</p>
      <div class="next">${runs.length > 1 ? `<button type="button" class="button" data-watch="${next}">Watch ${esc(runs[next].name)}</button>` : ''}
        <a class="button go computer" href="?room=${showing.room}"${playTarget}>Play it yourself</a></div>`;
    card.querySelector('[data-watch]')?.addEventListener('click', () => { chosen = next; restart(); });
    card.hidden = false;
  };
  const restart = () => { clock = 0; playing = true; void show(); };

  ui.querySelectorAll<HTMLButtonElement>('[data-run]').forEach((button) => button.addEventListener('click', () => {
    chosen = Number(button.dataset.run);
    restart();
  }));
  ui.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach((button) => button.addEventListener('click', () => { speed = Number(button.dataset.speed); }));
  // Where the screen is too narrow for a button a speed (style.css), one button that goes to the next, and from the
  // fastest back to the slowest.
  const speedNext = $<HTMLButtonElement>('[data-speed-next]');
  speedNext.addEventListener('click', () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; });
  playButton.addEventListener('click', () => {
    playing = !playing;
    if (playing && replay && clock >= replay.length) { clock = 0; card.hidden = true; }
  });
  const scrub = (event: PointerEvent) => {
    if (!replay) return;
    const box = track.getBoundingClientRect();
    seek({ to: ((event.clientX - box.left) / box.width) * replay.length });
    card.hidden = true;
  };
  track.addEventListener('pointerdown', (event) => { track.setPointerCapture(event.pointerId); scrub(event); });
  track.addEventListener('pointermove', (event) => { if (track.hasPointerCapture(event.pointerId)) scrub(event); });
  const watchFrom = ({ outside }: { outside: boolean }) => {
    third = outside;
    orbit.enabled = third;
    renderer.domElement.style.touchAction = third ? (embedded ? 'pan-y' : 'none') : '';
    insetName.textContent = third ? "Agent's View" : 'Third Person View';
    inset.setAttribute('aria-label', third ? "Watch from the agent's view" : 'Watch from the third person view');
    view.classList.toggle('third', third);
    for (const button of ui.querySelectorAll<HTMLButtonElement>('[data-watch-from]')) button.classList.toggle('chosen', (button.dataset.watchFrom === 'third') === third);
  };
  ui.querySelectorAll<HTMLButtonElement>('[data-watch-from]').forEach((button) => button.addEventListener('click', () => watchFrom({ outside: button.dataset.watchFrom === 'third' })));
  inset.addEventListener('click', () => watchFrom({ outside: !third }));
  watchFrom({ outside: third });
  // Space plays and pauses, the arrows go five seconds of the room back or on, and F switches where it is watched from.
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') { event.preventDefault(); playButton.click(); }
    if (event.code === 'KeyF') watchFrom({ outside: !third });
    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      event.preventDefault();
      seek({ to: clock + (event.code === 'ArrowRight' ? 1 : -1) * 5 / DT });
      card.hidden = true;
    }
  });

  let last = performance.now(), caughtUp = true;
  const frame = (now: number) => {
    // A frame stamped before the page last looked at the clock (the first can be) moves nothing back.
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
    last = now;
    const label = playing ? 'Pause' : 'Play';
    // Only when it changes: Safari loses a click on the button if its text is put back between the press and the release.
    if (playButton.textContent !== label) playButton.textContent = label;
    ui.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach((button) => button.classList.toggle('chosen', Number(button.dataset.speed) === speed));
    const speedLabel = `${speed}×`;
    if (speedNext.textContent !== speedLabel) {
      speedNext.textContent = speedLabel;
      speedNext.setAttribute('aria-label', `Plays at ${speedLabel}; press for faster`);
    }
    // Until the run chosen has come, the stage waits, dark.
    if (!replay) {
      renderer.clear();
      clockText.textContent = '';
      headMark.style.left = '0%';
      requestAnimationFrame(frame);
      return;
    }
    const run = runs[chosen], shown = replay;
    // The clock moves on only once the room has caught up with it.
    if (playing && caughtUp) clock = Math.min(shown.length, clock + (dt * speed) / DT);
    caughtUp = shown.bringTo({ at: clock });
    if (playing && clock >= shown.length && caughtUp) { playing = false; ending(); }

    // The room as the model saw it, its body from its eye; drawn for its eye and again for the camera outside, the walls
    // it stands back through opened to it and the robot whole, the one watched from filling the stage and the other in
    // the picture in the corner.
    shown.look({ at: clock, dt });
    const eye = shown.player.camera;
    const draw = ({ camera, box, whole }: { camera: THREE.PerspectiveCamera; box: DOMRect; whole: boolean }) => {
      const canvasBox = renderer.domElement.getBoundingClientRect();
      camera.aspect = box.width / box.height;
      camera.updateProjectionMatrix();
      shown.view.drawFor({ at: camera.position, whole });
      renderer.setViewport(box.left - canvasBox.left, canvasBox.bottom - box.bottom, box.width, box.height);
      renderer.setScissor(box.left - canvasBox.left, canvasBox.bottom - box.bottom, box.width, box.height);
      renderer.render(shown.view.scene, camera);
    };
    const stageBox = stageElement.getBoundingClientRect();
    renderer.setScissorTest(true);
    if (!roomCameraPlaced) placeRoomCamera({ size: shown.desc.size });
    orbit.update();
    // The picture within its border, whose rounded corners then cover the square ones of what is drawn (see .inset).
    const outerBox = inset.getBoundingClientRect();
    const insetBox = new DOMRect(outerBox.left + inset.clientLeft, outerBox.top + inset.clientTop, inset.clientWidth, inset.clientHeight);
    draw(third ? { camera: roomCamera, box: stageBox, whole: true } : { camera: eye, box: stageBox, whole: false });
    draw(third ? { camera: eye, box: insetBox, whole: false } : { camera: roomCamera, box: insetBox, whole: true });
    renderer.setScissorTest(false);

    // Over the view, how many actions so far, and at its end how it ended.
    countText.textContent = actionsSaid(shown.actionsBy({ at: clock }));
    flash.style.opacity = shown.glowAt({ at: clock, now }).toFixed(2);
    const over = clock >= shown.length;
    view.classList.toggle('lost', over && !run.solved);
    if (endedElement.hidden === over) {
      endedElement.hidden = !over;
      endedElement.textContent = shown.solvedAt !== null ? `Solved at ${time((shown.solvedAt - shown.start) * DT)}` : run.ended.said;
    }

    // Beside the view, the replies up to the one reached.
    const reply = shown.replyAt({ at: clock });
    if (reply !== reached) {
      feedItems.forEach((item, index) => {
        item.hidden = index > reply;
        item.classList.toggle('now', index === reply);
      });
      reached = reply;
    }
    // The list at its end, so that the newest reply shows, unless the watcher has scrolled back.
    if (feed && following) feed.scrollTop = feed.scrollHeight;

    clockText.textContent = `${time(Math.min(clock, shown.length) * DT)} / ${time(shown.length * DT)}`;
    headMark.style.left = `${(100 * Math.min(clock, shown.length)) / shown.length}%`;
    requestAnimationFrame(frame);
  };
  void show();
  requestAnimationFrame(frame);

  // A handle for scripted checks, as the watch page has.
  Object.assign(window, {
    theater: {
      get clock() { return clock; }, get chosen() { return chosen; }, get ready() { return replay !== null; }, get third() { return third; },
      roomCamera: () => ({ position: roomCamera.position.toArray(), target: orbit.target.toArray() }),
      seek: (to: number) => seek({ to }), play(on = true) { playing = on; }, speed(to: number) { speed = to; },
      length: () => replay?.length ?? 0,
    },
  });
}
