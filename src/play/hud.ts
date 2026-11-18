//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The heads-up display: the room's name and its goal (or, with the goal hidden, a line saying to work it out from the
// room), or in a tutorial room which of them it is (Tutorial 3 of 11) and its lesson in the goal's place, what to do
// and how; time and actions, a word on why a piece would not go down or a part goes no further, the help card (?), the
// pause card, the solved card and, for a person playing, a reminder of the controls and a word on how to start. The
// pause and solved cards carry the person's notes on the room and their rating of it, for us. With hints, what a hint
// says (or that the key asks to be pressed again), and the bar under the solution while it plays. In a debug page, the
// pause card shows the brief the room was built from. While E turns a carried piece, a gimbal in place of the
// crosshair says which gesture turns it which way.

import type { ActResult, Notice, Refusal } from '../core/sim.ts';
import type { RoomDesc } from '../core/types.ts';
import type { RoomFeedback } from './record.ts';
import { BRIEFS } from './briefs.ts';
import { EMBEDDED, WEBSITE } from './website.ts';
import type { Help } from '../view/figure.ts';
import type { DragGuide, Gimbal, TurnKind } from './player.ts';

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

/**
 * Why an action was refused, as the player sees it: putting the carried piece down, a stroke of a pole or hook, or
 * working a part already at the end of its travel, which flashes red and would otherwise say nothing; and a click that
 * reached nothing it could work or take (`nothing there`), said the same whatever it was on.
 */
const REFUSED: Partial<Record<Refusal | 'nothing there', string>> = {
  'no surface': 'Nothing to set it on there',
  'too far': 'Too far to reach',
  blocked: 'It does not fit there',
  'seats only': 'It goes only in its place',
  'seats or floor': 'It goes only in its place, or on the floor',
  'wrong way round': 'It goes in there turned another way',
  'out of square': 'It no longer fits: the frame is out of square. Hold R to start again',
  taken: 'Something is in its place there already',
  'cable short': 'Its cable does not reach that far',
  'in the way': 'Something is in its way there',
  'robot in the way': 'You are standing in its way: step back',
  'end of travel': 'It goes no further that way',
  'nothing to undo': 'Nothing to undo: the room stands as it started',
  'on its way': 'It is on its way to the end already',
  'still out': 'It is still out: wait for it to come back',
  'nothing there': 'Nothing to click there',
  // An agent's drag no way near the way the part goes (see Player.dragToward), told as a person who presses a part and
  // lets it go is (see Player.letGo).
  'not that way': 'Drag it the way it should go',
};
/** Said when an undo took the room back. */
export const UNDONE = 'Undone: the room is as it was just before your last action';

/**
 * The refusal a person is told of under the crosshair after an input of theirs (see Player.onInput in main.ts), and
 * the click that brings a part back, or null for an input that says nothing: a put, push or pull refused, a part at
 * the end of its travel or on its way there, something out of the robot's reach, or a click that reached nothing to
 * work or take. An agent's action is told the same, in its result (agent.ts), so that people and models are told alike;
 * an agent's drag (Player.dragToward) as a click, or, no way near the way the part goes, to drag it the way it should
 * go, as a person who presses a part and lets it go is told.
 */
export function inputRefusal({ kind, result }: { kind: string; result: ActResult | undefined }): { reason: Refusal | 'nothing there' | undefined; back?: 'click' | 'right-click' } | null {
  const back = kind === 'drag' ? undefined : kind === 'right_click' || kind === 'pull' ? 'click' : 'right-click';
  if (result && !result.ok && (['put', 'push', 'pull'].includes(kind) || ['end of travel', 'on its way', 'too far', 'not that way'].includes(result.reason ?? ''))) return { reason: result.reason, back };
  if (!result && (kind === 'left_click' || kind === 'right_click' || kind === 'drag')) return { reason: 'nothing there' };
  return null;
}

/** What a refusal says under the crosshair, with the click that brings a part back where there is one; null where it
 * says nothing. */
export function refusalSaid({ reason, back }: { reason: Refusal | 'nothing there' | undefined; back?: 'click' | 'right-click' }): string | null {
  const said = reason && REFUSED[reason];
  if (!said) return null;
  return (reason === 'end of travel' || reason === 'on its way') && back ? `${said}. ${back === 'click' ? 'Click' : 'Right-click'} to bring it back.` : said;
}

/**
 * What the room tells of itself, as the player sees it (see Sim.takeNotices): a part that took a click and stopped short
 * of its stop, or never moved, and a pin that sheared, each of which, unsaid, would look like a part that did not
 * work. A sheared pin stays sheared until the reset, which a player who shears the wrong one (a winch's in Quay
 * winches) is told.
 */
export const NOTICED: Record<Notice['kind'], string> = {
  'held back': 'Something is holding it back',
  sheared: 'A pin has sheared: what it held runs free. Hold R to start again with it mended',
};

/**
 * What the help and pause cards say in place of the goal while it is hidden (default; see hidesGoal in
 * core/builder.ts): one plain line, the same in every room, so it says nothing of the room.
 */
export const GOAL_HIDDEN = 'Work out from the room what it wants. The balloons fall when it is done.';

