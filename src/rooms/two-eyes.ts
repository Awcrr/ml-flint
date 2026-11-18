//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two eyes: a ball on a run over two trapdoors, each held shut by an electromagnet that a light cell, an eye, keeps on
// while a lamp's beam is on it. A room with a body (src/core/body.ts): the robot stops a beam that meets it, and steps up.
//
// Along the back wall on the left a bench carries the machine. A pink ball waits on a shelf at the head of a steel
// channel, behind a gate plate dropped across it (clicked, it lifts 10 cm). The channel falls 2 degrees to the right
// over two trapdoors 65 cm apart, a wooden bin under the first and the brass cup under the second, to a stop at its end.
// Each trapdoor is a pale plate in a hole in the channel's floor, on an axle under the hole's upstream edge, with an iron
// tail reaching back 2.5 cm past the axle to stand 1.5 mm over the pole of an electromagnet on a post. Further along the
// back wall, to the right, two eyes stand on brackets, each with its cell lying beside it, + to the eye; the near eye
// (nearer the machine) and the far one. From each bracket a pair of wires, green from the near eye and blue from the
// far, runs up the wall on brass studs, along it to the left at its own height (the blue above, and standing further
// off the wall), and down to a magnet. Two lamps on tall stands shine level beams onto the eyes, 1.92 m up: 14 cm over
// the robot's head as it stands on the floor, so walking about the room never darkens an eye. Three wooden stools, 28 cm
// high, stand about the floor; the robot steps up 30 cm, and up on one its head is at 2.06 m, in a beam that passes
// over it.
//
// The crux: a light cell in a circuit is a switch worked by light, and a shadow is a hand on it. While an eye is lit its
// cell drives its magnet, which holds the tail down and the trapdoor shut, flush with the floor; dark, the eye conducts
// nothing, the magnet lets go and the door swings open under its own weight, 40 degrees in 0.3 s, and lit again it is
// pulled shut as fast. The ball must roll over the first trapdoor shut and drop through the second into the cup: so the
// robot stands up in the beam of the eye whose wires run to the second trapdoor's magnet, on the stool under that beam,
// and lifts the gate. The ball reaches the second trapdoor about 3 s after the click and drops into the cup.
//
// Box: the eyes are guards, and their beams run out of reach overhead: the way through is to step up into one. The trap:
// the eye whose wires look as if they should run to the second trapdoor (the near one, if the wiring runs straight), or
// the beam that looks as if it reaches that eye from straight in front; and lifting the gate first and stepping up after,
// which works within 3 s of the click and loses the ball to the channel's end from 3.5 s. The distractor: the stool under
// the other beam, which opens the first trapdoor and drops the ball into the bin.
//
// Variants: which beam, by which eye's pair runs to the second magnet and by where the lamps stand. The stools, the
// eyes, the machine and the counts of everything are the same in all three.
//   v0  lamps in the middle, each shining across to the other side's eye, the beams crossing 85 cm in front of the wall;
//       the wiring straight (the green pair to the second magnet, the blue over it to the first). Stool 2, under the
//       near eye's beam from the right-hand lamp.
//   v1  the same lamps; the wiring crossed (the blue pair comes down in front of the green run to the second magnet, the
//       green runs on to the first). Stool 1, under the far eye's beam from the left-hand lamp.
//   v2  lamps out to the left and the right, each shining back on its own side's eye, so the beams do not cross; the
//       wiring straight. Stool 3, under the near eye's beam from the left-hand lamp.
// Each stool, in each variant (the cup; the bin, through the first trapdoor; or nothing, the ball to the channel's end):
//          stool 1   stool 2   stool 3
//     v0   bin       cup       nothing
//     v1   cup       bin       nothing
//     v2   nothing   bin       cup
// So no answer opens another: each variant's stool, in either other, drops the ball into the bin or does nothing. Every
// stool stands under one beam at most in every variant, at least 78 cm from any other. A player tells the variants
// apart by looking (where the lamps stand, which eye each beam reaches, which pair comes down to which magnet), or by
// trying: up on a stool, one eye's window goes dark and its trapdoor hangs open under the channel. Tried before the
// ball is let go that costs nothing (from stool 3 the hanging door shows; from stool 2 the channel is seen almost end
// on), which the rules allow; a try after it that drops the ball costs it until the reset.
//
// Design choices:
//   1. The beams run 1.92 m up, just over the robot's head, not at chest height, and the robot breaks one by stepping
//      up onto a stool under it. At chest height it would darken a beam anywhere along a metre or two of floor.
//      The room is then about which stool, a choice a person sees whole.
//   2. No stool stands under the crossing. The robot can stand perched on a stool's edge, its middle up to 41 cm off
//      the stool's middle: a stool under the crossing would darken only one beam from its edges, so in v0 and v1 the
//      trap would be an answer.
//   3. The beams cross in v0 and v1 only: two eyes give two answers for any one set of beams, so v2 moves the lamps.
//   4. Each eye has its cell beside it on its bracket, and its pair runs to the magnet, so each eye reads as its own
//      circuit, one colour from the eye to its magnet.
//   5. A trapdoor shuts again when its eye is lit again: the magnet reaches its tail 2 cm off the pole, open.
//
// How it is built:
// - An eye on a bare wall could be darkened by standing in front of it, whatever lamp shone on it, which would leave
//   only the wiring to read and two variants. With the beams overhead the robot darkens one only up on a stool, and no
//   stool stands near the eyes.
// - The stools are 32 cm square and 28 cm high. Up on one (its feet 28 cm up) the robot stops a beam that passes within
//   23 cm of its middle, and every beam over a stool passes over its middle. Perched on an edge, the engine stands it on
//   the stool with its middle up to 41 cm off the stool's and its feet up to 18 cm up: walked at a stool from any way,
//   it never stops a beam more than 59 cm from the stool's middle, and every other beam passes 78 cm or more from it.
//   Walked onto from all round, each stool in each variant darkens only its own beam, or nothing.
// - The magnet pulls 60 N at its face on a cell's volts; through a lit eye (0.5 ohm) it gets 1.25 V and pulls 38.6 N
//   across the 1.5 mm gap, 0.96 N.m on the 2.5 cm tail, against at most 0.33 N.m from the door (0.15 kg) and the ball on
//   it (0.15 kg, 16 cm out). Swung open 40 degrees, the tail is 2 cm off the pole, where the pull, 10 N, swings the door
//   back shut. Only the tail is iron, so nothing else is pulled.
// - Each door's axle is 3 cm under the channel's floor, so its tail swings up under the floor plate: on an axle in the
//   floor's plane the tail would rise 1.2 cm through the plate as the door fell open, and stop the ball. The doors are
//   hinged to the channel, so they swing through its plates without meeting them.
// - The cup stands 30 cm past the second trapdoor's axle: the ball runs down the open door and off its end fast, and a
//   cup 21 cm past the axle would catch it on its far rim and throw it out onto the bench.
// - The gate is a plate on a slide: a flap hinged over the channel, swung up, would stall on the ball, which would
//   follow it.
// - Each wire's studs are one brass body, so it is one conductor however many studs it passes; each run between studs
//   is cut to its length, so it is drawn straight.
//
// With the goal hidden (default) the room shows its goal: the cup's zone is painted, a patch of the goal's colour on the
// brass cup's floor, the same cup in every variant, so the room says where the ball must go and the bin under the first
// trapdoor reads as the wrong place. The zone is cut to 16 cm square, so the patch lies inside the cup's wall; a ball
// inside the cup has its middle within 7.5 cm of the cup's. And the eyes light pale
// (look 'sensor'), not in the goal's colour: both start lit, and no goal reads them, so lit in the goal's colour they
// would read as done before anything was.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { SolutionStep } from '../core/types.ts';

