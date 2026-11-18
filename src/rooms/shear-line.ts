//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pin-tumbler lock: a pin-tumbler lock the size of a barrel, and a key built from three of four risers.
//
// The lock stands on a plinth in front of a cupboard, cut away down its front so the works show. Its plug is a
// cylinder lying left to right, turned most of a quarter turn by a weak crank on its right end; a tailpiece on
// its left end carries a pin in a yoke on the cupboard bolt, so the turn draws the bolt forward out of the
// keeper on the cupboard doors. Three bores run down through the housing into the plug. In each, a key pin
// stands in the plug with a heavy steel driver resting on it; the key pins are 6, 10 and 14 cm long, in an order
// that changes between variants (below), and hang with their feet level, so every split between key pin and
// driver lies below the plug's surface, the shear line, and every driver reaches down into the plug and holds it.
// Under the bores is the key: a carriage on a lift in the keyway, a socket under each bore. Four risers, 2, 4, 8
// and 12 cm tall, stand on the bench in order of height. Lifted, the carriage raises each key pin on the riser in
// its socket.
//
// The plug turns only when all three splits lie on the line, so each riser must be as tall as its key pin is short. The
// key is the pins' profile turned upside down: the pins step by 4 cm, so the risers must step by 4 cm the other way,
// and 4, 8 and 12 are the only three that do. In v0 the pins are 10, 14 and 6 cm, left to right, and the key 8, 4 and
// 12 cm. Matching the risers to the pins, short under short and tall under tall (8, 12, 4), looks right and is the
// trap: the left split lands on the line, but the long pin is pushed 8 cm past it and the short pin's split is left
// 8 cm under it. The pins never run in order, so neither the bench's order nor its reverse is the key. Every other way
// of loading the sockets, an empty socket included, leaves a split 14 mm or more under the line or 4 cm over it.
//
// Variants: the key pins change places, and with them which riser each socket takes. The pins, the risers on the
// bench, the goal and the notes are the same in all three, and in none do the pins stand in order of length:
//   v0  pins 10, 14, 6 cm   key 8, 4, 12 cm
//   v1  pins 14, 6, 10 cm   key 4, 12, 8 cm
//   v2  pins 10, 6, 14 cm   key 8, 12, 4 cm
// Each is worked out as v0 is, from the profile turned upside down, and the long pin, which takes the shortest
// riser, stands in a different bore in each: the middle, the left, the right. In each the trap lands the middle
// pin's split on the line, pushes the long pin 8 cm past it and leaves the short pin's split 8 cm under it (v0's
// trap is v2's key, and v2's is v0's). No variant's key opens another: in another variant's lock it leaves one
// split 35 mm or more under the line and another 45 mm or more over it, where the plug will not pass. A player
// tells the variants apart by looking: through the cutaway each key pin's top shows against the plug's surface,
// which a red line drawn on the housing marks across the bores, and behind the glass the drivers, all one length,
// ride on their key pins, so the long pin's driver stands highest. Or by trying, cheaply and undoably: any key lifted
// shows which splits it pushes over the line and which it leaves under.
//
// The spare riser is 2 cm because a riser 2 cm too tall would be a near miss the player could pick: its split
// would stand only 20 mm over the others, inside the 22 mm window below, so while the key travelled all three
// would pass through the window together and a crank held turning would catch them. A riser 2 cm too short
// leaves its split under the window wherever the key stands. So the spare is 2 cm short of the shortest riser
// the key needs, and it is short of the right height, never over it, in every socket of every variant. A riser
// set on a seated one rides up on it as long as the pair fits the 13.8 cm gap under a key pin, but no pair makes a
// height the key needs from risers it can spare: the only stacks that open are the right key with the spare added
// to its 4 or 8 cm riser, so they take the key the variant needs. Under either riser, or on the 8 cm one, the spare
// opens only to a crank turned while the key moves; set on top of the 4 cm one, under the long pin, it is often
// squeezed out from under the pin as the plug turns, even with the key settled.
//
// How it is built. The plug turns top forward. A driver reaching down into the plug is stopped by the plug's
// back wall, and a key pin pushed up into the housing by the glass over the drivers, so the blocking is plain
// contact. The plug's back wall stops 8 mm under the line and the housing's bores begin 14 mm over it: splits
// from about 8 mm under the line to 14 mm over it let the plug through (the right key sets them 5 mm over), and
// any wrong key, 14 mm under or 45 mm over, does not. The drivers ride round on the plug's back as it turns, and
// the key pins' tops are chamfered so the drivers ride back onto them when it is turned home. The carriage's
// motor aims past the top of its travel and holds it hard against the stop, because a motor alone sags under
// the pins by more than that window; its slide is anchored on the plug's axis, so its push puts no twist on the
// plug. The plug stops at 80 degrees against its own stop, where the key pins still lean back on their risers:
// turned a full quarter, nothing would hold them and they would creep out of the plug. A riser goes on its
// socket square and welded, and a socket only takes one while the carriage is down.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const ZL = -2.0; // the plug's axis runs along x at this depth ...
const C = 1.1; // ... and this height
const R = 0.15; // the plug's radius
const S = C + R; // the shear line: the top of the plug
const PX = [-0.12, 0, 0.12]; // the three bores
const RISERS: [string, number][] = [2, 4, 8, 12].map((cm) => [`${cm} cm riser`, cm / 100]); // on the bench, left to right
const SIDE = ['left', 'middle', 'right'];
const W = 0.04; // pin section
const BZ = W / 2 + 0.006; // a bore's half depth, and where the cut down the front of the plug lies
const SPLIT = 0.006; // with the right key, each split stands this far over the line
const STACK = 0.18; // riser and key pin together, for the right key
const F_UP = S + SPLIT - STACK; // the sockets' floor with the key in
const HOVER = 0.008; // a key pin at rest hangs this far over an empty socket with the key in
const B0 = F_UP + HOVER; // key pins' feet at rest
const TRAVEL = 0.13; // the key carriage's lift
const F_DOWN = F_UP - TRAVEL;
const DRIVER = 0.12;
const PIN_TRAVEL = 0.12;
const GAP = 0.014; // the housing's bores begin this far over the line
const ARM = 0.12; // the tailpiece's length
const TURN = 80; // the plug's turn, in degrees: a little short of a quarter, so the key pins lean back on their risers
const TRAY: Vec3 = [0.29, 0.03, 0.13];
const TRAY_Z = 0.045; // the tray's centre ahead of the axis
const DOOR = -2.45; // the cupboard's doors
const XB = -0.34; // the bolt's middle