/** How long a hint's hand takes to glide the way to drag a part, and to begin again (seconds). */
const GLIDE_TIME = 1.4;
/** The gimbal's rings' radius, and how far across the flat ones are seen (SVG units, which are pixels). */
const GIMBAL_RADIUS = 72, GIMBAL_FLAT = 21;
/** The line under the crosshair on how to turn a carried piece (see carrying). */
const TURN_HELP = 'Hold E, or Z X T G V B, to turn it · Shift: a quarter turn at a time';
/** How far along holding a click to put a carried tool down it must be before its bar shows (see puttingDown). */
const PUT_BAR_FROM = 0.4;

/**
 * While E turns a carried piece, in place of the crosshair: a gimbal of three rings round where the piece is aimed, each
 * with a double arrow on the stretch that moves the way the gesture beside it goes (the side of the piece nearest the
 * player follows the finger): the flat ring for the turn about the vertical, the upright one across the view for the
 * tilt, the one facing the player for the roll. The gestures are a Mac trackpad's. Green and blue are a 3D editor's
 * colours for the vertical and the line of sight; the tilt is magenta, not its red, which the pale copy is where a piece
 * cannot go, and which a red piece hides.
 */
function gimbalHtml(): string {
  const radius = GIMBAL_RADIUS, flat = GIMBAL_FLAT, reach = 44;
  // Where each arrow's ends lie on its ring, `reach` either side of its middle.
  const onCircle = Math.sqrt(radius * radius - reach * reach), onFlat = flat * Math.sqrt(1 - (reach / radius) ** 2);
  const head = (kind: TurnKind) => `<marker id="gimbal-${kind}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3"
    markerHeight="3" orient="auto-start-reverse"><path class="head ${kind}" d="M0,0 L10,5 L0,10 z"/></marker>`;
  const ring = (kind: TurnKind, shape: string, arrow: string) => `<g class="ring ${kind}" data-ring="${kind}">${shape}
    <path class="arrow" d="${arrow}" marker-start="url(#gimbal-${kind})" marker-end="url(#gimbal-${kind})"/></g>`;
  return `<div class="gimbal">
    <svg viewBox="-100 -100 200 200" width="200" height="200" aria-hidden="true">
      <defs>${head('turn')}${head('tilt')}${head('roll')}</defs>
      ${ring('roll', `<circle r="${radius}"/>`, `M ${-reach} ${-onCircle} A ${radius} ${radius} 0 0 1 ${reach} ${-onCircle}`)}
      ${ring('turn', `<ellipse rx="${radius}" ry="${flat}"/>`, `M ${-reach} ${onFlat} A ${radius} ${flat} 0 0 0 ${reach} ${onFlat}`)}
      ${ring('tilt', `<ellipse rx="${flat}" ry="${radius}"/>`, `M ${onFlat} ${-reach} A ${flat} ${radius} 0 0 1 ${onFlat} ${reach}`)}
      <circle class="dot" r="2.5"/>
    </svg>
    <div class="label roll" data-ring="roll"><b>Lean</b> swipe two fingers ← →</div>
    <div class="label tilt" data-ring="tilt"><b>Tip</b> slide one finger ↑ ↓</div>
    <div class="label turn" data-ring="turn"><b>Turn</b> slide one finger ← →</div>
    <div class="label shift">Shift: a quarter turn at a time</div>
  </div>`;
}

/** How far the drag guide's arrows reach from the crosshair (SVG units, which are pixels). */
const DRAGGER_RADIUS = 34;

/**
 * While a part is dragged, in place of the crosshair: a double arrow whose halves are the ways the mouse pulls it, on
 * and back, drawn as the player sees them (see DragGuide and Hud.dragging): a stretch of the circle round a turning
 * part's axis, or straight for one that slides. Each half lights as the part is pulled that way and dims at the end of
 * its travel; white, the crosshair's, so it is told apart from the gimbal's coloured rings.
 */
function draggerHtml(): string {
  const half = (end: 'forth' | 'back') => `<path class="half ${end}" marker-end="url(#dragger-head)"/>`;
  return `<div class="dragger">
    <svg viewBox="-50 -50 100 100" width="100" height="100" aria-hidden="true">
      <defs><marker id="dragger-head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto">
        <path class="head" d="M0,0 L10,5 L0,10 z"/></marker></defs>
      ${half('forth')}${half('back')}
      <circle class="dot" r="2.5"/>
    </svg>
  </div>`;
}

/** Which of the tutorial rooms a page offers a room is (from 1), and of how many: the pill says so (Tutorial 3 of 11). */
export interface TutorialStep { lesson: number; of: number }

/** The brief a room was built from, in a debug page (see briefs.ts). */
function briefHtml(id: string): string {
  const b = BRIEFS?.[id];
  if (!b) return '';
  return `<div class="brief">
    <h2>Brief: ${esc(b.title)}</h2>
    <p>${esc(b.brief)}</p>
    <p><b>Crux:</b> ${esc(b.crux)}</p>
    <p><b>Trap:</b> ${esc(b.trap)}</p>
  </div>`;
}

