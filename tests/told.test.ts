//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What an agent is told of its action, as a person's screen tells them (src/play/hud.ts, harness/brief.ts): the
// refusal said under the crosshair on the same occasions as for a person, in the same words, with the click that brings
// a part back; nothing where a person is told nothing; and the words in the results' text, after the count.

import { describe, expect, it } from 'vitest';
import { inputRefusal, refusalSaid } from '../src/play/hud.ts';
import { status } from '../harness/brief.ts';

const refused = (reason: string) => ({ ok: false, reason }) as Parameters<typeof inputRefusal>[0]['result'];

describe('what a refused action is told', () => {
  it('says a part at the end of its travel goes no further, and which click brings it back', () => {
    expect(refusalSaid(inputRefusal({ kind: 'left_click', result: refused('end of travel') })!)).toBe('It goes no further that way. Right-click to bring it back.');
    expect(refusalSaid(inputRefusal({ kind: 'right_click', result: refused('end of travel') })!)).toBe('It goes no further that way. Click to bring it back.');
  });

  it('says why a put, push or pull was refused, and that a click reached nothing', () => {
    expect(refusalSaid(inputRefusal({ kind: 'put', result: refused('seats or floor') })!)).toBe('It goes only in its place, or on the floor');
    expect(refusalSaid(inputRefusal({ kind: 'push', result: refused('blocked') })!)).toBe('It does not fit there');
    expect(refusalSaid(inputRefusal({ kind: 'left_click', result: undefined })!)).toBe('Nothing to click there');
  });

  it('says nothing where a person is told nothing: a click refused for another reason, or one that worked', () => {
    expect(inputRefusal({ kind: 'left_click', result: refused('taken') })).toBeNull();
    expect(inputRefusal({ kind: 'left_click', result: { ok: true } as Parameters<typeof inputRefusal>[0]['result'] })).toBeNull();
  });

  it('puts what the screen said after the count, each in quotes, and nothing when it said nothing', () => {
    expect(status({ moving: 0, actions: 4 })).toBe('The rendered frame. Actions used: 4.');
    expect(status({ moving: 2, actions: 4, told: ['Nothing to click there', 'Something is holding it back'] }))
      .toBe('2 transition frames taken while the room moved, then the rendered frame at rest. Actions used: 4. The game says: "Nothing to click there" "Something is holding it back"');
  });
});
