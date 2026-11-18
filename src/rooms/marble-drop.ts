//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Marble drop: a steel ball falls down a board behind glass, past fixed ledges, into one of three cups at its foot.
// Two deflectors, set on the board before the one release, must bring it into the red one.
//
// The scene. A tall board stands in a cabinet against the back wall, 1.24 m wide and 1.7 m tall, glass in front of it.
// At the top a steel ball 6 cm across waits on a little ramp against a gate post. Across the board run fixed ledges:
// each is a catch, falling to a post (a dark square peg) that stands just past its low end, so a ball running down it
// meets the post and drops beside it straight, through the gap between the ledge's end and the post (the outlet). Twelve
// brass studs in three rows of four are the seats (numbered 0 to 11 row by row from the top left; columns at x -0.45,
// -0.15, 0.15 and 0.45, rows 1.50, 1.08 and 0.66 m up), and before each is a slot in the glass, 10 by 7.5 cm. At the
// board's foot stand three cups, 13 cm across inside, at x -0.3, 0 and 0.3; one is painted red. Two deflectors, planks
// 20 cm long, lie on a shelf left of the cabinet. On its right hangs a lever: pulled over, its finger pushes the shutter
// (a second pane, slotted like the glass, just in front of it) down over the slots, and the shutter lifts the gate.
//
// The crux: prediction. A seat takes a deflector at any slant and sets it at the nearest of four, an eighth of a turn
// apart: 22.5 or 67.5 degrees, falling right or left (R22, R67, L22, L67 below). The ball runs down whatever it lands on
// and leaves its low end: off a ledge it meets the post and drops straight; off a deflector it is thrown, a steep one
// dropping it close (from a 30 cm drop, 15 cm out at 20 cm below the seat) and a shallow one far (26 cm). Each board's
// course, followed without deflectors, misses; one deflector at the right seat turns the ball onto another catch,
// which leads toward the red cup and drops it beside it, past another seat; a steep deflector there drops it into the
// red cup, and a shallow one throws it over the far rim. So the answer is found by following the fall in the mind:
// which seat the ball passes, where a deflector there sends it, and how far the last one throws it.
//
// The release costs. Once the lever is pulled the shutter is down: its lower notch holds it until the reset, so nothing
// can be put into a seat or taken out of one, and the ball, wherever it ends (in a cup or on the cabinet's floor), stays
// there until the reset, which puts the ball behind its gate, the shutter up and the deflectors on the shelf. Without
// the shutter a person quick with the mouse could watch the ball start down and set the second deflector while it fell.
// The gate rides with the shutter, clear of the ball only once the shutter is past the halfway where the lower notch
// takes it, so whatever the lever does afterwards the gate never comes back on the ball; a click back before then
// springs the shutter up and the ball never moved, and the next pull lets it go as the first would have.
//
// The trap: set one deflector and release to see where the ball goes. In every variant the right first deflector alone
// sends the ball to the floor just beside the red cup, past the seat the second belongs in: it shows the way, and costs
// the reset and setting both again. The distractors: the catch that leads toward the red cup and drops the ball beside
// it (v0's lower left catch, v1's lower right one, v2's lower one); the last seat's shallow slant, which throws the ball
// a centimetre over the red cup's far rim; and at the last seat the default course passes, a shallow deflector that
// throws the ball toward the red cup and lands it against the cup's outside, and a steep one that drops it into the cup
// beside.
//
// The variants: which cup is red, where the ball starts and the catches it falls past; the seats, the deflectors, the
// cups, the shutter and the goal the same. Each opens with two of the 1105 placements (none, one or two deflectors on
// the 12 seats at 4 slants), the two slants of its first deflector:
//   v0  red cup left; the ball drops at x -0.45 onto seat 0, a catch from the left wall drops it at -0.15 (seat 5),
//       and one of a pair from a ridge drops it at 0.15 (seat 10), on the floor between the middle and right cups.
//       Answer: seat 5 L22 or L67 (onto the ridge's other catch, which drops it at -0.45 by the red cup, over seat 8),
//       and seat 8 R67. Alone at seat 5 it lands left of the red cup; seat 10 L67 drops it in the middle cup, L22
//       against the red cup's side.
//   v1  red cup right; the ball drops at 0.15 onto seat 2, the left one of a ridge's two catches takes it to -0.45 (seat
//       4), and one from the left wall to -0.15 (seat 9), on the floor between the left and middle cups. Answer: seat 2
//       R22 or R67 (over the ridge, down the right wall to a catch that drops it at 0.45, over seat 11), and seat 11 L67.
//   v2  red cup middle; the ball drops at -0.15 onto seat 1, one long catch from the left wall drops it at 0.45 (seat 7
//       and seat 11), on the floor right of the right cup. Answer: seat 7 L22 or L67 (onto a catch that drops it at 0.15,
//       over seat 10), and seat 10 L67.
// No placement opens two variants (their answers lie on seats 5 and 8, 2 and 11, 7 and 10), and a variant is told apart
// by looking: the red cup, where the ball waits, and the ledges.
//
// Pegs: the only pegs are the square posts at the catches' outlets, which the ball meets
// square on. A round peg turns a ball one way or the other by a millimetre's difference in where it lands on it, and one
// standing past a ledge's end stops a ball only if met dead level (above, it rolls over; below, under), so the fall
// stays a chain of straight drops and throws. Four slants an eighth of a turn apart, on symmetry seats that take the
// plank at any slant and set it at the nearest, so the pale copy shows the slant it will get and a put needs no fine
// turning (a seat that took each slant only within 10 degrees would leave a put a window of one 15-degree turn). The
// shutter, so that a miss is undone only by the reset. Answers: two placements in each variant.
//
// How it is built. A variant is its start, its catches (`Catch`: a ledge and a post, or the
// cabinet's side) and open ledges. The ball slides without friction (no spin to carry from one contact to the next),
// damped (2), restitution nothing anywhere. Rules that keep a fall clean: a ledge
// stands at least a ball's width (6.5 cm) below every deflector's low end at every slant, or the ball wedges between
// them; two ledges meet at a ridge, never a notch, which a ball sits in; a post's foot clears every slant of the seat
// in its column (11.7 cm over the seat), or a put there is refused; a throw lands at least 4 cm from any ledge's end,
// post or ridge, and never on a ledge rising the way it goes, which it climbs and tips over; a ball reaches a last seat
// off a catch, slowly, since one falling far is thrown too far. The glass stands 3.5 cm clear of the ball's front: 7.5
// mm from it, a ball falling fast past a slot's edge would be caught by the engine's speculative contact with the edge
// and stop dead in the air (by the contact's reckoning nothing nearer than about 2.5 cm is safe at 3.5 m/s). The
// shutter's slots stand higher than the glass's the lower the row, for a look down through both. The lever and the tab
// its finger presses are 6 cm deep: at 8 mm, or at 2.4 cm, a finger that sinks further into the tab in a step than the
// tab is deep is pushed out of it sideways and swings past.
//
// The shutter, not the lever, lifts the gate. Driven by the lever, the gate would come down on the ball after a double
// click on the lever, which only a person makes (the second 7 to 13 steps after the first, 0.12 to 0.22 s): the second
// click would work the lever back, and the gate would throw the ball back off the high end of its ramp at 1.7 m/s, in
// v1 down the right wall onto the answer's own route, so seat 11 L67 alone (or with the other deflector almost
// anywhere) would open it. In v0 the ball would stay behind the gate, in v2 fall onto the catch it reaches anyway.
// Known, and left: a plank put flat as taken lies on the R22/L22 tie and goes in R22, and a quarter turn about the
// board's normal gives L67; slant ties always set one of the four; the lever clicked back 1 to 5 steps after the pull
// springs the shutter back with the ball unmoved; puts and takes after the pull are refused; the fall can be followed
// from where a person starts and in an agent's frames (about 4 frames of each fall), and the last seat's choice of
// steep or shallow is the hard part, fair but near a coin toss for a first-timer.
//
// The ball starts to move only with the shutter about 69% down
// (step 6), and from then on the shutter always goes on and locks; clicked back after 1 or 2 steps it springs up with
// the ball moved under 0.01 mm. Extra clicks after the pull never stick the lever, raise the shutter or bring the gate
// down on the ball, and the ball ends where one pull leaves it; with the lever back before the shutter latches it waits
// behind its gate, and one more pull sends it the same way. Each variant opens only to its own two placements; no
// single deflector reaches the red cup, and no ball is left on the board.
//
// - Each answer opens with the deflectors in either order, either one in either seat, after a wait of 0.1 to 20 s
//   before the lever, carried 10 to 20 degrees off the slant. Its ball crosses the rims' height 1.2 to 2.7 cm from the
//   red cup's middle, at least 1 cm clear of its walls; the last seat's shallow slant crosses 10.6 to 11.1 cm out.
// - Every seat takes the plank at every slant exactly where it sets it. After the pull no put goes into a seat and no
//   take comes out of one. The shutter covers the top row's slots 0.3 s after the click and the bottom row's 0.55 s;
//   the ball reaches the top row at 0.68 to 0.78 s.
// - A person's puts of the answers: every one can be made, the aim window 1.5 to 6 degrees.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