/** The controls in brief, along the bottom of the screen: the keys, and what they do. */
const HINT: [string[], string][] = [
  [['W', 'A', 'S', 'D'], 'walk'],
  [['Click'], 'take, put'],
  [['Drag'], 'move a part'],
  [['E'], 'hold to turn piece'],
  [['U'], 'undo'],
  [['R'], 'hold to reset'],
  [['?'], 'help'],
];
/** With hints, before help. */
const HINT_KEYS: [string[], string][] = [[['H'], 'hints'], [['⇧H'], 'solution']];
/** Where a person's notes are asked for, before help. */
const NOTE_KEYS: [string[], string][] = [[['N'], 'note']];

/** The help card's list: what each key and click does, plainly. */
const HELP: [string, string][] = [
  ['Mouse', 'Look around.'],
  ['W A S D', 'Walk. Hold Shift to walk faster.'],
  ['Click', 'Pick up a piece, or put it down. A click flips a switch.'],
  ['Drag', 'Press on a part and move the mouse the way it should go; keep moving to keep it going. Drag right to turn a wheel clockwise, left the other way.'],
  ['Right-click or ⌥ Click', 'Put down the piece you carry.'],
  ['Hold E', 'Turn the piece you carry with the mouse, as if it were in your hand; a sideways swipe or the wheel leans it.'],
  ['Z, X or scroll', 'Turn the piece you carry.'],
  ['T, G and V, B', 'Tip it toward or away, and lean it.'],
  ['U', 'Undo your last action: the room goes back to just before it. Again for the one before. It counts as an action, as the reset does.'],
  ['Hold R', 'Put the room back as it started. Time and actions keep counting.'],
  ['Esc', 'Pause.'],
  ['?', 'Open or close this help.'],
];
/** Where a person's notes are asked for, before Esc. */
const NOTE_HELP: [string, string] = ['N', 'Write us a note on what you see now. The room waits while you type; Enter keeps the note, Esc drops it.'];
/** With hints, before Esc. */
const HINT_HELP: [string, string][] = [
  ['H', 'Turn on hints. Then hold H for each hint: what to do next lights up.'],
  ['Shift H', 'Watch the solution. Your room is paused.'],
];
/**
 * The help card's line on the robot, in a room where it is a body the room feels (see core/body.ts), and what the start
 * says of it there: the same in every such room, so a person learns it once.
 */
const BODY_HELP: [string, string] = [
  'Your robot',
  'Is solid in this room. It weighs 60 kg, as does what it stands on, and more with what it carries. It rides whatever it stands on, steps up onto anything up to 30 cm high, pushes what it walks into, and blocks beams.',
];
export const BODY_START = 'Your robot is solid in this room: it weighs 60 kg, stands on things and blocks beams.';
/** The help card's line on carrying a pole or a hook, in a room that has one. */
const TOOL_HELP: [string, string] = [
  'Click with a pole or hook',
  'A click thrusts it out from your hand toward the crosshair and back; a right-click reaches it out, dips it and draws it back toward you. Shift makes the stroke twice as long, which takes the tip only a little further from your hand: aimed at something out of its reach, it says so. On a part, a drag works the part. Hold the click to put the pole or hook down. It shows in your hand, pointing where it would go.',
];

/** The help a person had, said plainly, as the solved card says it: "with 3 hints, after watching the solution". */
export const helpSaid = (help: Help): string =>
  [help.hints ? `with ${help.hints} ${help.hints === 1 ? 'hint' : 'hints'}` : '', help.watched ? 'after watching the solution' : ''].filter(Boolean).join(', ');

// Links name the page by its query alone: opened from disk, `./` is the folder, not the page.
/**
 * The way out to the room list, kept to the left of a card's buttons; mid-room it is coloured as giving up. It says
 * which room it came from (?from=), for the list to open where that room is, and carries on what the room's address
 * `keep`s (`&hints`). On the website it goes home instead, to the rooms on its front page, which a visitor came from
 * (see website.ts); held in the front page, where its rooms are round the room, there is none.
 */
const allRooms = ({ giveUp, roomAddress, keep }: { giveUp: boolean; roomAddress: string; keep: string }) => EMBEDDED ? ''
  : WEBSITE ? `<a class="button${giveUp ? ' leave' : ''}" href="../#play">&larr; Home</a>`
  : `<a class="button${giveUp ? ' leave' : ''}" href="?from=${encodeURIComponent(roomAddress)}${keep}">&larr; All rooms</a>`;

/**
 * Where Next room goes (see main.ts): the room list's next link after this room's, as the list is narrowed in this tab
 * (`within`, said under the button when it is), or none after the last; the room as the address names it and as the
 * page names it to a person (see main.ts), and `offered`, how many of the room's variants the page offers, its variant
 * named only if more than one.
 */
export interface NextInList { room: { address: string; variant: number | null; title: string; offered: number } | null; within: string | null }

