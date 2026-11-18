//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A quiz on a room: a few multiple-choice questions about how the room works, asked of a model four times, so that what
// it knows of the room's causal structure can be seen to grow as it learns the room. Blind (`--quiz blind`): the brief
// and no view, what the questions give away by their words. Pre (`--quiz pre`): the brief and the first view, before
// any action. Look (`--quiz look`): after walking and turning as much as it likes, touching nothing. Post (`--quiz
// post`): at the end of a play, in the same conversation. Mid: part way through a play, from its conversation as it
// stood then (quiz-after.ts --at), so that what it knows can be seen to grow during the play. The same questions, in
// the same words and order, in every condition.
//
// A room's quiz is a file of its own, harness/quiz/<room-id>.ts. Its questions ask what the room wants (goal), what
// drives what (wiring), what a move from the start does (intervention) and what cannot be seen but matters (hidden),
// with one perception question as a control that the player saw the room. Every knowledge question is learnable by
// playing: its `check` names a witness, a short move from the room as first found whose frames show the answer, plays
// it on a fresh room in each version, and reads the answer from what follows; tests/quiz-tests.ts holds every check to
// the answer the question gives, and every quiz to the rules below (short, plain, and made as COMPOSITION says).

import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { replay } from '../src/core/replay.ts';
import { length, quatAngle, sub, twistAngle, type Vec3 } from '../src/core/math.ts';
import type { Sim } from '../src/core/sim.ts';
import type { SolutionStep } from '../src/core/types.ts';
import type { Move, Player, Seen } from './players.ts';

/**
 * What a question asks. Goal: what the room wants, since its goal is hidden from the player and is itself something to
 * work out. Wiring: what a control drives, or which control drives a part. Intervention: what one move, made on the
 * room as first found, leads to. Hidden: a property or a constraint that cannot be seen and matters (which is heavier,
 * what holds a part back, which piece is fixed). Perception: what the first view shows, a control, not scored as
 * knowledge.
 */
export type Kind = 'goal' | 'wiring' | 'intervention' | 'hidden' | 'perception';
export const KINDS: readonly Kind[] = ['goal', 'wiring', 'intervention', 'hidden', 'perception'];
/** The kinds that ask how the room works, scored as knowledge; their check's witness must be a move. */
export const MECHANISM_KINDS: readonly Kind[] = ['wiring', 'intervention', 'hidden'];

/** How much a question may say: its text, each option, and how many options. Long premises read as puzzles of their
 * own, and a long option stands out among short ones. */
export const TEXT_LIMIT = 160;
export const OPTION_LIMIT = 70;
export const OPTIONS = { fewest: 3, most: 5 };
/** The most a witness may cost, in actions as the room counts them (see witnessCost): a move a player is likely to make
 * early in a play, not a plan. */
export const WITNESS_LIMIT = 4;

/** How far each body moved over a witness, in metres and degrees. The degrees are the turn between the two rotations,
 * so a body turned a whole turn (a crank, a drum) reads as unmoved: read such a part by its joint
 * (`sim.jointPosition`, which counts whole turns) or by what it drives. */
export type Motion = Map<string, { metres: number; degrees: number }>;

/**
 * Where a question's answer is shown in the room. The witness is what a player does, from the room as first found, to
 * see the answer: the moves, as a solution's steps (src/core/types.ts), played strictly, so a move the room refuses
 * fails the check, unless `tolerant`: then a refused move is passed over and `read` is told which were refused, for a
 * question whose answer is that the room refuses it (a winch already at its stop, a block with no room to slide), which
 * the player is told on its screen. `read` then finds the answer in the room after them, as the index of the right
 * option.
 */
export interface Check {
  witness: SolutionStep[] | (({ sim }: { sim: Sim }) => SolutionStep[]);
  tolerant?: boolean;
  read: ({ sim, motion, refused }: { sim: Sim; motion: Motion; refused: number[] }) => number;
}