const deg = (degrees: number) => (degrees * Math.PI) / 180;

// The room, and the back wall the machine, the eyes and the wires are on: its left and right ends X_LEFT and X_RIGHT.
const SIZE: Vec3 = [7.5, 3, 6.5];
const WALL_Z = -SIZE[2] / 2, X_LEFT = -SIZE[0] / 2, X_RIGHT = SIZE[0] / 2;

// The channel: along the back wall, falling to the right at SLOPE degrees, its floor's top Y0 high where the gate stands
// (s = 0); s counts along it from there, h up from its floor's top.
const SLOPE = 2;
const X0 = X_LEFT + 0.5, Y0 = 1.05, ZC = WALL_Z + 0.25;
const INNER = 0.09; // between the side rails
const RAIL_T = 0.012, RAIL_H = 0.05, FLOOR_T = 0.012;
const OUTER = INNER + 2 * RAIL_T;
const HEAD = -0.3, END = 1.75; // the channel's two ends, along it
const BALL_R = 0.039, BALL_MASS = 0.15;
const GATE_H = 0.1, GATE_LIFT = 0.1;

// The two trapdoors: each a hole in the floor DOOR long, its door on an axle AXLE_DROP under the floor's top at the
// hole's upstream edge, falling open at its downstream end to OPEN degrees; an iron tail TAIL upstream of the axle stands
// POLE_GAP over its magnet's pole.
const DOOR_AT = [0.4, 1.05];
const DOOR = 0.16, DOOR_T = 0.012, DOOR_GAP = 0.003;
const OPEN = 40;
const TAIL = 0.025, AXLE_DROP = 0.03;
const POLE_GAP = 0.0015;
const PULL = 60;