export class Hud {
  private root: HTMLDivElement;
  private time: HTMLElement;
  private actions: HTMLElement;
  private note: HTMLElement;
  private reset: HTMLElement;
  private resetLabel: HTMLElement;
  private resetBar: HTMLElement;
  private noteTimer = 0;
  private veil: HTMLDivElement | null = null;
  private begin: HTMLElement | null = null;
  private told: HTMLElement;
  private hold: HTMLElement;
  private holdLabel: HTMLElement;
  private holdBar: HTMLElement;
  private bar: HTMLElement | null = null;
  /** Watching the solution, how many clicks on one part, beside its handle. */
  private badge: HTMLElement | null = null;
  /** The gimbal, and its rings and their labels, each with the turn, tilt or roll it shows. */
  private gimbalRoot: HTMLElement;
  private gimbalParts: Element[];
  /** A hint's hand, showing how to drag a part. */
  private glider: HTMLElement;
  /** The drag guide's two halves (see draggerHtml). */
  private draggerHalves: Record<'forth' | 'back', Element>;
  /** The room as the address names it (see main.ts), for the way back to the room list to say where it came from. */
  private roomAddress: string;
  /** Where Next room goes, asked afresh for each card that offers it, since how the rooms have gone changes it. */
  private nextInList: () => NextInList = () => ({ room: null, within: null });
  /** The line a note is written in mid-room (see noting), while it is up. */
  private noteBox: HTMLElement | null = null;

  /** Whether the room's goal is hidden (unless it keeps it): the pill gives the title alone, and the cards GOAL_HIDDEN. */
  private goalHidden: boolean;
  /** In a tutorial room, which of the tutorial rooms this page offers it is, and of how many. */
  private tutorial: TutorialStep | undefined;

  constructor(desc: RoomDesc, private feedback?: RoomFeedback, private hints = false, private keep = '', { goalHidden = false, tutorial, address = desc.id }: { goalHidden?: boolean; tutorial?: TutorialStep; address?: string } = {}) {
    this.roomAddress = address;
    this.goalHidden = goalHidden;
    this.tutorial = tutorial;
    // Under the title: a tutorial room's lesson, in its goal's place, or the goal unless it is hidden.
    const aim = desc.lesson ?? (goalHidden ? null : desc.goal);
    this.root = document.createElement('div');
    this.root.className = 'hud';
    this.root.innerHTML = `
      <div class="pill">${tutorial ? `<div class="step">Tutorial ${tutorial.lesson} of ${tutorial.of}</div>` : ''}${esc(desc.title)}${aim ? `<div class="aim">${esc(aim)}</div>` : ''}</div>
      <div class="panel">
        <div class="row"><span>Time</span><b data-time>0:00</b></div>
        <div class="row"><span>Actions</span><b data-actions>0</b></div>
      </div>
      <div class="crosshair"></div>
      <div class="glide"></div>
      ${draggerHtml()}
      ${gimbalHtml()}
      <div class="turn-help">${TURN_HELP}</div>
      <div class="note" data-note></div>
      <div class="told" data-told></div>
      <div class="reset" data-hold><span></span><small>Your results will show it.</small><div class="bar"><i></i></div></div>
      <div class="reset" data-reset><span></span><small>One action; the clock keeps running.</small><div class="bar"><i></i></div></div>
      <div class="reset" data-put><span>Keep holding to put it down</span><small></small><div class="bar"><i></i></div></div>`;
    document.body.appendChild(this.root);
    this.time = this.root.querySelector('[data-time]')!;
    this.actions = this.root.querySelector('[data-actions]')!;
    this.note = this.root.querySelector('[data-note]')!;
    this.told = this.root.querySelector('[data-told]')!;
    this.hold = this.root.querySelector('[data-hold]')!;
    this.holdLabel = this.hold.querySelector('span')!;
    this.holdBar = this.hold.querySelector('i')!;
    this.reset = this.root.querySelector('[data-reset]')!;
    this.resetLabel = this.reset.querySelector('span')!;
    this.resetBar = this.reset.querySelector('i')!;
    this.gimbalRoot = this.root.querySelector('.gimbal')!;
    this.gimbalParts = [...this.gimbalRoot.querySelectorAll('[data-ring]')];
    this.glider = this.root.querySelector('.glide')!;
    this.draggerHalves = { forth: this.root.querySelector('.dragger .forth')!, back: this.root.querySelector('.dragger .back')! };
  }

  /**
   * While E turns a carried piece, the gimbal in place of the crosshair, the ring and label lit for the turn, tilt or
   * roll just made, and for a piece that turns only one way, the other two greyed out; null puts the crosshair back.
   */
  turning(gimbal: Gimbal | null): void {
    this.root.classList.toggle('turning', gimbal !== null);
    if (!gimbal) return;
    // On the gimbal itself, so the arrowheads, drawn from the SVG's defs and not from their rings, grey out too.
    if (gimbal.only) this.gimbalRoot.dataset.only = gimbal.only;
    else delete this.gimbalRoot.dataset.only;
    for (const part of this.gimbalParts) {
      const ring = part.getAttribute('data-ring');
      part.classList.toggle('lit', ring === gimbal.lit);
      part.classList.toggle('off', gimbal.only !== undefined && ring !== gimbal.only);
    }
  }

