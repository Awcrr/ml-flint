//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Plunger and gate: a spring plunger shoves the cargo box down a passage, and a gate box towed along a bay
// is the only thing that can stop it at the end.
//
// The plunger carriage drives a free push rod through a coil spring. The rod shoves the cargo box along a
// slick steel passage, and the box slides on past its outline into the bay across the passage's end; drawing
// the plunger back early does not help, because the box is already coasting. The gate box sits in that bay,
// towed on a second coil spring by the leash carriage. Parked in the passage mouth it is the stop the cargo
// strikes; but the plunger's spring is then squeezed, and it goes on pushing for as long as the plunger stays
// in, so the moment the gate is towed on, the cargo follows it into the bay. The cargo has to be stopped by
// the gate, the plunger drawn back, and only then the gate towed on to its own place further along the bay.

import { defineRoom, part } from '../core/builder.ts';

const T = 0.62; // the passage floor
const TB = T - 0.02; // the bay floor, a step lower
const XP = -0.5; // the passage's centre line; it runs away from the player, along -z
const ZB = -0.8; // the bay's near side, where the passage ends
const BAY = 0.28; // the bay's inside width
const GZ = ZB - BAY / 2; // the bay's centre line, along x
const WALL = 0.04;
const WALL_H = 0.08;
const LEASH = 0.45; // gate travel per leash stop

