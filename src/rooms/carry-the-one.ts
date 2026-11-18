//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Funnels and flags: four rockers behind glass hold a number in binary, and every ball dropped on them adds to it.
//
// A stepped glass case stands against the back wall. Inside, four rockers make a staircase down to the right,
// worth 1, 2, 4 and 8. Each is a pair of treadles in line with a wedge standing between them over the pivot,
// and it rests against one stop or the other; a flag hanging below it shows which, up or down. A funnel on the
// lid over each rocker drops a ball down a throat onto it. The wedge always turns the ball onto the raised
// treadle, the ball's weight tips the rocker over, and the ball rolls off the end that went down. So a rocker
// whose flag is down flips it up and lets the ball fall to the left, into its tray; one whose flag is up knocks
// it down and sends the ball to the right, down a chute into the next rocker's throat. Carries ripple down the
// stairs, and the 8 rocker's carry runs off into the overflow.
//
// The flags start down, up, up, down: 6. Their outlines ask for down, up, up, up: 14, and the door also wants
// both steel balls in the rockers' trays, so neither may be left on the stand or lost to the overflow. Only the
// 8 flag is wrong, and a ball in the 8 funnel puts it right at once, but that is the trap: the second ball then
// has nowhere to go, because every way into a tray runs over a rocker and changes a flag (15, 0, 2 or 6). The
// flags only ever change by addition, and a ball ends in a tray exactly when nothing carries out of the 8, so
// the two balls must add exactly 8 between them: 4 and 4. The first ball in the 4 funnel knocks down the 4 flag,
// which was right, and its carry raises the 8; the second puts the 4 back up. Every pair counts 6 + a + b (less
// 16, with a ball in the overflow) and only 4 and 4 make 14: 2 and 2 make 10, and the 8 and then the 4 make 2,
// the 4's carry knocking the 8 down into the overflow. A ball once in can only be had back by putting the room
// back.
//
// Why both balls. With the flags alone the goal falls to a rule that needs no arithmetic: put a ball in the
// funnel of the first wrong flag from the top, and again. On a binary adder that rule always reaches the target
// with the fewest balls, whatever the numbers. Wanting every ball in a tray makes the fewest balls wrong: the
// rule, a first ball in any funnel but the 4 and then the rule, counting up through the 1 funnel and the
// left-to-right guess all fail.
// The one wrong flag is raised straight, not by a carry: had the single-ball answer been a carry (6 to 10 by the 4
// funnel, say), a second ball dropped down the 8 funnel just as that carry arrived would fall in with it, flip
// the rocker once and land in the same tray, opening the door with a wrong pair. Here an overlap only miscounts.
// Two balls can only fall as one through the same funnel, put within a fifth of a second of each other (while
// the first is still in the funnel's seat): no hand can take a ball from the stand and put it in that fast.
//
// A carry has to roll downhill to the next rocker, so each rocker stands a step lower than the last, and each
// funnel just over its own rocker, below eye height, where the player can see into it and a ball does not fall far.
//
// Tuning. A ball dropped from the funnel comes down fast enough to bounce off the wedge clean across the
// treadle, so each rocker sits under a hood: a roof, and a bumper either side whose foot stands over the
// treadle's end. A ball can only get out under a bumper once its treadle has gone down well past level, so the
// ball always carries the rocker over, and the rocker's own weight finishes the flip. A weight hidden in the
// back board balances the flag across the pivot and lifts the rocker's centre of mass 3.5 cm over it, so it
// leans hard on whichever stop it is over (the stops are the hinge's limits; the brass pins only show them).
// The rockers step down 24.5 cm, so the chute between two falls about 7 degrees, and a ball off it drops down
// the next throat. Trays fall a little to one end so a ball comes to rest. The counting holds over hundreds of
// random drops, with the balls' mass, the tilt, the rockers' mass and balance and the hinge friction varied.
//
// Played with the goal hidden. The flags have their outlines, but outlines alone do not show that both balls must end
// in trays: one ball in the 8 funnel meets every outline and the door stays shut with no sign why. So all four trays
// are in the goal's colour, as places a ball must end. All four, as any tray counts: painting only the 4's and the 8's,
// where the answer's balls end, would give it away.
// The trays alone do not tell a person that the trays matter, nor that both balls do. So two lamps on
// the board under the top tray count the balls in the trays, pale until each lights: one ball down the 8 funnel meets
// every outline and lights one lamp, and the pale one left says what is missing. They count, so they say nothing of
// which tray. They are only drawn, so they do not change the counting.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Check, PartDef } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

