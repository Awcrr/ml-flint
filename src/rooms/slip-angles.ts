//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Three-lane tilt table: three boxes that look alike sit in the middle of a long steel table. Tip it to sort them.
//
// The table tilts left and right on an axle along its middle, two degrees a click, up to 24 degrees either
// way, from a grip near each end. Its deck is slick steel, divided into three lanes that run left to right,
// with a box in the middle of each. Red's lane, at the back, and blue's, at the front, are walled at both
// ends. Green's, between them, is cut across by a hole under the green box, with a narrow tab reaching in from
// each side to half a centimetre under each end of the box, which bridges the gap between them: slid any
// further either way, green drops through to the floor. Green's lane has one wall across it, at its right end
// or just beside the green box. The boxes differ only in colour and in how their undersides grip the steel:
// each slips once the table passes its own slip angle, an odd number of degrees, so at every stop each box is
// a clear degree from it. A slipping box runs down its lane to a wall, and nothing brings it back to the
// middle.
//
// A steeper tilt moves every box a gentler one moves, so of red and blue the one that slips first, which has
// to travel alone, goes last, on the gentlest tilt. So tip first toward the other one's end, past the second
// box's slip angle (both slide there), then back through level and the other way, past the first box's angle
// and short of the second's (only the first slides back), then level the table so the boxes sit in their
// outlines. Finishing on a tilt steep enough for the second box drags the first along with it. And green has
// to stay: a tilt past its angle drops it through the hole, unless the tilt goes toward a wall just beside it,
// which only presses green against the wall. So each tilt stays short of green's angle unless it goes toward
// a wall beside green.
//
// Variants: green's wall, and the angles at which the boxes slip, so which of red and blue slips first and
// how far each tilt goes. The boxes look alike in every variant, and the goal, the notes and the parts are
// the same.
//     v0  blue 13, red 15, green 19 degrees; green's wall at the right end   right to 16-18, then left to 14
//     v1  red 11, green 13, blue 21; green's wall just left of it            left to 22-24, then right to 12
//     v2  blue 7, green 9, red 21; green's wall just right of it             right to 22-24, then left to 8
// Green grips hardest only in v0. In v1 and v2 the steep first tilt goes toward the wall beside green, so green
// need only outgrip the box sent back alone. Each answer's tilt back is one stop, a degree past the box it
// sends home, which creeps there in about four seconds.
// No plan of tilts opens two variants, however long and however it is timed. Each variant's answer has to slide
// a box from the middle to an end, at that box's angle, the way that drops each other variant's green, and
// steeper than green's angle that way: v0's blue (13) left, past v2's green (9, which drops to the left), and
// its red (15) right, past v1's green (13, which drops to the right); v1's blue (21) left, past v0's green (19,
// which drops either way) and v2's; v2's red (21) right, past v0's green and v1's. Green, slipping at a
// gentler angle, moves further than that box whenever the box moves, and drops once it has gone half a
// centimetre (seven millimetres from a wall beside it). The table is too slow to tip from green's angle past
// the box's and back before green has gone that far: no tip of the table moves the box in the middle a tenth
// of a millimetre while the other variant's green stays up. (A box first sent the wrong way to the far end can
// be jostled a few millimetres back by a full swing, as the end of the table jerks under it, but not across
// the middle.) And a dropped green never comes back, so whichever variant opens first has already lost the
// other's green.
// A player tells them apart by looking at green's wall, and finds the angles by trying, cheaply: tipping a
// click at a time from level, in v0 blue slips at 14 degrees, red at 16 and green at 20, either way; in v1 red
// slips at 12 either way, then blue at 22 toward green's wall or green at 14 away from it; in v2 blue slips at
// 8 either way, then red at 22 toward green's wall or green at 10 away from it. A box that went the wrong way
// is brought back by the answer's first tilt, so only losing green needs a reset.

