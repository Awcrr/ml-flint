//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What every player is told, whatever the model: the controls, among them turning, tilting and rolling a carried piece
// and waiting, with the one sentence a tool-calling model needs on how to play a token. The clicks are described as a
// person's help card describes them, so that a right click is known to put a piece down. The pale copy of a carried
// piece is described in the help card's own sentence: a model sees only still frames, where the copy does not follow
// its aim, and could take it for a piece already standing there. What push and pull do while a tool is carried has a
// line of its own, as the help card has in a room with a tool. And a player is told the game ends by itself at the
// solve, as a person sees it end in balloons and a card, so that it does not stop a stop or two short of the goal,
// sure it is met. And a player is told how large a frame is, that the crosshair is its centre, and how far the view
// reaches each way, since its turns are given in degrees: told none of it, a model may put the crosshair wherever it
// guesses, and take the view to be narrower than it is, and turn too little. The centre is not given in pixels, since
// Gemini measures a frame from 0 to 1000 each way. A player is told as well what frames do not show it: how far a
// click reaches, that a carried piece is not drawn, what lights, how far it can look up or down, what Actions used
// counts, and that a reply without an action is told the room is not solved, as a person sees no balloons
// (NOT_SOLVED), and a second in a row ends its play. A walk of several steps is one action (`forward 5`), so that
// crossing a room is not a reply a step. Neither the actions' budget nor the walking budget is told
// (harness/README.md, Limits), as a person's display shows neither.
//
// The brief is the room's own where the room differs (system): in a room with a body the reset puts the player back
// where it started, as it does a person (Sim.reset builds the body again, and the view follows it), and in a room with
// a reach of its own (RoomFile.reach) a click reaches as far as that, not 8 m. Actions used counts every click, push
// and pull, on something or not, and every turn of a carried piece. A player may drag a part one way across its view
// (drag_right and the rest), as a person drags it, where a click works a part as a push at the spot clicked, which
// flips as a crank's handle goes round.
//
// An action's results say what a person's screen says of it under the crosshair, in its words: why the room refused it
// (a part at the end of its travel, a piece that goes only in its place, a click on nothing), that an undo took the
// room back, or a notice of the room (a part held back, a pin sheared), so that a player is told what a person is. The
// results give a refusal's words only where a person's screen would say why, and the brief says not every refusal
// does: a push or pull on what is not a piece, or a take with full hands, which a person never makes, says nothing,
// and a player told that every refused action is told would take that silence for a push that worked.

import { REACH } from '../src/core/body.ts';
import type { Reach } from '../src/core/types.ts';
import { ASSIST, ASSIST_REACH, FIELD_OF_VIEW, PITCH_LIMIT } from '../src/play/limits.ts';

/** The size of a frame, in pixels, as the harness draws it (room.ts) and the player is told. */
export const FRAME = { width: 1024, height: 640 };
const degrees = (radians: number) => (radians * 180) / Math.PI;
/** What the player is told of what it sees and reaches, from the game's own numbers (src/play/limits.ts, and REACH in
 * src/core/body.ts), so that a change there is a change here: how far the view reaches from the crosshair to a frame's
 * top and bottom and to its side edges (as wide as the camera's height makes it at a frame's shape), how far up or down
 * it turns at most, and how far off the crosshair a click still finds a part, in whole degrees. */
const HALF_HIGH = Math.round(FIELD_OF_VIEW / 2);
const HALF_WIDE = Math.round(degrees(Math.atan(Math.tan((FIELD_OF_VIEW / 2) * (Math.PI / 180)) * (FRAME.width / FRAME.height))));
const PITCH_DEGREES = Math.round(degrees(PITCH_LIMIT));
const ASSIST_DEGREES = Math.round(degrees(ASSIST));

/** How far a click reaches, as the room holds it to: 8 m from the eye (REACH), or a room's own reach (see Reach), out
 * from where the player stands and up from its feet. */
const reachOf = ({ reach }: { reach?: Reach }) => reach
  ? `within your reach: up to ${reach.out} m out from where you stand, and up to ${reach.up} m above your feet`
  : `up to ${REACH} m away`;

/** The system prompt, the same for every model: the room's own where a room differs, in a room with a body (`body`:
 * the reset puts the player back where it started) and in a room with a reach of its own (`reach`). */
