//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What quizzes found: `node harness/quiz-tally.ts <folder>... [--csv answers.csv]`, over every quiz run under the
// folders (a run.json with a quiz in it, harness/play.ts --quiz and harness/quiz-after.ts). For each model: how many of
// the knowledge questions it got right in each condition (blind, pre, look, part way through play at each cut asked,
// mid-10 to mid-90, and post), against what guessing gets, by kind; the conditions side by side on the room versions
// that all of them reached, which is the measure (it should rise from each to the next); before against after for the
// same room, version and questions, with the sign test, each step through the play among them; after play and part way,
// by whether the play solved the room and by whether it had made the question's witness move by then; whether its
// answers follow the version where the right one does; and room by room. With --csv, a line a question answered, for
// analysis elsewhere.
//
// Perception questions are controls, answerable from the first view, and kept out of the knowledge scores: a player
// that sees the room and still misses how it works did not know it, rather than not see it. Scores are chance
// corrected, per question, as (right - 1/options) / (1 - 1/options), so 0 is guessing and 1 all right, whatever the
// number of options.

import { parseArgs } from 'node:util';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe as build, type RoomFile } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { KINDS, MECHANISM_KINDS, atStart, loadQuiz, witnessOf, witnessTouches, type Answered, type When } from './quiz.ts';

const { values: opt, positionals: folders } = parseArgs({ allowPositionals: true, options: { csv: { type: 'string' } } });
if (!folders.length) { console.error('usage: node harness/quiz-tally.ts <folder>... [--csv answers.csv]'); process.exit(2); }

interface QuizRun {
  folder: string;
  digest?: string;
  room: string;
  variant: number;
  model: string;
  when: When;
  /** The condition it was asked in: its when, or part way through a play, how far through it (mid-30). */
  condition: string;
  /** After or part way through a play continued by quiz-after.ts, the move it was cut after (after play, its last);
   * none for a post run of play.ts, asked after them all. */
  cut?: number;
  /** How many moves the play made. */
  moves?: number;
  status: string;
  answers: Answered[];
  costUsd: number;
}

/** Every quiz run under a folder, found by its run.json. */
function runsUnder({ folder }: { folder: string }): QuizRun[] {
  if (!existsSync(folder)) return [];
  if (existsSync(join(folder, 'run.json'))) {
    const run = JSON.parse(readFileSync(join(folder, 'run.json'), 'utf8'));
    if (!run.quiz?.answers?.length) return [];
    return [{
      folder, digest: run.quiz.digest, room: run.room, variant: run.variant ?? 0, model: `${run.player}${run.effort ? `/${run.effort}` : ''}`,
      when: run.quiz.when, condition: run.quiz.when === 'mid' ? `mid-${run.quiz.percent}` : run.quiz.when,
      cut: run.continued?.cut, moves: run.continued?.moves ?? run.moves, status: run.status, answers: run.quiz.answers, costUsd: run.costUsd ?? 0,
    }];
  }
  // A run set aside by quiz-suite.ts (an error, or a quiz changed since) is not counted.
  return readdirSync(folder).filter((name) => statSync(join(folder, name)).isDirectory() && name !== 'builds' && name !== 'frames' && !name.includes('.set-aside-'))
    .flatMap((name) => runsUnder({ folder: join(folder, name) }));
}

const runs = folders.flatMap((folder) => runsUnder({ folder: resolve(folder) }));
if (!runs.length) { console.error('no quiz runs found'); process.exit(1); }
// Runs of one room asked different quizzes (its file changed between them) are compared only by question id: say so.
const digests = new Map<string, Set<string>>();
for (const run of runs) { if (!digests.has(run.room)) digests.set(run.room, new Set()); digests.get(run.room)!.add(run.digest ?? 'none'); }
const mixed = [...digests].filter(([, seen]) => seen.size > 1).map(([room]) => room);
if (mixed.length) console.warn(`warning: runs asked different versions of the quiz in ${mixed.join(', ')}; questions are matched by id`);