type XY = [number, number];
/** A fixed ledge, open at its low end: the line its top face runs along, from one end to the other, on the board (x, y). */
interface Ledge { from: XY; to: XY }
/**
 * A catch: a ledge falling from `from` to its low end beside an outlet at `x`, `y` high there, and a post just past the
 * outlet, so a ball that runs down the ledge meets the post and drops through the outlet straight, at `x`. `post` gives
 * the post's foot and top (from 7 cm under the low end to 6 cm over it, unless given); null where the cabinet's side is
 * the post.
 */
interface Catch { from: XY; x: number; y: number; post?: [number, number] | null }
export interface Variant {
  /** Where the ball drops when the gate lets it go, and which way its little ramp falls to the stop it drops beside. */
  start: { x: number; dir: 1 | -1 };
  catches: Catch[];
  ledges: Ledge[];
  /** The red cup, 0 to 2 from the left. */
  red: number;
  /** The answer: each deflector's seat (row * 4 + column, from the top left) and its slant (an index into TURNS). */
  answer: { seat: number; turn: number }[];
}

export const VARIANTS: Variant[] = [
  {
    start: { x: -0.45, dir: 1 },
    catches: [
      { from: [-0.6, 1.32], x: -0.15, y: 1.25, post: [1.2, 1.31] },
      { from: [-0.21, 0.9], x: 0.15, y: 0.85, post: [0.78, 0.91] },
      { from: [-0.21, 0.9], x: -0.45, y: 0.86, post: [0.79, 0.92] },
    ],
    ledges: [],
    red: 0,
    answer: [{ seat: 5, turn: 3 }, { seat: 8, turn: 1 }],
  },
  {
    start: { x: 0.15, dir: -1 },
    catches: [
      { from: [0.25, 1.32], x: -0.45, y: 1.23, post: [1.2, 1.29] },
      { from: [0.25, 1.32], x: 0.587, y: 1.26, post: null },
      { from: [0.6, 0.9], x: 0.45, y: 0.86, post: [0.79, 0.91] },
      { from: [-0.6, 0.9], x: -0.15, y: 0.85, post: [0.78, 0.91] },
    ],
    ledges: [],
    red: 2,
    answer: [{ seat: 2, turn: 0 }, { seat: 11, turn: 3 }],
  },
  {
    start: { x: -0.15, dir: 1 },
    catches: [
      { from: [-0.6, 1.32], x: 0.45, y: 1.24, post: [1.2, 1.3] },
      { from: [0.37, 0.91], x: 0.15, y: 0.85, post: [0.78, 0.91] },
    ],
    ledges: [],
    red: 1,
    answer: [{ seat: 7, turn: 3 }, { seat: 10, turn: 3 }],
  },
];

