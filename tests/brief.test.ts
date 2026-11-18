//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What the system prompt tells a player of the room it is in (harness/brief.ts): the same for every room but where a
// room differs, and then as the room does it. In a room with a body the reset puts the player back where it started,
// since Sim.reset builds the body again; elsewhere it stays where it is. A click reaches as far as a room's own reach
// where it has one, and 8 m elsewhere. Actions used counts a click that reaches nothing, as the room counts it
// (Sim.missed). And a reply that calls no act is told the room is not solved, which a model player hears as wanting an
// action, where a memo ask wants words (harness/players.ts).

import { beforeAll, describe, expect, it } from 'vitest';
import { describe as build } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { walkThere } from '../src/core/replay.ts';
import { REACH } from '../src/core/body.ts';
import { ROOMS } from '../src/rooms/index.ts';
import { NOT_SOLVED, system } from '../harness/brief.ts';
import { modelPlayer, type Backend, type Reply } from '../harness/players.ts';
import { MODELS } from '../harness/models.ts';

beforeAll(async () => {
  await initPhysics();
});

/** Each room, as variant 0 builds it, with its system prompt. */
const briefed = () => ROOMS.map((room) => {
  const description = build(room, 0);
  return { id: room.id, description, prompt: system({ body: description.body, reach: description.reach }) };
});

describe('the system prompt of a room', () => {
  it('says the reset puts the player back where it started in a room with a body, and leaves it where it is elsewhere', () => {
    const rooms = briefed();
    expect(rooms.some(({ description }) => description.body)).toBe(true);
    for (const { id, description, prompt } of rooms) {
      expect(prompt.includes('you go back to where you started, facing as you were'), id).toBe(description.body);
      expect(prompt.includes('you stay where you are'), id).toBe(!description.body);
    }
  });

  it('is right about the reset: in a room with a body, the body is back where it started', () => {
    const room = ROOMS.find((candidate) => candidate.id === 'diagnostic-stand')!;
    const sim = new Sim(build(room, 0));
    sim.settle(2);
    const start = sim.body!.feet();
    // Walked away, as far as it goes before something holds it back.
    walkThere({ sim, at: [start[0] + 0.6, start[2]] });
    expect(Math.hypot(sim.body!.feet()[0] - start[0], sim.body!.feet()[2] - start[2])).toBeGreaterThan(0.3);
    sim.reset();
    sim.settle(2);
    expect(Math.hypot(sim.body!.feet()[0] - start[0], sim.body!.feet()[2] - start[2])).toBeLessThan(0.02);
  });

  it('gives a room its own reach where it has one, and 8 m elsewhere', () => {
    const rooms = briefed();
    expect(rooms.filter(({ description }) => description.reach).map(({ id }) => id)).toContain('sawpit');
    for (const { id, description, prompt } of rooms) {
      const { reach } = description;
      if (reach) {
        expect(prompt, id).toContain(`within your reach: up to ${reach.out} m out from where you stand, and up to ${reach.up} m above your feet`);
        expect(prompt, id).not.toContain(`up to ${REACH} m away`);
      } else expect(prompt, id).toContain(`up to ${REACH} m away`);
    }
  });

  it('says Actions used counts a click that reaches nothing, as the room counts it', () => {
    expect(system({ body: false })).toContain('Actions used counts every click, drag, push and pull, whether or not it reaches anything');
    const sim = new Sim(build(ROOMS.find((candidate) => candidate.id === 'balance')!, 0));
    const before = sim.actions;
    sim.missed();
    expect(sim.actions).toBe(before + 1);
  });

  it('says a refusal is told only where a person would be told why, and that not every refusal is', () => {
    expect(system({ body: false })).toContain("When a person's screen would say why the game refused an action");
    expect(system({ body: false })).toContain('Not every refusal says why.');
  });

  it('says a reply that calls no act is told the room is not solved, and that a second in a row ends the play', () => {
    expect(system({ body: false })).toContain('A reply that calls no act is told the room is not solved; a second such reply in a row ends your play.');
  });
});

describe('a model player told the room is not solved', () => {
  /** A backend that answers with the given replies in turn: words, no action. */
  const scripted = ({ replies }: { replies: Reply[] }): Backend => ({ request: {}, system: 'test', reply: async () => replies.shift()! });
  const saying = ({ words }: { words: string }): Reply => ({
    reasoning: [], text: [words], actions: [], usage: { input: 0, output: 1, cacheWrite: 0, cacheRead: 0 }, raw: {},
  });
  const rates = { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 };

  it('hears a reply without act to it as giving up, where it hears one to a memo ask as the words asked for', async () => {
    const backend = scripted({ replies: [saying({ words: 'Solved, I think.' }), saying({ words: 'Then I stop.' }), saying({ words: 'My note.' })] });
    const player = modelPlayer('claude-opus-5-5', MODELS['claude-opus-5-5'], rates, backend);
    expect((await player.next({ seen: [{ frames: [], text: 'The opening.' }] })).stop).toBe('gave-up');
    expect((await player.next({ seen: [], said: NOT_SOLVED })).stop).toBe('gave-up');
    const note = await player.next({ seen: [], said: 'Write your note.', wantsWords: true });
    expect(note.stop).toBeUndefined();
    expect(note.text).toBe('My note.');
    // The transcript keeps what it was told, after the reply it answered.
    expect(player.transcript()).toContainEqual({ kind: 'results', seen: [], said: NOT_SOLVED });
  });
});