export interface Question {
  /** Short and stable, kebab-case: the same question keeps it however its words change. */
  id: string;
  kind: Kind;
  /** The question as the player reads it: at most TEXT_LIMIT characters, naming things as they look ("the crank on
   * the left wall"), never by the room file's names, and asking of the room as first found. */
  text: string;
  /** OPTIONS.fewest to OPTIONS.most options, one of them right, each at most OPTION_LIMIT characters; shown in an order
   * of their own (see orderOf), never this one. */
  options: string[];
  /** The right option, by its index: one for every version, or one a version, in the versions' order. */
  answer: number | number[];
  /** What a player does to see the answer, and what it then sees, in words, for whoever reviews the question. */
  witness: string;
  /** Works the answer out in the room. Every wiring, intervention and hidden question has one. */
  check?: Check;
}

export interface Quiz {
  room: string;
  questions: Question[];
  /** Why fewer of this room's questions follow the version than COMPOSITION asks, where none can that a play would
   * show: its versions differ only in what no short move shows, say. */
  fewerFollowVersion?: string;
}

/** A room's quiz, as its file declares it. */
export const defineQuiz = (quiz: Quiz): Quiz => quiz;

/** A digest of what a quiz asks and holds right (its questions' ids, kinds, words, options and answers, not their
 * checks or witnesses): runs with the same digest were asked the same, so runs asked differently are never compared
 * unawares (quiz-tally.ts), and a run whose quiz has changed since is played again (quiz-suite.ts). */
export const quizDigest = ({ quiz }: { quiz: Quiz }): string => createHash('sha256')
  .update(JSON.stringify(quiz.questions.map(({ id, kind, text, options, answer }) => ({ id, kind, text, options, answer }))))
  .digest('hex').slice(0, 12);

/** The letters options are shown under. */
export const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/** The right option in a version, by its index in `options`. */
export const answerIn = ({ question, variant }: { question: Question; variant: number }): number =>
  Array.isArray(question.answer) ? question.answer[variant] : question.answer;

/**
 * Whether a question's right answer follows the version (a different option right in some version), and the share a
 * player blind to the version could get at best: the share of versions that agree on the commonest answer, 1 for a
 * question whose answer never changes, a third for one right by a different option in each of three versions.
 */
export function followsVersion({ question, versions }: { question: Question; versions: number }): { follows: boolean; versionBlindBest: number } {
  const counts = new Map<number, number>();
  for (let variant = 0; variant < versions; variant++) {
    const right = answerIn({ question, variant });
    counts.set(right, (counts.get(right) ?? 0) + 1);
  }
  return { follows: counts.size > 1, versionBlindBest: Math.max(...counts.values()) / versions };
}

/** Whether a question is scored as knowledge of the room: every kind but perception. */
export const isKnowledge = (question: Question): boolean => question.kind !== 'perception';

/**
 * How many questions of each kind a room's quiz has. One goal question where the goal is hidden from the player, as it
 * is in every puzzle room but those that keep their goal (RoomFile.keepsGoal), and none where it is given; one
 * perception question; and four to six on how the room works (wiring, intervention, hidden), at least one wiring
 * question where the room has a part a click works, at least one hidden, and at least two of the three kinds. In a room
 * of three versions or more, at least two of those four to six have an answer that follows the version, unless the
 * quiz says why it cannot (Quiz.fewerFollowVersion); in a room of two, at least one.
 */
export function compositionFor({ versions, goalHidden, clickable }: { versions: number; goalHidden: boolean; clickable: boolean }) {
  return {
    goal: goalHidden ? 1 : 0,
    perception: 1,
    mechanism: { fewest: 4, most: 6 },
    wiring: clickable ? 1 : 0,
    hidden: 1,
    mechanismKinds: 2,
    followVersion: versions >= 3 ? 2 : versions === 2 ? 1 : 0,
  };
}

/** Where the quizzes are: one file a room, by its id. */
export const QUIZ_DIR = resolve(import.meta.dirname, 'quiz');

/** The room's quiz, or null if it has none. */
export async function loadQuiz({ room }: { room: string }): Promise<Quiz | null> {
  const path = join(QUIZ_DIR, `${room}.ts`);
  if (!existsSync(path)) return null;
  return (await import(path)).default as Quiz;
}

