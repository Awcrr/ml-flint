//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ring of gears: one crank, two drums, two heavy portcullises, and five axles in a ring on a round board.
//
// The axles stand evenly round a circle, numbered round from the crank: 0 holds the crank and its gear, 1 and 3
// each a gear fixed to a cord drum, 2 and 4 are bare. Neighbouring axles are one mesh apart for gears of one
// size, so the crank turns drum 1 directly. Each drum's cord leaves the top of the drum and runs out over a
// pulley to the portcullis on its own side, so the drums lift their gates only turning opposite ways: the
// right one anticlockwise, the left one clockwise. A drum turned the wrong way pays out slack and its gate
// stays down or sinks back. Two loose gears of the right size and one larger one lie flat on the bench, and a gear
// goes on an axle only stood up to face the board.
//
// Every mesh reverses the turn. A gear on axle 2, the obvious bridge between the drums, makes drum 3 turn the
// same way as drum 1: one gate rises, and reversing the crank raises the other while the first sinks back. The
// long way round, through a gear on axle 4 beside the crank, puts one more mesh in the route, so drum 3 turns
// against drum 1 and both gates rise together. With both bare axles filled the five meshes close an odd ring,
// which cannot turn at all: the crank gives a few degrees and springs back to its stop. The larger gear fits
// no axle; its teeth would run into the neighbours'. A gate whose drum is left with no gear beside it sinks
// back, so it cannot be raised on one route and kept while the other is set up.
//
// The engine turns meshed gears through their joints, outward from the crank, so the turning follows the tree
// it finds and never closes a ring by itself. Each gear therefore also carries solid teeth hidden inside its
// drawn ones, narrower than the gaps they run in: they stay clear while the drive is consistent, and an odd
// ring brings tooth onto tooth all the way round to the crank. The gears are heavy because the engine's contacts
// are soft in proportion to the mass behind them; light gears let a locked ring's teeth press through each
// other. Crank stops are whole teeth, so a gear set on an axle finds its neighbours' teeth where it expects them.
// A drum with no gear beside it is free, with heavy friction: its gate sinks over a few seconds and the drum
// stops within a degree of where it started, because its cord starts only a few millimetres slack.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

// The gear board.
const WALL = -2.75;
const CY = 1.62; // centre of the ring
const BOARD_T = 0.06;
const BOARD_FRONT = WALL + BOARD_T;
const TEETH = 12;
const PITCH = 360 / TEETH; // degrees per tooth
const R = 0.26; // pitch radius of every ring gear
const GH = 0.05; // gear thickness
const SPACING = 0.965 * 2 * R; // shaft spacing at which the drawn teeth interleave
const RING = SPACING / (2 * trig.sin(deg(36)));
const GZ = BOARD_FRONT + 0.016 + GH / 2; // the plane the gears turn in
// Axle k stands at 36 + 72k degrees clockwise from the top: 0 crank (upper right), 1 drum (right),
// 2 bare (bottom), 3 drum (left), 4 bare (upper left).
const AXLES: [number, number][] = [0, 1, 2, 3, 4].map((k) => {
  const a = deg(36 + 72 * k);
  return [RING * trig.sin(a), CY + RING * trig.cos(a)];
});

// Masses: heavy gears keep the engine's tooth contacts firm (see above).
const CRANK_MASS = 4;
const DRUM_MASS = 6;
const IDLER_MASS = 4;
const GATE_MASS = 8;

// The drums and their cords.
const DRUM_R = 0.12;
const DRUM_FRICTION = 5; // a free drum's damping: its gate sinks at about a fifth of a metre a second
const SPOOL = '#d8b27a';
const DRUM_L = 0.07;
const DZ = GZ + GH / 2 + 0.012 + DRUM_L / 2; // the plane the cords run in
const SLACK = 0.004; // each cord starts a little slack, so a gate resting on its sill leaves its drum alone
const STEP = 60; // degrees per crank stop: two teeth
const LIFT_STEP = DRUM_R * deg(STEP);
const RAISE = 6; // crank stops that lift a gate from its sill to its outline
const LIFT = RAISE * LIFT_STEP - SLACK;
const STRETCH = 0.007; // how far a cord gives in the engine under a hanging gate