const PIN = '#79cdbd'; // key pins
const RISER = '#4ea393';
const STEEL = '#c9ccdc'; // drivers
const BOLT = '#8a8fa6';
const SHAFT = '#5f7fc0';
const HOLLOW = '#2f3a5c';
const IRON = '#575a72';
const WOOD = '#8a6a4f';
const DOORS = '#a58fb8';
const SHEAR_MARK = '#e0443e'; // the line drawn along the shear line

const deg = (d: number) => (d * Math.PI) / 180;

// The variants: the key pins' lengths, left to right, and so which riser each socket takes (as tall as its key pin is
// short, STACK in all). The same three pins in every variant, in an order that never runs short to long or long to
// short.
interface Variant {
  /** Key pin lengths, left to right. */
  pins: readonly [number, number, number];
}
const VARIANTS: readonly Variant[] = [
  { pins: [0.1, 0.14, 0.06] }, // the key 8, 4, 12 cm
  { pins: [0.14, 0.06, 0.1] }, // the key 4, 12, 8 cm
  { pins: [0.1, 0.06, 0.14] }, // the key 8, 12, 4 cm
];
/** The riser a key pin of length `keyPinLength` wants: the rest of STACK. */
const riserFor = (keyPinLength: number) => `${Math.round((STACK - keyPinLength) * 100)} cm riser`;

