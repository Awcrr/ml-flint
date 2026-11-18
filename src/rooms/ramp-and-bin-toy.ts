//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ramp and bin, with a toy: Ramp and bin exactly as it is built (ramp-and-bin.ts, imported and built unchanged), and
// on a low table in front of the player a working toy that shows the room's insight on other parts. It is for
// measuring transfer by analogy: players are given this version or the original, never both, and agents play both;
// the two are compared by their solve rates, variant by variant, and by what is recorded of a run (the resets before
// the solve, a solve at the first try). Since
// everything else is the original's, its title, goal, notes, start, machine and variants, a difference is the toy's.
//
// The toy, the same in every variant: a tray on a table 0.45 m high whose middle stands 2.3 m in front of the
// machine's line. At its left end a stand carries a shelf sloping down at 12 degrees to a lip 24 cm above the tray,
// and a light ball (4 cm across, 5 g) waits on it behind a lifting gate. On the tray, 12.5 cm out from the lip, a toy
// drum (9 cm across, 5 cm high, 0.15 kg) stands on its peg in the middle one of three holes in a row along the line;
// 29 cm out a low wall 8 cm high, and behind it a cup with a tall back. The drum is springy as the board is
// (restitution 2, against the balls' 0), and the tray, the wall and the cup are dead as the room's floor, wall and bin
// are. Lifting the toy's gate rolls its ball off the lip at 0.67 m/s; it comes down on the drum's head, bounces back up
// to 0.84 of its fall with its speed across kept, clears the wall by 11 cm and lands in the cup. Take the drum and
// stand it in the hole under the shelf, or keep it in hand, and the ball comes down on the dead tray 16 cm out, rolls
// on to the wall and stops there; stand it in the hole by the wall, and the ball rolls into its side and back to the
// stand. So the toy shows, on a ball, a drum and a cup, what the room asks: the fall is the height the ball needs, a
// dead floor spends it, and something springy where the ball comes down gives it back. It shows no variant's answer:
// its line, its numbers and where its ball comes down are its own and the same in all three variants, where the room's
// ball comes down 0.98 and 1.18 m apart from one variant to the next; the drum is not the board, and the toy's holes
// are not the room's floor. But its layout copied by proportion lands near the answer (see below).
//
// Nothing points it out. The goal and the notes are the original's and say nothing of it; nothing on it is lit or
// marked but the holes its drum's peg goes in. It is plainly in view from where the player starts, at the bottom of the
// view, below where the machine meets the floor, so it hides nothing of the machine in any variant, nor does its ball
// in the air off the drum.
//
// How it is built: the original's room spread, with only its id, its origin and its abilities (the
// original's, and analogy) changed; this build runs the original's with the same builder and variant, then adds the
// toy's bodies after the machine's. So the machine's eight bodies, its joint and its seat are described exactly as in
// the original (the same JSON, each), and each variant's solution plays both rooms to the same positions to the last
// digit, frame by frame over eight seconds, as does the trap (the gate lifted with the board left as the ramp); its
// cross plays stay shut as in the original, and a player can still make its puts.
//
// The toy touches nothing of the machine, and nothing of it can serve the room's ball. Nothing joins them. The drum
// goes down only into its holes (seatsOnly 'strict', and their seats take only it), and is welded in whichever it
// stands in, as its peg would hold it, so it can be neither laid on the room's floor nor knocked off the tray: a board
// put down on the toy moves neither the drum nor the toy's ball. The one other seat that takes the drum is the
// original's ramp seat, which takes any piece, and only while the board is out of it and with the drum rolled within
// 20 degrees of the ramp's lean (20 of 576 turns in 15 degree steps about two axes; never at a quarter turn): from
// there it drops to the floor by the wall's foot, 0.74 to 0.98 m from where the ball comes down, the gate lifted then
// leaves the ball outside the bin, and the board laid as the solution lays it still sinks it. And the drum is light
// beside the room's 0.3 kg ball, so that even lying where that ball comes down it is no use: set there by hand (no
// put can set it there), upright or on its side, up to 12 cm along and 3 cm across the line from where the ball
// lands, it never sinks it alone in any variant, throwing it back up at most 0.66 m, where the board throws it 1.24 m
// or more. The engine gives back less off a lighter body resting on the floor: a drum of 0.8 kg would sink it from
// some spots. Welded in its hole, the drum's weight is no matter to the toy, and its 5 g ball is light beside it for
// the same reason: a 20 g ball off a 0.1 kg drum would come back up 0.6 of its fall and clear the wall by 4 cm. The
// toy's ball is not carried, and stays on the tray whatever the drum does; its gate let down on it as it runs only
// holds it back. A board laid over the toy's cup could knock a 20 g ball out, onto the floor 3 m from the machine,
// where it is no use either; the 5 g ball, never. The reset puts it back.
//
// The trap and the crux are the original's (its header). The toy adds a handle to click and a piece to carry, and
// nothing new to win by.
//
// Nothing the toy adds makes the room easier. Known, and left: the drum turned into the empty ramp seat (rolled 15 to 45
// degrees, the other way in v1) drops upright 0.74, 0.98 and 0.89 m past the landing spot, and the board then cannot
// go back as the ramp, its seat being taken; the board put onto the fallen drum flings the drum up to 2 m across the
// room (their two springy faces make a contact of restitution 2), an odd state the reset recovers. The board laid on
// the toy slides off the table and stays at z 0.36 or more, far from the machine's line at -1.3. The drum set by hand
// at the landing spot can sink the ball only by a bounce off the drum and then off the board, which still uses the
// board. And known, the point of the room: the toy's drum stands 0.52 lip-heights out from its shelf, which copied by
// proportion gives 0.65, 0.83 and 0.99 m out from the room's lip, each inside the board's 0.95 m window, so a player
// who copies the toy's layout lands near the answer.
//
// Two rooms of one title: the room list, the tests and the website know a room by its id, and nothing asks titles to
// differ, so this version keeps the original's title.