// The portcullises.
const GATE_X = 1.75;
const GATE_W = 0.8;
const GATE_H = 1.02;
const GATE_Y = 0.03 + GATE_H / 2;
const GATE_Z = WALL + 0.12;
const PULLEY_R = 0.085;
const PULLEY_Y = 2.42;

/** Tooth phases (degrees) that let every neighbouring pair interleave: a tooth faces a gap across each mesh. */
function phases(): number[] {
  // Across a mesh whose centre line points at phi: phaseA + phaseB = 2 phi + 180 + half a pitch (mod a pitch).
  const dir = (a: number, b: number) => (trig.atan2(AXLES[b][1] - AXLES[a][1], AXLES[b][0] - AXLES[a][0]) * 180) / Math.PI;
  const sum = (a: number, b: number) => 2 * dir(a, b) + 180 + PITCH / 2;
  const s = [sum(0, 1), sum(1, 2), sum(2, 3), sum(3, 4), sum(4, 0)];
  const mod = (x: number) => ((x % PITCH) + PITCH) % PITCH;
  const p = [mod((s[0] - s[1] + s[2] - s[3] + s[4]) / 2)];
  for (let k = 0; k < 4; k++) p.push(mod(s[k] - p[k]));
  return p;
}

/**
 * A gear of pitch radius `r` turning about its body's z axis: the drawn gear the engine meshes, a ring of solid
 * teeth and a disc inside the drawn ones (the teeth a third of the pitch wide, so they run clear of each other
 * with about 3 degrees to spare either way), and a drawn hub.
 */
function gearParts(r: number, color?: number | string): PartDef[] {
  const arc = (2 * Math.PI * r) / TEETH;
  const parts: PartDef[] = [part.gear(r, GH, TEETH, { rot: [90, 0, 0], visualOnly: true, color })];
  for (let i = 0; i < TEETH; i++) {
    const a = i * PITCH;
    parts.push(part.box([0.18 * r, 0.35 * arc, 0.6 * GH], { at: [0.92 * r * trig.cos(deg(a)), 0.92 * r * trig.sin(deg(a)), 0], rot: [0, 0, a], color }));
  }
  parts.push(part.cylinder(0.8 * r, 0.6 * GH, { rot: [90, 0, 0], color }));
  parts.push(part.cylinder(0.055, GH + 0.012, { rot: [90, 0, 0], color: '#8a7a66', visualOnly: true }));
  return parts;
}

