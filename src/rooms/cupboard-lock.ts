//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cupboard lock: a pin-tumbler lock as big as a footstool, and a key with two stepped edges that fits one way round.
//
// A cupboard stands at the back of the room, its door shut by a drop bolt through an eye on its latch edge. Beside it,
// on a plinth, is the lock. Its plug is a cylinder lying left to right, cut away down its front so its three pin
// stacks show: in each bore a teal key pin stands in the plug with a brass driver resting on it. The key pins are 6,
// 10 and 14 cm long, in an order that is the variant's (below), and hang with their feet level, so every split between
// key pin and driver lies under the plug's surface, the shear line, and every driver reaches down into the plug and
// holds it. A crank on the end of the plug turns it 80 degrees; a tailpiece on its other end lifts the bolt out of the
// eye, and a spring swings the door open. A keyway runs along the plug under the pins and on out of its mouth as an
// open barrel, where a pusher on a slide waits. The key, a long wooden board, is set into the pusher lying in its
// channel whichever way round it is carried, and the pusher slides it into the lock, the key pins riding up onto the
// edge that is up.
//
// The key has three steps on each edge, in a colour of their own. One edge rises like a staircase toward the bow, its
// steps standing 3, 7 and 11 cm out from the key's middle line from the tip; the other humps in the middle, 7, 11 and
// 3 cm out. Each key pin and the step under it must make 17 cm over the middle line, so the key must go in with the
// edge whose steps are the pins' profile turned upside down facing up, and the end first that puts its tallest step
// under the shortest pin. The key's four ways into the channel (either edge up, either end first) give four profiles,
// and each fits one order of the pins. It lies on its rests on the bench the same way in every variant, staircase down
// and bow toward the lock, which would need the pins 10, 6 and 14 from the mouth in: no variant's.
//
// Variants: the order of the pins, from the mouth in, and so which way round the key goes.
//   v0: 6, 10, 14: the staircase up, bow at the mouth, so turned end for end and tilted over.
//   v1: 14, 10, 6: the staircase up, bow in, so only tilted over.
//   v2: 14, 6, 10: the hump up, bow at the mouth, so only turned end for end.
// So knowing that a key is the pins turned upside down is not the answer: which edge and which end match these pins
// is found in the room. A player tells the variants apart by looking: the pins stand in the plug's cut-away and
// through the glass, and either edge of the key is read against them. Or by trying, cheaply and undoably: pushed in,
// the key leaves each split standing over or under the line by as much as its step is wrong, which shows through the
// glass, and the pusher draws it out again. The key, the pins, the notes and the goal are the same in all three.
//
// Splits, in mm over the line from the mouth in, for the staircase up bow at the mouth | staircase up bow in | hump up
// bow at the mouth | as it lies:
//   v0:  7, 7, 6 | -73, 7, 86 | -73, 47, 46 | -33, 47, 6
//   v1:  87, 7, -74 | 7, 7, 6 | 7, 47, -34 | 47, 47, -74
//   v2:  87, -34, -34 | 7, -34, 46 | 7, 7, 6 | 47, 6, -34
// The plug turns with every split from 2.7 mm under the line (where its back wall stops) to 16 mm over it (where the
// housing's bores begin), so the right turn opens it with 8 mm to spare either way, and every wrong one leaves two pins
// 29 mm or more outside: the steps differ by 4 cm, and any two turns differ under at least two pins. Each variant's
// answer is one turn of the key and is a wrong turn in the other two, so none lies on the way to another. With no key
// the splits of the 6, 10 and 14 cm pins stand 91, 51 and 11 mm under. The pusher's channel takes the key only the four
// ways a flat board fits. Its seat takes the key carried within 20 degrees of one of those four and sets it square;
// every other turn is refused. (A seat that kept the carried turn, letting the channel decide, would take the key only
// within about a degree of square, and a key set down on the floor, the bench or the plinth and taken again often
// settles 2 to 7 degrees off its 15 degree steps, so that no turn the player could give it would go in, and nothing
// would show why.)
//
// How it is built. The plug turns top forward. A driver reaching into the plug is stopped by the plug's wall behind
// the bores, and a key pin pushed up into the housing by the glass in front of the drivers, so the blocking is plain
// contact. The bores fit the pins within a millimetre front and back, and drivers and plug are frictionless, so a plug
// pressed round has no play to catch a driver on its edge: holding the crank while the key slides in or out never
// picks the lock. A fin on the pusher runs in a slotted guide over the barrel, and leaves it only with the key all
// the way in, so the plug cannot turn while the pins are on the move either. The key is thick (4.8 cm, wider than a
// pin, so a pin's foot sits square on it), and 18 cm tall where it is tallest; its steps are flats a pin's width and
// more under the bores, joined by slopes of 34 to 53 degrees (the hump's 8 cm drop to the bow is the steep one), and
// its ends are pointed at mid-height, so the pins ride up onto it in all four turns: a thin key upside down would jam
// against the pins' sides. It is welded into the pusher, clear of the keyway's floor, and runs in a channel: glass
// along the lower half of the keyway's front, the barrel's lip and wall. Pressed by the pins it sits 2 to 3 mm low,
// the more toward its far end, allowed for in the split (9 mm nominal). The bolt hangs in a slotted head the
// tailpiece's pin runs in; the plug's 80 degrees lift it 11.5 cm, 3.5 cm clear of the eye. The crank needs 5 N·m to
// open the door and has 12.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

