//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sea chest: a sailor's sea chest standing open on the floor of a sunroom, and a brass curtain rod on a rack on the
// wall beside it, too long to lie in the chest any way but one.
//
// The chest is square in plan, 82 cm by 82 inside and 68 deep: bare pine boards inside, painted blue outside, iron
// bands down its corners and round its foot and rim, a rope becket on each end. It stands on a square rug laid square
// to the room, so how it is turned shows at a glance. Its lid is hinged along the back at the rim and stands open,
// leaning back 110 degrees; a click on the hasp at its free edge swings it a third of the way shut, so three clicks
// shut it. On two pegs on the left wall lies the curtain rod, 1.2 m long and 4 cm thick, along the wall, at heading 90
// (headings are counted anticlockwise from the room's +x seen from above, so 90 points away from where the player
// starts). It goes down only in the chest or back on its pegs, which lay it as it lay. In the chest it goes in turned
// and tilted just as it is carried, its middle at the chest's middle, and only if all of it is then inside the walls
// and under the rim; then the lid shuts over it. How the chest stands on the rug, turned about the upright, is what the
// variants change.
//
// The crux. The longest straight line in a box runs from a bottom corner to the opposite top corner: its space
// diagonal, the square root of 0.82 squared plus 0.82 squared plus 0.68 squared, 1.34 m, longer than the floor's
// diagonal (1.16 m) and than the rod. Turned along one of the chest's diagonals and tipped up 30 degrees (two tilts),
// the rod goes in from one bottom corner to the opposite top corner, 2.7 cm clear of the walls at each corner and 2.3
// cm under the rim, and the lid shuts.
//
// The trap is laying it in flat. Along a side it is 38 cm too long; corner to corner, the obvious second try, it is
// 4 cm longer than the floor's diagonal and its ends reach 2.8 cm through the walls at the corners. Each time it is
// refused, and its pale copy lies red across the chest with its ends through the walls. Tipped only 15 degrees it still
// reaches 1.4 cm through them; tipped 45 it stands 9.8 cm above the rim and through the floor; tipped 30 on a heading
// 15 degrees off a diagonal, 5.3 cm through the walls. On a diagonal's heading the chest takes the rod tipped from 21.5
// to 32.6 degrees, and tipped 30 on a heading within 4.5 degrees of a diagonal's: of the 15 degree steps, only 30 on
// the diagonal itself. A tilt is about the level line square to where the player looks, to the nearest 15 degrees
// round, so tipping the rod up along its own length means looking along it. A tilt made looking 15 degrees off the
// rod's line skews it a little and still goes in (0.9 cm clear), which the chest's 82 cm allows (at 80 it is refused by
// 0.8 mm); one made looking 30 degrees off is refused (1.1 cm through).
//
// Variants: how the chest stands, and so which headings its diagonals run on, 30 degrees apart from one variant to the
// next. Each answer: take the rod, turn it to one of the chest's diagonals, tilt it 30 degrees (either end up), put it
// in the chest, and shut the lid with three clicks.
//   v0  square to the room: its diagonals at headings 45 and 135, three turns either way from the rack.
//   v1  turned 30 degrees anticlockwise, seen from above: 75 and 165, one turn clockwise from the rack (or five back).
//   v2  turned 30 degrees clockwise: 105 and 15, one turn anticlockwise (or five back), v1's mirror image. Turned
//       60 degrees anticlockwise its diagonals would lie on the same headings; turned 30 the other way, its lid stays
//       hinged on the side away from the player.
// A player tells them apart by looking at the chest: whether its sides run square to the rug's edges, or turned one way
// or the other. Or by trying: the pale copy goes in only along this chest's diagonals, and stays red on any other
// heading. The six headings of the three answers, 15, 45, 75, 105, 135 and 165, are 30 degrees apart, two turns, and
// each chest refuses a heading 15 degrees off its own diagonals by 5.3 cm, so an answer played on another variant is
// refused at its put, and no answer lies on the way to another's: the put is the only step that differs. The chest, the
// rod, the lid, the goal and the notes are the same in all three.
//
// Engine notes. The chest's seat is a seat that keeps the turn (orient 'keep') at the middle of its inside, on the
// room: a seat ignores its own body when it checks a fit, so the chest's walls are a fixed body of their own and decide
// whether the rod fits. A 'keep' seat compares the turn exactly, so the rod must be carried on its 15 degree steps: the
// rack's seat is a plain one (it takes the rod in any turn and sets it as it lay), the rod goes down only in seats, so
// it is never set down loose and taken up a few degrees off its steps, and the chest's seat welds it to the room, which
// holds it without drifting (0.000 degrees in 10 s), so it comes out on the turn it went in. Both seats weld, so the
// rod cannot be nudged. The lid does not collide with the chest it is hinged to, and nothing can stand above the rim
// (the rod packed lies wholly inside), so it always shuts. Sim.place does not see the lid: a put into the seat with the
// lid shut goes in, though a player's is not handed in under it. The lid is judged shut by a ghost of it shut,
// at the chest's own turn, within 4 degrees (the hinge's last stop), and is built open on the turned chest from a
// turn converted back to a body's rot (euler, below). The rug is a fixed body of drawn parts only.
//
// With the goal's words hidden, packing the rod is plain enough, as it goes down nowhere else but its rack, but
// shutting the lid would be only in the words. So the lid has a ghost, shut on the chest. It sits at the chest's own
// turn, which every variant already shows, and says nothing of how the rod goes in.