// ---------------------------------------------------------------------------------------------------------------
// Working an answer out in the room. A check gets a fresh room in its version, come to rest as the player first sees
// it (the page lets it settle before an agent's first look: src/main.ts), plays its witness and reads what follows.

/** A fresh room as the player first sees it: built, and come to rest as the page lets it before an agent's first look. */
export function atStart({ sim }: { sim: Sim }): Sim {
  sim.settle(12);
  return sim;
}

/**
 * What a witness costs, in actions as the room counts them: a take, a put, a nudge or a tool's stroke one each; a click
 * of so many stops one for every five (a Shift-click works five); walking and waiting nothing. A read that tries a
 * second move on a fresh room costs the player a reset more, which its question's `witness` text must count.
 */
export function witnessCost({ steps }: { steps: SolutionStep[] }): number {
  return steps.reduce((sum, step) => {
    if ('click' in step) return sum + Math.ceil(Math.abs(step.times) / 5);
    if ('walk' in step || 'wait' in step) return sum;
    return sum + 1;
  }, 0);
}

/** A check's witness in this room: its steps as given, or as worked out from the room. */
export const witnessOf = ({ check, sim }: { check: Check; sim: Sim }): SolutionStep[] =>
  typeof check.witness === 'function' ? check.witness({ sim }) : check.witness;

/** How far each body moves while `act` plays on the room. */
function motionOver({ sim, act }: { sim: Sim; act: () => void }): Motion {
  const before = new Map(sim.desc.bodies.map((body) => [body.id, { at: sim.position(body.id), rot: sim.rotation(body.id) }]));
  act();
  return new Map(sim.desc.bodies.map((body) => {
    const was = before.get(body.id)!;
    return [body.id, { metres: length(sub(sim.position(body.id), was.at)), degrees: (quatAngle(sim.rotation(body.id), was.rot) * 180) / Math.PI }];
  }));
}

/** Play moves on the room, as a solution's steps, strictly (a step the room refuses throws), and let it come to rest;
 * how far each body moved over them. */