export const R = 0.03; // the ball
export const ZB = -1.9; // the board's face
export const ZC = ZB + R + 0.0075; // the ball's plane
// The glass stands well clear of the ball: a ball falling fast past the edge of a slot within a centimetre or two of it
// is caught by the engine's speculative contact with the edge, and stopped dead in the air.
export const ZG = ZC + R + 0.035; // the glass's back face
export const GAP = ZG - ZB; // from the board's face to the glass
export const ZM = ZB + GAP / 2; // the middle of the gap
const DEPTH = GAP - 0.004; // the depth of the ledges, posts and cups, from the board to the glass
const GLASS_T = 0.01, SHUTTER_T = 0.008;
const ZS = ZG + GLASS_T + 0.002 + SHUTTER_T / 2; // the shutter's middle, just in front of the glass
// The lever and the shutter's tab it presses on: far deeper than the shutter, so the finger meets the tab's top square
// and is never pushed out of it sideways.
const LEVER_D = 0.06, ZL = ZS - SHUTTER_T / 2 + LEVER_D / 2;
export const BOARD = { x0: -0.62, x1: 0.62, y0: 0.3, y1: 2.02 };
export const COLS = [-0.45, -0.15, 0.15, 0.45];
export const ROWS = [1.5, 1.08, 0.66];
export const SEATS: XY[] = ROWS.flatMap((y) => COLS.map((x): XY => [x, y]));
/** The deflector: a short plank, and the four turns it is set at on the board, about the board's normal. */
export const PLANK = { len: 0.2, t: 0.02 };
/** The four slants a seat sets a deflector at, about the board's normal: falling right shallow and steep, then left. */
const SLANT_SPACING = 45;
export const TURNS: Vec3[] = [[0, 0, -22.5], [0, 0, -67.5], [0, 0, 22.5], [0, 0, 67.5]];
const LEDGE_T = 0.02, POST_T = 0.02;
export const CUPS = [-0.3, 0, 0.3];
export const CUP = { inner: 0.13, wall: 0.012, h: 0.12 };
// The slots: 7.5 cm tall, against a ball 6 cm across 3.5 cm behind the glass. The shutter's stand higher than the
// glass's, the more the lower the row (by what a look down from a metre back drops between the two panes), so a look
// through both passes them; it drops 9 cm to cover them.
const SLOT = { w: 0.1, h: 0.075, lift: (row: number) => 0.002 + (ROWS[0] - row) * 0.011 };
const SHUTTER = { y0: 0.5, y1: 1.66, drop: 0.09 };
const RAMP_Y = 1.83, GATE_LIFT = 0.085;
const LEVER = { x: 0.73, y: 1.35, throw: 60, finger: 0.095, arm: 0.32 };