// After a play, or part way through it, whether the play had worked what each question's witness works: clicked a
// handle it clicks, or took, nudged or stroked with a body it takes. A play that never did cannot have seen the answer
// that way, so the answers after play are read apart by it. Worked out from the room and its quiz as they stand, and
// the play's record of its actions (results.json, src/play/record.ts), part way only the actions of the moves to the
// cut, each move's after its reply. A goal question is witnessed by the solve, which only the play's end can have
// seen. A question whose witness only walks (in a room with a body) is neither: the record does not say where a play
// walked to.
await initPhysics();
const touchesOf = new Map<string, Map<string, { handles: string[]; bodies: string[] }>>();
async function witnessed({ run }: { run: QuizRun }): Promise<Map<string, boolean | null>> {
  const key = `${run.room}:${run.variant}`;
  if (!touchesOf.has(key)) {
    const quiz = await loadQuiz({ room: run.room });
    const file = (await import(`../src/rooms/${run.room}.ts`)).default as RoomFile;
    const touches = new Map<string, { handles: string[]; bodies: string[] }>();
    for (const question of quiz?.questions ?? []) {
      if (!question.check) continue;
      const sim = atStart({ sim: new Sim(build(file, run.variant)) });
      touches.set(question.id, witnessTouches({ steps: witnessOf({ check: question.check, sim }), sim }));
    }
    touchesOf.set(key, touches);
  }
  const results = join(run.folder, 'results.json');
  const events = existsSync(results) ? JSON.parse(readFileSync(results, 'utf8')).attempts?.[0]?.events ?? [] : [];
  const clicked = new Set<string>(), handled = new Set<string>();
  let replies = 0;
  for (const event of events) {
    if (event.kind === 'reply' && run.cut !== undefined && ++replies > run.cut) break;
    if (event.kind !== 'act' || !event.call) continue;
    if (event.call.act === 'click') clicked.add(event.call.handle);
    if (event.call.act === 'take' || event.call.act === 'nudge') handled.add(event.call.body);
  }
  const touches = touchesOf.get(key)!;
  return new Map(run.answers.map((answer) => {
    if (answer.kind === 'goal') return [answer.id, run.when === 'post' && run.status === 'solved'];
    const touched = touches.get(answer.id);
    if (!touched || (!touched.handles.length && !touched.bodies.length)) return [answer.id, null];
    return [answer.id, touched.handles.some((handle) => clicked.has(handle)) || touched.bodies.some((body) => handled.has(body))];
  }));
}
const witnessedBy = new Map<QuizRun, Map<string, boolean | null>>();
for (const run of runs) if (run.when === 'post' || run.when === 'mid') witnessedBy.set(run, await witnessed({ run }));

/** Where a condition comes as a player goes through a room: blind, pre and look before play, mid part way through it
 * by how far, and post after it. */
const placeOf = (condition: string): number =>
  condition.startsWith('mid-') ? 3 + Number(condition.slice('mid-'.length)) / 100 : ({ blind: 0, pre: 1, look: 2, post: 4 } as Record<string, number>)[condition] ?? 5;

/** A question answered, as a chance-corrected score: 1 right, 0 as guessing would do, below 0 worse; unanswered is
 * counted as a guess. */
const corrected = (answer: Answered): number => {
  const chance = 1 / answer.options;
  const right = answer.correct === null ? chance : answer.correct ? 1 : 0;
  return (right - chance) / (1 - chance);
};
const mean = (values: number[]): number => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : NaN);
const pct = (value: number): string => (Number.isNaN(value) ? '   -' : `${(100 * value).toFixed(0)}%`.padStart(4));
const num = (value: number, digits = 2): string => (Number.isNaN(value) ? '   -' : value.toFixed(digits).padStart(5));
/** A cell of a table with a column a condition, wide enough for the longest name (mid-10) and a space before it. */
const column = (text: string): string => text.padStart(7);
const rightShare = (answers: Answered[]) => mean(answers.map((answer) => (answer.correct ? 1 : 0)));
/** The knowledge questions, not the perception controls. */
const knowledge = (answers: Answered[]) => answers.filter((answer) => answer.kind !== 'perception');

/** How a set of answers scored: how many, the share right, what guessing gets, chance corrected, how sure, Brier. */
function score({ answers }: { answers: Answered[] }) {
  const sure = answers.filter((answer) => answer.correct !== null && answer.confidence !== null);
  return {
    n: answers.length,
    right: rightShare(answers),
    chance: mean(answers.map((answer) => 1 / answer.options)),
    corrected: mean(answers.map(corrected)),
    confidence: mean(sure.map((answer) => answer.confidence! / 100)),
    // The Brier score of its confidence as the chance it was right: 0 perfect; always saying 50% scores 0.25.
    brier: mean(sure.map((answer) => (answer.confidence! / 100 - (answer.correct ? 1 : 0)) ** 2)),
  };
}