// The bench along the back wall the machine stands on.
const BENCH_TOP = 0.6, BENCH_X0 = X0 - 0.45, BENCH_X1 = X0 + 1.95, BENCH_FRONT = WALL_Z + 0.65;

// The eyes, on brackets on the back wall to the right, their windows' middles EYE_Y high: the beams' height, just over
// the robot's head (1.78 m) where it stands on the floor, and through it where it stands on a stool.
const EYE_Y = 1.92;
const EYE_X = { near: X_RIGHT - 2.8, far: X_RIGHT - 1.2 };
const EYE_Z = WALL_Z + 0.06;
const SHELF_TOP = EYE_Y - 0.15;

// The stools: fixed wooden blocks STOOL_H high (the robot steps up 30 cm) and STOOL across, standing about the floor.
const STOOL_H = 0.28, STOOL = 0.32;

// The wires: each eye's pair runs up the wall from its bracket, along it to the left at its own height, and down to its
// magnet, on brass studs standing off the wall (the far eye's further, so its pair passes in front of the near eye's).
const RUN_Y = { near: 2.22, far: 2.42 };
const PAIR_GAP = 0.04;
const STUD_OUT = { near: 0.012, far: 0.03 };

const WOOD = '#8a6a4e', WOOD_DARK = '#5f4632', STEEL = '#8d93a3', DOOR_COLOR = '#ece6d6';
const WIRE_COLOR = { near: '#23864f', far: '#2f5fbd' };

type Eye = 'near' | 'far';
interface Variant {
  /** Which eye's wires run to the second trapdoor's magnet: the eye nearer the machine, or the far one. */
  second: Eye;
  /** Where each eye's lamp stands (x, z). */
  lamps: Record<Eye, [number, number]>;
  /** The stool the solution stands on: under the beam on the second trapdoor's eye, clear of the other. */
  stool: number;
}

