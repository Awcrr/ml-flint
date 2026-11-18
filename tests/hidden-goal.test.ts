//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Playing with the goal hidden, as every room is: a room gives its title without
// its goal, the help and pause cards and the harness's opening say to work out from the room what it wants, and an agent
// is given no goal; but a room whose goal only words can carry keeps it, and says why (`keepsGoal`). Here: which rooms
// keep their goals and that each says why, what decides it, what the cards and a model are told in its place, and the
// shear notice, which says the reset mends a pin.

import { describe, expect, it } from 'vitest';
import { TUTORIAL_ORDER, defineRoom, describe as build, hidesGoal, type RoomFile } from '../src/core/builder.ts';
import { ROOMS } from '../src/rooms/index.ts';
import { GOAL_HIDDEN, Hud, NOTICED } from '../src/play/hud.ts';
import { NO_GOAL, brief } from '../harness/brief.ts';

/** The rooms whose goals only words can carry, besides the tutorial's: a direction, a mapping by the doll's hands, two rules of height. */
const KEEP_GOALS = ['weigh-house', 'dolls-eye', 'own-height'];

describe('a room that keeps its goal', () => {
  it('is every tutorial room but the last, whose goal teaches a control in words, and each room whose goal only words can carry', () => {
    const keeping = ROOMS.filter((room) => room.keepsGoal !== undefined).map((room) => room.id);
    expect(TUTORIAL_ORDER.slice(0, -1).filter((id) => !keeping.includes(id))).toEqual([]);
    // The tutorial's last room hides its goal, as every puzzle room after it does, so a person meets that there first.
    expect(keeping).not.toContain(TUTORIAL_ORDER.at(-1));
    expect(KEEP_GOALS.filter((id) => !keeping.includes(id))).toEqual([]);
  });

  it('says why, in words', () => {
    for (const room of ROOMS.filter((candidate) => candidate.keepsGoal !== undefined)) {
      expect(typeof room.keepsGoal, room.id).toBe('string');
      // A reason, not a flag: words, not an empty string.
      expect(room.keepsGoal!.trim().split(/\s+/).length, room.id).toBeGreaterThan(2);
    }
  });
});

describe('whether a room hides its goal', () => {
  const plain = ROOMS.find((room) => room.id === 'balance')!;
  const keeping = ROOMS.find((room) => room.id === 'weigh-house')!;

  it('hides it, but not in a room that keeps it', () => {
    expect(hidesGoal({ file: plain })).toBe(true);
    expect(hidesGoal({ file: keeping })).toBe(false);
    for (const id of TUTORIAL_ORDER.slice(0, -1)) expect(hidesGoal({ file: ROOMS.find((room) => room.id === id)! }), id).toBe(false);
    expect(hidesGoal({ file: ROOMS.find((room) => room.id === TUTORIAL_ORDER.at(-1))! })).toBe(true);
  });
});

describe('what a model is told with the goal hidden', () => {
  it('in the goal\'s place, that the game does not tell its goal, to be worked out from the room', () => {
    expect(brief({})).toBe(NO_GOAL);
    expect(NO_GOAL).toMatch(/does not tell you its goal/);
    expect(NO_GOAL).toMatch(/work out from the room/);
    expect(brief({})).not.toContain('Goal of this game');
  });

  it('after the room\'s notes and the robot, where the goal would be; with a goal, the goal as ever', () => {
    expect(brief({ notes: 'The plank tips.', body: 'Your robot is solid.' })).toBe(`The plank tips.\n\nYour robot is solid.\n\n${NO_GOAL}`);
    expect(brief({ goal: 'Raise the flag.' })).toBe('Goal of this game: Raise the flag.');
  });
});

/**
 * Just enough of a page for the heads-up display to be made and its cards put up: every element takes what it is
 * given and finds a stand-in for whatever is asked of it. The page's body keeps what is added to it, in order.
 */
function fakePage(): { body: { children: { innerHTML: string }[] } } {
  const element = (): Record<string, unknown> => {
    const made: Record<string, unknown> = {
      innerHTML: '', className: '', textContent: '', style: {}, children: [] as unknown[],
      classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
      appendChild: (child: unknown) => { (made.children as unknown[]).push(child); return child; },
      querySelector: () => element(), querySelectorAll: () => [],
      addEventListener() {}, remove() {}, focus() {},
    };
    return made;
  };
  const page = { createElement: element, body: element() };
  (globalThis as Record<string, unknown>).document = page;
  return page as unknown as { body: { children: { innerHTML: string }[] } };
}