  /**
   * While a part is held, being dragged, its guide in place of the crosshair (see draggerHtml): each half drawn through
   * its points, the half last pulled toward lit, and a half it goes no further toward dimmed. Null puts the crosshair
   * back.
   */
  dragging(guide: DragGuide | null): void {
    this.root.classList.toggle('grabbing', guide !== null);
    if (!guide) return;
    for (const end of ['forth', 'back'] as const) {
      const half = this.draggerHalves[end];
      half.setAttribute('d', guide[end].map(([right, down], k) => `${k ? 'L' : 'M'} ${(right * DRAGGER_RADIUS).toFixed(1)} ${(down * DRAGGER_RADIUS).toFixed(1)}`).join(' '));
      half.classList.toggle('lit', guide.lit === end);
      half.classList.toggle('ended', guide.ended[end]);
    }
  }

  /**
   * While a hint says to drag a part, a hand gliding from the lit spot the way to drag it, over and over, eased out at
   * its end and faded at both (pixels right and down from the middle of the view); null hides it.
   */
  glide(stroke: { from: [number, number]; to: [number, number] } | null): void {
    this.root.classList.toggle('gliding', stroke !== null);
    if (!stroke) return;
    const phase = (performance.now() / 1000 / GLIDE_TIME) % 1, along = 1 - (1 - Math.min(1, phase / 0.75)) ** 2;
    const right = stroke.from[0] + along * (stroke.to[0] - stroke.from[0]), down = stroke.from[1] + along * (stroke.to[1] - stroke.from[1]);
    this.glider.style.transform = `translate(${right}px, ${down}px)`;
    this.glider.style.opacity = String(Math.min(1, phase / 0.1, (1 - phase) / 0.15));
  }

  /**
   * While a piece is carried and not being turned with E (the gimbal says how then), a line under the crosshair on how
   * to turn it, Shift by quarter turns; or, for a piece that turns only about one axis (`steps`, see BodyDef.turnsOnly),
   * that any of the keys turns it a step at a time.
   */
  carrying({ shown, steps }: { shown: boolean; steps: boolean }): void {
    this.root.classList.toggle('carrying', shown);
    const help = this.root.querySelector<HTMLElement>('.turn-help')!;
    const line = steps ? 'Z X T G V B, or the wheel, turn it a step at a time' : TURN_HELP;
    if (help.textContent !== line) help.textContent = line;
  }

  /** The clock, the action count, and how far along holding R is (0 to 1; at 1 the room has gone back). */
  update(seconds: number, actions: number, resetHeld = 0): void {
    const m = Math.floor(seconds / 60), s = Math.floor(seconds % 60);
    this.time.textContent = `${m}:${String(s).padStart(2, '0')}`;
    this.actions.textContent = String(actions);
    // Let go early and the bar fades out where it stopped, rather than emptying as it goes.
    this.reset.classList.toggle('shown', resetHeld > 0);
    if (resetHeld > 0) {
      this.resetBar.style.width = `${resetHeld * 100}%`;
      const label = resetHeld < 1 ? 'Keep holding R to put the room back' : 'The room is back as it started';
      if (this.resetLabel.textContent !== label) this.resetLabel.textContent = label;
    }
  }

  /**
   * Say under the crosshair, for a moment, why the carried piece would not go down, a stroke was not made, a part would
   * go no further, and then how it comes back: `back`, the click that works it the other way (after a click, a
   * right-click); or that a click reached nothing to work or take.
   */
  refused({ reason, back }: { reason: Refusal | 'nothing there' | undefined; back?: 'click' | 'right-click' }): void {
    const text = refusalSaid({ reason, back });
    if (text) this.say({ text, seconds: 1.6 });
  }

  /** Say under the crosshair what the room has to tell of itself (see Sim.takeNotices). */
  noticed({ notice }: { notice: Notice }): void {
    this.say({ text: NOTICED[notice.kind], seconds: 2.5 });
  }

  /** A note under the crosshair that is no refusal, such as how to work a part faster: up a little longer. */
  tell({ text }: { text: string }): void {
    this.say({ text, seconds: 2.5 });
  }

  /** Show `text` under the crosshair for `seconds`, in place of any note there. */
  private say({ text, seconds }: { text: string; seconds: number }): void {
    this.note.textContent = text;
    this.note.classList.add('shown');
    clearTimeout(this.noteTimer);
    this.noteTimer = window.setTimeout(() => this.note.classList.remove('shown'), seconds * 1000);
  }

  /** What a hint says, kept up while its light is; or nothing. */
  hint(text: string | null): void {
    if (text) this.told.textContent = text;
    this.told.classList.toggle('shown', !!text);
  }

  /**
   * How far along holding a click to put a carried tool down is, from 0 to 1, and whether it is a right click: the bar
   * shows while it fills, once the click has been held past PUT_BAR_FROM of the way, saying what letting go does. A
   * click let go sooner, as a stroke's is, shows nothing: shown from the moment the button goes down, the bar would
   * flash at every stroke, and read as being told to hold.
   */
  puttingDown({ held, back }: { held: number; back: boolean }): void {
    const bar = this.root.querySelector<HTMLElement>('[data-put]')!;
    bar.classList.toggle('shown', held > PUT_BAR_FROM && held < 1);
    if (held <= PUT_BAR_FROM) return;
    bar.querySelector<HTMLElement>('i')!.style.width = `${((held - PUT_BAR_FROM) / (1 - PUT_BAR_FROM)) * 100}%`;
    const stroke = `Let go now to ${back ? 'draw it back' : 'thrust it'} instead.`;
    const strokeLine = bar.querySelector<HTMLElement>('small')!;
    if (strokeLine.textContent !== stroke) strokeLine.textContent = stroke;
  }