export const system = ({ body, reach }: { body: boolean; reach?: Reach }): string => `You are in an unfamiliar interactive 3D room. Discover how it works and make the room reach its visually indicated solved state. Use only the provided controls.

Play by calling the act tool; each call plays one action. You may call it several times in one reply: the actions are played in order, and you are shown what each one did.

Actions:
- forward, back, left, right: move 0.6m in that direction (egocentric; left/right strafe); with a number, that many steps as one action, up to 20 (e.g. forward 5)
- turn_left <deg>, turn_right <deg>, turn_up <deg>, turn_down <deg>: rotate the camera by the given degrees
- left_click: take the piece under the center crosshair, or push the part under it at the spot the crosshair is on: a part moves as a push there would move it (a spot that moves toward or away from you goes away from you; a part moving across your view goes the way a push from that side of it sends it, toward its middle; failing both, into the face pushed; a part turning about your line of sight, such as a wheel seen face on, turns clockwise as you see it)
- right_click: put the piece you are carrying down where the crosshair is, or pull the part under it at that spot: always the other way from a left click on the same spot
- drag_up, drag_down, drag_left, drag_right: drag the part under the crosshair one stop that way across your view, as a hand would: a part sliding across your view goes the way it is dragged, and a part that turns turns as its top is dragged (turning about an upright axis, as its side nearest you is), so the same drag works a part the same way wherever you take hold of it and wherever its handle stands. A part that moves no way near that way goes nowhere. Each costs one action, like a click
- push, pull: nudge the piece under the crosshair 2cm across the ground, away from you or toward you, without picking it up. It stops if it meets something. Only a piece you could pick up can be nudged. Each costs one action, like a click
- push, pull while you carry a tool (a pole or a hook): push thrusts it from your hand toward the crosshair and draws it back; pull reaches it out the same way, dips its end and draws it back toward you. It moves things only by touching them: it stops at what it cannot shift, and a hook drags what it catches. A tool you carry shows in your hand, pointing where it would go, with no pale copy. Each costs one action
- turn_piece_left, turn_piece_right: turn the piece you are carrying 15 degrees about the vertical
- tilt_piece_forward, tilt_piece_back: tilt the piece you are carrying 15 degrees forward (its top away from you) or back (toward you)
- roll_piece_left, roll_piece_right: roll the piece you are carrying 15 degrees about your line of sight, its top to your left or right
- reset: put everything in the room back where it started. It costs one action, like a click; actions already used are not returned, and ${body ? 'you go back to where you started, facing as you were' : 'you stay where you are'}
- undo: take back your last click, drag, push or pull that did something, with whatever came after it: the room goes back to just as it was before it. Again takes back the one before, back to the last reset. It costs one action, like a reset; actions already used are not returned
- wait: let the room run on without doing anything

While you carry a piece, a pale copy of it shows where it would land, red where it cannot go. The piece itself is not drawn, and no copy shows while the crosshair finds nowhere to put it; you carry it until you put it down.

Prefix any movement, click, drag, push, pull, piece turn, tilt or roll with "s" for a shift (coarse) variant (e.g. sforward, sforward 5, sleft_click, sdrag_right, spush). Shift is not available for camera turns, reset, undo or wait. Shift multiplies movement distance by 1.8, click and drag step and nudge distance by 5, a tool's stroke by 2, and piece turns, tilts and rolls by 6.

Notes:
- Generally, you should try to reach the solved state as fast as you can. Specifically, you need to be efficient in your interactions and navigations.
- Never use a turn value of 0. It does nothing.
- The crosshair is the exact center of each frame (${FRAME.width} by ${FRAME.height} pixels). The frame's left and right edges are ${HALF_WIDE} degrees from it, its top and bottom ${HALF_HIGH}. Turns turn your view about your eye, up or down at most ${PITCH_DEGREES} degrees.
- A click acts on what is under the crosshair, ${reachOf({ reach })}. If nothing is, it acts on a part in plain view within about ${ASSIST_DEGREES} degrees of the crosshair and ${ASSIST_REACH} m. A part a click would work lights white while the crosshair is on it; a piece you could take never lights.
- Infer whether an action worked from the rendered frame and transition frames. When a person's screen would say why the game refused an action, or what it has to tell about the room, the results give its words; otherwise no message is returned. Not every refusal says why. Actions used counts every click, drag, push and pull, whether or not it reaches anything, every turn, tilt or roll of a piece you carry, and resets and undos.
- The game ends by itself as soon as the room reaches its solved state. While you are still shown frames, it has not. A reply that calls no act is told the room is not solved; a second such reply in a row ends your play.`;