import { defineRoom, part } from '../core/builder.ts';
import { add, quatFromEuler, quatMul, rotate, type Quat, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { SolutionStep } from '../core/types.ts';

/** The chest inside: 82 cm square and 68 deep. */
const W = 0.82, H = 0.68;
const T = 0.025; // its boards
const OUT = W + 2 * T;
const FLOOR = 0.06; // its inside floor, on a bottom board and two cleats
const RIM = FLOOR + H;
const MID = FLOOR + H / 2; // the middle of the inside, where the packed rod's middle goes
const CX = 0.3, CZ = -0.7; // the chest's middle on the floor
const LID_OPEN = 110; // degrees the lid stands open, leaning back past upright
const LID_STOPS = 4;
/** The curtain rod: 1.2 m long, 4 cm thick, its length along its own X. */
const ROD = 1.2, ROD_R = 0.02;
const SIZE: Vec3 = [4.4, 2.6, 4.4];
/** The rack on the left wall, the rod lying on it along the wall. */
const RACK: Vec3 = [-SIZE[0] / 2 + 0.09, 1.1, -0.5];
const RACK_ROT: Vec3 = [0, 90, 0];
const PAINT = '#3f6f8f', BAND = '#2e3033', ROPE = '#d8c79a', PINE = '#d6b27a', PINE_DARK = '#a77d48';
const RUG = '#b5544a', RUG_MIDDLE = '#d9a35e';

/**
 * A variant: how the chest stands on the floor, turned about the upright (degrees, anticlockwise seen from above), and
 * the heading of the diagonal its solution lays the rod along, the one nearest the rack's. The rod goes in tipped up by
 * the chest's diagonal's slope, 30 degrees to the nearest step.
 */
interface Stand { turn: number; heading: number }
const VARIANTS: Stand[] = [
  { turn: 0, heading: 45 },
  { turn: 30, heading: 75 },
  { turn: -30, heading: 105 },
];
const TILT = 30;

/** Euler angles (degrees, X then Y then Z, as a body's rot) of a turn. */
function euler(q: Quat): Vec3 {
  const [x, y, z, w] = q;
  const m11 = 1 - 2 * (y * y + z * z), m12 = 2 * (x * y - z * w), m13 = 2 * (x * z + y * w);
  const m22 = 1 - 2 * (x * x + z * z), m23 = 2 * (y * z - x * w), m32 = 2 * (y * z + x * w), m33 = 1 - 2 * (x * x + y * y);
  const b = trig.asin(Math.max(-1, Math.min(1, m13)));
  const [a, c] = Math.abs(m13) < 0.9999999 ? [trig.atan2(-m23, m33), trig.atan2(-m12, m11)] : [trig.atan2(m32, m22), 0];
  return [a, b, c].map((r) => (r * 180) / Math.PI) as Vec3;
}

export default defineRoom<Stand>({
  id: 'sea-chest',
  number: 212,
  title: 'Sea chest',
  group: 'Building and stacking',
  abilities: ['spatial-cognition', 'quantitative-reasoning'],
  goal: 'Pack the curtain rod in the sea chest and shut its lid.',
  notes: 'The curtain rod goes down only in the chest or back on its rack. In the chest it is set down turned and tilted just as it is carried, its middle at the middle of the chest, and goes in only if all of it is then inside the walls and under the rim. The lid shuts over anything below the rim. A carried piece turns about the upright, and tilts forward and back about the level line square to where you look.',
  palette: 'sunroom',
  size: SIZE,
  dressing: { rug: false },
  spawn: { at: [-0.5, 1.5], look: [-0.45, 0.6, -0.7] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'curtain rod' },
    { put: 'curtain rod', at: [CX, FLOOR, CZ], rot: [0, v.heading, TILT] },
    { click: 'lid', times: LID_STOPS - 1 },
  ],
  build(r, v) {
    if (((v.heading - v.turn) % 90 + 90) % 90 !== 45) throw new Error(`heading ${v.heading} is not a diagonal of a chest turned ${v.turn}`);
    const turn = quatFromEuler([0, v.turn, 0]);
    const C: Vec3 = [CX, 0, CZ];
    const at = (p: Vec3): Vec3 => add(C, rotate(turn, p));
    const band = (size: Vec3, p: Vec3) => part.box(size, { at: p, color: BAND, visualOnly: true });
    const paint = (size: Vec3, p: Vec3) => part.box(size, { at: p, color: PAINT, visualOnly: true });
    const SKIN = 0.004; // the paint on the outside, only drawn
    const chest = r.body({
      name: 'chest', at: C, rot: [0, v.turn, 0], fixed: true, color: PINE,
      parts: [
        // The bottom board on two cleats, and the four sides: bare pine inside, painted outside.
        part.box([OUT, 0.03, OUT], { at: [0, FLOOR - 0.015, 0] }),
        ...[-1, 1].map((s) => part.box([0.07, FLOOR - 0.03, OUT - 0.04], { at: [s * (W / 2 - 0.05), (FLOOR - 0.03) / 2, 0], color: PINE_DARK })),
        ...[-1, 1].map((s) => part.box([T, H, OUT], { at: [s * (W + T) / 2, FLOOR + H / 2, 0] })),
        ...[-1, 1].map((s) => part.box([W, H, T], { at: [0, FLOOR + H / 2, s * (W + T) / 2] })),
        ...[-1, 1].map((s) => paint([SKIN, H + 0.03, OUT], [s * (OUT + SKIN) / 2, FLOOR - 0.015 + H / 2, 0])),
        ...[-1, 1].map((s) => paint([OUT, H + 0.03, SKIN], [0, FLOOR - 0.015 + H / 2, s * (OUT + SKIN) / 2])),
        // Iron bands down each corner and round the foot and the rim.
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => band([0.045, H + 0.04, 0.045], [sx * (OUT / 2 - 0.0165), FLOOR - 0.03 + (H + 0.04) / 2, sz * (OUT / 2 - 0.0165)]))),
        ...[FLOOR + 0.01, RIM - 0.02].flatMap((y) => [
          ...[-1, 1].map((s) => band([0.006, 0.03, OUT - 0.04], [s * (OUT / 2 + SKIN + 0.003), y, 0])),
          ...[-1, 1].map((s) => band([OUT - 0.04, 0.03, 0.006], [0, y, s * (OUT / 2 + SKIN + 0.003)])),
        ]),
        // Rope beckets on the two ends, through wooden cleats.
        ...[-1, 1].flatMap((s) => [
          ...[-1, 1].map((e) => part.box([0.03, 0.05, 0.05], { at: [s * (OUT / 2 + SKIN + 0.015), RIM - 0.16, e * 0.13], color: PINE_DARK, visualOnly: true })),
          part.cylinder(0.014, 0.24, { at: [s * (OUT / 2 + SKIN + 0.04), RIM - 0.2, 0], rot: [90, 0, 0], color: ROPE, visualOnly: true }),
        ]),
      ],
    });

    // The lid, hinged along the back at the rim, built standing open; its shut is the chest's own turn.
    const LID: Vec3 = [OUT + 0.01, 0.03, OUT + 0.01];
    const hingeAt = at([0, RIM, -OUT / 2]);
    const lid = r.body({
      name: 'lid', at: hingeAt, rot: euler(quatMul(turn, quatFromEuler([-LID_OPEN, 0, 0]))), mass: 4, color: PINE, angularDamping: 0.5,
      parts: [
        part.box(LID, { at: [0, LID[1] / 2, LID[2] / 2 - 0.005] }),
        paint([LID[0], SKIN, LID[2]], [0, LID[1] + SKIN / 2, LID[2] / 2 - 0.005]),
        ...[-1, 1].map((s) => band([0.05, 0.008, LID[2] - 0.02], [s * (LID[0] / 2 - 0.08), LID[1] + SKIN + 0.004, LID[2] / 2 - 0.005])),
        // The hasp, down over the front.
        band([0.06, 0.08, 0.008], [0, LID[1] - 0.04, LID[2] - 0.001]),
      ],
    });
    r.hinge(chest, lid, {
      at: hingeAt, axis: rotate(turn, [1, 0, 0]),
      stops: Array.from({ length: LID_STOPS }, (_, k) => (k * LID_OPEN * Math.PI) / (180 * (LID_STOPS - 1))),
      stiffness: 800, damping: 160, maxForce: 30,
      handle: { name: 'lid', at: [0, LID[1] / 2, LID[2]], normal: [0, 0, 1], look: 'grip' },
    });

    // A square rug under the chest, square to the room, so that how the chest stands on it shows at a glance.
    r.body({
      name: 'rug', at: [CX, 0, CZ], fixed: true, color: RUG,
      parts: [
        part.box([1.6, 0.004, 1.6], { at: [0, 0.002, 0], visualOnly: true }),
        part.box([1.36, 0.004, 1.36], { at: [0, 0.004, 0], color: RUG_MIDDLE, visualOnly: true }),
      ],
    });

    // The rack on the left wall: a batten with two pegs, the rod lying on them along the wall.
    const rack = r.body({
      name: 'rack', at: RACK, fixed: true, color: PINE_DARK,
      parts: [
        part.box([0.02, 0.1, 1.0], { at: [-0.08, -0.02, 0] }),
        ...[-1, 1].flatMap((s) => [
          part.box([0.1, 0.03, 0.04], { at: [-0.03, -ROD_R - 0.016, s * 0.36] }),
          part.box([0.02, 0.04, 0.04], { at: [ROD_R + 0.012, -ROD_R - 0.01, s * 0.36] }),
        ]),
      ],
    });
    // The rod is strict (`seatsOnly: 'strict'`), not even set down on the floor, where other seat-only pieces may go:
    // round, laid loose on the floor it rolls to and fro and does not come to rest (tests/floor-rest.test.ts). Its rack
    // takes it back, squared.
    const rod = r.body({
      name: 'curtain rod', at: RACK, rot: RACK_ROT, mass: 2, carry: true, seatsOnly: 'strict', metal: true,
      parts: [
        part.cylinder(ROD_R, ROD, { rot: [0, 0, 90] }),
        ...[-1, 1].map((s) => part.cylinder(ROD_R + 0.001, 0.02, { at: [s * (ROD / 2 - 0.01), 0, 0], rot: [0, 0, 90], visualOnly: true })),
      ],
    });
    r.seat({ name: 'on the rack', body: rack, at: RACK, rot: RACK_ROT, accepts: [rod], attach: 'weld', holding: rod });
    // The chest's seat is on the room, so that the chest's walls, a body of their own, decide whether the rod fits.
    r.seat({ name: 'in the chest', at: at([0, MID, 0]), accepts: [rod], attach: 'weld', orient: 'keep' });

    const inside = r.zone({ name: 'chest inside', at: at([0, MID, 0]), size: [0.4, 0.4, 0.4], look: 'none' });
    // The lid shut: a ghost of it lying on the rim at the chest's own turn, within the 4 degrees of the last stop.
    r.goal(inside.holds(rod), r.outline(lid, { at: hingeAt, rot: [0, v.turn, 0], angle: 4 }));
  },
});