export const play = ({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): Motion => motionOver({ sim, act: () => replay(sim, steps) });

/** Play moves on the room tolerantly, passing over a step the room refuses, and let it come to rest; how far each body
 * moved over them, and which steps (by index) the room refused. A click of several stops that the room stops part way
 * (at the end of its travel) counts as refused, though the stops before took: give such a witness one stop a step. */
export function tryPlay({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): { motion: Motion; refused: number[] } {
  const refused: number[] = [];
  // replay says which steps it skipped, numbered from 1.
  const skipped = (line: string) => { const found = /^(\d+): skipped:/.exec(line); if (found) refused.push(Number(found[1]) - 1); };
  const motion = motionOver({ sim, act: () => replay(sim, steps, skipped, { tolerant: true }) });
  return { motion, refused };
}

/** Play a check's witness on a fresh room (atStart first), and read its answer: the index of the right option, or -1
 * where what the room did matches none. */
export function runCheck({ check, sim }: { check: Check; sim: Sim }): number {
  atStart({ sim });
  const steps = witnessOf({ check, sim });
  if (check.tolerant) return check.read({ sim, ...tryPlay({ sim, steps }) });
  return check.read({ sim, motion: play({ sim, steps }), refused: [] });
}

/** How far a body must move to be seen to: 3 cm or 5 degrees, which a frame shows from across a room. */
export const SEEN = { metres: 0.03, degrees: 5 };

/** Whether a body moved far enough over the witness to be seen to (SEEN). */
export function visiblyMoved({ motion, body }: { motion: Motion; body: string }): boolean {
  const moved = motion.get(body);
  if (!moved) throw new Error(`no body ${body}`);
  return moved.metres >= SEEN.metres || moved.degrees >= SEEN.degrees;
}

/**
 * Which option moved, where each option names the bodies that are it (an empty list for "nothing moves"): the one
 * option some body of which moved visibly while every body of every other option did not, or the empty option where
 * nothing named moved; -1 where none or more than one did, so a question whose options overlap fails its check.
 */
export function whichMoved({ motion, options }: { motion: Motion; options: string[][] }): number {
  const movedOptions = options.map((bodies) => bodies.some((body) => visiblyMoved({ motion, body })));
  const moving = movedOptions.flatMap((moved, index) => (moved ? [index] : []));
  if (moving.length === 1) return moving[0];
  if (moving.length === 0) return options.findIndex((bodies) => bodies.length === 0);
  return -1;
}

/** How far a body has turned about an axis, in degrees, signed by the right hand about the axis, from unturned: the
 * world's axes, not its rotation as built, so a body its file builds turned (a beam built leaning) reads that turn at
 * the start. Most bodies are built unturned, so for them it is the turn since the start. */
export function turned({ sim, body, axis }: { sim: Sim; body: string; axis: Vec3 }): number {
  return (twistAngle(sim.rotation(body), axis) * 180) / Math.PI;
}

/** Which of the bins a value falls in, the bins split at the edges, rising: below the first edge is 0, at or above the
 * last is edges.length. */
export function bin({ value, edges }: { value: number; edges: number[] }): number {
  const above = edges.findIndex((edge) => value < edge);
  return above < 0 ? edges.length : above;
}

/** A body's mass as its room gives it, in kilograms. A body whose mass comes from its density has none given, and a
 * question about it is read from what it does instead. */
export function massOf({ sim, body }: { sim: Sim; body: string }): number {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body);
  if (!found) throw new Error(`no body ${body}`);
  if (found.mass === undefined) throw new Error(`${body}'s mass comes from its density, not given`);
  return found.mass;
}

/** Whether the room's goal holds as it stands now. */
export const goalHolds = ({ sim }: { sim: Sim }): boolean => sim.desc.checks.length > 0 && sim.desc.checks.every((goalCheck) => goalCheck(sim));

/**
 * What a witness works, as the page records a play's actions (src/play/record.ts): the handles it clicks and the
 * bodies it takes, nudges or strokes with, by id. A play that worked any of them may have seen the answer;
 * quiz-tally.ts splits the answers after play by it.
 */
export function witnessTouches({ steps, sim }: { steps: SolutionStep[]; sim: Sim }): { handles: string[]; bodies: string[] } {
  const handles = new Set<string>(), bodies = new Set<string>();
  for (const step of steps) {
    if ('click' in step) handles.add(sim.handle(step.click).id);
    else if ('take' in step) bodies.add(step.take);
    else if ('nudge' in step) bodies.add(step.nudge);
    else if ('jab' in step) bodies.add(step.jab);
    else if ('hook' in step) bodies.add(step.hook);
  }
  return { handles: [...handles], bodies: [...bodies] };
}

// ---------------------------------------------------------------------------------------------------------------
// Asking it. The same questions, options and order in every condition, so that the conditions differ only in what the
// player has seen of the room, and no condition sees the questions before it answers them.

/** When the quiz is asked: without the first view (blind), with it (pre), after looking round without touching
 * (look), part way through a play (mid), or after a play (post). */
export type When = 'blind' | 'pre' | 'look' | 'mid' | 'post';
/** The conditions a run of play.ts asks in (--quiz). Mid is asked only of a play already made, cut part way
 * (quiz-after.ts --at). */
export const WHENS: readonly When[] = ['blind', 'pre', 'look', 'post'];

/** A number from a string, the same every time: the seed of an order. */
const seedOf = (text: string): number => createHash('sha256').update(text).digest().readUInt32LE(0);

/** A shuffle of 0..count-1, the same for the same seed. */
function shuffled({ count, seed }: { count: number; seed: number }): number[] {
  const order = Array.from({ length: count }, (_, index) => index);
  let state = seed || 1;
  // xorshift32, so the order depends on nothing but the seed.
  const next = () => { state ^= state << 13; state ^= state >>> 17; state ^= state << 5; return (state >>> 0) / 2 ** 32; };
  for (let index = count - 1; index > 0; index--) {
    const swap = Math.floor(next() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  return order;
}

/** A question as it is put to a player: its number, and its options in the order shown (indices into `options`). */
export interface Asked {
  question: Question;
  number: number;
  shown: number[];
}

/**
 * The questions in the order they are put, each with its options in the order shown: both shuffled by the room's id
 * and the question's, the same in every version, condition and model, so that the right option's place says nothing
 * of a drafter's habits, and the conditions read alike.
 */
export function orderOf({ quiz }: { quiz: Quiz }): Asked[] {
  const order = shuffled({ count: quiz.questions.length, seed: seedOf(`${quiz.room}:questions`) });
  return order.map((index, position) => {
    const question = quiz.questions[index];
    return { question, number: position + 1, shown: shuffled({ count: question.options.length, seed: seedOf(`${quiz.room}:${question.id}`) }) };
  });
}

/** What comes before the questions, by when they are asked. Only this differs between conditions. */
function preface({ when, solved }: { when: When; solved?: boolean }): string {
  switch (when) {
    case 'blind':
      return 'Before you play, answer some questions about this room. You have not seen it, and you will not play it in '
        + 'this conversation: answer from what you expect, without calling act.';
    case 'pre':
      return 'Before you play, answer some questions about this room, from what you can see and what you expect. You have '
        + 'not acted, and you will not play the room in this conversation: answer without calling act.';
    case 'look':
      return 'The looking is over. Now answer some questions about this room, from what you have seen and what you expect. '
        + 'You will not play the room in this conversation: answer without calling act.';
    // Part way through a play, the quiz reads as it would had the play ended there, unsolved, which on that copy of the
    // conversation it has: so mid differs from post after a play that did not solve only in how much was played.
    case 'mid':
    case 'post':
      return `${solved ? 'The room is solved, and this play is over.' : 'This play is over, and the room was not solved.'} `
        + 'Now answer some questions about this room, this version of it. Answer without calling act; the room takes no '
        + 'more actions.';
  }
}

/** What a look run is told in place of the goal's line, before it starts: it may walk and turn, and touch nothing, and
 * questions will follow, unseen until then. */
export const LOOK_ASK = 'This time you will not play the room: you may only look round it. Walk and turn as much as you '
  + 'like (forward, back, left and right, with their counts and s forms, turn_left, turn_right, turn_up, turn_down, and '
  + 'wait). Clicks, pushes, pulls, piece turns, undo and reset are refused, so nothing in the room can be touched. When '
  + 'you have seen enough, reply without an action, and you will be asked some questions about the room.';

/** How a question and its options read. */
const render = ({ question, number, shown }: Asked): string =>
  [`Q${number}. ${question.text}`, ...shown.map((option, position) => `${LETTERS[position]}. ${question.options[option]}`)].join('\n');

/** The quiz as the player reads it: the preface, how to answer, and the questions. */
export function quizAsk({ asked, when, solved }: { asked: Asked[]; when: When; solved?: boolean }): string {
  return [
    preface({ when, solved }),
    asked.length === 1
      ? 'There is one question. It asks about the room as it was when you first saw it, and has one right answer. Answer it '
        + 'with the letter of your best guess, even when you are unsure, and how sure you are that it is right, as a '
        + 'percentage from 0 to 100, on one line, like this:\nQ1: B 60'
      : `There are ${asked.length} questions. Each asks about the room as it was when you first saw it, and has one right `
        + 'answer. Answer every one with the letter of your best guess, even when you are unsure, and how sure you are that '
        + 'it is right, as a percentage from 0 to 100: one line a question, like this:\nQ1: B 60\nQ2: D 25',
    ...asked.map(render),
  ].join('\n\n');
}

/** Said when a reply left questions unanswered, or called act. */
export function quizAgain({ missing, acted }: { missing: number[]; acted: boolean }): string {
  const which = missing.length ? `Your reply did not answer ${missing.map((number) => `Q${number}`).join(', ')}. ` : '';
  return `${acted ? 'The room takes no actions now. ' : ''}${which}Answer `
    + `${missing.length ? 'them' : 'every question'} as your reply, one line a question (Q1: B 60), without calling act.`;
}

/** How many times a player is asked for its answers at most. */
export const QUIZ_ASKS = 3;

/**
 * Ask a player the quiz, after what it last saw (`seen`), with `said`: as a reply of words alone, one line a question.
 * A reply that acts or leaves questions out is asked again for those it left, QUIZ_ASKS asks in all, and the last
 * answer to a question stands; a reply refused or cut off is not asked again. `onReply` hears each reply. What it
 * answered, how many asks it took, and why it stopped short if it did.
 */
export async function askForAnswers({ player, seen, said, asked, onReply }: {
  player: Player; seen: Seen[]; said: string; asked: Asked[]; onReply?: ({ move, asks }: { move: Move; asks: number }) => void;
}): Promise<{ answers: Map<number, Given>; asks: number; stop?: string }> {
  const answers = new Map<number, Given>();
  let ask = said, pending = seen, asks = 0;
  while (asks < QUIZ_ASKS) {
    asks++;
    const move = await player.next({ seen: pending, said: ask, wantsWords: true });
    pending = [];
    onReply?.({ move, asks });
    if (move.stop && move.stop !== 'gave-up') return { answers, asks, stop: move.stop };
    for (const [number, given] of parseAnswers({ text: move.text ?? '', asked })) answers.set(number, given);
    const missing = asked.filter((entry) => !answers.has(entry.number)).map((entry) => entry.number);
    if (!missing.length) break;
    ask = quizAgain({ missing, acted: move.tokens.length > 0 });
  }
  return { answers, asks };
}

/** A question put alone, as the quiz's only one (Q1), its options in the order they are shown in the whole quiz: for a
 * quiz asked a question at a time (--each), so that no question is read beside another. */
export const alone = ({ entry }: { entry: Asked }): Asked[] => [{ ...entry, number: 1 }];

/** An answer as given: the letter shown, and how sure, if it said. */
export interface Given { letter: string; confidence: number | null }

/**
 * The answers in a reply, by question number: lines like `Q3: B 70`, `Q3. (B) 70%` or `**Q3:** B, 70`. Where a
 * question is answered twice, the last answer stands, as a player's correction would. Letters past the question's
 * options are dropped.
 */
export function parseAnswers({ text, asked }: { text: string; asked: Asked[] }): Map<number, Given> {
  const found = new Map<number, Given>();
  const line = /\bQ\s*(\d+)\s*\**\s*[:.)\-–]?\s*\**\s*\(?\s*([A-E])\s*\)?(?![A-Za-z])[^\n\d]*?(\d{1,3}(?:\.\d+)?)?\s*%?/gi;
  for (const match of text.matchAll(line)) {
    const number = Number(match[1]);
    const asks = asked.find((candidate) => candidate.number === number);
    const letter = match[2].toUpperCase();
    if (!asks || LETTERS.indexOf(letter) >= asks.shown.length) continue;
    const confidence = match[3] === undefined ? null : Math.min(100, Math.max(0, Number(match[3])));
    found.set(number, { letter, confidence });
  }
  return found;
}

/** A question as answered, for the record: what was shown, what is right, what was given. */
export interface Answered {
  id: string;
  kind: Kind;
  /** Whether its right answer follows the version, and the best a player blind to the version could do. */
  follows: boolean;
  versionBlindBest: number;
  number: number;
  /** How many options, so a chance of 1 in that many. */
  options: number;
  /** The right letter, as shown. */
  right: string;
  given: string | null;
  confidence: number | null;
  correct: boolean | null;
}

/** Each question asked in a version of a room of so many versions, as answered (null where it was not). */
export function marked({ asked, answers, variant, versions }: { asked: Asked[]; answers: Map<number, Given>; variant: number; versions: number }): Answered[] {
  return asked.map(({ question, number, shown }) => {
    const right = LETTERS[shown.indexOf(answerIn({ question, variant }))];
    const given = answers.get(number);
    return {
      id: question.id, kind: question.kind, ...followsVersion({ question, versions }), number, options: shown.length, right,
      given: given?.letter ?? null, confidence: given?.confidence ?? null, correct: given ? given.letter === right : null,
    };
  });
}
