//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Counterweight crane: a small tower crane stands loose on its four feet. Move a heavy crate in onto its plinth.
//
// The crane is not bolted down: each foot just stands in a shallow pad. A trolley runs along the jib, a fork
// rides up and down under it, and a heavy counterweight slides along the tail. The crate stands at the far
// end of the trolley's run, chocked so it can only leave by being lifted; its outline is on a low plinth
// closer in. The fork's two long lips run in under the crate's base board, either side of its runners.
//
// No single counterweight setting serves both the empty and the loaded crane. With the counterweight in,
// raising the fork only nods the crane forward onto its front feet and the crate stays where it is. Run the
// counterweight right out while the fork is still empty and the crane rocks back onto the buffer post behind
// its tail; tipped back, it holds the fork too high to get in under the crate. So the counterweight has to
// follow the load: fork under the crate, fork up (the crane nods), counterweight out until the crane stands
// up and lifts, and in over the plinth the fork sets it down. The emptied crane then rocks back on its tail onto the
// buffer post until the counterweight comes in again, but the goal asks only for the crate: putting the crane back on
// all four feet would be a chore after the puzzle, not part of it.
//
// Every tip is caught and undone by the counterweight: a nod by the crate under the fork, a backward rock by
// the buffer post. The masses and the feet's position are tuned so that every combination of counterweight
// stop, trolley stop and load stands or tips by at least 3.4 kg m about the edges of the feet. The motors are
// gentle enough that starting and stopping a part never rocks the crane, and the lips carry the crate back
// against stops at their near ends. Working the trolley before the crane has stood up only slides the lips
// out from under the chocked crate. The engine's joints leak a little momentum into a loose body carrying
// other jointed bodies, so the feet stand in rimmed pads, frictionless so they never hold the crane up.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const X0 = -1.0; // the mast
const Z = -0.9; // the crane's plane
const FEET_X = -0.130; // the feet's centre, from the mast (tunes the balance)
const A = 0.5; // feet stand 1 m apart
const FOOT = 0.1;
const JIB_Y = 1.85; // jib and tail rails
const TAIL = -1.87; // the tail's end, from the mast
const CW = [0.2, 0.7, 1.2, 1.7]; // counterweight stops, behind the mast
const REACH = [0.95, 1.33, 2.0]; // trolley stops: a crate set down at the middle one clears plinth and chocks
const TROLLEY_START = 1;
const CRATE_R = 2.0;
const PLINTH_R = 0.95;
const PLINTH_H = 0.05;
const LIFT = [0, 0.16]; // fork down (lips in the gap under the crate's base) and up
const LIP_Y = 0.05;
const BUMP = 0.012; // a low ramp at each lip's far end
const LIP_TILT = 1.5; // degrees, far end up: a raised crate settles back against the stops at the lips' near ends
const CB_Y = 0.65; // the fork's crossbar
const CRATE_Y = 0.35;
const BUFFER_GAP = 0.07; // tail to buffer: the crane rocks back about 2 degrees

const YELLOW = 2, STEEL = '#5b5650', CONCRETE = '#a29a8e', WOOD = '#c08d58', WOOD_DARK = '#8a6038', RUBBER = '#3d3a37';

