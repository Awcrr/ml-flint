//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Twin mirror: light a target at the bottom of an angled tube, with a plain mirror and a twin mirror.
//
// A lamp on the left wall shines across the room onto a plain mirror on a turntable near the right wall, which folds
// the beam back to the left and in toward the middle of the room onto a second turntable carrying the twin mirror:
// two mirror plates set at 67.5 degrees to each other, like a book opened partway. A beam that strikes both plates
// leaves turned through twice that angle, 135 degrees, whichever way the V faces, so it crosses to a screen on the
// right wall. The turntable's pivot sits 0.27 m from the V's corner, so each click of the twin carries the corner
// sideways and slides the outgoing beam about 6 cm along the screen without changing its heading. The target sits
// behind the screen at the bottom of a tube angled 15 degrees from square.
//
// At the start the beam meets the screen square-on just past the tube's mouth. Turning the twin, the part nearest
// the target, walks the spot across the tube: into the mouth, where it stops on the inside of the tube's wall, then
// onto its outside wall. It always arrives square-on and never gets down the tube, and a click past either end of
// that walk loses the beam in the twin. The heading has to come from the plain mirror: one click swings its beam 15
// degrees, but the swung beam now strikes only one plate and goes off to the front wall, so the twin has to be
// turned to catch it on both. After one click of the twin the beam dies on a plate's dark end; after two it leaves
// 15 degrees from square, landing 13 cm to the other side of the hole; two more slide it onto the tube's line.
// Either order works: turned first, the twin loses the square-on beam, and the plain mirror's click then brings it
// back angled.
//
// Chasing the spot does not find this. It ends with the square-on spot at the tube, where every single click moves
// the spot away or loses the beam, and the right heading only shows after a plain click and two twin clicks that all
// lose it. The plain mirror turned the other way, or further, never gets the beam to the screen.
//
// (A twin with plates at 45 degrees, turning the beam 90, keeps the beam on both plates only over a narrow band of
// angles and offsets, too narrow for the plain mirror's swing. At 67.5 degrees, with short plates, the twin catches the
// square-on beam over three of its stops and the angled one over four more.)
//
// (The mirrors stand close to the screen, which keeps the plain mirror's 15-degree swing to about half a metre along
// it, so the square-on spot can reach the tube and the angled one has to be walked back to it. Some 3.5 m from the
// screen, the swing would throw the spot more than a metre, the square-on spot would start a metre from the tube, where
// the twin could never bring it, and the plain mirror's click would throw it straight to the tube: chasing the spot
// would solve the room without any idea of heading.)

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const BEAM = 1.0;
const DECK = 0.83; // top of both turntables
const MX = 2.2, MZ = 1.6; // the plain mirror's axis; the lamp shines along z = MZ
const LAMP_X = -2.6;
const PLAIN_CLICK = 7.5, K0 = 3, KN = 7; // plain mirror: 7.5 degrees a click, stops -3..3
// The twin: plates ALPHA apart and PLATE long, with dark ends EXT beyond the mirror and a dark block filling
// the corner; its pivot sits OFF out from the corner along the V's bisector.
const ALPHA = 67.5, PLATE = 0.28, EXT = 0.1, CORNER = 0.07, OFF = 0.27;
const PX = MX - 0.27, PZ = MZ - 0.33; // left of the plain mirror and in toward the middle of the room, 0.43 m off
const B0 = -12, STEP = 7.5, J0 = 4, JN = 12; // the bisector's heading at stop 0 (degrees, clockwise from above); stops 0..11
const T = 0.012; // mirror plate thickness
const DARK = '#3b3346';
const SCREEN_X = 2.8 - 0.08; // the screen's face, on the right wall
const TUBE = 0.5, BORE = 0.08, BORE_H = 0.12, WALL = 0.012, TILT = 15;
const SOLVE_K = 1, SOLVE_J = 8;
const rad = (d: number) => (d * Math.PI) / 180;

/**
 * Where the beam meets the screen with the plain mirror at stop k (from its start) and the twin at stop j: the
 * twin turns the incoming line through 2 * ALPHA about its corner, and each plain stop turns it 2 * PLAIN_CLICK.
 * Angles here are clockwise seen from above (about -y), so a heading h points along (cos h, sin h) in x, z.
 */