const X0 = 0.3; // the middle bore, over the key's middle when it is in
const ZL = -2.0; // the plug's axis runs along x at this depth ...
const C = 0.95; // ... and this height
const R = 0.17; // the plug's radius
const S = C + R; // the shear line: the top of the plug
const P = 0.12; // the bores' spacing
const PX = [X0 + P, X0, X0 - P]; // the bores, from the mouth in
const W = 0.04; // pin section
const BZ = W / 2 + 0.01; // the keyway's half width; the plug is cut away in front of it
// The bores fit close round the pins front and back, so a plug pressed round has almost no play: it cannot get its
// back wall's edge under a driver, nor the housing's under a key pin, and a pin is never caught part way (picked).
const PZ = W / 2 + 0.001; // the plug's wall behind the bores
const GZ = W / 2 + 0.0005; // the housing's glass in front of them
const SPLIT = 0.009; // with the right key, each split stands this far over the line (less what the key sags)
const TOP_BACK = Math.sqrt(R * R - (W / 2 + 0.01) ** 2); // the plug's back wall's top, a little under the line
const GAP = 0.016; // the housing's bores begin this far over the line
const DRIVER = 0.12;

// The key, in its own frame: its middle at the origin, its length along x (+x toward the bow), its staircase edge up.
const T = 0.048; // thickness: a little more than a pin, so a pin's foot sits square on its edge
const HALF = 0.11; // half its height: each edge's tallest step stands this far from the middle line
const MAKE = 0.17; // each key pin and the step under it make this much over the key's middle line
const KY = S + SPLIT - MAKE; // the key's middle line in the lock
const REST = 0.01; // key pins at rest hang with their feet this far over the key's middle line
const LIFT = HALF - REST; // the most a key pin is lifted
const D = 0.44; // the slide's travel: the key starts clear of the bores
const TIP = -0.265, BOW = 0.28; // the key's ends
const FIN = C + 0.16; // the top of the pusher's fin
const STAND = 0.04; // the key's rest under the staircase's tallest step, over the bench

const PIN = '#79cdbd'; // key pins
const BRASS = '#d9a441'; // drivers
const IRON = '#575a72';
const SHAFT = '#5f7fc0';
const PUSHER = '#8fc46f';
const HOLLOW = '#2f3a5c';
const WOOD = '#8a6a4f';
const KEYWOOD = '#c99b62';
const BITTING = '#e0635a';
const DOORS = '#a58fb8';

