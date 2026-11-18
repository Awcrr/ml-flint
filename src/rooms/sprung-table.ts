//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sprung table: a heavy table rides on three coil springs stacked one above another. Bring it up level with the shelf
// beside it.
//
// A table, 30 kg with the iron block bolted to its top, stands on a pedestal 1.8 m in front of the player, its top a
// little under eye height. It rides an iron column behind it on a collar, and three alike coils hold it up in a stack
// under its middle, with two plates between them: the bottom coil stands in a cup on the plinth under the lower plate,
// the middle one on the lower plate under the upper plate, the top one on the upper plate under the table. Each plate
// rides the column on a collar of its own between two stop rings: it rests on the lower ring, 1 cm below where it
// floats, when nothing holds it up, and a coil under it lifts it no more than 2 cm above. The table rests on a ring of
// its own, 7 cm down, when nothing holds it up. Round the column three empty cups stand on the plinth under the table's
// rim, a third of a turn apart and 24 cm out. A rack on a low bench to the left takes the coils standing free; to the
// right, a shelf's top stands where the table's top must come, and the table's ghost marks the place. In v0 every coil
// is 50 cm long free and 736 N/m, so the table's weight alone squeezes one 40 cm.
//
// A coil carries everything above it. In the stack each carries the whole table and the plates above it, 30 to 32 kg,
// and is squeezed to between 7.3 and 10 cm long, so the table's top stands 6.7 cm under the shelf. Three coils side by
// side in the cups round the column share the table, 10 kg each, and stand 36.7 cm tall: the table comes up 6.7 cm,
// level with the shelf. Side by side the three are nine times as stiff as the same three stacked, and under a load that
// squeezes one coil four fifths of its length that gains more than the two storeys lose.
//
// The stack looks like the most the coils can do: it is as tall as they stand, there is nothing to add, and taking a
// coil out of it only lowers the table (to the rack: 7.6 or 7.8 cm under the shelf for the bottom or middle coil, its
// plate coming down onto a ring; 13.5 cm, onto the table's ring, for the top one). Alike coils swapped change nothing.
// A coil moved from the stack to a cup round it does change things, but not into the ghost: the top one leaves the
// table on its ring (the two under it lift the upper plate only to its ring, and one cup cannot hold the table up), and
// the middle or bottom one sends the table 2.8 or 4.4 cm past the shelf, the top coil standing on a plate held at a
// ring. Two in the cups and one in the stack: 6.3 cm over with the top coil left on its plate, 6.7 cm under with the
// bottom or middle one left, which lifts its plate to its ring and no further. Only all three in the cups.
//
// Every arrangement the coils can make (up to three of the six spring cups filled, the rest on the rack or in hand, 42
// in all) settles within half a second. Only the three in the cups comes within 2.8 cm of the ghost, which allows 1 cm.
// The plates' upper rings and the table's ring are what keep a coil
// under a plate from lifting the table through the plates as a strut: without them the bottom coil with two in the cups
// would hold the table 2 mm from the ghost. The rings are a body apart from the column, so the plates and the table
// rest on them by contact (a 1 kg plate held against its slide's limit by a coil chatters and never comes to rest), and
// the table rests on its own ring clear of the upper plate, rather than on that light plate, where it would bounce. The
// coils go only into cups, and the rack's weld them standing, so nothing is ever loose to prop the table or to nudge.
// The room asks the engine to work harder (pgsIterations 4): at its defaults the stack of 1 kg plates under the 30 kg
// table settles its coils up to 2.4 cm from Hooke's law, at 4 within a tenth of a millimetre.
//
// The rack is where a coil, which goes only
// into cups, can be set aside, and it shows a coil's free length beside the squeezed stack.
//
// Variants: the coils change, and with them where the answer stands each one. The table, the plates and their rings,
// the cups, the rack, the goal and the notes are the same in all three, and so is the count of coils. In v1 and v2 two
// of the coils are long and soft, 67 cm free and 530 N/m, and one is short and stiff, 29.5 cm and 1350 N/m, its wire a
// quarter thicker. The stack is built where these coils float, and the shelf stands where the answer holds the table:
//   v0  three alike, 50 cm and 736 N/m       all three in the cups round the column
//   v1  short, long, long (bottom to top)    the two long ones in the cups, the short one up onto the upper plate
//   v2  long, short, long                    the two long ones in the cups, the short one up onto the upper plate
// The trick is v0's in each. The stack leaves the table's top 13.0 cm (v1) or 13.5 cm (v2) under the shelf, and a coil
// taken out of it only lowers it (13.9 to 14.6 cm under for the bottom or middle one, onto the table's ring for the top
// one). Taken apart and stood side by side under the table, the coils share it and hold it higher: the two long ones in
// the cups alone carry it 5.1 cm (v1) or 4.5 cm (v2) under the shelf, standing 39 cm tall, and the short one does not
// reach it from a cup, standing free 10 cm under it. So v0's answer, all three in the cups, falls short by that much,
// the short coil plainly clear of the table. Alone on the upper plate, the coils above and below it gone, the plate
// rests on its ring and stands the short coil's foot 18.9 cm (v1) or 17.7 cm (v2) over the plinth; it reaches the table
// there and takes its share, about 5 kg to the long ones' 12, and the table comes level with the shelf, all three coils
// side by side under it, none carrying another.
//
// Each answer puts a coil where no other variant's moves put one: v1's the bottom coil on the upper plate, v2's the
// middle one, and v0's none. That is why neither is two coils in the cups with the third set aside: a coil taken from
// the top of the stack last and held is set aside, so any coils in the cups with the rest aside lie on the way to v0's
// answer. Played on another variant each answer misses by 4.3 cm or more: v0's leaves v1's table 5.1 cm and v2's 4.5 cm
// under the shelf; v1's and v2's raise v0's 6.3 cm over it, and each other's 4.3 cm over. The nearest wrong ways in v1:
// the middle coil on the plate instead of the bottom one, or the top coil left on its plate with the others in the
// cups, 4.3 cm over; the short coil on the plate with a long one still under the plate, 4.2 cm under; the short coil
// anywhere but the plate with the long ones in the cups, 5.1 cm under; the short coil on the plate with one long coil
// aside, 6.4 cm under. In v2 the same ways miss by 4.35, 4.4, 4.5 and 6.6 cm. A player tells the variants apart by
// looking: three alike coils in v0's stack, a coil with thicker wire at the bottom of v1's and in the middle of v2's,
// and the shelf 13 cm over the table's top in v1 and v2 against v0's 6.7. Or by trying, cheaply and undoably: a coil
// set on the rack stands at its free length, 29.5 cm against 67, and all three in the cups leave v1's and v2's table
// short with the short coil standing free in its cup.
//
// Every arrangement of the coils (125 in v1 and v2, where the coils are not all alike: each coil in one of the
// column's three seats, in a cup, or on the rack or in hand) comes to rest within 1.25 s; only the answer comes within
// 4.2 cm (v1) or 4.35 cm (v2) of the ghost. Over every arrangement for
// each set of two alike coils and one odd one, the odd one must be the one on the
// plate, and short and stiff, or some wrong way comes within 3 cm; two coils, one on the plate and the third aside,
// never stand more than 2.5 cm clear. A stiffer short coil, 1500 N/m, alone in the middle seat over an empty bottom
// seat would press the lower plate onto its ring hard enough that it chatters and never comes to rest; at 1350 N/m
// every arrangement rests.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const G = 9.81;
const Z0 = -1.2; // the column of coils stands here, x = 0
const BASE = 1.15; // the plinth's top
const PLINTH_R = 0.42, PLINTH_T = 0.04;
const POST_Z = Z0 - 0.47, POST_R = 0.035, POST_H = 0.85; // the iron column the plates and the table ride