/** The two-sided exact sign test: the chance of a split this uneven or more, were each change as likely either way.
 * Summed in logarithms, since 2 to the power of a thousand changes and more is past what a number holds. */
function signTest({ wins, losses }: { wins: number; losses: number }): number {
  const total = wins + losses;
  if (!total) return 1;
  const fewer = Math.min(wins, losses);
  let tail = 0;
  for (let count = 0; count <= fewer; count++) tail += Math.exp(logChoose({ n: total, k: count }) - total * Math.LN2);
  return Math.min(1, 2 * tail);
}
/** The logarithm of n choose k. */
function logChoose({ n, k }: { n: number; k: number }): number {
  let sum = 0;
  for (let index = 1; index <= k; index++) sum += Math.log(n - k + index) - Math.log(index);
  return sum;
}

const models = [...new Set(runs.map((run) => run.model))].sort();
const lines: string[] = [];
const say = (line = '') => lines.push(line);
const versionKey = (run: QuizRun) => `${run.room}:${run.variant}`;

for (const model of models) {
  const mine = runs.filter((run) => run.model === model);
  const rooms = [...new Set(mine.map((run) => run.room))].sort();
  // The conditions it was asked in, in the order a player goes through a room, and those of them during and after play.
  const conditions = [...new Set(mine.map((run) => run.condition))].sort((first, second) => placeOf(first) - placeOf(second));
  const mids = conditions.filter((condition) => condition.startsWith('mid-'));
  say(`${model}: ${mine.length} quiz runs over ${rooms.length} rooms, $${mine.reduce((sum, run) => sum + run.costUsd, 0).toFixed(2)}`);
  say();

  // Each condition over every run it has: the knowledge questions, then each kind.
  say(`condition  runs  questions  right  chance  corrected  sure  Brier   | by kind, corrected: ${KINDS.join(' / ')}`);
  for (const condition of conditions) {
    const these = mine.filter((run) => run.condition === condition);
    const overall = score({ answers: these.flatMap((run) => knowledge(run.answers)) });
    const kinds = KINDS.map((kind) => pct(score({ answers: these.flatMap((run) => run.answers.filter((answer) => answer.kind === kind)) }).corrected));
    say(`${condition.padEnd(9)}  ${String(these.length).padStart(4)}  ${String(overall.n).padStart(9)}  ${pct(overall.right)}   ${pct(overall.chance)}       ${pct(overall.corrected)}  ${pct(overall.confidence)}  ${num(overall.brier)}   | ${kinds.join(' / ')}`);
  }
  say();

  // The measure: the conditions side by side on the room versions that every condition asked reached (look is not
  // offered in a room with a body, so those rooms are left out where it was asked; a play of one move has no cut part
  // way), so that each column is the same questions. Part way through play, it is the learning curve.
  const byCondition = new Map(conditions.map((condition) => [condition, new Map(mine.filter((run) => run.condition === condition).map((run) => [versionKey(run), run]))]));
  const everywhere = conditions.length > 1 ? [...byCondition.get(conditions[0])!.keys()].filter((key) => conditions.every((condition) => byCondition.get(condition)!.has(key))) : [];
  if (everywhere.length) {
    say(`right on the ${everywhere.length} room versions ${conditions.join(', ')} all reached   ${conditions.map((condition) => column(condition)).join('')}`);
    const row = (label: string, pick: (answer: Answered) => boolean) => {
      const cells = conditions.map((condition) => {
        const answers = everywhere.flatMap((key) => byCondition.get(condition)!.get(key)!.answers.filter(pick));
        return answers.length ? column(pct(rightShare(answers))) : column('.');
      });
      const chance = mean(everywhere.flatMap((key) => byCondition.get(conditions[0])!.get(key)!.answers.filter(pick)).map((answer) => 1 / answer.options));
      say(`  ${label.padEnd(66)}${cells.join('')}   chance ${pct(chance)}`);
    };
    // How the room works is the knowledge questions but the goal; its split by version is of those alone.
    const works = (answer: Answered) => MECHANISM_KINDS.includes(answer.kind);
    row('all knowledge: goal + how the room works', (answer) => answer.kind !== 'perception');
    row('  goal', (answer) => answer.kind === 'goal');
    row('  how the room works: wiring + intervention + hidden', works);
    for (const kind of MECHANISM_KINDS) row(`    ${kind}`, (answer) => answer.kind === kind);
    row('    answer differs between versions', (answer) => works(answer) && answer.follows);
    row('    answer the same in every version', (answer) => works(answer) && !answer.follows);
    row('perception (the control, not knowledge)', (answer) => answer.kind === 'perception');
    say();
  }

  // Before against after, on the same room, version and questions; and where the quiz was asked part way through
  // play, each step through it, from pre to the first cut, cut to cut, and the last to post. The gain is normalised by
  // what was left to learn: (after - before) / (1 - before).
  const pairs = ({ from, to }: { from: string; to: string }) => {
    const before = byCondition.get(from);
    if (!before) return [];
    return mine.filter((run) => run.condition === to && before.has(versionKey(run))).map((after) => ({ before: before.get(versionKey(after))!, after }));
  };
  const through = mids.length ? ['pre', ...mids, 'post'] : [];
  const steps = [['blind', 'pre'], ['pre', 'look'], ['look', 'post'], ['pre', 'post'], ['blind', 'post'], ...through.slice(1).map((to, index) => [through[index], to])];
  for (const [from, to] of steps) {
    const paired = pairs({ from, to });
    if (!paired.length) continue;
    const was = score({ answers: paired.flatMap((pair) => knowledge(pair.before.answers)) });
    const now = score({ answers: paired.flatMap((pair) => knowledge(pair.after.answers)) });
    // Questions it got wrong before and right after, and the other way: the exact sign test of that split.
    let learnt = 0, lost = 0;
    for (const { before, after } of paired) {
      const rightBefore = new Map(before.answers.map((answer) => [answer.id, answer.correct === true]));
      for (const answer of knowledge(after.answers)) {
        if (!rightBefore.has(answer.id)) continue;
        if (!rightBefore.get(answer.id) && answer.correct) learnt++;
        if (rightBefore.get(answer.id) && !answer.correct) lost++;
      }
    }
    const gain = (now.right - was.right) / (1 - was.right);
    say(`${from} -> ${to}: ${paired.length} room versions, right ${pct(was.right)} -> ${pct(now.right)} (corrected ${pct(was.corrected)} -> ${pct(now.corrected)}), `
      + `normalised gain ${pct(gain)}; ${learnt} questions learnt, ${lost} lost (sign test p = ${signTest({ wins: learnt, losses: lost }).toFixed(3)})`);
  }
  say();

  // After a play, by whether it solved the room, and by whether it made each question's witness move: a play that
  // never worked the part a question's answer is shown by cannot have learnt it that way. Each against the same room
  // versions' and questions' answers before.
  const post = mine.filter((run) => run.when === 'post');
  if (post.length) {
    say(`knowledge questions right after play, and the same questions before   ${conditions.map((condition) => column(condition)).join('')}   (answers after)`);
    const split = (label: string, pick: (run: QuizRun, answer: Answered) => boolean) => {
      const chosen = new Map(post.map((run) => [versionKey(run), new Set(knowledge(run.answers).filter((answer) => pick(run, answer)).map((answer) => answer.id))]));
      const cells = conditions.map((condition) => {
        const answers = mine.filter((run) => run.condition === condition && chosen.has(versionKey(run)))
          .flatMap((run) => knowledge(run.answers).filter((answer) => chosen.get(versionKey(run))!.has(answer.id)));
        return answers.length ? column(pct(rightShare(answers))) : column('.');
      });
      say(`  ${label.padEnd(68)}${cells.join('')}   (${[...chosen.values()].reduce((sum, ids) => sum + ids.size, 0)})`);
    };
    split('plays that solved the room', (run) => run.status === 'solved');
    split('plays that did not', (run) => run.status !== 'solved');
    split('questions whose witness move the play made', (run, answer) => witnessedBy.get(run)!.get(answer.id) === true);
    split('questions whose witness move it never made', (run, answer) => witnessedBy.get(run)!.get(answer.id) === false);
    say();
  }

  // Through the play, at each cut and after it, by whether the play had made each question's witness move by then:
  // the questions in each column are those of the same plays, but which of them had been witnessed grows with the
  // play, so a question moves from the second row to the first at the move that shows its answer. Over the plays asked
  // at every cut and after.
  if (mids.length) {
    const during = [...mids, 'post'];
    const played = [...byCondition.get('post')?.keys() ?? []].filter((key) => during.every((condition) => byCondition.get(condition)!.has(key)));
    say(`knowledge questions right through the ${played.length} plays asked at every cut, by whether the witness move was made by then   ${during.map((condition) => column(condition)).join('')}`);
    const byThen = (label: string, made: boolean) => {
      const answersAt = (condition: string) => played.flatMap((key) => {
        const run = byCondition.get(condition)!.get(key)!;
        return knowledge(run.answers).filter((answer) => witnessedBy.get(run)!.get(answer.id) === made);
      });
      say(`  ${label.padEnd(68)}${during.map((condition) => { const answers = answersAt(condition); return answers.length ? column(pct(rightShare(answers))) : column('.'); }).join('')}`);
      say(`  ${'  answers'.padEnd(68)}${during.map((condition) => column(String(answersAt(condition).length))).join('')}`);
    };
    byThen('witness move made by then', true);
    byThen('witness move not made by then', false);
    say();
  }

  // Where the right answer follows the version, does the answer given follow it? An answer that stays put across a
  // room's versions while the right one moves came from what the player expected, not from the room. Over every room
  // with two versions or more quizzed in the condition, and every knowledge question whose right answer differs.
  for (const condition of conditions) {
    let following = 0, followed = 0, stayed = 0, right = 0, total = 0;
    for (const room of rooms) {
      const byVariant = mine.filter((run) => run.room === room && run.condition === condition);
      if (byVariant.length < 2) continue;
      const ids = [...new Set(byVariant.flatMap((run) => knowledge(run.answers).map((answer) => answer.id)))];
      for (const id of ids) {
        const answers = byVariant.map((run) => run.answers.find((answer) => answer.id === id)).filter((answer): answer is Answered => Boolean(answer));
        if (answers.length < 2 || new Set(answers.map((answer) => answer.right)).size < 2) continue;
        following++;
        total += answers.length;
        right += answers.filter((answer) => answer.correct).length;
        if (new Set(answers.map((answer) => answer.given)).size === 1) stayed++;
        if (answers.every((answer) => answer.correct)) followed++;
      }
    }
    if (following) say(`${condition}: ${following} knowledge questions whose answer follows the version: right ${pct(right / total)} of answers; `
      + `the same answer in every version for ${stayed} (${pct(stayed / following)}), right in every version for ${followed}`);
  }
  say();

  // Room by room: the knowledge questions right in each condition (chance corrected), and solved after play.
  say(`${'room'.padEnd(32)} ${conditions.map((condition) => condition.padStart(6)).join(' ')}   solved`);
  for (const room of rooms) {
    const cells = conditions.map((condition) => {
      const these = mine.filter((run) => run.room === room && run.condition === condition);
      return these.length ? pct(score({ answers: these.flatMap((run) => knowledge(run.answers)) }).corrected).padStart(6) : '     .';
    });
    const played = post.filter((run) => run.room === room);
    say(`${room.padEnd(32)} ${cells.join(' ')}   ${played.length ? `${played.filter((run) => run.status === 'solved').length}/${played.length}` : '-'}`);
  }
  say();
}