  /** How far along holding H for the next hint is, from 0 to 1, or null. The bar goes once it is full, or H let go. */
  holding(held: number | null): void {
    this.hold.classList.toggle('shown', held !== null && held < 1);
    if (held === null) return;
    this.holdBar.style.width = `${held * 100}%`;
    const label = 'Keep holding H for the next hint';
    if (this.holdLabel.textContent !== label) this.holdLabel.textContent = label;
  }

  /**
   * The solution plays in place of the room: the room's reminders go, and a bar comes up to step back and on through it
   * (← and → too), pause it, play it again or go back.
   */
  showing(on: { play: () => void; backward: () => void; forward: () => void; again: () => void; back: () => void }): void {
    this.bar?.remove();
    this.bar = document.createElement('div');
    this.bar.className = 'show';
    this.bar.innerHTML = `<span><b>The solution.</b> Your room is paused.</span>
      <span class="place" data-place></span>
      <button data-backward title="Back a step (←)">◀</button><button data-play>Pause</button><button data-forward title="On a step (→)">▶</button>
      <button data-again>Again</button><button data-back>Back to the room</button>`;
    this.bar.querySelector('[data-play]')!.addEventListener('click', on.play);
    this.bar.querySelector('[data-backward]')!.addEventListener('click', on.backward);
    this.bar.querySelector('[data-forward]')!.addEventListener('click', on.forward);
    this.bar.querySelector('[data-again]')!.addEventListener('click', on.again);
    this.bar.querySelector('[data-back]')!.addEventListener('click', on.back);
    this.root.appendChild(this.bar);
    this.badge = document.createElement('div');
    this.badge.className = 'repeat';
    this.root.appendChild(this.badge);
    this.above();
  }

  /** The room is seen from above, or another camera, not through the eye: no crosshair, nor anything said under it. */
  above(on = true): void {
    this.root.classList.toggle('showing', on);
  }

  /**
   * For the solution's bar: whether it is playing, which step it is at (0 before the first, `of` + 1 once done) or going
   * back to, and whether it is at the start, with no step to go back to; and over a run of clicks on one part, how many
   * beside its handle (`badge`).
   */
  playing({ playing, place, atStart, badge }: {
    playing: boolean; place: { step: number; of: number; going: boolean }; atStart: boolean; badge: { text: string; x: number; y: number } | null;
  }): void {
    if (!this.bar) return;
    if (this.badge) {
      this.badge.classList.toggle('shown', !!badge);
      if (badge) {
        if (this.badge.textContent !== badge.text) this.badge.textContent = badge.text;
        this.badge.style.left = `${badge.x}px`;
        this.badge.style.top = `${badge.y}px`;
      }
    }
    const button = this.bar.querySelector('[data-play]')!;
    if (button.textContent !== (playing ? 'Pause' : 'Play')) button.textContent = playing ? 'Pause' : 'Play';
    const said = place.going ? `Back to ${place.step === 0 ? 'the start' : `step ${place.step}`}…`
      : place.step === 0 ? 'Start' : place.step > place.of ? 'Done' : `Step ${place.step} of ${place.of}`;
    const at = this.bar.querySelector('[data-place]')!;
    if (at.textContent !== said) at.textContent = said;
    this.bar.querySelector<HTMLButtonElement>('[data-backward]')!.disabled = atStart;
    this.bar.querySelector<HTMLButtonElement>('[data-forward]')!.disabled = place.step > place.of;
  }

  /** Back to the room from the solution. */
  shown(): void {
    this.bar?.remove();
    this.bar = null;
    this.badge?.remove();
    this.badge = null;
    this.root.classList.remove('showing');
  }

  private card(html: string, kind = ''): HTMLDivElement {
    this.veil?.remove();
    const veil = document.createElement('div');
    veil.className = `veil ${kind}`.trim();
    veil.innerHTML = `<div class="card">${html}</div>`;
    document.body.appendChild(veil);
    this.veil = veil;
    this.bindFeedback(veil);
    return veil;
  }

  /** How hard the person finds the room, from 1 to 5, and their notes on it, for us. */
  private feedbackHtml(question: string): string {
    const f = this.feedback;
    if (!f) return '';
    return `<div class="feedback">
      <div class="rating"><span>${question}</span>${[1, 2, 3, 4, 5].map((n) => `<button data-rate="${n}"${f.rating === n ? ' class="chosen"' : ''}>${n}</button>`).join('')}<small>1 easy, 5 hard</small></div>
      <textarea data-feedback rows="3" placeholder="Notes for us on this room: what you tried, what puzzled you, anything that seemed wrong">${esc(f.notes)}</textarea>
    </div>`;
  }

  private bindFeedback(veil: HTMLElement): void {
    const f = this.feedback;
    const notes = veil.querySelector<HTMLTextAreaElement>('[data-feedback]');
    if (!f || !notes) return;
    notes.addEventListener('input', () => f.write(notes.value));
    // Typing is not playing: the keys go to the notes, not to the controls.
    for (const type of ['keydown', 'keyup'] as const) notes.addEventListener(type, (e) => e.stopPropagation());
    veil.querySelectorAll<HTMLButtonElement>('[data-rate]').forEach((b, _, all) => b.addEventListener('click', () => {
      f.rate(Number(b.dataset.rate));
      all.forEach((x) => x.classList.toggle('chosen', x === b));
    }));
  }

