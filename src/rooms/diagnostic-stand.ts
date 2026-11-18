//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Plank and flag: a long plank on a low pivot, a flag and an iron weight on its far end, which rests down. A tutorial
// room, won in seconds, for learning the robot's body rather than a puzzle.
//
// It exercises the body (see core/body.ts): the robot weighs 60 kg, steps up onto the plank's near end (under 30 cm up)
// and presses it down, and the far end rises with its flag into the flag's outline. Stepping off, it falls back. The
// iron is 20 kg, 1.3 m out, so anywhere on the near half more than about 45 cm from the pivot tips it.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal), as every tutorial room but the last does:
// its goal says in words what is to rise, in the first room where the robot is solid and its own weight is what raises it.

import { defineRoom, part } from '../core/builder.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;
/** The pivot's axle, the plank's half-length and thickness, and how far it tips either way (degrees). */
const AXLE = 0.13, HALF = 1.5, THICK = 0.06, TIP = 4.5;
const Z = -0.6;
/** Where the flag is welded on the plank's far end, and how tall its pole stands. */
const FLAG_X = -1.35, POLE = 0.9;

/** A point on the plank built level, turned with it by `degrees` about the axle. */
const tipped = (x: number, y: number, degrees: number): [number, number, number] => {
  const a = deg(degrees), dy = y - AXLE;
  return [x * trig.cos(a) - dy * trig.sin(a), AXLE + x * trig.sin(a) + dy * trig.cos(a), Z];
};

export default defineRoom({
  id: 'diagnostic-stand',
  number: 10,
  title: 'Plank and flag',
  group: 'Tutorial',
  abilities: [],
  goal: 'Raise the flag to its outline.',
  keepsGoal: 'A tutorial room: its goal says in words what is to rise, in the first room where the robot is solid and its own weight is what raises it.',
  lesson: 'Raise the flag to its outline. In this room your robot has a solid body that weighs 60 kg. Anything the robot stands on carries its weight.',
  notes: 'Your robot is solid here and weighs 60 kg. The plank tips on its pivot.',
  palette: 'meadow',
  size: [6, 3, 5],
  spawn: { at: [2.2, 1], look: [-0.5, 0.5, Z] },
  body: true,
  solution: [{ walk: [1.1, Z] }],
  build(r) {
    // The pivot: a low block under the plank's middle, its top 2 cm under the plank so the plank tips clear of it.
    const pivot = r.box({ at: [0, (AXLE - 0.02) / 2, Z], size: [0.24, AXLE - 0.02, 0.9], fixed: true });
    const plank = r.body({ name: 'plank', at: [0, AXLE + THICK / 2, Z], mass: 6, role: 'worked', parts: [part.box([2 * HALF, THICK, 0.8])] });
    r.hinge(pivot, plank, { at: [0, AXLE, Z], axis: [0, 0, 1], friction: 2, limits: [deg(-TIP), deg(TIP)] });
    // The far end's iron weight, which keeps it down, and the flag on its pole beside it.
    const iron = r.box({ name: 'iron', at: [-1.3, AXLE + THICK + 0.08, Z + 0.2], size: [0.18, 0.16, 0.18], mass: 20, color: '#4a4d55' });
    r.weld(plank, iron);
    const flag = r.body({
      name: 'flag', at: [FLAG_X, AXLE + THICK + POLE / 2, Z - 0.2], mass: 0.5, role: 'worked',
      parts: [part.cylinder(0.015, POLE), part.box([0.32, 0.2, 0.01], { at: [0.17, POLE / 2 - 0.12, 0], color: 1 })],
    });
    r.weld(plank, flag);
    // Its outline where the plank, tipped all the way the other way, holds it.
    const [x, y] = tipped(FLAG_X, AXLE + THICK + POLE / 2, -TIP);
    r.goal(r.outline(flag, { at: [x, y, Z - 0.2], rot: [0, 0, -TIP] }));
  },
});