/** A box from corner to corner. */
const span = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { color?: string; visualOnly?: boolean; clear?: boolean } = {}): PartDef =>
  part.box([x1 - x0, y1 - y0, z1 - z0], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

/** A slab between z0 and z1 whose outline in x and y is the convex polygon `pts`. */
const prism = (pts: [number, number][], z0: number, z1: number, o: { color?: string; visualOnly?: boolean } = {}): PartDef =>
  part.hull(pts.flatMap(([x, y]) => [[x, y, z0], [x, y, z1]] as Vec3[]), o);

/** Points (y, z) round the plug's rim, from a0 to a1 degrees (0 is the top, 90 the front). */
const arc = (a0: number, a1: number, n: number) => Array.from({ length: n + 1 }, (_, i) => {
  const a = deg(a0 + ((a1 - a0) * i) / n);
  return [R * trig.cos(a), R * trig.sin(a)] as [number, number];
});

// The key's two edges, each as points (x, how far out from the middle line) from tip to bow. The first rises in a
// staircase toward the bow, steps 3, 7 and 11 cm out; the second humps in the middle, 7, 11 and 3 cm out. Their
// steps lie under the bores with the key in either end first, joined by slopes a pin rides up.
const EDGE_A: [number, number][] = [[TIP, 0], [-0.155, 0.03], [-0.08, 0.03], [-0.04, 0.07], [0.04, 0.07], [0.08, HALF], [0.17, HALF], [BOW, 0]];
const EDGE_B: [number, number][] = [[TIP, 0], [-0.15, 0.07], [-0.09, 0.07], [-0.03, HALF], [0.03, HALF], [0.09, 0.03], [0.15, 0.03], [BOW, 0]];
// Cut where either edge turns inward, the key is five convex pieces.
const KEY_CUTS = [TIP, -0.09, -0.08, 0.04, 0.09, BOW];

/** A version of the room: its key pins' lengths from the mouth in, and the turn the key goes in that fits them. */
interface Variant { pins: [number, number, number]; key: Vec3 }

export default defineRoom<Variant>({
  id: 'cupboard-lock',
  number: 165,
  title: 'Cupboard lock',
  group: 'Locks and linkages',
  abilities: ['spatial-cognition'],
  goal: 'Open the cupboard door into its outline.',
  notes: 'In each bore a brass driver rests on a key pin. The plug turns only when every split between key pin and driver lies on its surface, and only with the key all the way in. The key lies in the pusher\'s channel whichever way round it is carried, and lifts each key pin it slides under.',
  palette: 'twilight',
  size: [7, 3, 6],
  spawn: { at: [X0 + 0.15, ZL + 2.1], look: [X0 + 0.15, C - 0.1, ZL] },
  variants: [
    // The staircase up, bow at the mouth: turned end for end and tilted over from how it lies.
    { pins: [0.06, 0.1, 0.14], key: [0, 0, 0] },
    // The staircase up, bow in: tilted over only.
    { pins: [0.14, 0.1, 0.06], key: [0, 180, 0] },
    // The hump up, bow at the mouth: turned end for end only.
    { pins: [0.14, 0.06, 0.1], key: [180, 0, 0] },
  ],
  solution: (v) => [
    { take: 'key' },
    { put: 'key', at: [X0 + D, KY, ZL], rot: v.key },
    { click: 'pusher', times: 1 },
    { click: 'crank', times: 1 },
  ],
  build(r, v) {
    // The plinth.
    r.box({ at: [X0 - 0.07, (C - 0.24) / 2, ZL - 0.01], size: [0.66, C - 0.24, 0.46], fixed: true, color: WOOD });

    // The housing, open in front down to the bores, with glass over the drivers.
    const yb = -0.24, yBase = -0.2, yBore = 0.4, yTop = 0.43, yCut = R + GAP;
    const xl = -0.38, xr = 0.24; // its end plates' outer faces
    const housing = r.body({
      name: 'housing', at: [X0, C, ZL], fixed: true, color: IRON, friction: 0,
      parts: [
        span(xl, xr, yb, yBase, -0.21, 0.19),
        // The left end plate, closed; the right one a frame round the plug, which the key passes through.
        span(xl, xl + 0.04, yBase, yBore, -0.2, 0.05),
        span(xr - 0.04, xr, yBase, -R - 0.005, -0.2, 0.05),
        span(xr - 0.04, xr, R + 0.005, yBore, -0.2, 0.05),
        span(xr - 0.04, xr, -R - 0.005, R + 0.005, -0.2, -R - 0.005),
        // The back, and the block over the plug the drivers' bores run up through.
        span(xl + 0.04, xr - 0.04, yBase, yCut, -0.2, -0.18),
        span(xl + 0.04, xr - 0.04, yBase, -0.17, -0.18, -0.05),
        span(xl + 0.04, xr - 0.04, yCut, yBore, -0.2, -PZ),
        span(xl + 0.04, -P - BZ, yCut, yBore, -PZ, PZ),
        span(-P + BZ, -BZ, yCut, yBore, -PZ, PZ),
        span(BZ, P - BZ, yCut, yBore, -PZ, PZ),
        span(P + BZ, xr - 0.04, yCut, yBore, -PZ, PZ),
        span(xl, xr, yBore, yTop, -0.2, 0.05),
        span(xl + 0.04, xr - 0.04, yCut, yBore, GZ, GZ + 0.008, { clear: true }),
      ],
    });

    // The plug: a cylinder cut away down its front to the bores, a keyway along it under them, its tailpiece on the
    // left end and a long open barrel off the right end that the key waits in.
    const y0 = -Math.sqrt(R * R - BZ * BZ);
    const backHalf: Vec3[] = [];
    for (const x of [-0.3, 0.2]) {
      backHalf.push([x, TOP_BACK, -BZ], [x, y0, -BZ]);
      for (const [y, z] of arc(-20, -170, 30)) backHalf.push([x, y, z]);
    }
    const floor = KY - HALF - C - 0.006; // the keyway's floor, clear under the key's back
    const ceiling = KY + HALF - C + 0.006; // ... and its roof between the bores, just over the key's top
    const A = 0.12; // the tailpiece's reach
    const BARREL = 0.92; // the barrel's end
    const plug = r.body({
      name: 'plug', at: [X0, C, ZL], mass: 6, role: 'worked', friction: 0,
      parts: [
        part.hull(backHalf),
        // The bores' backs, close behind the pins, over the keyway.
        span(-0.3, 0.2, ceiling, TOP_BACK, -BZ, -PZ),
        span(-0.3, 0.2, y0 + 0.004, floor, -BZ, BZ),
        // Glass along the front of the keyway, so the key runs in a channel and the pins show.
        span(-0.3, 0.2, y0 + 0.004, KY - C, BZ, BZ + 0.006, { clear: true }),
        span(-0.3, -P - BZ, ceiling, R - 0.003, -BZ, BZ),
        span(-P + BZ, -BZ, ceiling, R - 0.003, -BZ, BZ),
        span(BZ, P - BZ, ceiling, R - 0.003, -BZ, BZ),
        span(P + BZ, 0.2, ceiling, R - 0.003, -BZ, BZ),
        part.cylinder(R, 0.04, { at: [-0.32, 0, 0], rot: [0, 0, 90] }),
        // The tailpiece: a stub through the end plate, an arm reaching back, a pin at its tip.
        part.cylinder(0.03, 0.05, { at: [-0.365, 0, 0], rot: [0, 0, 90], color: SHAFT }),
        span(-0.41, -0.39, -0.016, 0.016, -A - 0.016, 0.02, { color: SHAFT }),
        part.cylinder(0.011, 0.055, { at: [-0.4275, 0, -A], rot: [0, 0, 90], color: SHAFT }),
        // The backs of the bores and the keyway, shaded so they read as hollows.
        ...PX.map((x) => span(x - X0 - BZ, x - X0 + BZ, ceiling, TOP_BACK, -PZ, -PZ + 0.004, { color: HOLLOW, visualOnly: true })),
        span(-0.3, 0.2, floor, ceiling, -BZ, -BZ + 0.004, { color: HOLLOW, visualOnly: true }),
        // The barrel the key waits in: a channel as wide as the keyway, a low lip along its front, floor edge and all,
        // and the crank's hub on its end.
        span(0.2, BARREL, floor - 0.02, floor, -BZ - 0.012, BZ, { color: SHAFT }),
        span(0.2, BARREL, floor, 0.02, -BZ - 0.012, -BZ, { color: SHAFT }),
        span(0.2, BARREL, floor - 0.02, floor + 0.035, BZ, BZ + 0.012, { color: SHAFT }),
        span(BARREL, BARREL + 0.025, floor - 0.02, 0.02, -BZ - 0.012, BZ + 0.012, { color: SHAFT }),
        part.cylinder(0.04, 0.03, { at: [BARREL + 0.015, 0, 0], rot: [0, 0, 90], color: SHAFT }),
      ],
    });
    r.hinge(housing, plug, {
      at: [X0, C, ZL], axis: [1, 0, 0], stops: [0, deg(86)], limits: [0, deg(80)], start: 0,
      stiffness: 300, damping: 150, maxForce: 12,
      handle: { name: 'crank', at: [BARREL + 0.03, 0, 0], normal: [1, 0, 0], look: 'crank' },
    });

    // The pins: key pins slide in the plug, drivers in the housing, each driver resting on its key pin.
    PX.forEach((x, i) => {
      const k = v.pins[i];
      const foot = KY + REST;
      const keyPin = r.body({ name: `key pin ${i + 1}`, at: [x, foot + k / 2, ZL], mass: 0.9, color: PIN, friction: 0.05, angularDamping: 60, parts: [keyPinShape(k)] });
      r.slide(plug, keyPin, { at: [x, foot + k / 2, ZL], axis: [0, 1, 0], limits: [0, LIFT + 0.01], friction: 0.2 });
      const driver = r.box({ name: `driver ${i + 1}`, at: [x, foot + k + DRIVER / 2 + 0.0005, ZL], size: [W, DRIVER, W], mass: 0.5, color: BRASS, friction: 0, angularDamping: 5 });
      r.slide(housing, driver, { at: [x, foot + k + DRIVER / 2, ZL], axis: [0, 1, 0], limits: [-0.03, LIFT + 0.01], friction: 0.2 });
    });

    // The pusher the key is set in, on a slide along the barrel.
    const PUSH = 0.08;
    const px = X0 + D + BOW + 0.01 + PUSH / 2;
    const pusher = r.body({
      name: 'pusher', at: [px, KY, ZL], mass: 5, role: 'worked', color: PUSHER,
      parts: [
        part.box([PUSH, 0.16, 0.045]),
        // A fin that runs in the guide above the barrel, so the plug cannot turn until the key is all the way in.
        span(-0.015, 0.015, 0.08, FIN - KY, -0.005, 0.005),
      ],
    });
    // The guide: a slot over the barrel, from just past where the pusher stops to the barrel's end.
    const g0 = px - D + 0.025, g1 = X0 + 0.9;
    r.body({
      name: 'guide', at: [0, 0, 0], fixed: true, color: IRON, friction: 0,
      parts: [
        span(g0, g1, C + 0.125, FIN + 0.01, ZL - 0.0155, ZL - 0.0055),
        span(g0, g1, C + 0.125, FIN + 0.01, ZL + 0.0055, ZL + 0.0155),
        span(X0 + 0.24, g1, FIN + 0.01, FIN + 0.025, ZL - 0.0155, ZL + 0.0155),
        span(g1 - 0.03, g1, FIN + 0.01, FIN + 0.025, ZL - 0.21, ZL - 0.0155),
        span(g1 - 0.03, g1, 0, FIN + 0.025, ZL - 0.21, ZL - 0.18),
      ],
    });
    r.slide(plug, pusher, {
      at: [px, KY, ZL], axis: [1, 0, 0], stops: [0, -D], limits: [-D, 0],
      stiffness: 9000, damping: 3000, maxForce: 250,
      handle: { name: 'pusher', at: [PUSH / 2, 0, 0], normal: [1, 0, 0], look: 'slide' },
    });

    // The key, lying on its stand on the bench staircase down, bow toward the lock: a turn that fits no variant's pins.
    const bench = { x: X0 + 0.95, z: ZL + 0.75, top: 0.72 };
    r.box({ at: [bench.x, bench.top / 2, bench.z], size: [0.8, bench.top, 0.42], fixed: true, color: WOOD });
    r.body({
      name: 'key stand', at: [bench.x, bench.top, bench.z], fixed: true, color: WOOD,
      parts: [
        // Two notched rests: one under the staircase's tallest step, one under its lowest, 8 cm higher with the key upside down.
        ...rest(-0.155, -0.095, STAND),
        ...rest(0.09, 0.15, STAND + 0.08),
      ],
    });
    const keyParts: PartDef[] = [
      ...KEY_CUTS.slice(1).map((cutEnd, index) => prism(outline({ from: KEY_CUTS[index], to: cutEnd }), -T / 2, T / 2)),
      // The steps, in a colour of their own.
      ...bitting({ edge: EDGE_A, side: 1 }),
      ...bitting({ edge: EDGE_B, side: -1 }),
      // The bow's eye.
      part.cylinder(0.025, T + 0.002, { at: [0.185, 0.03, 0], rot: [90, 0, 0], color: HOLLOW, visualOnly: true }),
    ];
    const key = r.body({ name: 'key', at: [bench.x, bench.top + STAND + HALF + 0.001, bench.z], rot: [0, 0, 180], mass: 2.5, carry: true, color: KEYWOOD, friction: 0.15, angularDamping: 2, parts: keyParts });
    r.seat({ name: 'slide', body: pusher, at: [X0 + D, KY, ZL], radius: 0.35, accepts: [key], attach: 'weld',
      // The four ways a flat board lies in the channel: as it is, upside down, end for end, and both.
      orient: { tolerance: 20, symmetry: [[180, 0, 0], [0, 180, 0]] } });

    // The cupboard to the left, its door held shut by a drop bolt the tailpiece lifts.
    const XB = X0 - 0.43; // the bolt
    const ZB = ZL - A; // ... in the door's plane
    const XD = XB - 0.035; // the door's latch edge
    const WIDE = 0.62;
    const DOOR_Y: [number, number] = [0.08, 1.38];
    const cupboard = r.body({
      name: 'cupboard', at: [XD - WIDE / 2, 0, ZB - 0.3], fixed: true, color: WOOD,
      parts: [
        span(-WIDE / 2 - 0.04, WIDE / 2, 0, DOOR_Y[0], -0.29, 0.28),
        span(-WIDE / 2 - 0.04, WIDE / 2, DOOR_Y[1], DOOR_Y[1] + 0.05, -0.29, 0.28),
        span(-WIDE / 2 - 0.04, -WIDE / 2 - 0.005, DOOR_Y[0], DOOR_Y[1], -0.29, 0.28),
        span(WIDE / 2 - 0.03, WIDE / 2, DOOR_Y[0], DOOR_Y[1], -0.29, 0.27),
        span(-WIDE / 2, WIDE / 2, DOOR_Y[0], DOOR_Y[1], -0.3, -0.27),
        // The arm the door's spring pulls from.
        span(-WIDE / 2 - 0.075, -WIDE / 2 - 0.03, 0.725, 0.755, 0.25, 0.555),
      ],
    });
    const door = r.body({
      name: 'door', at: [XD - WIDE / 2, (DOOR_Y[0] + DOOR_Y[1]) / 2, ZB], mass: 6, color: DOORS, friction: 0.3,
      parts: [
        part.box([WIDE - 0.01, DOOR_Y[1] - DOOR_Y[0] - 0.01, 0.025]),
        // The eye the bolt drops through, on a lug off the latch edge.
        ...eye([WIDE / 2 + 0.035, C - 0.3 - (DOOR_Y[0] + DOOR_Y[1]) / 2, 0]),
        part.cylinder(0.02, 0.03, { at: [WIDE / 2 - 0.08, 0.05, 0.025], rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ],
    });
    r.hinge(cupboard, door, { at: [XD - WIDE, 0.7, ZB], axis: [0, 1, 0], limits: [-deg(95), 0], friction: 1.5 });
    // A spring from the cupboard's side pulls the door open.
    r.spring(cupboard, door, {
      anchorA: [XD - WIDE - 0.06, 0.74, ZB + 0.24], anchorB: [XD - WIDE + 0.14, 0.74, ZB + 0.015], rest: 0.04, stiffness: 160, damping: 0,
    });

    // The bolt: a bar hanging from a slotted head the tailpiece's pin runs in.
    const bolt = r.body({
      name: 'bolt', at: [XB, C, ZB], mass: 1, color: IRON, friction: 0.2,
      parts: [
        // The head's slot runs back to front: the pin moves along it as the plug turns.
        span(-0.012, 0.012, 0.014, 0.03, -0.015, A + 0.015),
        span(-0.012, 0.012, -0.03, -0.014, -0.015, A + 0.015),
        span(-0.012, 0.012, -0.03, 0.03, -0.035, -0.015),
        // The drop bar.
        span(-0.012, 0.012, -0.36, -0.03, -0.012, 0.012),
      ],
    });
    r.slide(r.room, bolt, { at: [XB, C, ZB], axis: [0, 1, 0], limits: [0, 0.14], friction: 1 });

    r.goal(r.outline(door, { at: [XD - WIDE, (DOOR_Y[0] + DOOR_Y[1]) / 2, ZB + WIDE / 2], rot: [0, 90, 0], horizontal: 0.06, angle: 8 }));
  },
});

/** How far out an edge stands at `at` along the key, between its points. */
function standsOut({ edge, at }: { edge: [number, number][]; at: number }): number {
  for (let i = 0; i + 1 < edge.length; i++) {
    const [from, to] = [edge[i], edge[i + 1]];
    if (at <= to[0]) return from[1] + ((to[1] - from[1]) * (at - from[0])) / (to[0] - from[0]);
  }
  return 0;
}

/** The key's outline between `from` and `to` along it (convex there): the first edge up, the second down. */
function outline({ from, to }: { from: number; to: number }): [number, number][] {
  const corners = (edge: [number, number][]) => [from, ...edge.map(([x]) => x).filter((x) => x > from && x < to), to];
  return [
    ...corners(EDGE_A).map((x) => [x, standsOut({ edge: EDGE_A, at: x })] as [number, number]),
    ...corners(EDGE_B).reverse().map((x) => [x, -standsOut({ edge: EDGE_B, at: x })] as [number, number]),
  ];
}

/** An edge's steps, a band in their own colour over the wood (drawn only, a hair proud of it): `side` 1 up, -1 down. */
function bitting({ edge, side }: { edge: [number, number][]; side: 1 | -1 }): PartDef[] {
  const band = 0.014, z = T / 2 + 0.0008;
  const corners = edge.slice(0, -1);
  const parts: PartDef[] = [];
  for (let i = 0; i + 1 < corners.length; i++) {
    const [from, to] = [corners[i], corners[i + 1]];
    const strip: [number, number][] = [[from[0], from[1] + 0.001], [to[0], to[1] + 0.001], [to[0], to[1] - band], [from[0], from[1] - band]];
    parts.push(prism(strip.map(([x, y]) => [x, side * y] as [number, number]), -z, z, { color: BITTING, visualOnly: true }));
  }
  return parts;
}

/** A rest for the key on its stand, notched to hold it upright: its notch's floor `top` over the bench. */
function rest(x0: number, x1: number, top: number): PartDef[] {
  const z = T / 2 + 0.003, wall = 0.025;
  return [span(x0, x1, 0, top, -z - wall, z + wall), span(x0, x1, top, top + 0.025, -z - wall, -z), span(x0, x1, top, top + 0.025, z, z + wall)];
}

/** A square eye round a vertical bar 2.4 cm across, centred at `at`, joined to the door by a lug. */
function eye(at: Vec3): PartDef[] {
  const [x, y, z] = at, hole = 0.017, t = 0.012, h = 0.04;
  return [
    span(x - hole - t - 0.02, x - hole - t, y - h / 2, y + h / 2, -0.01, 0.01),
    span(x - hole - t, x + hole + t, y - h / 2, y + h / 2, z - hole - t, z - hole),
    span(x - hole - t, x + hole + t, y - h / 2, y + h / 2, z + hole, z + hole + t),
    span(x - hole - t, x - hole, y - h / 2, y + h / 2, z - hole, z + hole),
    span(x + hole, x + hole + t, y - h / 2, y + h / 2, z - hole, z + hole),
  ].map((p) => ({ ...p, color: IRON }));
}

/** A key pin: square, its foot's edges chamfered so it rides up the key's slopes, its top's front and back edges so a
 * driver left over a bore rides back onto it. */
function keyPinShape(k: number): PartDef {
  const h = W / 2, c = 0.008, f = 0.006;
  const pts: Vec3[] = [];
  for (const z of [-h, h]) {
    for (const x of [-h, h]) pts.push([x, -k / 2 + f, z], [x, k / 2 - c, z]);
    for (const x of [-h + f, h - f]) pts.push([x, -k / 2, z]);
  }
  for (const x of [-h, h]) for (const z of [-h + c, h - c]) pts.push([x, k / 2, z]);
  return part.hull(pts);
}
