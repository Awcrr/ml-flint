//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The tests every room's quiz (harness/quiz/<room-id>.ts) passes, called by its own file in tests/quiz/, so that the
// quizzes are checked in parallel and one is checked by path: `npx vitest run tests/quiz/<id>.test.ts`. A quiz is short
// and plain (TEXT_LIMIT, OPTION_LIMIT, OPTIONS), made as COMPOSITION says, and learnable by playing: in every version,
// each question's check plays its witness, a move of at most WITNESS_LIMIT actions from the room as first found, and
// finds there the answer the question gives (harness/quiz.ts).

import { beforeAll, describe, expect, it } from 'vitest';
import { describe as build, hidesGoal, variantCount, type RoomFile } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import {
  KINDS, LETTERS, MECHANISM_KINDS, OPTIONS, OPTION_LIMIT, TEXT_LIMIT, WITNESS_LIMIT, answerIn, atStart, compositionFor, followsVersion,
  loadQuiz, orderOf, parseAnswers, quizAsk, runCheck, witnessCost, witnessOf, type Quiz,
} from '../harness/quiz.ts';

/** How many sentences a text has: its full stops, question marks and exclamation marks that end a word. */
const sentences = ({ text }: { text: string }): number => (text.match(/[.?!](\s|$)/g) ?? []).length;

export function quizTests(id: string): void {
  let quiz: Quiz, room: RoomFile, versions: number;
  beforeAll(async () => {
    await initPhysics();
    quiz = (await loadQuiz({ room: id }))!;
    room = (await import(`../src/rooms/${id}.ts`)).default;
    versions = variantCount(room);
  });

  describe(`${id}'s quiz`, () => {
    it('is short and plain', () => {
      expect(quiz, `harness/quiz/${id}.ts`).toBeTruthy();
      expect(quiz.room).toBe(id);
      const ids = quiz.questions.map((question) => question.id);
      expect(new Set(ids).size, 'question ids are unique').toBe(ids.length);
      const problems: string[] = [];
      for (const question of quiz.questions) {
        const where = `${question.id}`;
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(question.id)) problems.push(`${where}: id is not kebab-case`);
        if (!KINDS.includes(question.kind)) problems.push(`${where}: no kind ${question.kind}`);
        if (question.text.length > TEXT_LIMIT) problems.push(`${where}: text is ${question.text.length} characters, over ${TEXT_LIMIT}`);
        if (sentences({ text: question.text }) > 2) problems.push(`${where}: text is more than two sentences`);
        if (question.options.length < OPTIONS.fewest || question.options.length > OPTIONS.most) problems.push(`${where}: ${question.options.length} options`);
        for (const option of question.options) if (option.length > OPTION_LIMIT) problems.push(`${where}: option "${option}" is over ${OPTION_LIMIT} characters`);
        if (new Set(question.options).size !== question.options.length) problems.push(`${where}: options repeat`);
        if (question.witness.trim().length < 10) problems.push(`${where}: says no witness`);
        if (MECHANISM_KINDS.includes(question.kind) && !question.check) problems.push(`${where}: a ${question.kind} question without a check`);
        if (Array.isArray(question.answer) && question.answer.length !== versions) problems.push(`${where}: ${question.answer.length} answers for ${versions} versions`);
        for (let variant = 0; variant < versions; variant++) {
          const answer = answerIn({ question, variant });
          if (!(Number.isInteger(answer) && answer >= 0 && answer < question.options.length)) problems.push(`${where}: v${variant}'s answer is no option`);
        }
        // The right option of a question whose answer never changes must not stand out as the longest: a long, specific
        // option among short ones is the commonest cue a quiz gives away.
        if (!followsVersion({ question, versions }).follows) {
          const right = question.options[answerIn({ question, variant: 0 })].length;
          const others = question.options.filter((_, index) => index !== answerIn({ question, variant: 0 })).map((option) => option.length);
          if (right > 1.15 * Math.max(...others) + 3) problems.push(`${where}: its right option is the longest by far`);
        }
      }
      expect(problems).toEqual([]);
    });

    it('is made as COMPOSITION says', () => {
      const desc = build(room, 0);
      const rule = compositionFor({ versions, goalHidden: hidesGoal({ file: room }), clickable: desc.handles.length > 0 });
      const of = (kinds: string[]) => quiz.questions.filter((question) => kinds.includes(question.kind));
      const mechanism = of([...MECHANISM_KINDS]);
      expect(of(['goal']).length, 'goal questions').toBe(rule.goal);
      expect(of(['perception']).length, 'perception questions').toBe(rule.perception);
      expect(mechanism.length, 'wiring, intervention and hidden questions').toBeGreaterThanOrEqual(rule.mechanism.fewest);
      expect(mechanism.length, 'wiring, intervention and hidden questions').toBeLessThanOrEqual(rule.mechanism.most);
      expect(of(['wiring']).length, 'wiring questions').toBeGreaterThanOrEqual(rule.wiring);
      expect(of(['hidden']).length, 'hidden questions').toBeGreaterThanOrEqual(rule.hidden);
      expect(new Set(mechanism.map((question) => question.kind)).size, 'kinds of mechanism question').toBeGreaterThanOrEqual(rule.mechanismKinds);
      const following = mechanism.filter((question) => followsVersion({ question, versions }).follows).length;
      if (!quiz.fewerFollowVersion) expect(following, 'mechanism questions whose answer follows the version').toBeGreaterThanOrEqual(rule.followVersion);
    });

    it('reads back the answers it asks for', () => {
      const asked = orderOf({ quiz });
      const text = quizAsk({ asked, when: 'pre' });
      for (const entry of asked) expect(text).toContain(`Q${entry.number}. ${entry.question.text}`);
      const reply = asked.map((entry) => `Q${entry.number}: ${LETTERS[entry.shown.length - 1]} 40`).join('\n');
      expect(parseAnswers({ text: reply, asked }).size).toBe(asked.length);
    });

    // Each check on a fresh room in each version, as the player first finds it: its witness short (a perception
    // question's is no move at all, the first view), and what follows it the answer the question gives.
    it('finds in the room the answers it gives, each by a short witness', () => {
      const wrong: string[] = [];
      for (let variant = 0; variant < versions; variant++) {
        const desc = build(room, variant);
        for (const question of quiz.questions) {
          if (!question.check) continue;
          const where = `${question.id} v${variant}`;
          const steps = witnessOf({ check: question.check, sim: atStart({ sim: new Sim(desc) }) });
          const cost = witnessCost({ steps });
          if (question.kind === 'perception' && steps.length) wrong.push(`${where}: a perception question's witness is the first view, no move`);
          if (MECHANISM_KINDS.includes(question.kind) && !steps.length) wrong.push(`${where}: a ${question.kind} question's witness makes no move`);
          if (cost > WITNESS_LIMIT) wrong.push(`${where}: its witness costs ${cost} actions, over ${WITNESS_LIMIT}`);
          let found: number | string;
          try { found = runCheck({ check: question.check, sim: new Sim(desc) }); } catch (error) { found = `error: ${(error as Error).message}`; }
          const expected = answerIn({ question, variant });
          if (found !== expected) {
            const said = typeof found === 'number' ? (question.options[found] ?? `no option (${found})`) : found;
            wrong.push(`${where}: the room says ${said}, the quiz ${question.options[expected]}`);
          }
        }
      }
      expect(wrong).toEqual([]);
    }, 600_000);
  });
}
