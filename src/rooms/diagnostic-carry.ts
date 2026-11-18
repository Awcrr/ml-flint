//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crate and table: a crate on the floor and its outline on a table. A tutorial room, won in seconds, for learning the
// controls rather than a puzzle.
//
// It exercises carrying: a click takes the crate, the carried crate is drawn where it would land (red where it cannot
// go), and a click puts it down, or a right click. Aimed anywhere near the outline it snaps into a seat there.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal), as every tutorial room does: its goal says
// in words that the crate goes on its outline, the first piece a player carries, so that rooms after it can show only
// the outline.

import { defineRoom, part } from '../core/builder.ts';

const TOP = 0.75; // the table top's middle
const AT: [number, number] = [0.8, -1]; // the table's middle, and the outline's
const CRATE: [number, number, number] = [0.3, 0.25, 0.3];

export default defineRoom({
  id: 'diagnostic-carry',
  number: 4,
  title: 'Crate and table',
  group: 'Tutorial',
  abilities: [],
  goal: 'Put the crate on its outline on the table.',
  keepsGoal: 'A tutorial room: its goal says in words that the crate goes on its outline, the first piece a player carries, so that rooms after it can show only the outline.',
  lesson: 'Put the crate on its outline on the table. Click the crate to pick it up, then click the spot where you want to put it down. While you carry the crate, a pale copy shows where it will land. The copy turns red where the crate cannot go.',
  notes: 'A click takes the crate, and a click puts it down where the crosshair is.',
  palette: 'sunroom',
  size: [6, 3, 5],
  spawn: { at: [0, 1.2], look: [0, 0.5, -1] },
  solution: [{ take: 'crate' }, { put: 'crate', on: 'table' }],
  build(r) {
    r.body({
      name: 'table', at: [AT[0], TOP, AT[1]], fixed: true, friction: 0.9,
      parts: [
        part.box([1, 0.05, 0.7]),
        ...[-0.45, 0.45].flatMap((x) => [-0.3, 0.3].map((z) => part.box([0.05, TOP, 0.05], { at: [x, -TOP / 2, z] }))),
      ],
    });
    const crate = r.box({ name: 'crate', at: [-0.9, CRATE[1] / 2, -0.8], size: CRATE, mass: 2, carry: true, color: 3, friction: 0.9 });
    const home: [number, number, number] = [AT[0], TOP + 0.025 + CRATE[1] / 2 + 0.002, AT[1]];
    r.seat({ name: 'spot', at: home, accepts: [crate], radius: 0.2 });
    r.goal(r.outline(crate, { at: home }));
  },
});