const L = 0.5, R = 0.06; // v0's coils' free length, and every coil's radius
const M_TABLE = 30; // the table with its iron block
const M_PLATE = 1.0;
const SQUEEZE = 0.4; // how far the whole load squeezes one of v0's coils
const K = (M_TABLE * G) / SQUEEZE;
const M_COIL = 0.4;

const T = 0.02; // a plate's thickness
const PLATE_R = 0.08;
const TP = 0.05; // the table's thickness
const TABLE_R = 0.36;
const IRON_R = 0.2, IRON_H = 0.16;
const RING = 0.24; // the cups round the column
const RING_ANGLES = [90, 210, 330];
const ringAt = (deg: number): [number, number] => [RING * trig.cos((deg * Math.PI) / 180), RING * trig.sin((deg * Math.PI) / 180)];

// The variants: the three coils, bottom to top of the stack, each its free length and stiffness; and which of them, if
// any, the answer stands alone on the upper plate, the others going into the cups round the column.
type Coil = readonly [length: number, stiffness: number];
type Variant = { coils: readonly [Coil, Coil, Coil]; onPlate?: number };
const LONG: Coil = [0.67, 530], SHORT: Coil = [0.295, 1350];
const VARIANTS: readonly Variant[] = [
  { coils: [[L, K], [L, K], [L, K]] }, // three alike, all three in the cups
  { coils: [SHORT, LONG, LONG], onPlate: 0 }, // the short bottom coil up onto the upper plate
  { coils: [LONG, SHORT, LONG], onPlate: 1 }, // the short middle coil up onto the upper plate
];