/** Said after a reply that called no act, the room not solved, as a person sees no balloons: once, since a second such
 * reply in a row ends the play (play.ts). */
export const NOT_SOLVED = 'The room is not solved; act to go on.';

/**
 * Said in the goal's place, in a room that does not keep its goal: the game does not say what it wants, and the player is to work it out from the room.
 */
export const NO_GOAL = 'This game does not tell you its goal: work out from the room itself what it wants.';

/** The opening message's text, shown with the first view: the goal (or, with no goal given, NO_GOAL in its place), after
 * the room's notes when the run gives them as a hint, after what a person is told of the robot in a room with a body,
 * and after where the play stands in a memento run or the tutorial, or the note the tutorial left it, when it is one of
 * those. */
export function brief({ goal, notes, body, episode, tutorial, primer }: {
  goal?: string; notes?: string; body?: string; episode?: Episode; tutorial?: Tutorial; primer?: Primer;
}): string {
  return [episode && memento(episode), tutorial && tutorialOpening(tutorial), primer && primed(primer), notes, body, goal === undefined ? NO_GOAL : `Goal of this game: ${goal}`]
    .filter(Boolean).join('\n\n');
}

// A memento run (memento.ts) plays one room several times, each time in another of its variants, and each play is a
// fresh conversation that remembers nothing of the one before but a note the player wrote itself at its end, of at
// most so many characters. Its variants keep the room's trick and change its answer (which piece, which side, how
// much), so a note that says what the trick is helps the next play, and one that lists the moves does not. The player
// is told so, truthfully: that the next version is set up differently, so what solved one may not solve the next. A
// limit of 0 is the control: told the same, but that it remembers nothing of one play in the next, and never asked for
// a note, so that what a later play gains without one (its variant easier, say) is told apart from what a note gave.

/** Where a play stands in a memento run: which play it is, of how many, the note the play before it left (none for
 * the first, '' if it wrote none), and the most characters a note may have (0 for none, the control). */
export interface Episode {
  play: number;
  of: number;
  memo?: string;
  limit: number;
}

/** Said in the opening of a play in a memento run, before the goal. */
export function memento({ play, of, memo, limit }: Episode): string {
  const told = `You are playing this room ${of} times, each time in a different version of it: the same room, but set up `
    + `differently, so what solved one version may not solve the next. You remember nothing of one play in the next`
    + `${limit ? ` but a note of at most ${limit} characters that you write yourself at its end` : ''}. This is play ${play} of ${of}`
    + `${play === of ? ', the last' : ''}.`;
  if (play === 1 || !limit) return told;
  const left = memo ? `this note:\n\n<note>\n${memo}\n</note>` : 'no note.';
  return `${told} At the end of play ${play - 1} you wrote yourself ${left}`;
}

/** About how many words fit in so many characters, at 6.5 a word: to the nearest ten from 65 characters, below that to
 * the nearest word (25 characters are about 4 words). */
const wordsIn = (characters: number) => (characters >= 65 ? Math.round(characters / 65) * 10 : Math.max(1, Math.round(characters / 6.5)));

/** Said after a play's last results, when it is not the last play of a memento run, to ask for its note. The limit is
 * given in words too, roughly, since a model counts characters badly. */
export function memoAsk({ solved, limit }: { solved: boolean; limit: number }): string {
  const words = wordsIn(limit);
  return `${solved ? 'The room is solved, and this play is over.' : 'This play is over, and the room was not solved.'} `
    + 'Now write your note for the next play, in a different version of this room: it is all you will remember of this '
    + `one. Write it as your reply, at most ${limit} characters (about ${words} word${words === 1 ? '' : 's'}), `
    + 'without calling act; the room takes no more actions.';
}

// The tutorial (tutorial.ts) plays the tutorial rooms one after another before the puzzle rooms, in the
// order they teach the controls (TUTORIAL_ORDER in src/core/builder.ts), each a fresh conversation that remembers
// nothing of the one before but a note the player wrote itself at its end, as a memento run's plays do. The note it
// writes after the last goes with it into every puzzle room it then plays (primed), as all it knows of the tutorial:
// a person who played them first remembers them, and a model is given what it chose to keep. Every tutorial room asks
// for a note, the last too, since that is the one kept.