  /** A person is about to play: how to start, and the controls along the bottom. */
  ready({ body = false }: { body?: boolean } = {}): void {
    this.begin = document.createElement('div');
    this.begin.className = 'begin';
    this.begin.textContent = body ? `${BODY_START} Click to start. Press ? for help.` : 'Click to start. Press ? for help.';
    this.root.appendChild(this.begin);
    const hint = document.createElement('div');
    hint.className = 'hint';
    const keys = [...HINT.slice(0, -1), ...(this.hints ? HINT_KEYS : []), ...(this.feedback ? NOTE_KEYS : []), ...HINT.slice(-1)];
    hint.innerHTML = keys.map(([keys, what]) => `<span>${keys.map((k) => `<kbd>${k}</kbd>`).join('')} ${what}</span>`).join('');
    this.root.appendChild(hint);
  }

  /** The person has started. */
  started(): void {
    this.begin?.remove();
    this.begin = null;
  }

  /**
   * The goal as the help and pause cards give it, or the line given in its place while it is hidden; in a tutorial room,
   * its lesson in the goal's place.
   */
  private goalHtml(desc: RoomDesc): string {
    return `<div class="goal">${esc(desc.lesson ?? (this.goalHidden ? GOAL_HIDDEN : desc.goal))}</div>`;
  }

  /** What each key and click does, with the goal (and the notes, when asked for). */
  help(desc: RoomDesc, onClose: () => void): void {
    // A pole's or hook's strokes, after the keys that make them, in a room that has one.
    const tools = desc.bodies.some((b) => b.tool);
    const helpRows = [...HELP.slice(0, -2), ...(this.hints ? HINT_HELP : []), ...(this.feedback ? [NOTE_HELP] : []), ...HELP.slice(-2)];
    const rows = helpRows.flatMap((row) => (tools && row[0] === 'Right-click or ⌥ Click' ? [row, TOOL_HELP]
      : desc.body && row[0] === 'W A S D' ? [row, BODY_HELP] : [row]));
    const veil = this.card(`
      <h1>Help</h1>
      ${this.goalHtml(desc)}
      ${desc.notes ? `<div class="notes">${esc(desc.notes)}</div>` : ''}
      <table class="keys">${rows.map(([key, what]) => `<tr><th>${esc(key)}</th><td>${esc(what)}</td></tr>`).join('')}</table>
      <p>While you carry a piece, a pale copy of it shows where it would land, red where it cannot go. The part a click
        will act on lights up.</p>
      <div class="actions"><button data-go>Back to the room</button></div>`);
    const go = veil.querySelector<HTMLButtonElement>('[data-go]')!;
    go.addEventListener('click', onClose);
    veil.addEventListener('click', (e) => { if (e.target === veil) onClose(); });
    go.focus();
  }