/** The aim of each lamp: the middle of its eye's window. */
const AIM: Record<Eye, [number, number]> = { near: [EYE_X.near, EYE_Z + 0.03], far: [EYE_X.far, EYE_Z + 0.03] };
/** A point `along` metres from `from` toward `to`, in plan. */
const toward = ({ from, to, along }: { from: [number, number]; to: [number, number]; along: number }): [number, number] => {
  const length = trig.hypot(to[0] - from[0], to[1] - from[1]);
  return [from[0] + ((to[0] - from[0]) * along) / length, from[1] + ((to[1] - from[1]) * along) / length];
};

/** The lamps in the middle of the room, each shining across to the other side's eye, the beams crossing. */
const MIDDLE: Variant['lamps'] = { near: [X_RIGHT - 1.0, WALL_Z + 1.8], far: [X_RIGHT - 3.0, WALL_Z + 1.8] };
// The stools: one under each crossed beam, on the lamp's side of the crossing; one off to the left, under neither.
const STOOLS: [number, number][] = [
  toward({ from: MIDDLE.far, to: AIM.far, along: 0.6 }),
  toward({ from: MIDDLE.near, to: AIM.near, along: 0.6 }),
  [X_RIGHT - 3.4, WALL_Z + 1.1],
];
/** The lamps on the left and the right, each shining back on its own side's eye, past a stool: the beams do not cross. */
const SIDES: Variant['lamps'] = {
  near: toward({ from: AIM.near, to: STOOLS[2], along: 2.1 }),
  far: toward({ from: AIM.far, to: STOOLS[1], along: 2.1 }),
};

/** A point on the channel: `s` along it from the gate, `h` up from its floor's top, `z` across. */
const onChannel = ({ s, h = 0, z = ZC }: { s: number; h?: number; z?: number }): Vec3 => {
  const fall = deg(SLOPE);
  return [X0 + s * trig.cos(fall) - h * trig.sin(fall), Y0 - s * trig.sin(fall) + h * trig.cos(fall), z];
};