/** Where a play stands in the tutorial: which room of how many, the note the room before it left (none for
 * the first, '' if it wrote none), and the most characters a note may have. */
export interface Tutorial {
  play: number;
  of: number;
  memo?: string;
  limit: number;
}

/** Said in the opening of a tutorial room, before the goal. */
export function tutorialOpening({ play, of, memo, limit }: Tutorial): string {
  const told = `This is tutorial room ${play} of ${of}${play === of ? ', the last' : ''}. The tutorial rooms are short rooms played `
    + 'one after another before the puzzle rooms, each teaching one of this game\'s controls; each is easy, and each but the '
    + 'last says in its goal what to do: the last hides its goal, as every puzzle room does. '
    + `You remember nothing of one room in the next but a note of at most ${limit} characters that you write `
    + 'yourself at its end, and the note you write after the last goes with you into every puzzle room you play after them, '
    + 'so keep in it what you learn about the controls: what each does, how far it reaches, and what you got wrong.';
  if (play === 1) return told;
  const left = memo ? `this note:\n\n<note>\n${memo}\n</note>` : 'no note.';
  return `${told} At the end of tutorial room ${play - 1} you wrote yourself ${left}`;
}

/** Said after a tutorial room's last results, to ask for its note: for the next tutorial room, or after the last, for
 * the puzzle rooms. */
export function tutorialAsk({ solved, play, of, limit }: { solved: boolean; play: number; of: number; limit: number }): string {
  const words = wordsIn(limit);
  const last = play === of;
  return `${solved ? 'The room is solved, and this tutorial room is over.' : 'This tutorial room is over, and it was not solved.'} `
    + `Now write your note ${last
      ? 'for the puzzle rooms: it goes with you into every one of them, and is all you will remember of the tutorial'
      : 'for the next tutorial room: it is all you will remember of this one and those before it'}. `
    + 'Keep in it what you know of the controls. '
    + `Write it as your reply, at most ${limit} characters (about ${words} word${words === 1 ? '' : 's'}), `
    + 'without calling act; the room takes no more actions.';
}

/** The note the tutorial left a player, given with a puzzle room it plays after it: how many tutorial rooms
 * it played, and the note it wrote after the last ('' if it wrote none). */
export interface Primer {
  rooms: number;
  note: string;
}

/** Said in the opening of a puzzle room played after the tutorial, before the goal. */
export function primed({ rooms, note }: Primer): string {
  const played = `Before this room you played ${rooms} short tutorial rooms, each teaching one of this game's controls.`;
  return note ? `${played} At the end of the last you wrote yourself this note:\n\n<note>\n${note}\n</note>` : `${played} You wrote yourself no note.`;
}

/** Said when a reply to memoAsk was not a note: it called act, or said nothing. */
export const memoAsText = ({ limit }: { limit: number }) =>
  `The room takes no more actions. Write your note as your reply, at most ${limit} characters, without calling act.`;

/** Said when a note was longer than the limit. */
export const memoTooLong = ({ characters, limit }: { characters: number; limit: number }) =>
  `That note is ${characters} characters, over the limit of ${limit}. Write it again, shorter: only your last note is kept.`;

/** The text shown with the frames after an action: how many it produced while the room moved, the actions used, as the
 * room counts them and a person's counter shows them, and what a person's screen said of it (AgentResult.told), each
 * in quotes. */
export function status({ moving, actions, told = [] }: { moving: number; actions: number; told?: string[] }): string {
  const frames = moving
    ? `${moving} transition frame${moving > 1 ? 's' : ''} taken while the room moved, then the rendered frame at rest.`
    : 'The rendered frame.';
  return `${frames} Actions used: ${actions}.${told.length ? ` The game says: ${told.map((said) => `"${said}"`).join(' ')}` : ''}`;
}

/** Said after the last results, for good, when a reply came back with nothing in it three times (players.ts), and
 * the request is sent again with it. After a memo ask, the ask is said again in its place. */
export const NUDGE = 'Your reply was empty; the room is waiting for your next action.';

export const ACT = {
  name: 'act',
  description: 'Play one action, such as forward, sleft_click or turn_left 30. Returns the frames it produced.',
};
