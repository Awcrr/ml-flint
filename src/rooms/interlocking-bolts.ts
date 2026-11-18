//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Interlocking bolts: a bolt holds a cupboard flap shut, and three notched bars lock the bolt and each other.
//
// Everything is mounted on a board against the wall. The bolt's end runs through a keeper at the flap's edge and
// 13 cm across the flap, which leans on it; drawn back 13 cm, into its outline, the bolt leaves the flap, which
// falls open. The left upright stands with its tongue down in a notch in the bolt, so it plainly blocks
// it, but the crossbar's tongue sits in a notch in the upright's side and holds it down. The crossbar is held
// in turn by the right upright, whose tongue rises into a deep notch under it. The right upright is the only
// bar free to move: dropped, it lets the crossbar slide clear, but its foot falls deep into the empty notch in
// the bolt and locks that instead. It has to rise back out, and it rises only as far as the crossbar over it
// lets it: under the crossbar's solid edge its foot stays 5 cm down in the bolt. To the left of the notch it
// starts in, a step apart, the crossbar has three more notches, one as deep and two shallow, which stop its
// tongue 3 cm up with its foot still 2 cm in the bolt. So the crossbar has to slide just far enough to bring
// the deep one over the right upright, which then rises clear. Then the left upright lifts and the bolt draws
// back. Every block is plain contact: a tongue meeting a solid edge stops the bar.
//
// A pin in a staple of its own stands by its weight on the bolt's top, just right of a step down in it. Once the
// bolt has drawn 6.5 cm the step has passed under the pin, which drops 3 cm in front of it, and the bolt can no
// longer be pushed back. Drawn all the way, the bolt just carries the step on. But a foot held 2 cm in the bolt
// by a shallow notch does not stop the bolt where a foot dropped right in does: left of the deep notch the foot
// drops into, the bolt has a ledge 3.2 cm deep, so it draws 9 cm under a held foot and only 4.4 cm under a
// dropped one. So the bolt drawn with the left upright raised and the right upright stopped short goes 9 cm, far
// enough for the pin to drop, and stops against the foot, now over the ledge, its end still in the keeper and 4 cm
// across the flap, which stays shut. Then the bolt, the right upright and the crossbar are locked together: the pin
// keeps the bolt from going back and the foot from going on, the right upright dropped again goes only 1.3 cm, onto
// the ledge, with its tongue still in the shallow notch, and that holds the crossbar. The reset undoes it, and so
// does undoing (U) back to before the bolt's click, since an undo builds the room again and plays again only the
// actions before the one it takes back. The bolt's end reaches 13 cm across the flap, so the bolt locked at 9
// cm still holds the flap shut.
//
// Variants: which of the three notches is deep, and so how far the crossbar slides; it has a stop for each.
//   v0: the first, next to the one the right upright starts in: one click of the crossbar.
//   v1: the middle one: two clicks.
//   v2: the last, by the crossbar's tongue: three clicks, to the end of its travel.
// Otherwise each is answered alike: right upright down, the crossbar, right upright up, left upright up, the
// bolt. Played on another variant, a solution leaves a shallow notch over the right upright, which stops its
// tongue with its foot still in the bolt: the left upright lifts, and the bolt draws 9 cm and locks there with the
// flap shut, as above. Only a deep notch lets the right upright clear the bolt, and the one it starts in is over
// it only while the crossbar still holds the left upright, so the door opens only with the crossbar at the deep
// notch. A step short or over stops at a shallow notch, and the right upright raised while the crossbar slides on
// enters the first notch it meets and stops the crossbar there. The answers are neighbouring stops, but drawing
// the bolt at a wrong one locks the room. A player
// tells the variants apart by looking under the crossbar: the deep notch is a gap as deep as the one the right
// upright's tongue stands in, where the shallow ones only dent the edge. Or by trying, cheaply and undoably,
// before drawing the bolt: dropped, a step along and raised, the right upright either rises all the way or stops
// short, and dropped again it lets the crossbar slide on. The bolt drawn with either upright down goes no more
// than 4.4 cm and comes back, the pin never dropping; only the bolt drawn with both uprights up decides.
//
// The bars hang on slides fixed to the board, so the staples drawn round them are guides that never rub.
// The engine keeps a contact between two sliding parts until they are well apart, so wherever bars pass
// without touching the clearance is over 2 cm, and a tongue that may be pressed in its notch slides 5 cm or
// more clear of it before it stops.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

