//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Balance: a crate weighs down one pan of a beam balance. Bring the beam level with the weights on the table.
//
// The beam swings freely on its post and a heavy bob under the pivot pulls it back towards level, so it
// shows which side is heavier and by roughly how much. Each pan hangs from its end of the beam, so where a
// weight sits on the pan does not matter, only how heavy it is. The weights are all of one material: size
// shows mass. Only one choice of weights matches the crate.
//
// Variants: the crate weighs 4, 5, 7 or 8 kg; the weights are 1, 2, 3 and 6 kg in all four. Each of those masses is
// matched by one choice of weights only: 4 = 3 + 1, 5 = 3 + 2, 7 = 6 + 1, 8 = 6 + 2 (most others two ways: 3 is 3 or
// 1 + 2, 6 is 6 or 1 + 2 + 3, 9 is 6 + 3 or 6 + 2 + 1). Each answer is one of the two big weights and one of the two
// small ones, so none contains another, and no solution passes through another variant's answer on the way: played on
// another crate, one ends 1 to 4 kg off. Each kilogram off tilts the beam about 14 degrees, and two put it on its stop
// at 26, against the goal's 2. The crate looks the same in all four, and holds the beam on its stop at the start in
// each, so a player tells them apart only by weighing: with the 6 on the other pan, which way the beam leans says
// whether the crate is lighter or heavier than the 6, and whether it leans part way or onto its stop says by how much.

import { defineRoom, level, part, type BodyRef } from '../core/builder.ts';
import { trig } from '../core/exact-math.ts';

const Z = -0.8;
const PIVOT_Y = 1.8;
const ARM = 0.75;
const HANG = 0.9;
const WEIGHTS = [1, 2, 3, 6];

// Each version: the crate's mass and the only weights that match it, heaviest first.
const VARIANTS = [
  { crate: 4, answer: [3, 1] },
  { crate: 5, answer: [3, 2] },
  { crate: 7, answer: [6, 1] },
  { crate: 8, answer: [6, 2] },
] as const;

export default defineRoom({
  id: 'balance',
  number: 13,
  title: 'Balance',
  group: 'Levers and weights',
  abilities: ['experimentation', 'quantitative-reasoning'],
  goal: 'Bring the balance beam level, with the crate still on its pan.',
  notes: 'The beam swings on its post. The weights on the table are carried and set down on a pan; bigger ones are heavier.',
  palette: 'sunroom',
  size: [7, 3, 6],
  spawn: { at: [0.4, 2.3], look: [0.2, 1.1, Z] },
  variants: VARIANTS,
  solution: ({ answer: [heavy, light] }) => [
    { take: `weight ${heavy}` },
    { put: `weight ${heavy}`, on: 'right pan', offset: [-0.1, 0] },
    { take: `weight ${light}` },
    { put: `weight ${light}`, on: 'right pan', offset: [0.12, 0.08] },
  ],
  build(r, { crate }) {
    const post = r.box({ at: [0, (PIVOT_Y - 0.06) / 2, Z], size: [0.12, PIVOT_Y - 0.06, 0.12], fixed: true });
    r.box({ at: [0, 0.03, Z], size: [0.6, 0.06, 0.4], fixed: true });

    const beam = r.body({
      name: 'beam', at: [0, PIVOT_Y, Z], mass: 1.2, role: 'cargo',
      parts: [
        part.box([2 * ARM + 0.1, 0.06, 0.08]),
        // The bob's rod, hanging in front of the post, and an arm out to it from the beam.
        part.box([0.04, 0.5, 0.03], { at: [0, -0.25, 0.17] }),
        part.box([0.04, 0.04, 0.12], { at: [0, 0, 0.1], visualOnly: true }),
      ],
    });
    r.hinge(post, beam, { at: [0, PIVOT_Y, Z], axis: [0, 0, 1], limits: [-0.45, 0.45], friction: 5 });
    // The bob under the pivot that pulls the beam back towards level.
    const bob = r.ball({ at: [0, PIVOT_Y - 0.5, Z + 0.17], radius: 0.07, mass: 6, role: 'cargo' });
    r.weld(beam, bob);

    const pan = (side: -1 | 1, name: string): BodyRef => {
      const x = side * ARM, y = PIVOT_Y - HANG;
      const p = r.body({
        name, at: [x, y, Z], mass: 1, role: 'fixed', friction: 0.9,
        parts: [
          part.box([0.5, 0.04, 0.44]),
          part.box([0.5, 0.06, 0.02], { at: [0, 0.05, 0.21] }),
          part.box([0.5, 0.06, 0.02], { at: [0, 0.05, -0.21] }),
          part.box([0.02, 0.06, 0.44], { at: [0.24, 0.05, 0] }),
          part.box([0.02, 0.06, 0.44], { at: [-0.24, 0.05, 0] }),
          // A bail from its front and back rims up to the beam's end, clear of whatever stands on it.
          ...[-1, 1].map((s) => part.cylinder(0.012, trig.hypot(HANG - 0.11, 0.18), {
            at: [0, (HANG + 0.05) / 2, s * 0.11], rot: [(-s * trig.atan2(0.18, HANG - 0.11) * 180) / Math.PI, 0, 0], visualOnly: true,
          })),
        ],
      });
      r.hinge(beam, p, { at: [x, PIVOT_Y, Z], axis: [0, 0, 1], friction: 2 });
      return p;
    };
    pan(-1, 'left pan');
    pan(1, 'right pan');

    // The same crate in every version; only its mass changes.
    r.box({ name: 'crate', at: [-ARM, PIVOT_Y - HANG + 0.12, Z], size: [0.32, 0.2, 0.18], mass: crate, color: 3, friction: 0.9 });

    // A side table of weights, sized by mass at one density.
    r.box({ at: [1.9, 0.4, 0.1], size: [0.9, 0.8, 0.6], fixed: true });
    WEIGHTS.forEach((kg, i) => {
      const side = trig.cbrt(kg / 600);
      r.box({ name: `weight ${kg}`, at: [1.58 + i * 0.21, 0.8 + side / 2 + 0.001, 0.1], size: [side, side, side], mass: kg, carry: true, color: 2, friction: 0.9 });
    });

    // The pin the beam turns on, held in a cheek standing on the post's top just behind the beam.
    r.body({
      at: [0, PIVOT_Y, Z], fixed: true,
      parts: [
        part.box([0.08, 0.1, 0.012], { at: [0, -0.01, -0.047], visualOnly: true }),
        part.cylinder(0.012, 0.09, { at: [0, 0, -0.01], rot: [90, 0, 0], visualOnly: true, color: '#6b6470' }),
      ],
    });

    r.goal(level(beam, 2));
  },
});