import { defineRoom, part, volume } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const TZ = -0.55; // the table's centre
const Y = 0.78; // the deck's top
const AXLE = Y - 0.03; // the hinge runs along the middle of the deck, inside its thickness
const DECK_T = 0.06;
const INNER = 1.7; // a lane's length between its end walls
const LANE = 0.28; // a lane's width between its walls
const WALL = 0.04; // lane walls and side rims
const END = 0.05; // end walls
const END_H = 0.17;
const RIM_H = 0.07;
const BOX: Vec3 = [0.22, 0.11, 0.2];
const LEN = INNER + 2 * END; // the table's length
const DEPTH = 3 * LANE + 4 * WALL; // its depth, front to back
/** Where green's lane is walled across, its one wall: at the lane's right end, or just beside the green box. */
type GreenWall = 'right end' | 'just left of green' | 'just right of green';
/** Where each box slips (degrees, an odd number, half-way between two stops), and where green's lane is walled. */
interface Variant { red: number; blue: number; green: number; greenWall: GreenWall }
const VARIANTS: Variant[] = [
  { blue: 13, red: 15, green: 19, greenWall: 'right end' }, // right to 16-18, then left to 14
  { red: 11, green: 13, blue: 21, greenWall: 'just left of green' }, // left to 22-24, then right to 12
  { blue: 7, green: 9, red: 21, greenWall: 'just right of green' }, // right to 22-24, then left to 8
];
const STOPS = Array.from({ length: 25 }, (_, i) => deg(2 * (i - 12)));
const END_X = INNER / 2 - BOX[0] / 2; // a box's centre when it rests against an end wall
const BESIDE_X = BOX[0] / 2 + 0.002 + END / 2; // a wall's centre just beside a box in the middle, 2 mm clear of it
const HOLE_X = BESIDE_X + END / 2; // the hole across green's lane runs out to the far face of a wall beside green
const LIP = 0.005; // how far each end of the green box rests on a tab reaching in from either side of the hole
const TAB = 0.08; // the tabs' width across the lane, under a box 0.2 deep