/** A version of the room: which of the crossbar's three notches beyond the first is deep, counted from it. */
interface Variant { deep: 1 | 2 | 3 }

const T = 0.05; // bar thickness
const BOARD_FRONT = -2.4;
const F_T = 0.04; // the flap's thickness: it lies on the board, the bars just in front of it
const ZB = BOARD_FRONT + 0.003 + F_T + 0.006 + T / 2;
const S = 0.022; // clearance wherever bars pass without touching
const TW = 0.06; // tongue width
const NW = TW + 2 * S; // notch width
const BW = 0.12; // the uprights' width
const E = 0.05; // how far the left upright's foot and the crossbar's tongue reach into their notches
const FLOOR = 0.012; // a notch is this much deeper than the tongue in it

// The bolt. Its left end reaches 13 cm across the flap's right edge (F_RIGHT), so the flap, leaning on it, is let go
// only once the bolt has drawn 13 cm and is in its outline: never at the 9 cm a lock stops it at.
const K_LEFT = -0.98, K_RIGHT = 0.08, K_Y = 1.06, K_H = 0.16, K_TRAVEL = 0.16;
const K_X = (K_LEFT + K_RIGHT) / 2, K_TOP = K_Y + K_H / 2;
// The left upright stands in the bolt; the crossbar holds it; the right upright holds the crossbar.
const L_X = -0.6, R_X = -0.08;
const L_BOTTOM = K_TOP + S, L_TOP = 1.8, L_LIFT = 0.105;
// The right upright's tongue is narrower than the others, so the crossbar's notches fit one step apart. It
// reaches 7.5 cm up into a deep notch, and a shallow one is 3 cm deep. Up, the upright's foot hangs 2.5 cm over
// the bolt; it drops 12.5 cm, so its tongue comes 5 cm clear of the crossbar and its foot goes 10 cm into the
// bolt. Held 7.5 cm down by the crossbar's solid edge its foot is still 5 cm in the bolt, and 2 cm in (HELD) when
// its tongue stands in a shallow notch: only a deep notch lets it rise clear.
const R_TONGUE_W = 0.04, R_NOTCH_W = R_TONGUE_W + 2 * S, EN = 0.075, SHALLOW = 0.03;
const HOVER = 0.025, R_DROP = EN + 0.05, FOOT = 0.125, R_HEIGHT = 0.22;
const R_BOTTOM = K_TOP + HOVER + FOOT, R_TOP = R_BOTTOM + R_HEIGHT;
const HELD = EN - SHALLOW - HOVER;
// Left of the deep notch the right upright's foot drops into, the bolt has a ledge FLOOR deeper than a foot held 2 cm
// in, which lets the bolt draw 9 cm (K_LEDGE) under a held foot, and only 4.4 cm under a dropped one.
const K_LEDGE = 0.09;
// The pin stands on the bolt's top just right of a step down in it, drops 3 cm off the step once the bolt has drawn
// 6.5 cm (K_PIN), and then stands in front of it, so the bolt cannot be pushed back.
const PIN_X = -0.25, PIN_W = 0.04, PIN_H = 0.12, PIN_DROP = 0.03, K_PIN = 0.065;
// The crossbar, wide enough for its deep notches, slides three steps to the right.
const C_WIDTH = 0.14, C_STEP = 0.12;
const C_BOTTOM = R_TOP + S, C_Y = C_BOTTOM + C_WIDTH / 2;
const C_LEFT = L_X + BW / 2 + S, C_RIGHT = 0.31;
// The flap, hinged along its bottom edge.
const F_LEFT = -1.5, F_RIGHT = -0.85, F_BOTTOM = 0.6, F_TOP = 1.45;
const F_Z = BOARD_FRONT + 0.003 + F_T / 2;