/** A box from corner to corner. */
const span = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { color?: string; visualOnly?: boolean; clear?: boolean; unlined?: boolean } = {}): PartDef =>
  part.box([x1 - x0, y1 - y0, z1 - z0], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

/** Points (y, z) round the plug's rim, from a0 to a1 degrees (0 is the top, 90 the front). */
const arc = (a0: number, a1: number, n: number) => Array.from({ length: n + 1 }, (_, i) => {
  const a = deg(a0 + ((a1 - a0) * i) / n);
  return [R * trig.cos(a), R * trig.sin(a)] as [number, number];
});

export default defineRoom<Variant>({
  id: 'shear-line',
  number: 135,
  title: 'Pin-tumbler lock',
  group: 'Locks and linkages',
  abilities: ['quantitative-reasoning'],
  goal: 'Draw the cupboard bolt back into its outline, clear of the door.',
  notes: 'In each bore a heavy steel driver rests on a key pin. The key carriage lifts each key pin on the riser standing in its socket. The plug turns only when no pin crosses its surface.',
  palette: 'twilight',
  size: [6, 3, 6],
  spawn: { at: [-0.55, -1.05], look: [-0.06, C - 0.04, ZL] },
  variants: VARIANTS,
  // Each socket's riser, left to right, then the key lifted and the crank turned.
  solution: (variant): SolutionStep[] => [
    ...variant.pins.flatMap((keyPinLength, bore): SolutionStep[] => [
      { take: riserFor(keyPinLength) },
      { put: riserFor(keyPinLength), at: [PX[bore], F_DOWN, ZL] },
    ]),
    { click: 'key', times: 1 },
    { click: 'crank', times: 1 },
  ],
  build(r, variant) {
    // The plinth.
    r.box({ at: [0, (C - 0.25) / 2, ZL], size: [0.8, C - 0.25, 0.5], fixed: true, color: WOOD });

    // The housing, cut away in front down to the bores, with glass over the drivers.
    const yb = -0.25, yBase = -0.21, yTop = 0.4, yBore = 0.365, yCut = R + GAP;
    const zFace = 0.05; // the end plates' front, a little proud of the plug's shafts through them
    const housing = r.body({
      name: 'housing', at: [0, C, ZL], fixed: true, color: IRON,
      parts: [
        span(-0.3, 0.3, yb, yBase, -0.2, 0.17),
        span(-0.26, -0.22, yBase, yBore, -0.18, zFace),
        span(0.22, 0.26, yBase, yBore, -0.18, zFace),
        span(-0.22, 0.22, yBase, yCut, -0.18, -0.16),
        span(-0.22, 0.22, yBase, -0.16, -0.16, -0.035),
        span(-0.22, 0.22, yCut, yBore, -0.18, -BZ),
        span(-0.22, -0.146, yCut, yBore, -BZ, BZ),
        span(-0.094, -0.026, yCut, yBore, -BZ, BZ),
        span(0.026, 0.094, yCut, yBore, -BZ, BZ),
        span(0.146, 0.22, yCut, yBore, -BZ, BZ),
        span(-0.26, 0.26, yBore, yTop, -0.18, zFace),
        span(-0.22, 0.22, yCut, yBore, BZ, BZ + 0.008, { clear: true }),
        // The shear line, drawn only: a red line 4 mm high from end plate to end plate, level with the top of the plug,
        // across the bores just in front of the pins. It is the housing's, so it stays where it is as the plug turns.
        span(-0.22, 0.22, R - 0.002, R + 0.002, BZ, BZ + 0.002, { color: SHEAR_MARK, visualOnly: true, unlined: true }),
        // A staple off the left end plate guides the bolt.
        ...staple(ZL - 0.13, ZL - 0.1, -0.26, [0, -C, -ZL]),
      ],
    });

    // The plug: a cylinder cut down its front to the bores.
    const backHalf: Vec3[] = [];
    for (const x of [-0.146, 0.146]) {
      backHalf.push([x, R - 0.008, -BZ], [x, -Math.sqrt(R * R - BZ * BZ), -BZ]);
      for (const [y, z] of arc(-20, -170, 30)) backHalf.push([x, y, z]);
    }
    const endPiece = (x0: number, x1: number): PartDef => part.hull([x0, x1].flatMap((x) => arc(10, -190, 40).map(([y, z]) => [x, y, z] as Vec3)));
    const plug = r.body({
      name: 'plug', at: [0, C, ZL], mass: 3, role: 'worked', friction: 0.2,
      parts: [
        part.hull(backHalf),
        span(-0.094, -0.026, F_UP - C, R - 0.003, -BZ, BZ),
        span(0.026, 0.094, F_UP - C, R - 0.003, -BZ, BZ),
        endPiece(-0.215, -0.146),
        endPiece(0.146, 0.215),
        part.cylinder(0.045, 0.09, { at: [-0.26, 0, 0], rot: [0, 0, 90], color: SHAFT }),
        part.cylinder(0.045, 0.115, { at: [0.2725, 0, 0], rot: [0, 0, 90], color: SHAFT }),
        // The tailpiece: an arm standing up off the left end, a pin at its tip, a counterweight below.
        span(-0.305, -0.285, -0.08, ARM + 0.02, -0.02, 0.02, { color: SHAFT }),
        span(-0.305, -0.285, -0.08, -0.03, -0.035, 0.035, { color: SHAFT }),
        part.cylinder(0.012, 0.06, { at: [-0.335, ARM, 0], rot: [0, 0, 90], color: BOLT }),
        // The backs of the bores and the keyway, shaded so they read as hollows.
        ...PX.map((x) => span(x - BZ, x + BZ, F_UP - C, R - 0.008, -BZ, -BZ + 0.004, { color: HOLLOW, visualOnly: true })),
        span(-0.146, 0.146, -Math.sqrt(R * R - BZ * BZ) + 0.004, F_UP - C, -BZ, -BZ + 0.004, { color: HOLLOW, visualOnly: true }),
      ],
    });
    r.hinge(housing, plug, {
      at: [0, C, ZL], axis: [1, 0, 0], stops: [0, deg(TURN + 6)], limits: [0, deg(TURN)], start: 0,
      stiffness: 300, damping: 150, maxForce: 10,
      handle: { name: 'crank', at: [0.33, 0, 0], normal: [1, 0, 0], look: 'crank' },
    });

    // The pins: key pins slide in the plug, drivers in the housing, each driver resting on its key pin.
    PX.forEach((x, i) => {
      const k = variant.pins[i];
      const keyPin = r.body({ name: `${SIDE[i]} key pin`, at: [x, B0 + k / 2, ZL], mass: 0.6, color: PIN, friction: 0.2, angularDamping: 5, parts: [keyPinShape(k)] });
      r.slide(plug, keyPin, { at: [x, B0 + k / 2, ZL], axis: [0, 1, 0], limits: [0, PIN_TRAVEL], friction: 0.2 });
      const driver = r.box({ name: `${SIDE[i]} driver`, at: [x, B0 + k + DRIVER / 2 + 0.0005, ZL], size: [W, DRIVER, W], mass: 0.9, color: STEEL, friction: 0.2, angularDamping: 5 });
      r.slide(housing, driver, { at: [x, B0 + k + DRIVER / 2, ZL], axis: [0, 1, 0], limits: [-0.01, PIN_TRAVEL], friction: 0.2 });
    });

    // The key: a carriage on a lift in the keyway, a socket under each bore.
    const trayParts: PartDef[] = [part.box(TRAY)];
    for (const x of PX) {
      for (const [dx, dz, sx, sz] of [[-0.027, 0, 0.006, 0.052], [0.027, 0, 0.006, 0.052], [0, -0.023, 0.06, 0.006], [0, 0.023, 0.06, 0.006]]) {
        trayParts.push(part.box([sx, 0.008, sz], { at: [x + dx, TRAY[1] / 2 + 0.004, -TRAY_Z + dz], color: IRON, visualOnly: true }));
      }
    }
    const tray = r.body({ name: 'key carriage', at: [0, F_DOWN - TRAY[1] / 2, ZL + TRAY_Z], mass: 2, role: 'worked', friction: 0.4, angularDamping: 5, parts: trayParts });
    r.slide(plug, tray, {
      at: [0, F_DOWN - TRAY[1] / 2, ZL], axis: [0, 1, 0], stops: [0, TRAVEL + 0.08], limits: [0, TRAVEL],
      stiffness: 40000, damping: 12000, maxForce: 250,
      handle: { name: 'key', at: [0, 0, TRAY[2] / 2], normal: [0, 0, 1], look: 'lift' },
    });

    // The risers, waiting on the bench in order of height.
    const bench = { x: 0.72, z: -1.62, top: 0.8 };
    r.box({ at: [bench.x, bench.top / 2, bench.z], size: [0.55, bench.top, 0.4], fixed: true, color: WOOD });
    // Each riser's origin is at the middle of its foot, so one seat height suits them all.
    const risers: BodyRef[] = RISERS.map(([name, h], i) => r.body({
      name, at: [bench.x - 0.18 + i * 0.12, bench.top + 0.001, bench.z], mass: 0.4 + 4 * h, carry: true, color: RISER, friction: 0.5, angularDamping: 5,
      parts: [part.box([0.044, h, W], { at: [0, h / 2, 0] })],
    }));
    PX.forEach((x, i) => r.seat({ name: `${SIDE[i]} socket`, body: tray, at: [x, F_DOWN, ZL], radius: 0.11, attach: 'weld', accepts: risers }));

    // The cupboard behind: two doors meeting at the keeper the bolt runs into.
    r.body({
      name: 'cupboard', at: [0, 0, 0], fixed: true, color: WOOD,
      parts: [
        span(-0.95, 0.27, 0, 1.36, -3, DOOR),
        span(-0.91, XB - 0.005, 0.08, 1.3, DOOR, DOOR + 0.02, { color: DOORS, visualOnly: true }),
        span(XB + 0.005, 0.23, 0.08, 1.3, DOOR, DOOR + 0.02, { color: DOORS, visualOnly: true }),
        span(-0.98, 0.3, 1.36, 1.41, -3, DOOR + 0.03),
        part.cylinder(0.022, 0.03, { at: [XB - 0.1, 0.72, DOOR + 0.035], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        part.cylinder(0.022, 0.03, { at: [XB + 0.1, 0.72, DOOR + 0.035], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        // The keeper: a plate across the meeting doors and a loop the bolt runs through.
        span(XB - 0.06, XB + 0.06, C - 0.11, C, DOOR + 0.02, DOOR + 0.03, { color: IRON, visualOnly: true }),
        ...staple(DOOR + 0.03, DOOR + 0.07, null, [0, 0, 0]),
      ],
    });

    // The bolt: a bar running back from a yoke the tailpiece's pin rides in.
    const bolt = r.body({
      name: 'bolt', at: [XB, C, ZL], mass: 1.2, color: BOLT, friction: 0.3,
      parts: [
        span(-0.015, 0.015, -0.075, ARM + 0.03, -0.041, -0.016),
        span(-0.015, 0.015, -0.075, ARM + 0.03, 0.016, 0.041),
        span(-0.015, 0.015, -0.075, -0.035, DOOR + 0.04 - ZL, 0.041),
      ],
    });
    r.slide(r.room, bolt, { at: [XB, C, ZL], axis: [0, 0, 1], limits: [0, ARM + 0.012], friction: 4 });

    r.goal(r.outline(bolt, { at: [XB, C, ZL + ARM * trig.sin(deg(TURN))], horizontal: 0.03, vertical: 0.02 }));
  },
});

/**
 * A loop round the bolt's bar between z0 and z1 (world), drawn only: the bar slides on its own joint. With `post`,
 * an arm reaches across to that x; `shift` moves it into a body's frame.
 */
function staple(z0: number, z1: number, post: number | null, shift: Vec3): PartDef[] {
  const k = 0.006, t = 0.012;
  const x0 = XB - 0.015 - k, x1 = XB + 0.015 + k, y0 = C - 0.075 - k, y1 = C - 0.035 + k;
  const xr = post ?? x1 + t;
  const box = (a: number, b: number, c: number, d: number): PartDef => {
    const p = span(a, b, c, d, z0, z1, { color: IRON, visualOnly: true });
    return { ...p, at: [p.at[0] + shift[0], p.at[1] + shift[1], p.at[2] + shift[2]] };
  };
  return [box(x0 - t, xr, y1, y1 + t), box(x0 - t, xr, y0 - t, y0), box(x0 - t, x0, y0 - t, y1 + t), box(x1, xr, y0 - t, y1 + t)];
}

/** A key pin: square, its top edges front and back chamfered so a driver left over a bore rides up onto it. */
function keyPinShape(k: number): PartDef {
  const h = W / 2, c = 0.009;
  const pts: Vec3[] = [];
  for (const x of [-h, h]) {
    for (const z of [-h, h]) pts.push([x, -k / 2, z], [x, k / 2 - c, z]);
    for (const z of [-h + c, h - c]) pts.push([x, k / 2, z]);
  }
  return part.hull(pts);
}