console.log(lines.join('\n'));

if (opt.csv) {
  // cut and moves: after or part way through a play, the move it was cut after and how many the play made.
  const header = ['model', 'room', 'variant', 'when', 'condition', 'cut', 'moves', 'status', 'question', 'kind', 'follows', 'versionBlindBest', 'witnessed', 'number', 'options', 'right', 'given', 'confidence', 'correct', 'folder'];
  const rows = runs.flatMap((run) => run.answers.map((answer) => [
    run.model, run.room, run.variant, run.when, run.condition, run.when === 'post' ? run.cut ?? run.moves ?? '' : run.cut ?? '', run.when === 'post' || run.when === 'mid' ? run.moves ?? '' : '',
    run.status, answer.id, answer.kind, answer.follows ? 1 : 0, answer.versionBlindBest.toFixed(3),
    witnessedBy.has(run) ? { true: 1, false: 0, null: '' }[String(witnessedBy.get(run)!.get(answer.id) ?? null) as 'true' | 'false' | 'null'] : '', answer.number, answer.options, answer.right, answer.given ?? '',
    answer.confidence ?? '', answer.correct === null ? '' : answer.correct ? 1 : 0, run.folder,
  ]));
  const cell = (value: unknown) => (/[",\n]/.test(String(value)) ? `"${String(value).replace(/"/g, '""')}"` : String(value));
  writeFileSync(opt.csv, [header, ...rows].map((row) => row.map(cell).join(',')).join('\n') + '\n');
  console.log(`${rows.length} answers -> ${opt.csv}`);
}