const DOWN = 0.01, UP = 0.02; // each plate's travel below and above where it floats
const RING_T = 0.012, COLLAR_R = POST_R + 0.02, STOP_R = POST_R + 0.032;
// The table's collar rides the column above its plate; resting on its stop ring, the table stands just clear of the
// upper plate at its highest.
const COLLAR_H = 0.06, COLLAR_Y = TP / 2 + 0.02 + COLLAR_H / 2;

// How far a coil of stiffness k is squeezed by kg.
const sq = (kg: number, k = K) => (kg * G) / k;
// Where each plate and the table settle in the column of three: each coil carries everything above it. And where the
// answer holds the table: alike coils side by side share its weight; with one on the upper plate, resting on its ring,
// each coil carries as much as it is squeezed.
function heights(v: Variant) {
  const [[L1, k1], [L2, k2], [L3, k3]] = v.coils;
  const PLATE1_Y = BASE + L1 - sq(M_TABLE + 2 * M_PLATE, k1) + T / 2;
  const PLATE2_Y = PLATE1_Y + T / 2 + L2 - sq(M_TABLE + M_PLATE, k2) + T / 2;
  const TABLE_Y = PLATE2_Y + T / 2 + L3 - sq(M_TABLE, k3) + TP / 2;
  const cups = v.coils.filter((_, i) => i !== v.onPlate);
  let held: number;
  if (v.onPlate === undefined && cups.every(([l, k]) => l === cups[0][0] && k === cups[0][1])) {
    held = cups[0][0] - sq(M_TABLE, cups[0][1]) / cups.length;
  } else {
    // Each coil pushes k (top of its free length - h): the cups' from the plinth, the plate's from the plate's top.
    const step = PLATE2_Y - DOWN + T / 2 - BASE;
    const plate = v.onPlate === undefined ? [] : [[v.coils[v.onPlate][0] + step, v.coils[v.onPlate][1]] as const];
    const under = [...cups, ...plate];
    held = (under.reduce((s, [l, k]) => s + k * l, 0) - M_TABLE * G) / under.reduce((s, [, k]) => s + k, 0);
  }
  const TARGET_Y = BASE + held + TP / 2;
  const TABLE_REST_Y = PLATE2_Y + T / 2 + UP + 0.012 + TP / 2;
  return { PLATE1_Y, PLATE2_Y, TABLE_Y, TARGET_Y, TABLE_REST_Y };
}

const IRON = '#3d4249', STEEL = '#6f7680', WOOD = '#9a6236';
// The rack on its low bench to the left.
const RACK_X = [-0.98, -0.8, -0.62], RACK_Z = Z0 + 0.15, RACK_Y = 0.6, RACK_W = 0.56, RACK_D = 0.2;