describe('what a person is shown with the goal hidden', () => {
  const desc = build(defineRoom({
    id: 'test', title: 'Lamp and lever', group: 'test', goal: 'Light the lamp over the door.', palette: 'meadow',
    size: [6, 3, 6], spawn: { at: [0, 2.5], look: [0, 1, 0] }, build: (r) => { r.goal(() => false); },
  } satisfies RoomFile));

  /** The heads-up display, the goal hidden or not, and what it shows: its pill, and its help and pause cards. */
  const shown = ({ goalHidden, shownDesc = desc }: { goalHidden: boolean; shownDesc?: typeof desc }) => {
    const page = fakePage();
    try {
      const hud = new Hud(shownDesc, undefined, false, '', { goalHidden });
      const pill = page.body.children[0].innerHTML;
      hud.help(shownDesc, () => {});
      const help = page.body.children.at(-1)!.innerHTML;
      hud.paused(shownDesc, () => {});
      const paused = page.body.children.at(-1)!.innerHTML;
      return { pill, help, paused };
    } finally {
      delete (globalThis as Record<string, unknown>).document;
    }
  };

  it('gives the title without the goal, and on the help and pause cards a line in its place', () => {
    const hidden = shown({ goalHidden: true });
    expect(hidden.pill).toContain('Lamp and lever');
    for (const html of [hidden.pill, hidden.help, hidden.paused]) expect(html).not.toContain('Light the lamp');
    expect(hidden.help).toContain(`<div class="goal">${GOAL_HIDDEN}</div>`);
    expect(hidden.paused).toContain(`<div class="goal">${GOAL_HIDDEN}</div>`);
    expect(GOAL_HIDDEN).toMatch(/work out from the room what it wants/i);
    expect(GOAL_HIDDEN).toMatch(/balloons fall when it is done/);
  });

  it('gives the goal as ever unless asked to hide it', () => {
    const plain = shown({ goalHidden: false });
    expect(plain.pill).toContain('<div class="aim">Light the lamp over the door.</div>');
    expect(plain.help).toContain('<div class="goal">Light the lamp over the door.</div>');
    expect(plain.paused).toContain('<div class="goal">Light the lamp over the door.</div>');
    expect(plain.help).not.toContain(GOAL_HIDDEN);
  });

  it('gives a tutorial room\'s lesson in the goal\'s place, goal hidden or not, on the pill and both cards', () => {
    const lessonDesc = { ...desc, lesson: 'Light the lamp: hold E and move the mouse sideways.' };
    for (const goalHidden of [false, true]) {
      const withLesson = shown({ goalHidden, shownDesc: lessonDesc });
      expect(withLesson.pill, `goal hidden: ${goalHidden}`).toContain('<div class="aim">Light the lamp: hold E and move the mouse sideways.</div>');
      for (const html of [withLesson.help, withLesson.paused]) {
        expect(html, `goal hidden: ${goalHidden}`).toContain('<div class="goal">Light the lamp: hold E and move the mouse sideways.</div>');
        expect(html).not.toContain(GOAL_HIDDEN);
      }
      for (const html of Object.values(withLesson)) expect(html).not.toContain('Light the lamp over the door.');
    }
  });
});

describe('what a person is shown in a tutorial room', () => {
  const desc = build(defineRoom({
    id: 'test', title: 'Lamp and lever', group: 'test', goal: 'Light the lamp over the door.', palette: 'meadow',
    size: [6, 3, 6], spawn: { at: [0, 2.5], look: [0, 1, 0] }, build: (r) => { r.goal(() => false); },
  } satisfies RoomFile));

  /** The pill, and the solved card, of a room that is the given tutorial step, or none. */
  const shownAt = ({ tutorial }: { tutorial?: { lesson: number; of: number } }) => {
    const page = fakePage();
    try {
      const hud = new Hud(desc, undefined, false, '', { tutorial });
      const pill = page.body.children[0].innerHTML;
      hud.solved(12, 4, { hints: 0, watched: false });
      return { pill, solved: page.body.children.at(-1)!.innerHTML };
    } finally {
      delete (globalThis as Record<string, unknown>).document;
    }
  };

  it('says which tutorial room it is, of how many, and in a puzzle room nothing of the sort', () => {
    expect(shownAt({ tutorial: { lesson: 3, of: 11 } }).pill).toContain('<div class="step">Tutorial 3 of 11</div>');
    expect(shownAt({}).pill).not.toContain('Tutorial');
  });

  it('says after the last tutorial room that the rooms from here on are puzzles, and after no other', () => {
    expect(shownAt({ tutorial: { lesson: 11, of: 11 } }).solved).toContain('That was the last tutorial room.');
    expect(shownAt({ tutorial: { lesson: 10, of: 11 } }).solved).not.toContain('last tutorial room');
    expect(shownAt({}).solved).not.toContain('last tutorial room');
  });
});

describe('the shear notice', () => {
  it('says the pin has sheared, what it held runs free, and that the reset mends it', () => {
    expect(NOTICED.sheared).toMatch(/^A pin has sheared: what it held runs free/);
    expect(NOTICED.sheared).toMatch(/Hold R to start again with it mended/);
  });
});