function onScreen(k: number, j: number): number {
  const b = rad(B0 + STEP * j);
  const cx = PX - OFF * trig.cos(b), cz = PZ - OFF * trig.sin(b); // the corner
  const a = rad(2 * ALPHA), dx = MX - cx, dz = MZ - cz;
  // The plain mirror's image in the twin: every outgoing line passes through it.
  const ix = cx + dx * trig.cos(a) - dz * trig.sin(a), iz = cz + dx * trig.sin(a) + dz * trig.cos(a);
  return iz + (SCREEN_X - ix) * trig.tan(rad(2 * PLAIN_CLICK * k));
}

export default defineRoom({
  id: 'twin-mirror',
  number: 43,
  title: 'Twin mirror',
  group: 'Light and mirrors',
  abilities: [],
  goal: 'Light the target at the end of the tube.',
  notes: 'Each mirror turns on its turntable. The twin mirror is two mirror plates set at an angle.',
  palette: 'twilight',
  size: [5.6, 3, 6],
  spawn: { at: [0.6, 2.6], look: [2.25, 0.95, 1.35] },
  solution: [
    { click: 'plain mirror', times: SOLVE_K },
    { click: 'twin mirror', times: SOLVE_J - J0 },
  ],
  build(r) {
    r.emitter({ at: [LAMP_X, BEAM, MZ], dir: [1, 0, 0] });

    const pedestal = (x: number, z: number) => r.body({
      at: [x, 0, z], fixed: true,
      parts: [part.box([0.3, 0.04, 0.3], { at: [0, 0.02, 0] }), part.cylinder(0.04, DECK - 0.07, { at: [0, (DECK - 0.07) / 2, 0] })],
    });

    // The plain mirror: its silvered face on the turntable's axis, an unsilvered back, a cap for the crank.
    const plainBase = pedestal(MX, MZ);
    const plain = r.body({
      name: 'plain mirror', at: [MX, DECK, MZ], rot: [0, -22.5, 0], mass: 1.2, role: 'worked',
      parts: [
        part.cylinder(0.11, 0.04, { at: [0, -0.02, 0] }),
        part.box([T, 0.3, 0.22], { at: [T / 2, BEAM - DECK, 0], mirror: true }),
        part.box([0.012, 0.3, 0.22], { at: [T + 0.006, BEAM - DECK, 0] }),
        part.box([0.04, 0.03, 0.24], { at: [0.012, BEAM - DECK + 0.165, 0] }),
      ],
    });
    r.hinge(plainBase, plain, {
      at: [MX, DECK, MZ], axis: [0, 1, 0], stops: Array.from({ length: KN }, (_, i) => rad(-PLAIN_CLICK * (i - K0))), start: K0,
      stiffness: 40, damping: 8, maxForce: 15,
      handle: { name: 'plain mirror', at: [0.012, BEAM - DECK + 0.18, 0] },
    });

    // The twin mirror. In its turntable's frame +x runs along the V's bisector, out of the mouth, and the corner
    // sits OFF behind the pivot. Each plate: a mirror, an unsilvered back, a dark end.
    const twinBase = pedestal(PX, PZ);
    const corner: Vec3 = [-OFF, 0, 0];
    const half = rad(ALPHA / 2), y = BEAM - DECK;
    const parts: PartDef[] = [part.cylinder(0.09, 0.05, { at: [0, -0.025, 0] })];
    const outline: Vec3[] = [[corner[0] - 0.07, 0, 0]];
    for (const s of [1, -1]) {
      const u: Vec3 = [trig.cos(half), 0, -s * trig.sin(half)]; // along the plate, from the corner
      const n: Vec3 = [trig.sin(half), 0, s * trig.cos(half)]; // its mirror side, into the V
      const at = (along: number, out: number, h: number): Vec3 =>
        [corner[0] + u[0] * along - n[0] * out, h, corner[2] + u[2] * along - n[2] * out];
      const rot: Vec3 = [0, s * ALPHA / 2, 0];
      parts.push(part.box([PLATE, 0.3, T], { at: at(PLATE / 2, T / 2, y), rot, mirror: true }));
      parts.push(part.box([PLATE, 0.3, 0.012], { at: at(PLATE / 2, T + 0.006, y), rot }));
      parts.push(part.box([EXT, 0.3, T + 0.012], { at: at(PLATE + EXT / 2, T, y), rot, color: DARK }));
      outline.push(at(PLATE + EXT + 0.02, 0.04, 0));
    }
    // A dark block fills the corner, where a beam would be turned three times; a spine down the outside of the
    // corner (drawn only); the deck under it all.
    const block: Vec3[] = [[corner[0] - 0.01, 0, 0], ...[1, -1].map((s) => [corner[0] + CORNER * trig.cos(half), 0, -s * CORNER * trig.sin(half)] as Vec3)];
    parts.push(part.hull([...block.map(([x, , z]) => [x, 0.02, z] as Vec3), ...block.map(([x, , z]) => [x, 0.32, z] as Vec3)], { color: DARK }));
    parts.push(part.cylinder(0.018, 0.32, { at: [corner[0] - 0.012, 0.17, 0], visualOnly: true }));
    parts.push(part.hull([...outline.map(([x, , z]) => [x, -0.012, z] as Vec3), ...outline.map(([x, , z]) => [x, 0.012, z] as Vec3)]));
    const twin = r.body({ name: 'twin mirror', at: [PX, DECK, PZ], rot: [0, -(B0 + STEP * J0), 0], mass: 2.5, role: 'worked', parts });
    r.hinge(twinBase, twin, {
      at: [PX, DECK, PZ], axis: [0, 1, 0], stops: Array.from({ length: JN }, (_, j) => rad(-STEP * (j - J0))), start: J0,
      stiffness: 60, damping: 12, maxForce: 20,
      handle: { name: 'twin mirror', at: [corner[0] + 0.012, 0.32, 0] },
    });

    // The screen on the right wall, with a hole where the tube meets it and the target behind the hole.
    const zt = onScreen(SOLVE_K, SOLVE_J);
    const z0 = zt - 0.6, z1 = zt + 0.6, SH = 0.6, sx = SCREEN_X + 0.01;
    const hole = BORE / trig.cos(rad(TILT)), lo = BEAM - BORE_H / 2, hi = BEAM + BORE_H / 2;
    r.body({
      at: [0, 0, 0], fixed: true, color: '#e9e2d0',
      parts: [
        part.box([0.02, SH, zt - hole / 2 - z0], { at: [sx, BEAM, (z0 + zt - hole / 2) / 2] }),
        part.box([0.02, SH, z1 - zt - hole / 2], { at: [sx, BEAM, (zt + hole / 2 + z1) / 2] }),
        part.box([0.02, lo - (BEAM - SH / 2), hole], { at: [sx, (lo + BEAM - SH / 2) / 2, zt] }),
        part.box([0.02, BEAM + SH / 2 - hi, hole], { at: [sx, (hi + BEAM + SH / 2) / 2, zt] }),
      ],
    });
    const target = r.receiver({ name: 'target', at: [SCREEN_X + 0.045, BEAM, zt], facing: [-1, 0, 0], radius: 0.09 });

    // The tube: square, TILT degrees from square, sticking out of the screen into the room, with a glass lid so
    // the beam inside it shows. Its walls run on into the screen so no beam slips in beside them.
    const ax: Vec3 = [-trig.cos(rad(TILT)), 0, -trig.sin(rad(TILT))];
    const len = TUBE + 0.06;
    r.body({
      at: [SCREEN_X + ax[0] * (TUBE / 2 - 0.03), BEAM, zt + ax[2] * (TUBE / 2 - 0.03)], rot: [0, 180 - TILT, 0], fixed: true, color: 3,
      parts: [
        part.box([len, BORE_H + 2 * WALL, WALL], { at: [0, 0, BORE / 2 + WALL / 2] }),
        part.box([len, BORE_H + 2 * WALL, WALL], { at: [0, 0, -BORE / 2 - WALL / 2] }),
        part.box([len, WALL, BORE], { at: [0, -BORE_H / 2 - WALL / 2, 0] }),
        part.box([len, WALL, BORE], { at: [0, BORE_H / 2 + WALL / 2, 0], clear: true }),
      ],
    });

    r.goal(target.lit);
  },
});