export default defineRoom({
  id: 'plunger-and-gate',
  number: 18,
  title: 'Plunger and gate',
  group: 'Springs',
  abilities: ['planning'],
  goal: 'Leave the cargo box on its outline at the end of the passage and the gate box on its outline further along the bay, both at once.',
  notes: 'Two carriages slide in their slots. The plunger drives a push rod through a coil spring; the leash tows the gate box on another. The passage floor is slick steel.',
  palette: 'workshop',
  size: [7, 3, 6],
  spawn: { at: [1.3, 1.0], look: [-0.4, 0.6, -0.45] },
  solution: [
    { click: 'leash', times: 1 },
    { click: 'plunger', times: 1 },
    { click: 'plunger', times: -1 },
    { click: 'leash', times: 1 },
  ],
  build(r) {
    // Two benches in an L: a long slotted passage with a slick steel floor, and a bay across its far end whose
    // floor is a step lower. Each box slides on one unbroken top, with no seam to catch on. The low walls stop short of the bay, so
    // the gate box never brushes a corner; a bar over the bay's near side, clear above the cargo box, keeps the
    // taller gate box square.
    const z0 = ZB + 1.95; // the passage's near end
    const ze = ZB + 0.05; // where the passage and its walls stop, short of the bay
    const bx0 = XP - 0.71, bx1 = XP + 1.82; // the bay's outer ends
    const far = ZB - BAY - WALL, near = ze + WALL; // the bay's far and near walls
    const slab = (xa: number, xb: number, y0: number, y1: number, za: number, zb: number) =>
      part.box([xb - xa, y1 - y0, zb - za], { at: [(xa + xb) / 2, (y0 + y1) / 2, (za + zb) / 2] });
    const low = (xa: number, xb: number, za: number, zb: number, y0 = T) => slab(xa, xb, y0, T + WALL_H, za, zb);
    const leg = (x: number, z: number, top: number) => part.box([0.08, top - 0.06, 0.08], { at: [x, (top - 0.06) / 2, z] });
    const passage = r.body({
      name: 'passage', at: [0, 0, 0], fixed: true, friction: 0,
      parts: [
        { ...slab(XP - 0.25, XP + 0.25, T - 0.06, T, ZB - 0.003, z0 + 0.12), color: '#aab6bd' },
        low(XP - 0.13 - WALL, XP - 0.13, ze, z0 + 0.05),
        low(XP + 0.13, XP + 0.13 + WALL, ze, z0 + 0.05),
        low(XP - 0.13, XP + 0.13, z0 + 0.01, z0 + 0.05),
        leg(XP - 0.19, z0 + 0.06, T), leg(XP + 0.19, z0 + 0.06, T),
      ],
    });
    const bay = r.body({
      name: 'bay', at: [0, 0, 0], fixed: true, friction: 0.3,
      parts: [
        slab(bx0 - 0.06, bx1 + 0.06, TB - 0.06, TB, far - 0.06, near + 0.06),
        // The near side, open at the passage mouth; the far side; the two ends.
        low(bx0, XP - 0.13 - WALL, ze, near, TB),
        low(XP + 0.13 + WALL, bx1, ze, near, TB),
        low(bx0, bx1, far, ZB - BAY, TB),
        low(bx0, bx0 + WALL, ZB - BAY, near, TB),
        low(bx1 - WALL, bx1, ZB - BAY, near, TB),
        // The guide bar over the near side, on a post at each end.
        slab(bx0, bx1, T + 0.24, T + 0.27, ZB, ZB + WALL),
        slab(bx0, bx0 + WALL, TB, T + 0.24, ZB, ZB + WALL),
        slab(bx1 - WALL, bx1, TB, T + 0.24, ZB, ZB + WALL),
        ...[bx0, bx1].flatMap((x) => [leg(x, far - 0.02, TB), leg(x, near + 0.02, TB)]),
      ],
    });

    // The plunger: a carriage at the near end of the slot, a coil spring, and a push rod with a broad head.
    const cz = ZB + 1.75, cy = T + 0.075;
    const plunger = r.body({
      name: 'plunger', at: [XP, cy, cz], mass: 3, role: 'worked',
      parts: [part.box([0.22, 0.14, 0.2])],
    });
    r.slide(passage, plunger, {
      at: [XP, cy, cz], axis: [0, 0, -1], stops: [0, 0.9],
      stiffness: 2000, damping: 1200, maxForce: 150,
    });
    const headZ = ZB + 0.82, ry = T + 0.07;
    const rod = r.body({
      name: 'push rod', at: [XP, ry, headZ], mass: 0.8, role: 'worked',
      parts: [part.box([0.2, 0.12, 0.06]), part.cylinder(0.022, 0.3, { at: [0, 0, 0.18], rot: [90, 0, 0] })],
    });
    // Free to slide, as far as the bay's edge.
    r.slide(passage, rod, { at: [XP, ry, headZ], axis: [0, 0, -1], limits: [0, 0.8], friction: 2 });
    r.spring(plunger, rod, { anchorA: [XP, ry, cz - 0.1], anchorB: [XP, ry, headZ + 0.33], stiffness: 80, damping: 20 });

    // Frictionless on the steel, it coasts until something stops it; a little drag settles it in the end.
    const cargo = r.box({ name: 'cargo', at: [XP, T + 0.1, ZB + 0.65], size: [0.24, 0.2, 0.24], mass: 1.5, color: 3, friction: 0, linearDamping: 0.4 });

    // The gate box in the bay, and the leash carriage further along that tows it on a long coil spring.
    const gx = XP - LEASH, gy = TB + 0.15;
    const gate = r.box({ name: 'gate', at: [gx, gy, GZ], size: [0.4, 0.3, 0.26], mass: 1.5, color: 4, friction: 0 });
    const lx = gx + 0.2 + 0.9 + 0.1, ly = TB + 0.105;
    const leash = r.body({
      name: 'leash', at: [lx, ly, GZ], mass: 2, role: 'worked',
      parts: [part.box([0.2, 0.2, 0.24])],
    });
    r.slide(bay, leash, {
      at: [lx, ly, GZ], axis: [1, 0, 0], stops: [0, LEASH, 2 * LEASH],
      stiffness: 3000, damping: 750, maxForce: 150,
    });
    r.spring(leash, gate, { anchorA: [lx - 0.1, gy, GZ], anchorB: [gx + 0.2, gy, GZ], stiffness: 150, damping: 25 });

    r.goal(
      r.outline(cargo, { at: [XP, T + 0.1, ZB + 0.1] }),
      // Where the towed gate settles: a little short of its leash, held back by the floor.
      r.outline(gate, { at: [XP + LEASH - 0.02, gy, GZ] }),
    );
  },
});
