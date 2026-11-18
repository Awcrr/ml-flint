//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Masts and wall: land a crate on its outline on the far side of a low wall, with ropes from two masts.
//
// The crate hangs by its bail from two pairs of ropes of fixed length. Each pair hangs from the arm of a
// carriage that rides up and down a mast; one mast stands on either side of the wall, its arm reaching out
// over its own side, the left one over the crate and the right one over the outline. The crate hangs
// wherever the ropes let it fall lowest, so it is steered through the height and width of the room only by
// trading one carriage's height against the other's. Hauling the right carriage first drags the crate
// across the floor and pins it, tipped, against the wall; easing the left one before the right has taken up
// just lets the crate sag back down. It has to go up on the left ropes, across as the right ones take up,
// over as the left ones ease, then down on the right. Only with both carriages at the tops of their masts
// does it clear the coping. The ropes pass through a slot in the wall, too narrow for the crate.

import { defineRoom, part } from '../core/builder.ts';

const Z = -1.0; // the plane the ropes and crate swing in
const D = 0.55; // each arm's tip stands over the crate's start (-D) or its outline (+D)
const ARM = 0.42; // mast to tip
const ROPE = 1.45;
const CRATE: [number, number, number] = [0.36, 0.28, 0.36];
const RING = 0.24; // the bail's bar, where the ropes are tied, above the crate's centre
const WALL_H = 0.98; // the wall, then a coping on top that overhangs both faces
const COPING = 0.06;
const SLOT = 0.18;
const PAIR = 0.07; // each tackle is a pair of ropes, this far either side of the swing plane, so the crate keeps square
// Heights of the arms' tips at each stop, low to high. The left carriage starts at stop 2, the right at 0.
// Only the top stop takes the crate over the coping; one stop lower leaves it jammed against the wall's face.
const STOPS = [1.2, 1.56, 1.81, 2.06, 2.31, 2.56, 3.0];
const MAST_H = 3.25;

export default defineRoom({
  id: 'yard-and-stay',
  number: 17,
  title: 'Masts and wall',
  group: 'Cranes and grippers',
  abilities: ['planning'],
  goal: 'Land the crate on its outline on the far side of the wall.',
  notes: 'The crate hangs from two pairs of ropes. Each pair hangs from the arm of a carriage that rides up and down its mast. A rope only pulls.',
  palette: 'harbour',
  size: [7, 3.5, 7],
  spawn: { at: [-0.9, 3.0], look: [0.15, 1.4, Z] },
  solution: [
    { click: 'left carriage', times: 4 },
    { click: 'right carriage', times: 6 },
    { click: 'left carriage', times: -6 },
    { click: 'right carriage', times: -4 },
  ],
  build(r) {
    // The wall: two panels either side of a narrow slot, each capped with a coping.
    const panel = 0.45;
    r.body({
      at: [0, 0, Z], fixed: true,
      parts: [-1, 1].flatMap((s) => [
        part.box([0.12, WALL_H, panel], { at: [0, WALL_H / 2, s * (SLOT + panel) / 2] }),
        part.box([0.22, COPING, panel], { at: [0, WALL_H + COPING / 2, s * (SLOT + panel) / 2] }),
      ]),
    });

    const carriage = (side: -1 | 1, name: string, start: number) => {
      const mx = side * (D + ARM), y0 = STOPS[start];
      const mast = r.body({
        at: [mx, MAST_H / 2, Z], fixed: true,
        parts: [part.box([0.1, MAST_H, 0.1]), part.box([0.26, 0.05, 0.26], { at: [0, -MAST_H / 2 + 0.025, 0] }), part.box([0.16, 0.05, 0.16], { at: [0, MAST_H / 2 + 0.025, 0] })],
      });
      const c = r.body({
        name, at: [mx, y0, Z], role: 'worked', mass: 2,
        parts: [
          part.box([0.2, 0.3, 0.2], { at: [0, 0.04, 0] }),
          part.box([ARM, 0.07, 0.07], { at: [-side * ARM / 2, 0.12, 0] }),
          part.box([0.06, 0.06, 2 * PAIR + 0.06], { at: [-side * ARM, 0.06, 0] }),
          // An eye under the arm's tip for each rope, down to where the rope is tied.
          ...[-PAIR, PAIR].map((dz) => part.box([0.02, 0.04, 0.02], { at: [-side * ARM, 0.02, dz], visualOnly: true })),
        ],
      });
      r.slide(mast, c, {
        at: [mx, y0, Z], axis: [0, 1, 0], stops: STOPS.map((s) => s - y0), start,
        stiffness: 3000, damping: 2500, maxForce: 90,
        handle: { name, at: [0, 0.04, 0.1], normal: [0, 0, 1] },
      });
      return c;
    };
    const left = carriage(-1, 'left carriage', 2);
    const right = carriage(1, 'right carriage', 0);

    const y = CRATE[1] / 2;
    const crate = r.body({
      name: 'crate', at: [-D, y, Z], mass: 5, color: 5, friction: 0.7, linearDamping: 1.6, angularDamping: 2,
      parts: [
        part.box(CRATE),
        // The bail: two posts and a bar across the top, the ropes tied at its ends.
        part.box([0.025, RING - y, 0.025], { at: [0, (y + RING) / 2, -PAIR], visualOnly: true }),
        part.box([0.025, RING - y, 0.025], { at: [0, (y + RING) / 2, PAIR], visualOnly: true }),
        part.box([0.03, 0.03, 2 * PAIR + 0.05], { at: [0, RING, 0], visualOnly: true }),
      ],
    });
    for (const dz of [-PAIR, PAIR]) {
      const bail: [number, number, number] = [-D, y + RING, Z + dz];
      r.rope(left, crate, { anchorA: [-D, STOPS[2], Z + dz], anchorB: bail, length: ROPE });
      r.rope(right, crate, { anchorA: [D, STOPS[0], Z + dz], anchorB: bail, length: ROPE });
    }

    r.goal(r.outline(crate, { at: [D, y, Z] }));
  },
});