import { defineRoom, part, type Builder } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import rampAndBin from './ramp-and-bin.ts';

// The toy, on a tray on a low table in front of the player, the same in every variant. Its frame: x along its line,
// from its stand towards its cup, measured from its lip; y up from the tray's floor; z across.
const LIP_X = -0.45, LINE_Z = 1.0; // where its lip stands in the room
const TABLE_H = 0.45; // the table's top
const TRAY_T = 0.012, TRAY_RIM = 0.02;
const FLOOR_Y = TABLE_H + TRAY_T; // the tray's floor, the toy's y = 0
const TRAY = { x0: -0.25, x1: 0.5, half: 0.13 }; // inside the rim

const T_R = 0.02; // the toy's ball
const T_SLOPE = 12, T_SHELF_LEN = 0.21, T_TROUGH = 0.058, T_SHELF_T = 0.016, T_RAIL = 0.012;
const T_HIGH = 0.24; // the lip's top face above the tray's floor
const T_START = 0.16; // the ball's centre, this far up the shelf from the lip
const T_OVERHANG = 0.1; // the stand's face, this far back from the lip
const T_LIFT = 0.055; // how far the gate lifts

const DRUM_R = 0.045, DRUM_H = 0.052, DRUM_MASS = 0.15, T_MASS = 0.005;
const HOLES = [-0.04, 0.125, 0.24]; // where the drum can stand, along the line; it starts in the middle one
const DRUM_START = 1;

const T_WALL_X = 0.29, T_WALL_H = 0.08, T_WALL_T = 0.024;
const CUP = { x0: 0.32, x1: 0.48, half: 0.08, rim: 0.04, back: 0.13 };

const TABLE = '#a2754d', TRAY_C = '#d6b98a', T_STAND = '#efe4cc', T_SHELF = '#e8c34a', T_BALL = '#f7f4ee';
const DRUM_SHELL = '#c9483e', DRUM_HEAD = '#f3ead2', DRUM_HOOP = '#e8c34a', T_WALL = '#6fa8d0', CUP_C = '#9c8ad6';
const HOLE = '#4a3a2a';

const radians = ({ degrees }: { degrees: number }) => (degrees * Math.PI) / 180;
/** A point of the toy: `along` its line from the lip, `up` from the tray's floor, `across` it. */
const toyPoint = ({ along, up, across = 0 }: { along: number; up: number; across?: number }): Vec3 =>
  [LIP_X + along, FLOOR_Y + up, LINE_Z + across];