/**
 * A bar `length` long along u and `width` across v, as boxes: a spine along one long edge, teeth between the
 * notches [u0, u1] cut `depth` into the other (side +1 is +v), each notch as deep as its third number if it has
 * one, and tongues [end, length] out of its ends, `TW` wide or as wide as their third number. Upright bars run
 * along y, with v along x.
 */
function bar(o: {
  length: number; width: number; upright?: boolean; side?: 1 | -1; depth?: number;
  notches?: [number, number, number?][]; tongues?: [1 | -1, number, number?][];
}): PartDef[] {
  const boxes: [number, number, number, number][] = []; // centre u, centre v, size u, size v
  const L = o.length, W = o.width, side = o.side ?? 1, d = o.depth ?? E + FLOOR;
  const ns = (o.notches ?? []).map(([u0, u1, notchDepth]) => [u0, u1, notchDepth ?? d]).sort((a, b) => a[0] - b[0]);
  if (ns.length === 0) boxes.push([0, 0, L, W]);
  else {
    const deepest = Math.max(...ns.map((n) => n[2]));
    boxes.push([0, -side * deepest / 2, L, W - deepest]);
    let from = -L / 2;
    for (const [u0, u1, notchDepth] of [...ns, [L / 2, L / 2, deepest]]) {
      if (u0 > from + 1e-6) boxes.push([(from + u0) / 2, side * (W - deepest) / 2, u0 - from, deepest]);
      // A shallower notch has its floor filled in up to its depth.
      if (notchDepth < deepest - 1e-6) boxes.push([(u0 + u1) / 2, side * (W / 2 - (deepest + notchDepth) / 2), u1 - u0, deepest - notchDepth]);
      from = u1;
    }
  }
  for (const [end, len, tongueWidth] of o.tongues ?? []) boxes.push([end * (L + len) / 2, 0, len, tongueWidth ?? TW]);
  return boxes.map(([cu, cv, su, sv]) =>
    o.upright ? part.box([sv, su, T], { at: [cv, cu, 0] }) : part.box([su, sv, T], { at: [cu, cv, 0] }));
}