export default defineRoom<Variant>({
  id: 'two-eyes',
  number: 239,
  title: 'Two eyes',
  group: 'Circuits',
  abilities: ['combined-mechanisms', 'embodiment'],
  goal: 'Drop the ball into the brass cup.',
  notes: 'Each eye is a light cell: lit by a beam it conducts, and its cell then drives the magnet its wires run to, which '
    + 'holds its trapdoor\'s iron tail down and the door shut. Dark, it conducts nothing, the magnet lets go and the door '
    + 'swings open under its own weight; lit again, the door is pulled shut. Your robot is solid here and stops a beam '
    + 'that meets it. The beams pass just over its head; it steps up onto the stools.',
  palette: 'twilight',
  size: SIZE,
  spawn: { at: [0.6, 2.2], look: [-0.9, 1.2, -2.6] },
  body: true,
  variants: [
    { second: 'near', lamps: MIDDLE, stool: 1 },
    { second: 'far', lamps: MIDDLE, stool: 0 },
    { second: 'near', lamps: SIDES, stool: 2 },
  ],
  solution: (v): SolutionStep[] => [{ walk: STOOLS[v.stool] }, { click: 'gate', times: 1 }],
  build(r, v) {
    const tilt: Vec3 = [0, 0, -SLOPE];

    // The bench.
    const benchDepth = BENCH_FRONT - WALL_Z;
    r.body({
      name: 'bench', at: [(BENCH_X0 + BENCH_X1) / 2, 0, WALL_Z + benchDepth / 2], fixed: true, color: WOOD,
      parts: [
        part.box([BENCH_X1 - BENCH_X0, 0.05, benchDepth], { at: [0, BENCH_TOP - 0.025, 0] }),
        ...[-1, 1].map((side) => part.box([0.06, BENCH_TOP - 0.05, benchDepth - 0.1], {
          at: [side * ((BENCH_X1 - BENCH_X0) / 2 - 0.05), (BENCH_TOP - 0.05) / 2, 0], color: WOOD_DARK,
        })),
      ],
    });

    // The channel: floor plates with a hole at each trapdoor, side rails, and a block at each end.
    const plates: [number, number][] = [
      [HEAD, DOOR_AT[0] - DOOR_GAP], [DOOR_AT[0] + DOOR + DOOR_GAP, DOOR_AT[1] - DOOR_GAP], [DOOR_AT[1] + DOOR + DOOR_GAP, END],
    ];
    const channel = r.body({
      name: 'channel', at: [0, 0, 0], fixed: true, color: STEEL,
      parts: [
        ...plates.map(([s0, s1]) => part.box([s1 - s0, FLOOR_T, OUTER], { at: onChannel({ s: (s0 + s1) / 2, h: -FLOOR_T / 2 }), rot: tilt })),
        ...[1, -1].map((side) => part.box([END - HEAD, RAIL_H + FLOOR_T, RAIL_T], {
          at: onChannel({ s: (HEAD + END) / 2, h: (RAIL_H - FLOOR_T) / 2, z: ZC + side * (INNER + RAIL_T) / 2 }), rot: tilt,
        })),
        ...[HEAD - 0.015, END + 0.015].map((s) => part.box([0.03, RAIL_H + FLOOR_T, OUTER], { at: onChannel({ s, h: (RAIL_H - FLOOR_T) / 2 }), rot: tilt })),
      ],
    });
    for (const s of [HEAD + 0.1, END - 0.12]) {
      const [x, y] = onChannel({ s, h: -FLOOR_T });
      r.box({ at: [x, (BENCH_TOP + y) / 2, ZC], size: [0.05, y - BENCH_TOP, 0.05], fixed: true, color: WOOD_DARK });
    }

    // The gate: a plate dropped across the channel against two guides on its downstream side, clear of the ball, clicked
    // to lift and let the ball by.
    const gateFoot = onChannel({ s: 0, h: 0.003 });
    r.body({
      name: 'gate guides', at: gateFoot, fixed: true, color: WOOD_DARK,
      parts: [
        ...[1, -1].map((side) => part.box([0.025, 0.24, 0.015], { at: [0.019, 0.12, side * (OUTER / 2 + 0.0075)] })),
        part.box([0.025, 0.02, OUTER + 0.03], { at: [0.019, 0.25, 0] }),
      ],
    });
    const gate = r.body({ name: 'gate', at: gateFoot, mass: 0.2, color: 0, parts: [part.box([0.012, GATE_H, OUTER - 0.004], { at: [0, GATE_H / 2, 0] })] });
    r.slide(channel, gate, {
      name: 'gate slide', at: gateFoot, axis: [0, 1, 0], stops: [0, GATE_LIFT], start: 0, maxForce: 40,
      handle: { name: 'gate', at: [0.006, GATE_H - 0.03, 0], normal: [1, 0, 0], look: 'lift' },
    });

    // The ball, on the shelf at the channel's head, against the gate.
    const ball = r.ball({ name: 'ball', at: onChannel({ s: -BALL_R - 0.01, h: BALL_R + 0.001 }), radius: BALL_R, mass: BALL_MASS, color: 3, restitution: 0.1 });

    // The trapdoors, each on an axle under the channel's floor at its hole's upstream edge, and the magnets under their
    // tails, each on a post from the bench, its terminals toward the wall.
    const magnets = DOOR_AT.map((s, index) => {
      const axle = onChannel({ s, h: -AXLE_DROP });
      // The plate, flush with the floor while shut; a web down to the axle; an arm back past it; and on its end the iron
      // tail, its underside level.
      const door = r.body({
        name: `trapdoor ${index + 1}`, at: axle, rot: tilt, mass: 0.15, color: STEEL,
        parts: [
          part.box([DOOR - DOOR_GAP, DOOR_T, INNER - 0.006], { at: [(DOOR + DOOR_GAP) / 2, AXLE_DROP - DOOR_T / 2, 0], color: DOOR_COLOR }),
          part.box([0.012, AXLE_DROP - DOOR_T + 0.004, 0.03], { at: [0.008, (AXLE_DROP - DOOR_T + 0.004) / 2 - 0.004, 0] }),
          part.box([TAIL + 0.024, 0.008, 0.03], { at: [-(TAIL + 0.024) / 2 + 0.014, -0.008, 0] }),
          part.box([0.02, 0.01, 0.04], { at: [-TAIL, -0.017, 0], rot: [0, 0, SLOPE], metal: 'iron' }),
        ],
      });
      r.hinge(channel, door, { name: `trapdoor ${index + 1} hinge`, at: axle, axis: [0, 0, -1], limits: [0, deg(OPEN)], friction: 0.01 });
      // The magnet stands level under the tail, its pole's face (10.7 cm over its foot) POLE_GAP under the tail's iron.
      const tailFoot = onChannel({ s: s - TAIL, h: -AXLE_DROP - 0.022 });
      const magnetAt: Vec3 = [tailFoot[0], tailFoot[1] - POLE_GAP - 0.107, ZC - 0.008];
      const magnet = r.electromagnet({ name: `magnet ${index + 1}`, at: magnetAt, rot: [0, 180, 0], pull: PULL });
      r.box({ at: [magnetAt[0], (BENCH_TOP + magnetAt[1]) / 2, ZC], size: [0.05, magnetAt[1] - BENCH_TOP, 0.05], fixed: true, color: WOOD_DARK });
      return magnet;
    });

    // The bin under the first trapdoor, and the brass cup under the second.
    const binX0 = onChannel({ s: DOOR_AT[0] + 0.07 })[0], binX1 = onChannel({ s: DOOR_AT[0] + 0.52 })[0];
    const binH = 0.2, binW = 0.3, binL = binX1 - binX0;
    r.body({
      name: 'bin', at: [(binX0 + binX1) / 2, BENCH_TOP, ZC], fixed: true, color: WOOD_DARK,
      parts: [
        part.box([binL, 0.015, binW], { at: [0, 0.0075, 0] }),
        ...[1, -1].map((side) => part.box([0.015, binH, binW], { at: [side * (binL - 0.015) / 2, binH / 2, 0] })),
        ...[1, -1].map((side) => part.box([binL, binH, 0.015], { at: [0, binH / 2, side * (binW - 0.015) / 2] })),
      ],
    });
    const cupX = onChannel({ s: DOOR_AT[1] + 0.3 })[0], cupR = 0.12, cupH = 0.1, STAVES = 18;
    const staves = Array.from({ length: STAVES }, (_, stave) => {
      const around = (stave / STAVES) * Math.PI * 2;
      return part.box([0.012, cupH, 2 * cupR * trig.sin(Math.PI / STAVES) + 0.004], {
        at: [cupR * trig.cos(around), cupH / 2, -cupR * trig.sin(around)], rot: [0, (around * 180) / Math.PI, 0], metal: true,
      });
    });
    r.body({ name: 'brass cup', at: [cupX, BENCH_TOP, ZC], fixed: true, parts: [part.cylinder(cupR + 0.006, 0.012, { at: [0, 0.006, 0], metal: true }), ...staves] });
    // The zone, painted on the cup's floor: square, inside the wall (a ball in the cup has its middle within 7.5 cm of the
    // cup's).
    const cup = r.zone({ name: 'in the cup', at: [cupX, BENCH_TOP + 0.05, ZC], size: [0.16, 0.08, 0.16] });

    // The stools.
    STOOLS.forEach(([x, z], index) => r.body({
      name: `stool ${index + 1}`, at: [x, 0, z], fixed: true, color: WOOD,
      parts: [
        part.box([STOOL, 0.04, STOOL], { at: [0, STOOL_H - 0.02, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([i, k]) => part.box([0.05, STOOL_H - 0.04, 0.05], {
          at: [i * (STOOL / 2 - 0.04), (STOOL_H - 0.04) / 2, k * (STOOL / 2 - 0.04)], color: WOOD_DARK,
        })),
      ],
    }));

    // Each eye: a light cell on a bracket on the wall, its cell lying beside it, + to the eye; and its lamp.
    const eyes = (['near', 'far'] as const).map((which) => {
      const x = EYE_X[which];
      r.body({
        name: `${which} eye bracket`, at: [x - 0.1, SHELF_TOP, WALL_Z], fixed: true, color: WOOD_DARK,
        parts: [part.box([0.5, 0.02, 0.12], { at: [0, -0.01, 0.06] }), part.box([0.16, 0.06, 0.08], { at: [0.1, 0.03, 0.06], color: WOOD })],
      });
      const eye = r.photocell({ name: `${which} eye`, at: [x, SHELF_TOP + 0.06, EYE_Z], look: 'sensor' });
      const cell = r.battery({ name: `${which} cell`, at: [x - 0.205, SHELF_TOP + 0.045, EYE_Z] });
      r.wire({ from: cell.plus, to: eye.a, color: WIRE_COLOR[which], length: 0.04 });
      const [lx, lz] = v.lamps[which];
      r.emitter({ name: `${which} lamp`, at: [lx, EYE_Y, lz], dir: [AIM[which][0] - lx, 0, AIM[which][1] - lz] });
      return { eye, cell };
    });

    // The pairs: from each eye's bracket up the wall, along it, and down to the magnet its variant's wiring gives it. Each
    // wire's studs are one brass body, so the wire is one conductor however many studs it passes, and each run between
    // two studs is cut to length, so it is drawn straight.
    const wireRun = ({ name, from, to, corners, color, out }: {
      name: string; from: [BodyRef, Vec3]; to: [BodyRef, Vec3]; corners: [number, number][]; color: string; out: number;
    }) => {
      const studs = corners.map(([x, y]): Vec3 => [x, y, WALL_Z + out]);
      const [firstX, firstY] = corners[0];
      const studBody = r.body({
        name, at: [firstX, firstY, WALL_Z], fixed: true,
        parts: studs.map(([x, y]) => part.cylinder(0.008, out, { at: [x - firstX, y - firstY, out / 2], rot: [90, 0, 0], metal: true })),
      });
      const points: [BodyRef, Vec3][] = [from, ...studs.map((stud): [BodyRef, Vec3] => [studBody, stud]), to];
      for (let index = 0; index + 1 < points.length; index++) {
        const [start, end] = [points[index][1], points[index + 1][1]];
        r.wire({ from: points[index], to: points[index + 1], color, length: trig.hypot(end[0] - start[0], end[1] - start[1], end[2] - start[2]) });
      }
    };
    (['near', 'far'] as const).forEach((which, index) => {
      const { eye, cell } = eyes[index];
      const magnet = magnets[which === v.second ? 1 : 0];
      const run = RUN_Y[which], out = STUD_OUT[which], color = WIRE_COLOR[which];
      const [leftX, low] = magnet.b[1], [rightX] = magnet.a[1];
      const up = SHELF_TOP + 0.2;
      // From the eye's free post, the upper wire of the run, to the magnet's left post (it stands turned round, its posts
      // toward the wall); from the cell's -, the lower wire, to its right post. So the two never cross each other.
      wireRun({
        name: `${which} wire 1`, from: eye.b, to: magnet.b, color, out,
        corners: [[eye.b[1][0], up], [eye.b[1][0], run + PAIR_GAP], [leftX, run + PAIR_GAP], [leftX, low]],
      });
      wireRun({
        name: `${which} wire 2`, from: cell.minus, to: magnet.a, color, out,
        corners: [[cell.minus[1][0], up], [cell.minus[1][0], run], [rightX, run], [rightX, low]],
      });
    });

    r.goal(cup.holds(ball));
  },
});