const WOOD = '#c9a27a', DARK = '#7a5a3c', BRASS = '#c8a24a', STEEL = '#4a5560', RED = '#c8322c', CREAM = '#efe6d2';

/**
 * The parts of a pane across the board, `y0` to `y1`, `thick` thick at depth `z`, with a slot before each seat, its
 * middle `lift(row)` over the seat.
 */
function pane({ z, y0, y1, thick, lift = () => 0, x0 = BOARD.x0, x1 = BOARD.x1 }: { z: number; y0: number; y1: number; thick: number; lift?: (row: number) => number; x0?: number; x1?: number }): PartDef[] {
  const out: PartDef[] = [];
  const band = (lo: number, hi: number) => { if (hi - lo > 1e-4) out.push(part.box([x1 - x0, hi - lo, thick], { at: [(x0 + x1) / 2, (lo + hi) / 2, z] })); };
  let y = y0;
  for (const row of [...ROWS].sort((a, b) => a - b)) {
    const ry = row + lift(row);
    band(y, ry - SLOT.h / 2);
    let x = x0;
    for (const cx of COLS) {
      out.push(part.box([cx - SLOT.w / 2 - x, SLOT.h, thick], { at: [(x + cx - SLOT.w / 2) / 2, ry, z] }));
      x = cx + SLOT.w / 2;
    }
    out.push(part.box([x1 - x, SLOT.h, thick], { at: [(x + x1) / 2, ry, z] }));
    y = ry + SLOT.h / 2;
  }
  band(y, y1);
  return out;
}