  /**
   * Ask before turning hints on, or before showing the solution, saying plainly what it costs. Cancel has the focus,
   * and Esc or a click beside the card cancels too.
   */
  confirm(kind: 'hints' | 'solution', onYes: () => void, onNo: () => void): void {
    const [title, text, yes] = kind === 'hints'
      ? ['Turn on hints?', 'You get a hint now. After that, hold H for each hint. Your results will show that you used hints.', 'Turn on hints']
      : ['Watch the solution?', 'It shows every step. Your results will show that you watched it.', 'Watch the solution'];
    const veil = this.card(`
      <h1>${title}</h1>
      <div class="notes">${text}</div>
      <div class="actions"><button class="quiet" data-no>Cancel</button><button data-yes>${yes}</button></div>`, 'ask');
    veil.querySelector('[data-yes]')!.addEventListener('click', onYes);
    const no = veil.querySelector<HTMLButtonElement>('[data-no]')!;
    no.addEventListener('click', onNo);
    veil.addEventListener('click', (e) => { if (e.target === veil) onNo(); });
    veil.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); onNo(); } });
    no.focus();
  }

  /** Whether a card asking to turn on hints or show the solution is up. */
  get confirming(): boolean {
    return this.veil?.classList.contains('ask') ?? false;
  }

  /** Whether the help card is up. */
  get helping(): boolean {
    return this.veil?.querySelector('table.keys') != null;
  }

  /**
   * Mid-room, the mouse let go: the goal again (or the line in its place), and the way back in; in a debug page, the
   * room's brief.
   */
  paused(desc: RoomDesc, onContinue: () => void): void {
    const next = this.nextHtml({ won: false });
    const veil = this.card(`
      <h1>Paused</h1>
      ${this.goalHtml(desc)}
      <div class="notes">The clock has stopped, and so has the room. Press ? for help.</div>
      ${this.feedbackHtml('How hard is it?')}
      <div class="actions">${allRooms({ giveUp: true, roomAddress: this.roomAddress, keep: this.keep })}<span class="ahead">${next.button}<button data-go>Continue</button></span></div>
      ${next.said}
      ${briefHtml(desc.id)}`);
    const go = veil.querySelector<HTMLButtonElement>('[data-go]')!;
    go.addEventListener('click', onContinue);
    // A click beside the card goes back in too, and so does Enter, the button having the focus.
    veil.addEventListener('click', (e) => { if (e.target === veil) onContinue(); });
    go.focus();
  }

  /** Offer Next room on the pause and solved cards, going where `nextInList` says when each comes up. */
  offerNext({ nextInList }: { nextInList: () => NextInList }): void {
    this.nextInList = nextInList;
  }

  /**
   * The way on to the room list's next room, by name, and under it what the list is narrowed to, if anything, since Next
   * keeps to it; after the last room, that this is the last. Mid-room it is quiet, beside the way back in.
   */
  private nextHtml({ won }: { won: boolean }): { button: string; said: string } {
    const { room, within } = this.nextInList();
    const list = within ? `the room list, narrowed to ${esc(within)}` : 'the room list';
    if (!room) return { button: '', said: `<small class="next">This is the last room in ${list}.</small>` };
    const name = `${esc(room.title)}${room.variant !== null && room.offered > 1 ? `, variant ${room.variant + 1}` : ''}`;
    const href = `?room=${encodeURIComponent(room.address)}${room.variant !== null ? `&v=${room.variant}` : ''}${this.keep}`;
    return {
      button: `<a class="button ${won ? 'won' : 'quiet'}" href="${href}">Next: ${name} &rarr;</a>`,
      said: within ? `<small class="next">Next keeps to ${list}.</small>` : '',
    };
  }

  /**
   * A note a person writes mid-room (N), at `at` on the room's clock, in a line over the bottom of the view, the keys
   * going to it rather than to the controls: Enter keeps it (`onKeep`, with what was written, or `onDrop` if nothing
   * was), and Esc drops it.
   */
  noting({ at, onKeep, onDrop }: { at: string; onKeep: (note: string) => void; onDrop: () => void }): void {
    this.noteBox?.remove();
    const box = document.createElement('div');
    box.className = 'quick-note';
    box.innerHTML = `<span>Note at ${esc(at)}</span><input data-quick-note maxlength="2000" placeholder="What you see or think. Enter keeps it, Esc drops it">`;
    this.root.appendChild(box);
    this.noteBox = box;
    const input = box.querySelector('input')!;
    const close = () => { box.remove(); if (this.noteBox === box) this.noteBox = null; };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      // Enter while an input method is still composing a word finishes the word, not the note.
      if (e.isComposing) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        const note = input.value.trim();
        close();
        if (note) onKeep(note); else onDrop();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close();
        onDrop();
      }
    });
    input.addEventListener('keyup', (e) => e.stopPropagation());
    input.focus();
  }

  /** Whether a note is being written mid-room. */
  get noteOpen(): boolean {
    return this.noteBox !== null;
  }

  /** Whether any card is up. */
  get carded(): boolean {
    return this.veil !== null;
  }

  /** Take down whichever card is up. */
  close(): void {
    this.veil?.remove();
    this.veil = null;
  }

  /**
   * The browser will not keep what is played: the room stops for good, under a card above every other, whose only way
   * on is back to the list, which says to send the results and clear them (see record.ts). Not on the website, which
   * keeps nothing of a visitor's play.
   */
  storageFull(): void {
    const veil = document.createElement('div');
    veil.className = 'veil full';
    veil.innerHTML = `<div class="card">
      <h1>Your results can't be saved</h1>
      <div class="notes">The browser's storage for this page is full, so nothing more you do here can be kept. Go back to
        the room list, download your results and email them to us, then press Clear before playing on.</div>
      <div class="actions"><a class="button leave" href="?full&from=${encodeURIComponent(this.roomAddress)}${this.keep}">&larr; All rooms</a></div>
    </div>`;
    document.body.appendChild(veil);
    veil.querySelector<HTMLElement>('a')!.focus();
  }

  /** The room is solved: the crosshair and the reminders fade, leaving the view to the celebration. */
  celebrate(): void {
    this.root.classList.add('won');
  }

  /** Off to the right, the robot celebrating on the left. It says what help they had, plainly. */
  solved(seconds: number, actions: number, help: Help): void {
    const m = Math.floor(seconds / 60), s = Math.floor(seconds % 60), had = helpSaid(help);
    const next = this.nextHtml({ won: true });
    // After the tutorial's last room, that the rooms from here on are puzzles.
    const done = this.tutorial && this.tutorial.lesson === this.tutorial.of
      ? '<div class="notes">That was the last tutorial room. The remaining rooms are puzzles.</div>' : '';
    const veil = this.card(`
      <h1>Solved</h1>
      <div class="goal">${actions} actions in ${m}:${String(s).padStart(2, '0')}${had ? `, ${had}` : ''}.</div>
      ${done}
      ${this.feedbackHtml('How hard was it?')}
      <div class="actions">${allRooms({ giveUp: false, roomAddress: this.roomAddress, keep: this.keep })}${next.button}</div>
      ${next.said}`, 'won');
    // In a tutorial room Next has the focus, so that Enter goes straight on.
    if (this.tutorial) veil.querySelector<HTMLElement>('a.button.won')?.focus();
  }
}