function buildToy({ builder }: { builder: Builder }): void {
  // The table, and the tray on it with a low rim all round.
  const trayMiddle = (TRAY.x0 + TRAY.x1) / 2, trayLength = TRAY.x1 - TRAY.x0, trayWidth = 2 * TRAY.half;
  const legs = [-1, 1].flatMap((end) => [-1, 1].map((side) => part.box([0.04, TABLE_H - 0.04, 0.04], {
    at: [LIP_X + trayMiddle + end * (trayLength / 2 + 0.02), (TABLE_H - 0.04) / 2, LINE_Z + side * (trayWidth / 2 + 0.02)],
  })));
  builder.body({
    name: 'table', at: [0, 0, 0], fixed: true, restitution: 0, friction: 0.5, color: TABLE,
    parts: [part.box([trayLength + 0.14, 0.04, trayWidth + 0.14], { at: [LIP_X + trayMiddle, TABLE_H - 0.02, LINE_Z] }), ...legs],
  });
  builder.body({
    name: 'tray', at: [0, 0, 0], fixed: true, restitution: 0, friction: 0.5, color: TRAY_C,
    parts: [
      part.box([trayLength + 0.024, TRAY_T, trayWidth + 0.024], { at: toyPoint({ along: trayMiddle, up: -TRAY_T / 2 }) }),
      ...[-1, 1].map((side) => part.box([trayLength + 0.024, TRAY_RIM, 0.012], {
        at: toyPoint({ along: trayMiddle, up: TRAY_RIM / 2, across: side * (TRAY.half + 0.006) }),
      })),
      ...[TRAY.x0 - 0.006, TRAY.x1 + 0.006].map((end) => part.box([0.012, TRAY_RIM, trayWidth], { at: toyPoint({ along: end, up: TRAY_RIM / 2 }) })),
      // The holes the drum's peg goes in.
      ...HOLES.map((hole) => part.cylinder(0.01, 0.002, { at: toyPoint({ along: hole, up: 0.0005 }), color: HOLE, visualOnly: true, unlined: true })),
    ],
  });

  // The toy's stand and its sloping shelf, a trough with a rail along each side and a stop at the top.
  const slope = radians({ degrees: T_SLOPE }), cosSlope = trig.cos(slope), sinSlope = trig.sin(slope);
  /** A point `upSlope` up the shelf from the lip, `off` above its top face, `across` it. */
  const shelfPoint = ({ upSlope, off, across = 0 }: { upSlope: number; off: number; across?: number }): Vec3 =>
    toyPoint({ along: -upSlope * cosSlope + off * sinSlope, up: T_HIGH + upSlope * sinSlope + off * cosSlope, across });
  const tilt: Vec3 = [0, 0, -T_SLOPE];
  const standBack = shelfPoint({ upSlope: T_SHELF_LEN, off: 0 })[0] - 0.016, standFace = LIP_X - T_OVERHANG;
  const shelfUnderside = ({ x }: { x: number }) => FLOOR_Y + T_HIGH - T_SHELF_T / cosSlope + (LIP_X - x) * trig.tan(slope);
  builder.body({
    name: 'toy stand', at: [0, 0, 0], fixed: true, restitution: 0, friction: 0.5, color: T_STAND,
    parts: [part.hull([-0.05, 0.05].flatMap((across) => [
      [standBack, FLOOR_Y, LINE_Z + across], [standFace, FLOOR_Y, LINE_Z + across],
      [standBack, shelfUnderside({ x: standBack }), LINE_Z + across], [standFace, shelfUnderside({ x: standFace }), LINE_Z + across],
    ] as Vec3[]))],
  });
  builder.body({
    name: 'toy shelf', at: [0, 0, 0], fixed: true, restitution: 0, friction: 0.5, color: T_SHELF,
    parts: [
      part.box([T_SHELF_LEN, T_SHELF_T, T_TROUGH + 2 * T_RAIL], { at: shelfPoint({ upSlope: T_SHELF_LEN / 2, off: -T_SHELF_T / 2 }), rot: tilt }),
      ...[-1, 1].map((side) => part.box([T_SHELF_LEN, 0.02, T_RAIL], {
        at: shelfPoint({ upSlope: T_SHELF_LEN / 2, off: 0.01, across: side * (T_TROUGH + T_RAIL) / 2 }), rot: tilt,
      })),
      part.box([0.012, 0.032, T_TROUGH], { at: shelfPoint({ upSlope: T_SHELF_LEN - 0.006, off: 0.016 }), rot: tilt }),
    ],
  });

  // The toy's gate: a blade across the trough just below the ball, lifted by its handle, beside a post.
  const gateFoot = shelfPoint({ upSlope: T_START - T_R - 0.007, off: 0 });
  const gateAt: Vec3 = [gateFoot[0], gateFoot[1] + 0.024, LINE_Z];
  builder.body({
    name: 'toy gate post', at: [0, 0, 0], fixed: true, restitution: 0, color: T_STAND,
    parts: [part.box([0.016, 0.12, 0.016], { at: [gateFoot[0], gateFoot[1] + 0.052, LINE_Z - T_TROUGH / 2 - T_RAIL - 0.014] })],
  });
  const gate = builder.body({
    name: 'toy gate', at: gateAt, mass: 0.1, role: 'worked', friction: 0, restitution: 0,
    parts: [part.box([0.01, 0.045, T_TROUGH - 0.006]), part.box([0.014, 0.014, T_TROUGH + 0.02], { at: [0, 0.036, 0] })],
  });
  // Its handle's bar runs along the line, so that it stands over the trough and not between the ball and the player.
  builder.slide(builder.room, gate, {
    at: gateAt, axis: [0, 1, 0], stops: [0, T_LIFT], stiffness: 300, damping: 30, maxForce: 3,
    handle: { name: 'toy gate', at: [0, 0.043, 0], normal: [0, 1, 0], along: [1, 0, 0] },
  });

  builder.ball({
    name: 'toy ball', at: shelfPoint({ upSlope: T_START, off: T_R + 0.001 }), radius: T_R, mass: T_MASS, restitution: 0, friction: 0.5,
    linearDamping: 0, angularDamping: 0.2, color: T_BALL,
  });

  // The toy's low wall, and its cup behind it.
  builder.body({
    name: 'toy wall', at: [0, 0, 0], fixed: true, restitution: 0, color: T_WALL,
    parts: [part.box([T_WALL_T, T_WALL_H, trayWidth], { at: toyPoint({ along: T_WALL_X + T_WALL_T / 2, up: T_WALL_H / 2 }) })],
  });
  const cupMiddle = (CUP.x0 + CUP.x1) / 2, cupLength = CUP.x1 - CUP.x0;
  builder.body({
    name: 'cup', at: [0, 0, 0], fixed: true, restitution: 0, friction: 0.8, color: CUP_C,
    parts: [
      part.box([cupLength, 0.008, 2 * CUP.half], { at: toyPoint({ along: cupMiddle, up: 0.004 }) }),
      ...[-1, 1].map((side) => part.box([cupLength, CUP.rim, 0.01], {
        at: toyPoint({ along: cupMiddle, up: CUP.rim / 2, across: side * (CUP.half + 0.005) }),
      })),
      part.box([0.01, CUP.rim, 2 * CUP.half], { at: toyPoint({ along: CUP.x0 - 0.005, up: CUP.rim / 2 }) }),
      part.box([0.012, CUP.back, 2 * CUP.half + 0.02], { at: toyPoint({ along: CUP.x1 + 0.006, up: CUP.back / 2 }) }),
    ],
  });

  // The drum: springy, as the board is, light, and on a peg that goes in the tray's holes and nowhere else, welded in
  // whichever it stands in.
  const drumSeat = ({ hole }: { hole: number }): Vec3 => toyPoint({ along: hole, up: DRUM_H / 2 + 0.002 });
  const drum = builder.body({
    name: 'drum', at: drumSeat({ hole: HOLES[DRUM_START] }), mass: DRUM_MASS, restitution: 2, friction: 0.6, carry: true, seatsOnly: 'strict',
    linearDamping: 2, angularDamping: 6, color: DRUM_SHELL,
    parts: [
      part.cylinder(DRUM_R, DRUM_H),
      part.cylinder(DRUM_R - 0.004, 0.003, { at: [0, DRUM_H / 2 + 0.0005, 0], color: DRUM_HEAD, visualOnly: true }),
      ...[-1, 1].map((end) => part.cylinder(DRUM_R + 0.003, 0.008, { at: [0, end * (DRUM_H / 2 - 0.004), 0], color: DRUM_HOOP, visualOnly: true })),
      part.cylinder(0.008, 0.016, { at: [0, -DRUM_H / 2 - 0.008, 0], color: DRUM_HOOP, visualOnly: true }),
    ],
  });
  HOLES.forEach((hole, index) => builder.seat({
    name: `hole ${index + 1}`, at: drumSeat({ hole }), accepts: [drum], attach: 'weld', ...(index === DRUM_START && { holding: drum }),
  }));
}

export default defineRoom({
  ...rampAndBin,
  id: 'ramp-and-bin-toy',
  number: 284,
  abilities: [...(rampAndBin.abilities ?? []), 'analogy'],
  // The original's build, as it is, and then the toy's bodies after the machine's.
  build(r, v) {
    rampAndBin.build(r, v);
    buildToy({ builder: r });
  },
});