export default defineRoom({
  id: 'ring-of-gears',
  number: 32,
  title: 'Ring of gears',
  group: 'Gears and cranks',
  abilities: ['combined-mechanisms'],
  goal: 'Raise both portcullises to their outlines.',
  notes: 'The crank turns its gear; gears side by side on the board turn each other. Each drum winds the cord to the portcullis on its side. A gear from the bench can be set on a bare axle.',
  palette: 'orchard',
  size: [8, 3.1, 5.5],
  spawn: { at: [0.2, 0.55], look: [0.1, 1.38, WALL] },
  solution: [
    { take: 'gear A' },
    { put: 'gear A', at: [AXLES[4][0], AXLES[4][1], BOARD_FRONT], rot: [0, 0, 0] },
    { click: 'crank', times: RAISE },
  ],
  build(r) {
    const ph = phases();

    // The round board, with a boss and a pin at each axle.
    const pins = AXLES.flatMap(([x, y]) => [
      part.cylinder(0.075, 0.008, { at: [x, y, BOARD_FRONT + 0.004], rot: [90, 0, 0], color: '#8a7a66' }),
      part.cylinder(0.026, GZ + GH / 2 + 0.03 - BOARD_FRONT, { at: [x, y, (BOARD_FRONT + GZ + GH / 2 + 0.03) / 2], rot: [90, 0, 0], color: '#6e604f' }),
    ]);
    const board = r.body({
      name: 'board', at: [0, 0, 0], fixed: true,
      parts: [
        part.cylinder(RING + R + 0.1, BOARD_T, { at: [0, CY, WALL + BOARD_T / 2], rot: [90, 0, 0], color: '#c9b48e' }),
        part.cylinder(RING + R + 0.13, 0.02, { at: [0, CY, WALL + 0.01], rot: [90, 0, 0], color: '#a3855f' }),
        ...pins,
      ],
    });

    // Axle 0: the crank and its gear.
    const crank = r.body({ name: 'crank gear', at: [AXLES[0][0], AXLES[0][1], GZ], rot: [0, 0, ph[0]], mass: CRANK_MASS, role: 'worked', parts: gearParts(R) });
    r.hinge(board, crank, {
      at: [AXLES[0][0], AXLES[0][1], GZ], axis: [0, 0, 1],
      stops: Array.from({ length: 61 }, (_, i) => deg((i - 30) * STEP)), start: 30,
      stiffness: 60, damping: 10, maxForce: 25,
      handle: { name: 'crank', at: [0, 0, GH / 2 + 0.006], normal: [0, 0, 1], sign: -1 },
    });

    // Axles 1 and 3: a gear fixed to a drum. Heavy friction when nothing turns it, so a drum let go unwinds slowly.
    const drum = (k: 1 | 3, name: string) => {
      const [x, y] = AXLES[k];
      const b = r.body({
        name, at: [x, y, GZ], rot: [0, 0, ph[k]], mass: DRUM_MASS, role: 'cargo',
        parts: [
          ...gearParts(R, 3),
          part.cylinder(DRUM_R, DRUM_L + 0.012, { at: [0, 0, DZ - GZ - 0.006], rot: [90, 0, 0], color: SPOOL }),
          part.cylinder(DRUM_R + 0.03, 0.012, { at: [0, 0, DZ - GZ - DRUM_L / 2 - 0.006], rot: [90, 0, 0], color: SPOOL }),
          part.cylinder(DRUM_R + 0.03, 0.012, { at: [0, 0, DZ - GZ + DRUM_L / 2 + 0.006], rot: [90, 0, 0], color: SPOOL }),
        ],
      });
      const j = r.hinge(board, b, { at: [x, y, GZ], axis: [0, 0, 1], stiffness: 1000, damping: 40, maxForce: 20, friction: DRUM_FRICTION });
      return { body: b, joint: j };
    };
    const right = drum(1, 'right drum');
    const left = drum(3, 'left drum');

    // The bare axles take a gear set on them; it turns freely on its pin.
    for (const k of [2, 4]) r.seat({ name: `axle ${k}`, body: board, at: [AXLES[k][0], AXLES[k][1], GZ], rot: [0, 0, ph[k]], attach: 'hinge', axis: [0, 0, 1], radius: 0.13 });

    // The bench under the board, with two gears that fit and one too large for any axle.
    const BENCH_Y = 0.5, BENCH_Z = WALL + 0.45;
    r.body({
      at: [0, 0, 0], fixed: true,
      parts: [
        part.box([2.5, 0.06, 0.8], { at: [0, BENCH_Y - 0.03, BENCH_Z] }),
        ...[-1.15, 1.15].map((x) => part.box([0.08, BENCH_Y - 0.06, 0.7], { at: [x, (BENCH_Y - 0.06) / 2, BENCH_Z] })),
      ],
    });
    const loose = (name: string, x: number, radius: number, mass: number) => r.body({
      name, at: [x, BENCH_Y + 0.3 * GH + 0.002, BENCH_Z], rot: [90, 0, 0], mass, carry: true, role: 'loose',
      parts: gearParts(radius),
    });
    loose('gear A', -0.75, R, IDLER_MASS);
    loose('gear B', -0.15, R, IDLER_MASS);
    loose('big gear', 0.62, 1.35 * R, 2 * IDLER_MASS);

    // A portcullis on each side: a heavy gate sliding up a frame in front of a dark doorway, its cord running
    // down from a pulley above.
    const portcullis = (side: 1 | -1, d: { body: BodyRef; joint: ReturnType<typeof r.hinge> }, name: string) => {
      const gx = side * GATE_X;
      const postW = 0.09, postX = GATE_W / 2 + postW / 2 - 0.02, frameH = 2.12;
      const frame = r.body({
        at: [gx, 0, GATE_Z], fixed: true,
        parts: [
          part.box([GATE_W - 0.04, 1.2, 0.01], { at: [0, 0.62, WALL + 0.005 - GATE_Z], color: '#4a3b30', visualOnly: true }),
          ...[-1, 1].map((s) => part.box([postW, frameH, 0.12], { at: [s * postX, frameH / 2, 0] })),
          part.box([2 * postX + postW + 0.06, 0.1, 0.1], { at: [0, frameH + 0.05, -0.03] }),
          part.box([GATE_W + 0.2, 0.03, 0.2], { at: [0, 0.015, 0] }),
          // The pulley: a wheel on an arm out from a plate on the wall.
          part.box([0.16, 0.22, 0.02], { at: [-side * PULLEY_R, PULLEY_Y, WALL + 0.01 - GATE_Z] }),
          part.cylinder(0.022, DZ - WALL, { at: [-side * PULLEY_R, PULLEY_Y, (DZ + WALL) / 2 - GATE_Z], rot: [90, 0, 0] }),
          part.cylinder(PULLEY_R, 0.035, { at: [-side * PULLEY_R, PULLEY_Y, DZ - GATE_Z], rot: [90, 0, 0], color: '#8a7a66' }),
        ],
      });
      const bars: PartDef[] = [];
      for (let i = 0; i < 6; i++) bars.push(part.box([0.035, GATE_H, 0.035], { at: [-GATE_W / 2 + 0.06 + i * (GATE_W - 0.12) / 5, 0, 0] }));
      for (const y of [GATE_H / 2 - 0.04, 0.08, -GATE_H / 2 + 0.16]) bars.push(part.box([GATE_W - 0.02, 0.05, 0.05], { at: [0, y, 0] }));
      bars.push(part.box([0.07, 0.05, DZ - GATE_Z + 0.03], { at: [0, GATE_H / 2 + 0.005, (DZ - GATE_Z) / 2] }));
      const gate = r.body({ name, at: [gx, GATE_Y, GATE_Z], mass: GATE_MASS, role: 'cargo', color: '#6f6a64', linearDamping: 0.5, parts: bars });
      r.slide(frame, gate, { at: [gx, GATE_Y, GATE_Z], axis: [0, 1, 0], limits: [0, LIFT + 1.5 * LIFT_STEP], friction: 40 });

      // The cord leaves the top of the drum and runs to the near side of the pulley, over it, and down to the gate.
      const [dx, dy] = AXLES[side > 0 ? 1 : 3];
      const px = gx - side * PULLEY_R;
      const ux = px - dx, uy = PULLEY_Y - dy, ul = trig.hypot(ux, uy);
      const nx = -side * uy / ul, ny = side * ux / ul; // normal to the run, on its upper side
      const nY = ny > 0 ? 1 : -1;
      const points: [BodyRef, Vec3][] = [
        [board, [dx + nY * nx * DRUM_R, dy + nY * ny * DRUM_R, DZ]],
        [frame, [px + nY * nx * PULLEY_R, PULLEY_Y + nY * ny * PULLEY_R, DZ]],
        [frame, [px, PULLEY_Y + PULLEY_R, DZ]],
        [frame, [gx, PULLEY_Y, DZ]],
        [gate, [gx, GATE_Y + GATE_H / 2 + 0.02, DZ]],
      ];
      const run = points.slice(1).reduce((n, [, q], i) => n + trig.hypot(q[0] - points[i][1][0], q[1] - points[i][1][1], q[2] - points[i][1][2]), 0);
      r.cable({ name: `${name} cord`, points, length: run + SLACK, drum: { joint: d.joint, radius: side * DRUM_R } });
      return r.outline(gate, { at: [gx, GATE_Y + LIFT - STRETCH, GATE_Z], vertical: 0.03 });
    };

    r.goal(portcullis(1, right, 'right portcullis'), portcullis(-1, left, 'left portcullis'));
  },
});