export default defineRoom<Variant>({
  id: 'interlocking-bolts',
  number: 20,
  title: 'Interlocking bolts',
  group: 'Locks and linkages',
  abilities: ['planning'],
  goal: 'Draw the bolt back into its outline, so the cupboard flap can fall open.',
  notes: 'The bolt, the three bars and the pin slide in their staples; the pin rests on the bolt by its weight. A tongue in a notch holds a bar where it is; a tongue meeting a solid edge stops.',
  palette: 'workshop',
  size: [6.5, 3, 5],
  spawn: { at: [0.15, -0.35], look: [-0.45, 1.25, BOARD_FRONT] },
  variants: [{ deep: 1 }, { deep: 2 }, { deep: 3 }],
  solution: (v) => [
    { click: 'right upright', times: -1 },
    { click: 'crossbar', times: v.deep },
    { click: 'right upright', times: 1 },
    { click: 'left upright', times: 1 },
    { click: 'bolt', times: 1 },
  ],
  build(r, v) {
    // The board, the dark cupboard opening the flap covers, and the staples that show where each bar slides.
    const front = BOARD_FRONT, back = -2.49;
    const [bx0, bx1, by0, by1] = [-1.6, 0.75, 0.5, 1.98];
    const parts: PartDef[] = [
      part.box([bx1 - bx0, by1 - by0, front - back], { at: [(bx0 + bx1) / 2, (by0 + by1) / 2, (front + back) / 2] }),
      part.box([F_RIGHT - F_LEFT - 0.02, F_TOP - F_BOTTOM - 0.02, 0.002], { at: [(F_LEFT + F_RIGHT) / 2, (F_BOTTOM + F_TOP) / 2, front + 0.001], color: '#4a3b30', visualOnly: true }),
    ];
    const c = 0.004, post = 0.03, sw = 0.035, grey = '#bfb4a2';
    const zPost: [number, number] = [front, ZB + T / 2 + c], zStrap: [number, number] = [ZB + T / 2 + c, ZB + T / 2 + c + 0.02];
    const staple = (x: number, y: number, across: number, upright: boolean) => {
      const h = across / 2 + c;
      const box = (acrossSize: number, off: number, z: [number, number]) => {
        const size: Vec3 = upright ? [acrossSize, sw, z[1] - z[0]] : [sw, acrossSize, z[1] - z[0]];
        const at: Vec3 = upright ? [x + off, y, (z[0] + z[1]) / 2] : [x, y + off, (z[0] + z[1]) / 2];
        parts.push(part.box(size, { at, color: grey }));
      };
      box(post, h + post / 2, zPost);
      box(post, -h - post / 2, zPost);
      box(2 * (h + post), 0, zStrap);
    };
    staple(-0.74, K_Y, K_H, false);
    staple(-0.36, K_Y, K_H, false);
    staple(L_X, 1.3, BW, true);
    staple(L_X, 1.7, BW, true);
    staple(0.02, C_Y, C_WIDTH, false);
    staple(0.19, C_Y, C_WIDTH, false);
    staple(R_X, R_BOTTOM + 0.012, BW, true);
    staple(PIN_X, K_TOP + PIN_H / 2, PIN_W, true);
    const board = r.body({ name: 'board', at: [0, 0, 0], fixed: true, parts });

    // Damping a third to half the stiffness keeps every bar under about 0.4 m/s, so a moving bar never gets
    // far into another in one step and is always stopped square.
    const level = { stiffness: 1500, damping: 600, maxForce: 60 };
    const upright = { stiffness: 12000, damping: 3600 };

    // The bolt: a notch on top under each upright. The right one is deep enough for the right upright's foot, and
    // wider on its left, so the foot still drops in when the bolt has been pulled against the left upright's tongue;
    // left of it is the ledge. Further left the top is cut 3 cm down along the stretch that passes under the pin as
    // the bolt draws on from 6.5 cm; its right end is the step the pin drops off.
    const bolt = r.body({
      name: 'bolt', at: [K_X, K_Y, ZB], mass: 3.5, role: 'worked', color: 4, friction: 0.15,
      parts: bar({
        length: K_RIGHT - K_LEFT, width: K_H,
        notches: [
          [L_X - NW / 2, L_X + NW / 2, E + FLOOR],
          [PIN_X - PIN_W / 2 - K_TRAVEL - S, PIN_X + PIN_W / 2 - K_PIN, PIN_DROP],
          [R_X - TW / 2 - K_LEDGE, R_X - NW / 2 - S, HELD + FLOOR],
          [R_X - NW / 2 - S, R_X + NW / 2, R_DROP - HOVER + FLOOR],
        ].map(([from, to, notchDepth]) => [from - K_X, to - K_X, notchDepth] as [number, number, number]),
      }),
    });
    r.slide(board, bolt, {
      at: [K_X, K_Y, ZB], axis: [1, 0, 0], stops: [0, K_TRAVEL], ...level,
      handle: { name: 'bolt', at: [0.02 - K_X, 0, T / 2], normal: [0, 0, 1] },
    });

    // The pin stands on the bolt's top by its weight, on a slide of its own with no handle.
    const pinY = K_TOP + 0.001 + PIN_H / 2;
    const pin = r.body({
      name: 'pin', at: [PIN_X, pinY, ZB], mass: 0.4, role: 'worked', friction: 0.15,
      parts: [part.box([PIN_W, PIN_H, T])],
    });
    r.slide(board, pin, { at: [PIN_X, pinY, ZB], axis: [0, 1, 0], limits: [-PIN_DROP - 0.006, 0.002], friction: 2 });

    // The left upright: a tongue down into the bolt, a notch in its right side for the crossbar's tongue.
    const lY = (L_BOTTOM + L_TOP) / 2;
    const left = r.body({
      name: 'left upright', at: [L_X, lY, ZB], mass: 3, role: 'worked', friction: 0.15,
      parts: bar({ length: L_TOP - L_BOTTOM, width: BW, upright: true, notches: [[C_Y - NW / 2 - lY, C_Y + NW / 2 - lY]], tongues: [[-1, E + S]] }),
    });
    r.slide(board, left, {
      at: [L_X, lY, ZB], axis: [0, 1, 0], stops: [0, L_LIFT], ...upright, maxForce: 90,
      handle: { name: 'left upright', at: [0, L_TOP - 0.08 - lY, T / 2], normal: [0, 0, 1], along: [0, 1, 0] },
    });

    // The crossbar: a tongue into the left upright, and underneath a deep notch over the right upright and three
    // more, one step apart, of which one is deep and two shallow.
    const cX = (C_LEFT + C_RIGHT) / 2;
    const notch = ({ at, deep }: { at: number; deep: boolean }): [number, number, number] => [at - R_NOTCH_W / 2 - cX, at + R_NOTCH_W / 2 - cX, deep ? EN + FLOOR : SHALLOW];
    const cross = r.body({
      name: 'crossbar', at: [cX, C_Y, ZB], mass: 3, role: 'worked', friction: 0.15,
      parts: bar({ length: C_RIGHT - C_LEFT, width: C_WIDTH, side: -1, notches: [notch({ at: R_X, deep: true }), ...[1, 2, 3].map((step) => notch({ at: R_X - step * C_STEP, deep: step === v.deep }))], tongues: [[-1, E + S]] }),
    });
    r.slide(board, cross, {
      at: [cX, C_Y, ZB], axis: [1, 0, 0], stops: [0, C_STEP, 2 * C_STEP, 3 * C_STEP], ...level,
      handle: { name: 'crossbar', at: [0.27 - cX, 0, T / 2], normal: [0, 0, 1] },
    });

    // The right upright: a narrow tongue up into the crossbar, a foot over the bolt's empty notch.
    const rY = (R_BOTTOM + R_TOP) / 2;
    const right = r.body({
      name: 'right upright', at: [R_X, rY, ZB], mass: 1.8, role: 'worked', friction: 0.15,
      parts: bar({ length: R_HEIGHT, width: BW, upright: true, tongues: [[1, EN + S, R_TONGUE_W], [-1, FOOT]] }),
    });
    r.slide(board, right, {
      at: [R_X, rY, ZB], axis: [0, 1, 0], stops: [-R_DROP, 0], start: 1, ...upright, maxForce: 60,
      handle: { name: 'right upright', at: [0, R_TOP - 0.035 - rY, T / 2], normal: [0, 0, 1], along: [0, 1, 0] },
    });

    // The flap, hinged along its bottom back edge, leans on the bolt's end, which passes through a keeper flush with
    // its right edge, so the end leaves the keeper as it leaves the flap.
    const fx = (F_LEFT + F_RIGHT) / 2, fy = (F_BOTTOM + F_TOP) / 2, kx = F_RIGHT - 0.02 - fx, ky = K_Y - fy;
    const kz0 = F_T / 2, kz1 = ZB + T / 2 + S - F_Z, kh = K_H / 2 + S + 0.015;
    const flap = r.body({
      name: 'flap', at: [fx, fy, F_Z], mass: 3, color: '#b5814f', friction: 0.3,
      parts: [
        part.box([F_RIGHT - F_LEFT, F_TOP - F_BOTTOM, F_T]),
        part.box([0.04, 0.03, kz1 - kz0], { at: [kx, ky + kh, (kz0 + kz1) / 2] }),
        part.box([0.04, 0.03, kz1 - kz0], { at: [kx, ky - kh, (kz0 + kz1) / 2] }),
        part.box([0.04, 2 * kh + 0.03, 0.02], { at: [kx, ky, kz1 + 0.01] }),
      ],
    });
    r.hinge(board, flap, { at: [fx, F_BOTTOM, F_Z - F_T / 2], axis: [1, 0, 0], limits: [0, 1.5], friction: 1.5 });

    r.goal(r.outline(bolt, { at: [K_X + K_TRAVEL, K_Y, ZB], horizontal: 0.03, vertical: 0.02 }));
  },
});