export default defineRoom<Variant>({
  id: 'slip-angles',
  number: 45,
  title: 'Three-lane tilt table',
  group: 'Screws and wedges',
  abilities: ['planning', 'experimentation'],
  goal: 'Slide the red box to the right end and the blue box to the left end, leave the green box on its outline in the middle, and set the table level.',
  notes: 'Each grip tips its end of the table down or up, two degrees a click. The boxes cannot be lifted; each rides on the slick steel deck in its own lane. The green box bridges a hole across its lane, resting by half a centimetre at each end on a tab reaching in from either side, and slid off them it falls through to the floor.',
  palette: 'twilight',
  size: [7, 3, 6],
  spawn: { at: [0, 1.25], look: [0, 0.68, TZ] },
  variants: VARIANTS,
  solution: (v) => {
    // Of red and blue, the one that slips first travels alone, last: so tip first toward the other one's end, past
    // the second box's slip angle (both go), then back past the first box's and short of the second's (it alone
    // comes back), then level. Each tilt goes three degrees past its box's angle where there is room, and stays
    // short of green's angle unless it goes toward a wall just beside green.
    const redFirst = v.red < v.blue;
    const outGrip = redFirst ? 'left grip' : 'right grip', backGrip = redFirst ? 'right grip' : 'left grip';
    const [first, second] = [Math.min(v.red, v.blue), Math.max(v.red, v.blue)];
    const greenWallOut = v.greenWall === (redFirst ? 'just left of green' : 'just right of green');
    const greenWallBack = v.greenWall === (redFirst ? 'just right of green' : 'just left of green');
    const out = Math.min(second + 3, 24, greenWallOut ? Infinity : v.green - 1);
    const back = Math.min(first + 3, second - 1, greenWallBack ? Infinity : v.green - 1);
    const outClicks = out / 2, homeClicks = back / 2;
    return [
      { click: outGrip, times: outClicks },
      { click: backGrip, times: outClicks + homeClicks },
      { click: outGrip, times: homeClicks },
    ];
  },
  build(r, v) {
    // The stand: a plinth, a post at the front and back of the table, and an axle stub on each.
    const postZ = DEPTH / 2 + 0.06;
    const postH = AXLE - 0.06;
    const stand = r.body({
      name: 'stand', at: [0, 0, TZ], fixed: true,
      parts: [
        part.box([0.36, 0.05, 2 * postZ + 0.16], { at: [0, 0.025, 0] }),
        ...[-1, 1].flatMap((s) => [
          part.box([0.09, postH, 0.07], { at: [0, postH / 2, s * postZ] }),
          part.cylinder(0.045, 0.07, { at: [0, AXLE, s * postZ], rot: [90, 0, 0] }),
          part.cylinder(0.018, 0.06, { at: [0, AXLE, s * (postZ - 0.04)], rot: [90, 0, 0], visualOnly: true }),
        ]),
      ],
    });

    // The table: a slick steel deck, three lanes running left to right. Red's and blue's lanes are walled at both
    // ends; green's, between them, is walled across once, and the green box bridges a hole across it.
    const deckColor = '#dfe1ea', wallColor = '#9a9cb4';
    const wallY = Y - AXLE + END_H / 2;
    const greenWallX = v.greenWall === 'right end' ? INNER / 2 + END / 2 : v.greenWall === 'just right of green' ? BESIDE_X : -BESIDE_X;
    const outer = LANE + 1.5 * WALL; // an end wall across red's or blue's lane, from the side rim to mid-divider
    // The deck: a strip at the back under red's lane and one at the front under blue's, each running the table's
    // length, and green's lane between them, cut across by a hole under the green box. A narrow tab reaches in from
    // each side of the hole to half a centimetre under each end of the box, which bridges the gap between them.
    const deckY = Y - DECK_T / 2 - AXLE, strip = (DEPTH - LANE) / 2, piece = LEN / 2 - HOLE_X;
    const tabIn = BOX[0] / 2 - LIP, tab = HOLE_X - tabIn;
    const parts: PartDef[] = [
      ...[-1, 1].map((side) => part.box([LEN, DECK_T, strip], { at: [0, deckY, side * (LANE / 2 + strip / 2)], color: deckColor })),
      ...[-1, 1].map((s) => part.box([piece, DECK_T, LANE], { at: [s * (HOLE_X + piece / 2), deckY, 0], color: deckColor })),
      ...[-1, 1].map((s) => part.box([tab, DECK_T, TAB], { at: [s * (tabIn + tab / 2), deckY, 0], color: deckColor })),
      // End walls across the outer lanes.
      ...[-1, 1].flatMap((s) => [-1, 1].map((side) => part.box([END, END_H, outer], { at: [s * (INNER / 2 + END / 2), wallY, side * (DEPTH / 2 - outer / 2)] }))),
      // Green's one wall, across the middle lane from divider to divider.
      part.box([END, END_H, LANE + WALL], { at: [greenWallX, wallY, 0] }),
      // Side rims and the two lane dividers.
      ...[0, 1, 2, 3].map((i) => part.box([INNER, RIM_H, WALL], { at: [0, Y - AXLE + RIM_H / 2, -DEPTH / 2 + WALL / 2 + i * (LANE + WALL)] })),
    ];
    // Two keels under the deck, one under red's lane and one under blue's, clear of the hole that green drops
    // through: deep enough to balance the walls above and set along the table to balance green's wall, so the
    // table's weight sits on the axle and only the boxes load the motor. The deck is centred on the axle; the
    // keels hang from its underside.
    const above = parts.reduce((m, p) => m + volume(p.shape) * p.at[1], 0);
    const offCentre = parts.reduce((m, p) => m + volume(p.shape) * p.at[0], 0);
    const [kx, kz] = [1.2, 0.15], top = DECK_T / 2;
    const kh = -top + Math.sqrt(top * top + above / (kx * kz)); // solves 2·kx·kz·kh·(top + kh/2) = above
    const keelX = -offCentre / (2 * kx * kh * kz);
    parts.push(...[-1, 1].map((side) => part.box([kx, kh, kz], { at: [keelX, -top - kh / 2, side * (LANE + WALL)] })));
    const table = r.body({ name: 'table', at: [0, AXLE, TZ], mass: 400, role: 'worked', color: wallColor, friction: 0, parts });
    // A heavy table on a slow, stiff motor: it eases onto each stop without overshooting, even five stops at a
    // time, without the jolt that would shake a box loose early, and the boxes' weight never leans it off a stop.
    const tilt = r.hinge(stand, table, {
      at: [0, AXLE, TZ], axis: [0, 0, 1], stops: STOPS, start: 12,
      stiffness: 3e5, damping: 1.45e5, maxForce: 200, handle: false,
    });
    // A grip on each end: a left click tips that end down.
    const gripAt = (s: number): Vec3 => [s * (INNER / 2 - 0.17), Y - AXLE + RIM_H / 2, DEPTH / 2];
    r.handle(table, tilt, { name: 'left grip', sign: 1, at: gripAt(-1), normal: [0, 0, 1] });
    r.handle(table, tilt, { name: 'right grip', sign: -1, at: gripAt(1), normal: [0, 0, 1] });

    // The boxes, one in the middle of each lane. Friction combines as the average of the two surfaces, and the
    // deck's is nil, so each box's own value is twice the tangent of its slip angle.
    const laneZ = (i: number) => TZ - DEPTH / 2 + WALL + LANE / 2 + i * (LANE + WALL);
    const box = (name: string, lane: number, slip: number, color: string) =>
      r.box({ name, at: [0, Y + BOX[1] / 2 + 0.001, laneZ(lane)], size: BOX, mass: 1, color, friction: 2 * trig.tan(deg(slip)), restitution: 0 });
    const red = box('red box', 0, v.red, '#d9534f');
    const green = box('green box', 1, v.green, '#5aae5f');
    const blue = box('blue box', 2, v.blue, '#4f7fd6');

    // Judged with the table level: tipped one stop, a box at an end sits 2.6 cm below its outline.
    const y = Y + BOX[1] / 2;
    r.goal(
      r.outline(red, { at: [END_X, y, laneZ(0)], vertical: 0.02 }),
      r.outline(green, { at: [0, y, laneZ(1)], vertical: 0.02 }),
      r.outline(blue, { at: [-END_X, y, laneZ(2)], vertical: 0.02 }),
    );
  },
});