type P2 = [number, number];

const R = 0.03; // the steel balls
const BALL = 0.9;
const GAP = 2 * R + 0.012; // the channel's depth, from the back board to the glass
const ZB = -2.8; // the back board's face
const ZC = ZB + GAP / 2; // the channel's mid-plane, where the balls run
const ZG = ZB + GAP; // the glass's inner face
const GT = 0.008;
const ZF = ZG + GT; // the glass's outer face

// The rockers: a staircase, each one step right of and lower than the one before, so a carry can roll down to
// the next.
const DX = 0.5, DY = 0.245;
const X0 = -0.8, Y0 = 1.05;
const HUBS: P2[] = [0, 1, 2, 3].map((k) => [X0 + k * DX, Y0 - k * DY]);
const TILT = deg(20); // each rocker rests this far over one way or the other
const START = [-1, 1, 1, -1]; // flags down, up, up, down: 6
const WANT = [-1, 1, 1, 1]; // down, up, up, up: 14

// A rocker, about its pivot: two treadles in line and a wedge between them, standing over the pivot.
const ARM_Y = 0.024, ARM_T = 0.014, ARM_L = 0.115;
const ARM_TOP = ARM_Y + ARM_T / 2;
const WEDGE_W = 0.032, WEDGE_TOP = 0.105;
const DEPTH = GAP - 0.008;
const STAFF: P2 = [0.014, 0.17], FLAG: P2 = [0.15, 0.065];
const WEIGHT: Vec3 = [0.06, 0.06, 0.04];
const COM_H = 0.035; // the rocker's centre of mass over its pivot

// The throat above each rocker, its funnel, the chute into it, the lid.
const TW = 2 * R + 0.014; // the throat's width inside
const WT = 0.01;
// Under the throat, a hood over the rocker: a roof, and a bumper either side that stops a ball leaving the
// rocker until its treadle has gone down well past level.
const HOOD_X = 0.15, HOOD_TOP = 0.15, BUMPER_BOT = 0.07, HT = 0.013;
const CHUTE_IN = 0.175; // the chute's top where it enters the next throat, over that rocker's pivot
const CHUTE_OUT: P2 = [0.125, -0.03]; // where it starts, under the treadle's end
const LID = 0.29;
const FUNNEL_H = 0.075, FUNNEL_W = 0.12, FUNNEL_Z = 0.12;
const TRAY: [number, number] = [-0.31, -0.07];
const TRAY_Y = -0.26;
const LEFT = HUBS[0][0] - 0.36, RIGHT = HUBS[3][0] + 0.6;
// The lamps that count the balls in the trays, under the top tray: the first one's middle, and the gap to the next.
const LAMPS: P2 = [HUBS[0][0] - 0.17, 0.55], LAMP_GAP = 0.15, LAMP_RADIUS = 0.05;

const BOARD = '#5d4f6e', WOOD = '#b98a68', STEEL = '#aeb6bf', BRASS = '#e2b250', ROCKER = '#e0736f', RAILS = '#efe2d4', STAFF_C = '#4a3d36', FLAG_C = '#f6d04d';

/** An upright box between two x and two heights and two depths. */
function block(x0: number, x1: number, y0: number, y1: number, z: [number, number] = [ZB, ZG], color?: string): PartDef {
  return part.box([x1 - x0, y1 - y0, z[1] - z[0]], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z[0] + z[1]) / 2], color });
}

/** A rail whose top face runs from p to q, across the channel. */
function rail(p: P2, q: P2, o: { t?: number; color?: string } = {}): PartDef {
  const [a, b] = p[0] <= q[0] ? [p, q] : [q, p];
  const ang = trig.atan2(b[1] - a[1], b[0] - a[0]);
  const t = o.t ?? 0.014;
  const cx = (a[0] + b[0]) / 2 + (trig.sin(ang) * t) / 2, cy = (a[1] + b[1]) / 2 - (trig.cos(ang) * t) / 2;
  return part.box([trig.hypot(b[0] - a[0], b[1] - a[1]), t, GAP], { at: [cx, cy, ZC], rot: [0, 0, (ang * 180) / Math.PI], color: o.color });
}