export default defineRoom({
  id: 'marble-drop',
  number: 297,
  title: 'Marble drop',
  group: 'Rolling balls',
  abilities: ['prediction', 'spatial-cognition'],
  goal: 'Get the ball into the red cup.',
  notes: 'A deflector goes in a seat through the slot in the glass before it, at one of four slants. Pulling the lever pushes the shutter down over the slots, which lifts the gate; the shutter stays down until the room starts again.',
  palette: 'sherbet',
  size: [5, 3, 4.6],
  spawn: { at: [0, 0.4], look: [0, 1.15, ZB] },
  variants: VARIANTS,
  solution: (v) => [
    ...v.answer.flatMap((a, k) => [
      { take: `deflector ${k + 1}` },
      { put: `deflector ${k + 1}`, at: [SEATS[a.seat][0], SEATS[a.seat][1], ZM] as Vec3, rot: TURNS[a.turn] },
    ]),
    { click: 'lever', times: 1 },
  ],
  build(r, v) {
    // The board, its face cream, a brass stud on it at each seat.
    const board = r.body({
      name: 'board', at: [0, 0, 0], fixed: true, color: CREAM, friction: 0, restitution: 0,
      parts: [
        part.box([BOARD.x1 - BOARD.x0, BOARD.y1 - BOARD.y0, 0.04], { at: [0, (BOARD.y0 + BOARD.y1) / 2, ZB - 0.02] }),
        ...SEATS.map(([x, y]) => part.cylinder(0.016, 0.003, { at: [x, y, ZB + 0.0015], rot: [90, 0, 0], color: BRASS, visualOnly: true })),
      ],
    });
    // The cabinet round it: sides, top and a plinth, back to the wall and forward to the glass's face.
    const zBack = ZB - 0.06, zFront = ZG + GLASS_T;
    const deep = zFront - zBack, zMid = (zFront + zBack) / 2;
    r.body({
      name: 'cabinet', at: [0, 0, 0], fixed: true, color: WOOD, friction: 0, restitution: 0,
      parts: [
        ...[-1, 1].map((side) => part.box([0.04, BOARD.y1 + 0.06, deep], { at: [side * (BOARD.x1 + 0.02), (BOARD.y1 + 0.06) / 2, zMid] })),
        part.box([BOARD.x1 - BOARD.x0 + 0.08, 0.04, deep], { at: [0, BOARD.y1 + 0.02, zMid] }),
        part.box([BOARD.x1 - BOARD.x0, BOARD.y0, deep], { at: [0, BOARD.y0 / 2, zMid] }),
      ],
    });

    // The fixed ledges and their posts.
    const fixed: PartDef[] = [];
    const ledge = (a: XY, b: XY) => {
      // Left end first, so the box's own up is the ledge's up.
      const [[x0, y0], [x1, y1]] = a[0] <= b[0] ? [a, b] : [b, a];
      const len = trig.hypot(x1 - x0, y1 - y0), ang = trig.atan2(y1 - y0, x1 - x0);
      fixed.push(part.box([len, LEDGE_T, DEPTH], {
        at: [(x0 + x1) / 2 + trig.sin(ang) * LEDGE_T / 2, (y0 + y1) / 2 - trig.cos(ang) * LEDGE_T / 2, ZM], rot: [0, 0, (ang * 180) / Math.PI],
      }));
    };
    const post = (x: number, lo: number, hi: number) => fixed.push(part.box([POST_T, hi - lo, DEPTH], { at: [x, (lo + hi) / 2, ZM], color: DARK }));
    for (const c of v.catches) {
      const side = Math.sign(c.from[0] - c.x);
      ledge(c.from, [c.x + side * (R + 0.014), c.y]);
      if (c.post === null) continue;
      const [lo, hi] = c.post ?? [c.y - 0.07, c.y + 0.06];
      post(c.x - side * (R + 0.003 + POST_T / 2), lo, hi);
    }
    for (const l of v.ledges) ledge(l.from, l.to);
    // The ball's ramp at the top, falling to a stop that the ball drops down beside, straight: the cabinet's side, or a post.
    const s = v.start;
    const rampTilt = 8, rampLen = 0.12;
    const low: XY = [s.x - s.dir * (R + 0.014), RAMP_Y];
    const high: XY = [low[0] - s.dir * rampLen * trig.cos(deg(rampTilt)), RAMP_Y + rampLen * trig.sin(deg(rampTilt))];
    ledge(high, low);
    const stopX = s.x + s.dir * (R + 0.003);
    if (Math.abs(stopX) < BOARD.x1 - 0.005) post(stopX + s.dir * POST_T / 2, RAMP_Y - 0.16, RAMP_Y + 0.06);
    r.body({ name: 'ledges', at: [0, 0, 0], fixed: true, color: WOOD, friction: 0, restitution: 0, parts: fixed });

    // The cups, at the board's foot.
    CUPS.forEach((cx, k) => {
      r.body({
        name: `cup ${k + 1}`, at: [cx, BOARD.y0, ZM], fixed: true, color: k === v.red ? RED : CREAM, friction: 0.3, restitution: 0,
        parts: [
          ...[-1, 1].map((side) => part.box([CUP.wall, CUP.h, DEPTH], { at: [side * (CUP.inner / 2 + CUP.wall / 2), CUP.h / 2, 0] })),
          part.box([CUP.inner + 2 * CUP.wall, 0.012, DEPTH], { at: [0, 0.006, 0] }),
        ],
      });
    });
    const inRed = r.zone({ name: 'red cup', at: [CUPS[v.red], BOARD.y0 + 0.05, ZC], size: [CUP.inner, 0.1, GAP], look: 'none' });

    // The ball, on its ramp against the gate.
    const bx = low[0] - s.dir * 0.045;
    const surface = RAMP_Y + Math.abs(bx - low[0]) * trig.tan(deg(rampTilt));
    const ball = r.ball({
      name: 'ball', at: [bx, surface + R / trig.cos(deg(rampTilt)) + 0.001, ZC], radius: R, mass: 0.2,
      friction: 0, restitution: 0, linearDamping: 2, angularDamping: 5, color: STEEL,
    });

    // The gate: a post standing on the ramp before the ball, lifted on a slide as the shutter drops (coupled below).
    const postX = bx + s.dir * (R + 0.008);
    const postFoot = RAMP_Y + Math.abs(postX - low[0]) * trig.tan(deg(rampTilt)) + 0.002;
    const gate = r.body({ name: 'gate', at: [postX, postFoot + 0.035, ZM], mass: 0.3, color: STEEL, friction: 0, parts: [part.box([0.014, 0.07, DEPTH - 0.006])] });
    const gateSlide = r.slide(board, gate, { at: [postX, postFoot + 0.035, ZM], axis: [0, 1, 0], limits: [0, GATE_LIFT], damping: 50 });

    // The glass, with a slot before each seat; and in front of it the shutter, slotted alike, held up in its notch
    // until the lever's finger pushes it past halfway down, when it drops into its lower notch and stays there.
    r.body({ name: 'glass', at: [0, 0, 0], fixed: true, role: 'glass', friction: 0, restitution: 0, parts: pane({ z: ZG + GLASS_T / 2, y0: BOARD.y0, y1: BOARD.y1, thick: GLASS_T }) });
    const tabTop = LEVER.y - 0.012;
    const shutter = r.body({
      name: 'shutter', at: [0, 0, 0], mass: 0.5, role: 'glass', friction: 0,
      parts: [
        ...pane({ z: ZS, y0: SHUTTER.y0, y1: SHUTTER.y1, thick: SHUTTER_T, lift: SLOT.lift, x0: BOARD.x0 + 0.01, x1: BOARD.x1 - 0.01 }),
        part.box([0.1, 0.03, LEVER_D], { at: [BOARD.x1 + 0.03, tabTop - 0.015, ZL], color: STEEL }),
      ],
    });
    const shutterSlide = r.slide(r.room, shutter, {
      at: [0, (SHUTTER.y0 + SHUTTER.y1) / 2, ZS], axis: [0, -1, 0], limits: [0, SHUTTER.drop],
      notches: { at: [0, SHUTTER.drop], hold: 40 },
    });
    // The gate rides with the shutter, not the lever: it is clear of the ball only once the shutter is two thirds down,
    // past the halfway where its lower notch takes it, so once the ball can go the gate never comes back on it. (Driven
    // by the lever, a click back as the ball started under it brought the gate down and threw the ball back off its
    // ramp: in v1 down the right wall onto the answer's own route, with one deflector.)
    r.couple(shutterSlide, gateSlide, GATE_LIFT / SHUTTER.drop);

    // The lever, on the cabinet's right side: pulled over, its finger pushes the shutter down, which lifts the gate.
    const pivot: Vec3 = [LEVER.x, LEVER.y, ZL];
    const lever = r.body({
      name: 'lever', at: pivot, mass: 1, color: STEEL,
      parts: [
        part.cylinder(0.022, LEVER_D, { rot: [90, 0, 0] }),
        part.box([0.024, LEVER.arm, LEVER_D], { at: [0, -LEVER.arm / 2, 0] }),
        part.ball(0.026, { at: [0, -LEVER.arm, 0], color: RED }),
        part.box([LEVER.finger, 0.016, LEVER_D], { at: [-LEVER.finger / 2, 0, 0] }),
      ],
    });
    r.hinge(r.room, lever, {
      at: pivot, axis: [0, 0, 1], stops: [0, deg(LEVER.throw)], stiffness: 2000, damping: 100, maxForce: 30,
      handle: { name: 'lever', at: [0, -LEVER.arm, 0], normal: [0, 0, 1] },
    });
    r.body({ name: 'lever boss', at: [LEVER.x, LEVER.y, ZG + GLASS_T / 2], fixed: true, color: WOOD, parts: [part.box([0.07, 0.07, GLASS_T])] });

    // The deflectors, on a shelf to the left of the cabinet, lying flat in their places.
    const shelf = { x: BOARD.x0 - 0.35, y: 0.9, z: ZG + 0.2 };
    r.body({
      name: 'shelf', at: [shelf.x, shelf.y - 0.02, shelf.z], fixed: true, color: WOOD,
      parts: [part.box([0.34, 0.04, 0.3]), part.box([0.05, shelf.y - 0.04, 0.05], { at: [0, -(shelf.y - 0.04) / 2 - 0.02, 0] })],
    });
    // In the hand a deflector turns only about the board's normal, a slant at a time, whatever turns it, since rolling
    // one is the one way that changes a slant.
    const deflectors = [0, 1].map((k) => {
      const at: Vec3 = [shelf.x, shelf.y + PLANK.t / 2, shelf.z + (k - 0.5) * 0.14];
      const body = r.body({
        name: `deflector ${k + 1}`, at, mass: 0.6, carry: true, seatsOnly: true, color: DARK, friction: 0, restitution: 0,
        turnsOnly: { about: [0, 0, 1], step: SLANT_SPACING, from: TURNS[0] }, parts: [part.box([PLANK.len, PLANK.t, GAP - 0.012])],
      });
      return { body, at };
    });
    // Back on the shelf at whatever slant it is carried, laid flat in its place.
    deflectors.forEach(({ body, at }, k) => r.seat({ name: `shelf ${k + 1}`, at, accepts: deflectors.map((d) => d.body), holding: body, orient: 'any' }));
    // A seat at each place on the board: it takes either deflector at any slant and sets it at the nearest of the four,
    // an eighth of a turn apart, its rot one of them and its symmetry the eighth turn about the board's normal (with
    // the plank's half turn over).
    SEATS.forEach(([x, y], k) => r.seat({
      name: `seat ${k}`, body: board, at: [x, y, ZM], rot: TURNS[0], accepts: deflectors.map((d) => d.body), attach: 'weld', radius: 0.1,
      orient: { tolerance: SLANT_SPACING / 2, symmetry: [[0, 0, SLANT_SPACING], [180, 0, 0]] },
    }));

    r.goal(inRed.holds(ball));
  },
});