export default defineRoom<Variant>({
  id: 'sprung-table',
  number: 173,
  title: 'Sprung table',
  group: 'Springs',
  abilities: [],
  goal: 'Bring the table up level with the shelf.',
  notes: 'The table and the two plates under it each ride the iron column on a collar. A plate rests on the stop ring under its collar when nothing holds it up, and a coil under it lifts it no higher than the ring over it; the table rests on a ring of its own. A coil in a cup pushes up what stands straight above it: the bottom cup\'s coil the lower plate, a plate\'s coil the plate or the table over it, a coil in a cup round the column the table. A coil on the rack stands free at its full length.',
  palette: 'harbour',
  size: [5, 3, 5],
  physics: { pgsIterations: 4 },
  spawn: { at: [0.35, Z0 + 1.8], look: [0.05, BASE + 0.14, Z0] },
  variants: VARIANTS,
  // From where the player starts, the cups behind the column first: a coil in the front cup stands in front of the stack.
  // Top coil first, each into the next cup; but the coil the answer stands on the upper plate goes onto it, once the top
  // coil has left it and with nothing under it, so that it rests on its ring.
  solution: (v = VARIANTS[0]) => {
    const cups = [210, 330, 90].map((deg): [number, number, number] => [ringAt(deg)[0], BASE, Z0 + ringAt(deg)[1]]);
    const plate: [number, number, number] = [0, heights(v).PLATE2_Y - DOWN + T / 2, Z0];
    return [3, 2, 1].flatMap((i) => [{ take: `coil ${i}` }, { put: `coil ${i}`, at: i - 1 === v.onPlate ? plate : cups.shift()! }]);
  },
  build(r, v = VARIANTS[0]) {
    const { PLATE1_Y, PLATE2_Y, TABLE_Y, TARGET_Y, TABLE_REST_Y } = heights(v);
    const cup = (y: number, x = 0, z = 0): PartDef => part.cylinder(R + 0.008, 0.008, { at: [x, y + 0.004, z], color: STEEL, visualOnly: true });

    const stand = r.body({
      name: 'stand', at: [0, 0, Z0], fixed: true,
      parts: [
        part.box([0.42, BASE - PLINTH_T, 0.42], { at: [0, (BASE - PLINTH_T) / 2, 0] }),
        part.box([0.16, BASE - PLINTH_T, 0.3], { at: [0, (BASE - PLINTH_T) / 2, POST_Z - Z0 + 0.12] }),
        part.cylinder(PLINTH_R, PLINTH_T, { at: [0, BASE - PLINTH_T / 2, 0] }),
        part.box([0.16, PLINTH_T, 0.2], { at: [0, BASE - PLINTH_T / 2, POST_Z - Z0 + 0.04] }),
        cup(BASE), ...RING_ANGLES.map((a) => cup(BASE, ...ringAt(a))),
      ],
    });
    const post = r.body({
      name: 'column', at: [0, 0, POST_Z], fixed: true, color: IRON,
      parts: [part.cylinder(POST_R, BASE + POST_H, { at: [0, (BASE + POST_H) / 2, 0] })],
    });
    // Stop rings round the column, one below and one above each plate's collar: a plate rests on the lower when
    // nothing holds it up, and a coil under it lifts it no higher than the upper.
    r.body({
      name: 'stops', at: [0, 0, POST_Z], fixed: true, color: IRON,
      parts: [
        ...[PLATE1_Y, PLATE2_Y].flatMap((y) => [y - T / 2 - DOWN - RING_T / 2, y + T / 2 + UP + RING_T / 2].map((yy) =>
          part.cylinder(STOP_R, RING_T, { at: [0, yy, 0] }))),
        // The table's own, under its collar: it rests there, clear of the upper plate at its highest.
        part.cylinder(STOP_R, RING_T, { at: [0, TABLE_REST_Y + COLLAR_Y - COLLAR_H / 2 - RING_T / 2, 0] }),
      ],
    });

    // A plate: a disc on the column's line, an arm back to a collar round the column.
    const plate = (name: string, y: number) => {
      const armLen = Z0 - POST_Z - PLATE_R + 0.02;
      const b = r.body({
        name, at: [0, y, Z0], mass: M_PLATE, color: STEEL,
        parts: [
          part.cylinder(PLATE_R, T),
          part.box([0.04, T, armLen], { at: [0, 0, -PLATE_R - armLen / 2 + 0.02] }),
          part.cylinder(COLLAR_R, T, { at: [0, 0, POST_Z - Z0] }),
          cup(T / 2),
        ],
      });
      // The stop rings hold it; the slide's own limits lie just beyond them.
      r.slide(post, b, { at: [0, y, Z0], axis: [0, 1, 0], limits: [-DOWN - 0.01, UP + 0.01], friction: 10 });
      return b;
    };
    const plate1 = plate('lower plate', PLATE1_Y);
    const plate2 = plate('upper plate', PLATE2_Y);

    // The table, its iron block bolted on: an arm back toward the column, and a bracket up from its end to a collar
    // that rides the column above the plate, so nothing of the table comes down onto the stop rings.
    const ARM_END = POST_Z - Z0 + STOP_R + 0.02; // where the arm stops short of the column (table coordinates)
    const armLen = -TABLE_R + 0.04 - ARM_END;
    const table = r.body({
      name: 'table', at: [0, TABLE_Y, Z0], mass: M_TABLE, role: 'cargo', color: 0,
      parts: [
        part.cylinder(TABLE_R, TP),
        part.cylinder(IRON_R, IRON_H, { at: [0, TP / 2 + IRON_H / 2, 0], color: IRON }),
        part.box([0.08, TP, armLen], { at: [0, 0, ARM_END + armLen / 2] }),
        part.box([0.08, COLLAR_Y + COLLAR_H / 2 + TP / 2, 0.04], { at: [0, (COLLAR_Y + COLLAR_H / 2 - TP / 2) / 2, ARM_END + 0.02] }),
        part.box([0.06, COLLAR_H, ARM_END - (POST_Z - Z0)], { at: [0, COLLAR_Y, (ARM_END + POST_Z - Z0) / 2] }),
        part.cylinder(COLLAR_R + 0.005, COLLAR_H, { at: [0, COLLAR_Y, POST_Z - Z0] }),
      ],
    });
    r.slide(post, table, { at: [0, TABLE_Y, Z0], axis: [0, 1, 0], limits: [-0.3, 0.3], friction: 150 });

    // The coils start in the column, one to a storey.
    const coils = [1, 2, 3].map((i) => {
      const y = i === 1 ? BASE : i === 2 ? PLATE1_Y + T / 2 : PLATE2_Y + T / 2;
      const [length, stiffness] = v.coils[i - 1];
      return r.coil({ name: `coil ${i}`, at: [0, y, Z0], radius: R, length, stiffness, mass: M_COIL, seatsOnly: true, color: 3 });
    });
    r.seat({ name: 'bottom', body: stand, at: [0, BASE, Z0], attach: 'spring', under: plate1, holding: coils[0] });
    r.seat({ name: 'middle', body: plate1, at: [0, PLATE1_Y + T / 2, Z0], attach: 'spring', under: plate2, holding: coils[1] });
    r.seat({ name: 'top', body: plate2, at: [0, PLATE2_Y + T / 2, Z0], attach: 'spring', under: table, holding: coils[2] });
    RING_ANGLES.forEach((a, i) => {
      const [x, z] = ringAt(a);
      r.seat({ name: `ring ${i}`, body: stand, at: [x, BASE, Z0 + z], attach: 'spring', under: table });
    });

    // A rack on a low bench to the left, where a coil can be set down standing free, at its full length.
    r.body({
      name: 'rack', at: [0, 0, RACK_Z], fixed: true, color: WOOD,
      parts: [
        part.box([RACK_W, 0.04, RACK_D], { at: [RACK_X[1], RACK_Y - 0.02, 0] }),
        ...[-1, 1].map((sx) => part.box([0.04, RACK_Y - 0.04, RACK_D - 0.04], { at: [RACK_X[1] + sx * (RACK_W / 2 - 0.04), (RACK_Y - 0.04) / 2, 0] })),
        ...RACK_X.map((x) => cup(RACK_Y, x, 0)),
      ],
    });
    RACK_X.forEach((x, i) => r.seat({ name: `rack ${i}`, at: [x, RACK_Y, RACK_Z], attach: 'weld' }));

    // The shelf to the right, its top where the table's top stands held by the coils as the answer stands them.
    const SHELF_X0 = TABLE_R + 0.03, SHELF_X1 = 0.95, TOP = TARGET_Y + TP / 2, SHELF_D = 0.44;
    const legX = SHELF_X1 - 0.06;
    r.body({
      name: 'shelf', at: [0, 0, Z0], fixed: true, color: WOOD,
      parts: [
        part.box([SHELF_X1 - SHELF_X0, 0.04, SHELF_D], { at: [(SHELF_X0 + SHELF_X1) / 2, TOP - 0.02, 0] }),
        ...[-1, 1].map((sz) => part.box([0.05, TOP - 0.04, 0.05], { at: [legX, (TOP - 0.04) / 2, sz * (SHELF_D / 2 - 0.04)] })),
        part.box([0.05, 0.05, SHELF_D - 0.08], { at: [legX, 0.3, 0] }),
      ],
    });

    r.goal(r.outline(table, { at: [0, TARGET_Y, Z0], vertical: 0.01 }));
  },
});