/** A drawn disc on an axis square to the glass. */
const disc = (x: number, y: number, z: number, r: number, h: number, color?: string): PartDef =>
  part.cylinder(r, h, { at: [x, y, z], rot: [90, 0, 0], visualOnly: true, color });

export default defineRoom({
  id: 'carry-the-one',
  number: 101,
  title: 'Funnels and flags',
  group: 'Rolling balls',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Set the four flags to their outlines, with both balls in the small trays under the rockers.',
  notes: 'A steel ball set in a funnel drops onto the rocker below it. Each rocker rests against one stop or the other, and its flag shows which. Under each rocker, to its left, is a small tray.',
  palette: 'sherbet',
  size: [7, 3, 6],
  spawn: { at: [-0.35, -0.85], look: [-0.35, 0.82, ZC] },
  solution: [
    { take: 'left ball' },
    { put: 'left ball', at: [HUBS[2][0], HUBS[2][1] + LID + 0.05, ZC] },
    { take: 'right ball' },
    { put: 'right ball', at: [HUBS[2][0], HUBS[2][1] + LID + 0.05, ZC] },
  ],
  build(r) {
    const parts: PartDef[] = [];
    const top = (k: number) => HUBS[k][1] + LID;
    // The sides.
    parts.push(block(LEFT - 0.03, LEFT, 0, top(0) + 0.02, [ZB, ZF + 0.012], WOOD));
    parts.push(block(RIGHT, RIGHT + 0.03, 0, top(3) - DY + 0.02, [ZB, ZF + 0.012], WOOD));
    parts.push(block(LEFT - 0.03, RIGHT + 0.03, 0, 0.035, [ZG, ZF + 0.012], WOOD));
    // Columns, one per rocker and one for the overflow: glass in front, a lid with the throat's hole, a riser
    // down to the next.
    const cols: [number, number, number][] = HUBS.map(([x, y], k) => [k === 0 ? LEFT : x - DX / 2, x + DX / 2, y + LID]);
    cols.push([HUBS[3][0] + DX / 2, RIGHT, top(3) - DY]);
    cols.forEach(([x0, x1, y], k) => {
      // The back board, stepped like the lids, its top over the funnels.
      parts.push(block(k === 0 ? x0 - 0.04 : x0, k === 4 ? x1 + 0.04 : x1, 0, y + 0.2, [ZB - 0.08, ZB], BOARD));
      parts.push({ ...block(x0, x1, 0, y, [ZG, ZF]), clear: true });
      if (k < 4) {
        const hx = HUBS[k][0];
        parts.push(block(x0, hx - TW / 2, y, y + 0.02, [ZB, ZF + 0.012], WOOD));
        parts.push(block(hx + TW / 2, x1, y, y + 0.02, [ZB, ZF + 0.012], WOOD));
        parts.push(block(hx - TW / 2, hx + TW / 2, y, y + 0.02, [ZG, ZF + 0.012], WOOD));
      } else parts.push(block(x0, x1, y, y + 0.02, [ZB, ZF + 0.012], WOOD));
      if (k > 0) parts.push(block(x0 - 0.01, x0 + 0.01, y, cols[k - 1][2] + 0.02, [ZB, ZF + 0.012], WOOD));
    });

    HUBS.forEach(([x, y], k) => {
      // The throat: two walls from the lid down to the hood. The left one is open where the chute from the
      // rocker before comes in.
      parts.push(block(x + TW / 2, x + TW / 2 + WT, y + HOOD_TOP + HT, y + LID, undefined, RAILS));
      const leftFrom = k === 0 ? y + HOOD_TOP + HT : y + CHUTE_IN + 2 * R + 0.02;
      parts.push(block(x - TW / 2 - WT, x - TW / 2, leftFrom, y + LID, undefined, RAILS));
      // The hood.
      for (const s of [-1, 1]) {
        const [a, b] = s < 0 ? [x - HOOD_X - HT, x - TW / 2] : [x + TW / 2, x + HOOD_X + HT];
        parts.push(block(a, b, y + HOOD_TOP, y + HOOD_TOP + HT, undefined, RAILS));
        const [c, d] = s < 0 ? [x - HOOD_X - HT, x - HOOD_X] : [x + HOOD_X, x + HOOD_X + HT];
        parts.push(block(c, d, y + BUMPER_BOT, y + HOOD_TOP, undefined, RAILS));
      }
      // The chute on to the next rocker's throat, or the overflow.
      const from: P2 = [x + CHUTE_OUT[0], y + CHUTE_OUT[1]];
      if (k < 3) parts.push(rail(from, [x + DX - TW / 2, y - DY + CHUTE_IN], { color: RAILS }));
      else {
        const end: P2 = [RIGHT, y - 0.09];
        parts.push(rail(from, end, { color: RAILS }));
      }
      // The tray below it, for a ball that leaves to the left, in the goal's colour: every tray, as a ball may end in
      // any of them.
      // Its floor falls a little to the left, so a ball comes to rest against the end.
      const fall = (TRAY[1] - TRAY[0]) * trig.tan(deg(3));
      parts.push(rail([x + TRAY[0], y + TRAY_Y], [x + TRAY[1], y + TRAY_Y + fall], { t: 0.015, color: 'goal' }));
      parts.push(block(x + TRAY[0] - 0.015, x + TRAY[0], y + TRAY_Y - 0.015, y + TRAY_Y + 0.05, undefined, 'goal'));
      parts.push(block(x + TRAY[1], x + TRAY[1] + 0.015, y + TRAY_Y + fall - 0.015, y + TRAY_Y + fall + 0.04, undefined, 'goal'));
      // The stops each side, and the pivot pin (drawn: the rocker's limits are its stops).
      parts.push(disc(x, y, ZB + 0.01, 0.009, 0.02, BRASS));
      for (const s of [-1, 1]) parts.push(disc(x + s * 0.1, y - 0.028, ZB + 0.005, 0.009, 0.01, BRASS));
    });

    const caseBody = r.body({ name: 'case', at: [0, 0, 0], fixed: true, friction: 0.4, parts });

    // The funnels on the lids, poking out over the glass; the board is their back.
    HUBS.forEach(([x, y], k) => {
      const L = y + LID + 0.02, H = L + FUNNEL_H, t = 0.008;
      const a = TW / 2, w = FUNNEL_W;
      const slab = (inner: Vec3[], n: Vec3): PartDef => part.hull([...inner, ...inner.map((p): Vec3 => [p[0] + n[0] * t, p[1] + n[1] * t, p[2] + n[2] * t])]);
      const nx = trig.hypot(FUNNEL_H, w - a);
      const nz = trig.hypot(FUNNEL_H, ZG + FUNNEL_Z - ZG);
      r.body({
        name: `funnel ${k + 1}`, at: [0, 0, 0], fixed: true, friction: 0.3, color: BRASS,
        parts: [
          slab([[x - a, L, ZB], [x - a, L, ZG], [x - w, H, ZB], [x - w, H, ZG + FUNNEL_Z]], [-FUNNEL_H / nx, -(w - a) / nx, 0]),
          slab([[x + a, L, ZB], [x + a, L, ZG], [x + w, H, ZB], [x + w, H, ZG + FUNNEL_Z]], [FUNNEL_H / nx, -(w - a) / nx, 0]),
          slab([[x - a, L, ZG], [x + a, L, ZG], [x - w, H, ZG + FUNNEL_Z], [x + w, H, ZG + FUNNEL_Z]], [0, -FUNNEL_Z / nz, FUNNEL_H / nz]),
        ],
      });
      r.seat({ name: `funnel ${k + 1} mouth`, at: [x, L + 0.05, ZC], radius: 0.2 });
    });

    // The rockers.
    // The weight hidden in the back board balances the flag across the pivot and lifts the rocker's centre of
    // mass over it, so the rocker leans hard on whichever stop it is over. Moments of the solid parts:
    const flagZ = GAP / 2 - 0.012;
    const solid: [number, number, number][] = [ // volume, x, y
      [2 * ARM_L * ARM_T * DEPTH, 0, ARM_Y],
      [WEDGE_W * (WEDGE_TOP - ARM_TOP) * DEPTH, 0, ARM_TOP + (WEDGE_TOP - ARM_TOP) / 3],
      [0.03 * (ARM_Y + 0.012) * DEPTH, 0, (ARM_Y - 0.012) / 2],
      [STAFF[0] * STAFF[1] * 0.008, 0, -STAFF[1] / 2],
      [FLAG[0] * FLAG[1] * 0.008, FLAG[0] / 2 + STAFF[0] / 2, -STAFF[1] + FLAG[1] / 2],
    ];
    const wv = WEIGHT[0] * WEIGHT[1] * WEIGHT[2];
    const vol = solid.reduce((s, p) => s + p[0], 0) + wv;
    const wx = -solid.reduce((s, p) => s + p[0] * p[1], 0) / wv;
    const wy = (COM_H * vol - solid.reduce((s, p) => s + p[0] * p[2], 0)) / wv;
    HUBS.forEach(([x, y], k) => {
      const a0 = START[k] * TILT;
      const rocker = r.body({
        name: `rocker ${2 ** k}`, at: [x, y, ZC], rot: [0, 0, (a0 * 180) / Math.PI], mass: 0.35, color: ROCKER, friction: 0.4,
        parts: [
          part.box([2 * ARM_L, ARM_T, DEPTH], { at: [0, ARM_Y, 0] }),
          part.hull([[-WEDGE_W, ARM_TOP], [WEDGE_W, ARM_TOP], [0, WEDGE_TOP]].flatMap(([px, py]) => [-1, 1].map((s): Vec3 => [px, py, s * DEPTH / 2]))),
          part.box([0.03, ARM_Y + 0.012, DEPTH], { at: [0, (ARM_Y - 0.012) / 2, 0] }),
          // The flag on its staff, hanging below the pivot in front.
          part.box([STAFF[0], STAFF[1], 0.008], { at: [0, -STAFF[1] / 2, flagZ], color: STAFF_C }),
          part.box([FLAG[0], FLAG[1], 0.008], { at: [FLAG[0] / 2 + STAFF[0] / 2, -STAFF[1] + FLAG[1] / 2, flagZ], color: FLAG_C }),
          part.box(WEIGHT, { at: [wx, wy, ZB - 0.04 - ZC] }),
          disc(0, 0, flagZ, 0.018, 0.012, STAFF_C),
        ],
      });
      r.hinge(caseBody, rocker, { at: [x, y, ZC], axis: [0, 0, 1], limits: [-TILT - a0, TILT - a0], friction: 0.2 });
      r.goal(r.outline(rocker, { at: [x, y, ZC], rot: [0, 0, (WANT[k] * TILT * 180) / Math.PI] }));
    });

    // The two steel balls, on a little stand to the left of the case.
    const SX = -1.62, SZ = -2.35, ST = 0.9;
    r.body({
      name: 'stand', at: [0, 0, 0], fixed: true, color: WOOD,
      parts: [
        part.box([0.5, ST, 0.36], { at: [SX, ST / 2, SZ] }),
        part.box([0.5, 0.03, 0.02], { at: [SX, ST + 0.015, SZ - 0.17] }),
        part.box([0.5, 0.03, 0.02], { at: [SX, ST + 0.015, SZ + 0.17] }),
        part.box([0.02, 0.03, 0.32], { at: [SX - 0.24, ST + 0.015, SZ] }),
        part.box([0.02, 0.03, 0.32], { at: [SX + 0.24, ST + 0.015, SZ] }),
      ],
    });
    const balls = ([['left ball', -0.1], ['right ball', 0.1]] as const).map(([name, dx]) =>
      r.ball({ name, at: [SX + dx, ST + R + 0.001, SZ], radius: R, mass: BALL, color: STEEL, carry: true, restitution: 0.05, linearDamping: 0.05 }));
    // Every ball in, and none of them run off into the overflow: each must end in a rocker's tray.
    const inTray = ({ ball }: { ball: BodyRef }): Check => (s) => {
      if (s.held() === ball.id) return false;
      const [px, py, pz] = s.position(ball.id);
      return pz > ZB && pz < ZG && HUBS.some(([x, y]) => px > x + TRAY[0] && px < x + TRAY[1] && py > y + TRAY_Y && py < y + TRAY_Y + 0.08);
    };
    r.goal(...balls.map((ball) => inTray({ ball })));
    // A lamp for each ball on the board under the top tray, the first lit while a ball is in a tray and the second
    // while both are: so a person sees that both balls are wanted, and in the trays.
    balls.forEach((_, lampIndex) => r.indicator({
      name: `lamp ${lampIndex + 1}`,
      at: [LAMPS[0] + lampIndex * LAMP_GAP, LAMPS[1], ZB + 0.004],
      facing: [0, 0, 1],
      radius: LAMP_RADIUS,
      shows: (s) => balls.filter((ball) => inTray({ ball })(s)).length > lampIndex,
    }));
  },
});