export default defineRoom({
  id: 'counterweight-crane',
  number: 55,
  title: 'Counterweight crane',
  group: 'Cranes and grippers',
  abilities: ['planning'],
  goal: 'Set the crate down in its outline on the plinth.',
  notes: 'The crane is not bolted down. The trolley runs along the jib, the fork rides up and down under it, and the counterweight slides along the tail.',
  palette: 'sunroom',
  size: [7.4, 3.2, 6.5],
  spawn: { at: [0.7, 2.5], look: [-0.35, 0.9, Z] },
  solution: [
    { click: 'trolley', times: 1 },
    { click: 'fork', times: 1 },
    { click: 'counterweight', times: 3 },
    { click: 'trolley', times: -2 },
    { click: 'fork', times: -1 },
  ],
  build(r) {
    // The crane: feet, base, mast, a jib of two rails and a tail of two rails, one loose body. The peak, its
    // ties, the cab and the lattice are drawn only. It is frictionless (it touches only the floor and its pads,
    // so the floor's own friction still holds its feet) and its rocking is well damped, so a tip settles.
    const mastTop = JIB_Y - 0.03;
    const lattice: PartDef[] = [];
    const panel = (mastTop - 0.3) / 5, brace = trig.hypot(0.15, panel), lean = (trig.atan2(0.15, panel) * 180) / Math.PI;
    for (let y = 0.3; y < mastTop - 0.01; y += panel) {
      for (const sz of [-1, 1]) {
        for (const sign of [-1, 1]) lattice.push(part.box([0.014, brace, 0.006], { at: [0, y + panel / 2, sz * 0.083], rot: [0, 0, sign * lean], color: STEEL, visualOnly: true }));
        lattice.push(part.box([0.16, 0.014, 0.006], { at: [0, y, sz * 0.083], color: STEEL, visualOnly: true }));
      }
    }
    const ties: PartDef[] = [];
    const peak: [number, number] = [0, JIB_Y + 0.72];
    for (const [x, y] of [[2.24, JIB_Y + 0.03], [TAIL + 0.03, JIB_Y + 0.03]]) {
      const dx = x - peak[0], dy = y - peak[1], len = trig.hypot(dx, dy), ang = (trig.atan2(dy, dx) * 180) / Math.PI;
      for (const sz of [-1, 1]) ties.push(part.box([len, 0.012, 0.012], { at: [(x + peak[0]) / 2, (y + peak[1]) / 2, sz * 0.13], rot: [0, 0, ang], color: STEEL, visualOnly: true }));
    }
    const crane = r.body({
      name: 'crane', at: [X0, 0, Z], mass: 14, role: 'fixed', color: YELLOW, friction: 0, angularDamping: 8,
      parts: [
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([FOOT, 0.05, FOOT], { at: [FEET_X + sx * A, 0.025, sz * A], color: STEEL }))),
        part.box([1.16, 0.08, 0.1], { at: [FEET_X, 0.09, -A] }),
        part.box([1.16, 0.08, 0.1], { at: [FEET_X, 0.09, A] }),
        part.box([0.12, 0.08, 2 * A], { at: [FEET_X, 0.09, 0] }),
        part.box([0.44, 0.12, 0.44], { at: [0, 0.19, 0] }),
        part.box([0.16, JIB_Y - 0.25, 0.16], { at: [0, 0.25 + (JIB_Y - 0.25) / 2, 0] }),
        part.box([2.3, 0.06, 0.04], { at: [1.1, JIB_Y, -0.07] }),
        part.box([2.3, 0.06, 0.04], { at: [1.1, JIB_Y, 0.07] }),
        part.box([0.04, 0.06, 0.18], { at: [2.27, JIB_Y, 0] }),
        part.box([1.9, 0.06, 0.05], { at: [(0.05 + TAIL) / 2, JIB_Y, -0.1] }),
        part.box([1.9, 0.06, 0.05], { at: [(0.05 + TAIL) / 2, JIB_Y, 0.1] }),
        part.box([0.04, 0.2, 0.26], { at: [TAIL - 0.02, JIB_Y + 0.04, 0] }),
        ...lattice,
        part.box([0.08, peak[1] - JIB_Y, 0.08], { at: [0, (peak[1] + JIB_Y) / 2, 0], visualOnly: true }),
        part.box([0.06, 0.04, 0.3], { at: [0, peak[1], 0], color: STEEL, visualOnly: true }),
        ...ties,
        part.box([0.24, 0.24, 0.2], { at: [0.2, JIB_Y - 0.17, 0.2], visualOnly: true }),
        part.box([0.005, 0.12, 0.14], { at: [0.322, JIB_Y - 0.14, 0.2], color: '#7fb3cf', visualOnly: true }),
        part.box([0.18, 0.12, 0.005], { at: [0.2, JIB_Y - 0.14, 0.302], color: '#7fb3cf', visualOnly: true }),
      ],
    });

    // Each foot stands loose in a shallow pad, which keeps it from wandering but lets it lift.
    const rim = 0.025, gap = FOOT / 2 + 0.006, bar = 0.03;
    r.body({
      at: [X0 + FEET_X, 0, Z], fixed: true, color: '#8a837a', friction: 0,
      parts: [-1, 1].flatMap((sx) => [-1, 1].flatMap((sz) => {
        const cx = sx * A, cz = sz * A;
        return [
          part.box([2 * (gap + bar), rim, bar], { at: [cx, rim / 2, cz - gap - bar / 2] }),
          part.box([2 * (gap + bar), rim, bar], { at: [cx, rim / 2, cz + gap + bar / 2] }),
          part.box([bar, rim, 2 * gap], { at: [cx - gap - bar / 2, rim / 2, cz] }),
          part.box([bar, rim, 2 * gap], { at: [cx + gap + bar / 2, rim / 2, cz] }),
        ];
      })),
    });

    // The counterweight: concrete slabs riding on the tail rails. Its motor is gentle, so that starting and
    // stopping it never rocks the crane, but strong enough to push it up the tail of a nodding crane.
    const cwY = JIB_Y + 0.03 + 0.13;
    const cw = r.body({
      name: 'counterweight', at: [X0 - CW[0], cwY, Z], mass: 20, role: 'worked', color: CONCRETE,
      parts: [
        part.box([0.3, 0.26, 0.2]),
        ...[-0.043, 0.043].map((y) => part.box([0.304, 0.008, 0.204], { at: [0, y, 0], color: '#7d766c', visualOnly: true })),
      ],
    });
    r.slide(crane, cw, {
      at: [X0 - CW[0], cwY, Z], axis: [-1, 0, 0], stops: CW.map((c) => c - CW[0]), start: 0,
      stiffness: 2500, damping: 900, maxForce: 20, handle: { name: 'counterweight', at: [0, 0, 0.1], normal: [0, 0, 1] },
    });

    // The trolley runs on the jib rails; the fork's post slides up and down through it.
    const r0 = REACH[TROLLEY_START], tY = JIB_Y + 0.06;
    const trolley = r.body({
      name: 'trolley', at: [X0 + r0, tY, Z], mass: 2, role: 'worked',
      parts: [
        part.box([0.26, 0.06, 0.2]),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.cylinder(0.025, 0.02, { at: [sx * 0.09, -0.01, sz * 0.105], rot: [90, 0, 0], color: STEEL, visualOnly: true }))),
      ],
    });
    r.slide(crane, trolley, {
      at: [X0 + r0, tY, Z], axis: [1, 0, 0], stops: REACH.map((x) => x - r0), start: TROLLEY_START,
      stiffness: 2500, damping: 800, maxForce: 60, handle: { name: 'trolley', at: [0, 0, 0.1], normal: [0, 0, 1] },
    });

    // The fork: a post, a crossbar and two arms, each ending in a long lip that goes in under the crate's base
    // board. The lips rise slightly towards their far ends, so a raised crate settles back against stops at
    // their near ends; a low ramp at the far ends stops it creeping off, yet lets the lips slide out from under
    // a crate that is still held by its chocks.
    const ramTop = JIB_Y + 0.12, ramBottom = CB_Y + 0.03;
    const fork = r.body({
      name: 'fork', at: [X0 + r0, CB_Y, Z], mass: 1, role: 'worked', friction: 0.8,
      parts: [
        part.box([0.05, ramTop - ramBottom, 0.05], { at: [0, (ramTop + ramBottom) / 2 - CB_Y, 0] }),
        part.box([0.08, 0.06, 0.7]),
        ...[-1, 1].flatMap((s) => [
          part.box([0.06, CB_Y - LIP_Y + 0.03, 0.04], { at: [0, (LIP_Y - CB_Y) / 2, s * 0.335] }),
          part.box([0.48, 0.03, 0.14], { at: [0, LIP_Y - CB_Y, s * 0.26], rot: [0, 0, LIP_TILT] }),
          part.box([0.02, 0.03, 0.12], { at: [-0.235, LIP_Y - CB_Y + 0.024, s * 0.25] }),
          part.wedge([0.03, BUMP, 0.12], { at: [0.225, LIP_Y - CB_Y + 0.015 + 0.006 + BUMP / 2, s * 0.25], rot: [0, 180, 0] }),
        ]),
      ],
    });
    r.slide(trolley, fork, {
      at: [X0 + r0, CB_Y, Z], axis: [0, 1, 0], stops: LIFT, start: 0,
      stiffness: 30000, damping: 6000, maxForce: 275, handle: { name: 'fork', at: [0, -0.05, 0.355], normal: [0, 0, 1], along: [0, 1, 0] },
    });

    // The crate on a base board and two runners, chocked on the side towards the crane, so it can only come in
    // by being lifted clear.
    const crate = r.body({
      name: 'crate', at: [X0 + CRATE_R, CRATE_Y, Z], mass: 25, role: 'cargo', color: WOOD, friction: 0.8,
      parts: [
        part.box([0.42, 0.4, 0.42]),
        part.box([0.42, 0.03, 0.56], { at: [0, -0.215, 0], color: WOOD_DARK }),
        part.box([0.42, 0.12, 0.08], { at: [0, -0.29, -0.12], color: WOOD_DARK }),
        part.box([0.42, 0.12, 0.08], { at: [0, -0.29, 0.12], color: WOOD_DARK }),
        ...[-0.11, 0.11].map((y) => part.box([0.43, 0.045, 0.43], { at: [0, y, 0], color: WOOD_DARK, visualOnly: true })),
      ],
    });
    r.body({
      at: [X0 + CRATE_R, 0, Z], fixed: true, color: WOOD_DARK,
      parts: [-1, 1].map((sz) => part.box([0.04, 0.06, 0.09], { at: [-0.24, 0.03, sz * 0.12] })),
    });

    // The plinth: narrower than the crate's base, so the fork's lips pass down either side of it.
    r.box({ at: [X0 + PLINTH_R, PLINTH_H / 2, Z], size: [0.28, PLINTH_H, 0.32], fixed: true });

    // The buffer post behind the tail, with a rubber pad where the tail meets it.
    const padX = X0 + TAIL - 0.04 - BUFFER_GAP;
    r.body({
      at: [padX - 0.05, 0, Z], fixed: true,
      parts: [
        part.box([0.04, 0.2, 0.2], { at: [0.03, JIB_Y + 0.04, 0], color: RUBBER }),
        part.box([0.1, JIB_Y + 0.16, 0.12], { at: [-0.04, (JIB_Y + 0.16) / 2, 0] }),
        part.box([0.4, 0.04, 0.4], { at: [-0.04, 0.02, 0] }),
      ],
    });

    r.goal(r.outline(crate, { at: [X0 + PLINTH_R, PLINTH_H + CRATE_Y, Z] }));
  },
});
