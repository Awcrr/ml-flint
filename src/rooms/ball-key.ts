//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Rocker and flap: a red ball has to reach the goal cup, past a gate that only the weight of two balls will open.
//
// The whole track hangs on a board behind a pane of glass, so the balls can only be worked through it. Three
// balls, one red and two blue, wait in a row at the top of a sloping channel against the pins of a rocker:
// tipping it drops the front pins and lowers the back ones between the first ball and the second, so each tip
// lets one ball through and holds the rest, like a clock's escapement. The ball falls onto a flap that tips it
// into the left or the right run. The left run ends in a deep cup on the long arm of a seesaw; a post on the
// same arm stands up through the right run as its gate, and a counterweight on the short arm holds it up. One
// ball in the cup does not outweigh the counterweight, which wins by half a ball; two outweigh it by half a ball,
// drop the gate below the floor and keep it there, so the right run lies open to the goal cup at its end. A ball
// sent down the right run while the gate stands waits against it, and rolls on into the goal cup when it drops.
//
// The gate needs two balls' weight, so both blue balls have to be spent as keys and the red one sent right, in
// the order the rocker lets them out. Where the red ball waits in the row changes between variants, and with it
// which way the flap must send each ball (it starts tipped right):
//     v0  red second                                blue left; red right, to wait at the gate; blue left
//     v1  red in front                              red right, to wait at the gate; blue left; blue left
//     v2  red last                                  blue left; blue left; red right, through the open gate
// Letting the first ball out straight away is still the trap in v0 and v2: that blue ball waits at the gate, and
// the gate then drops only with the red ball in the cup, letting the blue one roll on into the goal cup in its
// place. In v1 it is the right start, but a blue ball let out after it with the flap still right waits behind
// the red one, and with one ball left for the cup the gate never drops.
//
// With three balls and two needed in the cup, only the one ball left out of the cup can ever pass the gate, and
// the door opens only if that ball is the red one. The balls weigh the same and differ only in colour, so any
// play moves them exactly alike in every variant: it opens at most the one variant whose red ball it sends right
// with both others left. So no variant's answer opens another or lies on the way to one, and no fixed way of
// working the flap and rocker opens more than one. A player tells the variants apart by looking at the row
// behind the glass; and one ball in the cup, leaving the gate standing, shows that it takes two.
//
// The pins and the gate are pairs of thin prongs that run beside the channel's floor strip, near its walls.
// A ball meets them on its flanks, so they slide between two touching balls without ever pressing on either.
// The counterweight is 9.7 kg, iron for its size. One ball dropping into the cup dips the gate 3 cm of its 9.5
// (4 cm at most in hurried play), so its prongs still stand 4 cm over the floor, where a waiting ball's flanks
// reach down only to 2 cm. The cup holds two balls, side by side or the second on the first against its far
// wall, and a third on top.
//
// Played with the goal hidden. The goal cup is painted, but the balls are alike but for colour, and paint alone would
// not show that the red one must be the one in it: in v0 and v2 the first ball let out with the flap as it starts, a
// blue, waits at the gate and ends in the goal cup, which looks like success. So the goal cup is trimmed in the red
// ball's red along the glass, from its floor up both walls, as Dumbwaiter and cups trims its cups. Every variant has
// the same trim, and where the red ball waits in the row shows already.

import { defineRoom, part, volume } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { deg } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const R = 0.04; // ball radius
const BALL = 0.4; // ball mass

// The board's face, the channel depth between it and the pane, and the pane.
const Z0 = -2.62;
const D = 0.09;
const ZC = Z0 + D / 2; // the channel's centre line
const ZP = Z0 + D; // the pane's back face
const ZF = ZP + 0.012; // the pane's front face
const HW = D / 2; // channel half-depth
// Prongs: pairs near the channel walls, clear of the floor strip that the balls roll on.
const PZ0 = 0.034, PZ1 = 0.042;
const STRIP = 0.026; // the floor strip's half-depth

// The queue: a channel sloping down to the right. (XF, YF) is the floor's top under the front pins.
const QS = deg(6);
const XF = -0.18, YF = 1.76;
const q = (u: number, v: number): [number, number] => [XF + u * trig.cos(QS) + v * trig.sin(QS), YF - u * trig.sin(QS) + v * trig.cos(QS)];
const Q_END = 0.035; // where the queue floor stops and the ball drops
const Q_BACK = -0.29; // where the queue floor starts, behind the third ball
const PITCH = 2 * R + 0.001; // ball centres along the queue
const FRONT = 0, BACK = -0.0745; // the pins' centres along the queue
const ARM = 0.3; // back pins to the rocker's pivot
const UP = BACK - ARM, VP = 0.045; // the rocker's pivot
const TIP = 0.26; // the rocker's swing, radians

// The flap, and the two runs from under it, falling 3 degrees each way to their cups.
const FX = -0.04, FY = 1.51;
const FLAP_TILT = 15;
const RS = deg(3);
const PEAK = FY - 0.05; // the floor's top under the flap
const RUN = 0.62;
const XL = FX - RUN, XR = FX + RUN; // the runs' ends
const Y_END = PEAK - RUN * trig.tan(RS);
const runY = (x: number) => PEAK - Math.abs(x - FX) * trig.tan(RS);
const GX = 0.26; // the gate
const YG = runY(GX);

// The seesaw: a beam under the whole track, pivoted near its right end.
const CUP_W = 0.175;
const CUP_FLOOR = Y_END - 0.17; // top of the seesaw cup's floor
const YB = CUP_FLOOR - 0.04; // the beam's centre line, and the pivot
const PX = 0.99;
const GATE_DROP = 0.095;
const KEYS = 2; // balls the cup must hold to drop the gate
const SWING = GATE_DROP / (PX - GX); // radians
const CW_X = PX + 0.24; // the counterweight

const GOAL_FLOOR = Y_END - 0.14;

/** A box whose top face runs from (x0, y0) to (x1, y1), `t` thick, between z0 and z1 (from the channel's centre). */
function strip(x0: number, y0: number, x1: number, y1: number, t: number, z0: number, z1: number, o: { color?: string; visualOnly?: boolean } = {}): PartDef {
  const len = trig.hypot(x1 - x0, y1 - y0), a = trig.atan2(y1 - y0, x1 - x0);
  return part.box([len, t, z1 - z0], {
    at: [(x0 + x1) / 2 + (trig.sin(a) * t) / 2, (y0 + y1) / 2 - (trig.cos(a) * t) / 2, ZC + (z0 + z1) / 2],
    rot: [0, 0, (a * 180) / Math.PI], ...o,
  });
}

/** An upright box from (x0, y0) to (x1, y1), across the whole channel unless z is given. */
function block(x0: number, x1: number, y0: number, y1: number, z: [number, number] = [-HW, HW], o: { color?: string; visualOnly?: boolean; clear?: boolean } = {}): PartDef {
  return part.box([x1 - x0, y1 - y0, z[1] - z[0]], { at: [(x0 + x1) / 2, (y0 + y1) / 2, ZC + (z[0] + z[1]) / 2], ...o });
}

const RED = '#d8343f', BLUE = '#3d6fd0';
const TRIM = 0.012; // the goal cup's trim along the glass

/** A piece of the goal cup, upright across the channel: green, with its front against the glass in the red ball's red. */
function goalCup({ left, right, bottom, top }: { left: number; right: number; bottom: number; top: number }): PartDef[] {
  return [
    block(left, right, bottom, top, [-HW, HW - TRIM], { color: '#4fa86a' }),
    block(left, right, bottom, top, [HW - TRIM, HW], { color: RED }),
  ];
}

/** A run's floor: a solid strip down the middle for the balls, and side strips drawn either side, cut for prongs. */
function floor(x0: number, x1: number, cuts: [number, number][] = []): PartDef[] {
  const out = [strip(x0, runY(x0), x1, runY(x1), 0.02, -STRIP, STRIP)];
  const edges = [x0, ...cuts.flat(), x1].sort((a, b) => a - b);
  for (let i = 0; i + 1 < edges.length; i += 2) {
    const [a, b] = [edges[i], edges[i + 1]];
    for (const s of [-1, 1]) out.push(strip(a, runY(a) - 0.002, b, runY(b) - 0.002, 0.018, s > 0 ? STRIP : -HW, s > 0 ? HW : -STRIP, { visualOnly: true }));
  }
  return out;
}

/** Moment (volume times x) and volume of a body's solid parts, with the body turned by `rot` about z. */
function balance(parts: PartDef[], rot = 0): { moment: number; vol: number } {
  let moment = 0, vol = 0;
  for (const p of parts.filter((p) => !p.visualOnly)) {
    const v = volume(p.shape);
    moment += v * (p.at[0] * trig.cos(rot) - p.at[1] * trig.sin(rot));
    vol += v;
  }
  return { moment, vol };
}

// Where the red ball waits in the row, counting from the front (0): second; in front; last.
const VARIANTS = [{ redPlace: 1 }, { redPlace: 0 }, { redPlace: 2 }] as const;

const shaft = (len: number): PartDef => part.cylinder(0.012, len, { at: [0, 0, len / 2], rot: [90, 0, 0], visualOnly: true, color: '#5b4a3c' });

export default defineRoom({
  id: 'ball-key',
  number: 53,
  title: 'Rocker and flap',
  group: 'Rolling balls',
  abilities: ['combined-mechanisms', 'planning'],
  goal: 'Get the red ball into the goal cup.',
  notes: 'The balls run behind glass. Each tip of the rocker lets one ball past its pins; the flap sends a ball down the left run or the right one. The cup, the long beam and the gate post are one piece on a pivot, with a counterweight on its short end.',
  palette: 'orchard',
  size: [6.4, 3, 5.4],
  spawn: { at: [0.15, -0.8], look: [0.15, 1.44, Z0] },
  variants: VARIANTS,
  // Each ball as the rocker lets it out: a blue one left into the seesaw cup, the red one right. The flap starts
  // right, and the rocker goes back to take the next ball before each release but the first.
  solution: ({ redPlace }) => {
    const routes = [0, 1, 2].map((place) => (place === redPlace ? 'right' : 'left'));
    let flapAt = 'right';
    return routes.flatMap((route, place): SolutionStep[] => {
      const flap: SolutionStep[] = route === flapAt ? [] : [{ click: 'flap', times: route === 'left' ? 1 : -1 }];
      flapAt = route;
      const reload: SolutionStep[] = place > 0 ? [{ click: 'rocker', times: -1 }] : [];
      return [...flap, ...reload, { click: 'rocker', times: 1 }];
    });
  },
  build(r, v) {
    const qStrip = (u0: number, u1: number, z0: number, z1: number, visualOnly = false) => {
      const [a, b] = [q(u0, -0.002 * Number(visualOnly)), q(u1, -0.002 * Number(visualOnly))];
      return strip(a[0], a[1], b[0], b[1], visualOnly ? 0.018 : 0.02, z0, z1, { visualOnly });
    };
    const wood = '#9b7653', trim = '#7d5c40';

    // The board, its trim, and the pane over everything.
    const [bx0, bx1, by0, by1] = [XL - CUP_W - 0.16, PX + 0.42, 0.86, 2.08];
    const [mx, my] = [(bx0 + bx1) / 2, (by0 + by1) / 2];
    const frame: PartDef[] = [
      part.box([bx1 - bx0, by1 - by0, 0.06], { at: [mx, my, Z0 - 0.03], color: wood }),
      block(bx0, bx1, by1 - 0.06, by1, [-HW, HW + 0.03], { color: trim }),
      block(bx0, bx1, by0, by0 + 0.06, [-HW, HW + 0.03], { color: trim }),
      block(bx0, bx0 + 0.06, by0, by1, [-HW, HW + 0.03], { color: trim }),
      block(bx1 - 0.06, bx1, by0, by1, [-HW, HW + 0.03], { color: trim }),
      part.box([bx1 - bx0 - 0.12, by1 - by0 - 0.12, ZF - ZP], { at: [mx, my, (ZP + ZF) / 2], clear: true }),

      // The queue: a floor strip, cut beside the front pins, and an end wall.
      qStrip(Q_BACK, Q_END, -STRIP, STRIP),
      ...[-1, 1].flatMap((s) => [
        qStrip(Q_BACK, FRONT - 0.014, s > 0 ? STRIP : -HW, s > 0 ? HW : -STRIP, true),
        qStrip(FRONT + 0.014, Q_END, s > 0 ? STRIP : -HW, s > 0 ? HW : -STRIP, true),
      ]),
      (() => { const [x, y] = q(Q_BACK - 0.01, 0.045); return part.box([0.02, 0.13, D], { at: [x, y, ZC], rot: [0, 0, -6] }); })(),

      // A backstop beyond the drop, so a ball leaving the queue always lands on the flap. It stands well above the
      // flap, so a ball the flap lifts is never pinched under it.
      block(XF + 0.135, XF + 0.155, FY + 0.15, YF + 0.06),

      // The runs: one floor, peaked under the flap, falling to the seesaw cup on the left and the goal cup on the
      // right. The gate's prongs come up through the right run's side strips.
      ...floor(XL, FX),
      ...floor(FX, XR, [[GX - 0.05, GX + 0.015]]),

      // The goal cup at the end of the right run, its far wall standing up to catch the ball, trimmed along the glass
      // in the red ball's colour.
      ...goalCup({ left: XR + 0.005, right: XR + 0.02, bottom: GOAL_FLOOR - 0.02, top: Y_END - 0.05 }),
      ...goalCup({ left: XR + 0.005, right: XR + CUP_W + 0.02, bottom: GOAL_FLOOR - 0.02, top: GOAL_FLOOR }),
      ...goalCup({ left: XR + CUP_W + 0.005, right: XR + CUP_W + 0.02, bottom: GOAL_FLOOR - 0.02, top: Y_END + 0.1 }),

      // Pins in the board for the three pivots.
      part.cylinder(0.022, 0.03, { at: [q(UP, VP)[0], q(UP, VP)[1], Z0 + 0.015], rot: [90, 0, 0], color: '#5b4a3c', visualOnly: true }),
      part.cylinder(0.022, 0.03, { at: [FX, FY, Z0 + 0.015], rot: [90, 0, 0], color: '#5b4a3c', visualOnly: true }),
      part.cylinder(0.03, 0.03, { at: [PX, YB, Z0 + 0.015], rot: [90, 0, 0], color: '#5b4a3c', visualOnly: true }),
    ];
    const board = r.body({ name: 'board', at: [0, 0, 0], fixed: true, friction: 0.3, parts: frame });
    // Two glints on the pane, up in an empty corner, so it reads as glass.
    r.body({
      name: 'glints', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [[0.62, 1.86, 0.05, 0.36], [0.75, 1.84, 0.025, 0.26]].map(([x, y, w, l]) =>
        part.box([w, l, 0.002], { at: [x, y, ZF + 0.002], rot: [0, 0, -40], visualOnly: true })),
    });

    // The rocker: a fork reaching along the queue from a pivot behind its end, one arm over the balls and one
    // under the floor. The back pins hang from the upper arm; the front pins stand up from the lower one. Tipped
    // down, the front pins sink below the floor and the back pins come down between the two balls.
    const [rx, ry] = q(UP, VP);
    // The fork is built turned a quarter turn further, so that its crank's arm stands up from the pivot instead of
    // lying over the fork: along the queue is the body's -y, across it the body's x.
    const rbox = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number): PartDef =>
      part.box([v1 - v0, u1 - u0, z1 - z0], { at: [(v0 + v1) / 2 - VP, UP - (u0 + u1) / 2, (z0 + z1) / 2] });
    const pz = (s: number): [number, number] => (s > 0 ? [PZ0, PZ1] : [-PZ1, -PZ0]);
    const rockerParts: PartDef[] = [
      rbox(UP - 0.016, UP + 0.016, -0.065, 0.195, -0.015, 0.015),
      rbox(UP, BACK, 0.17, 0.195, -0.015, 0.015),
      rbox(BACK - 0.01, BACK + 0.01, 0.165, 0.195, -PZ1, PZ1),
      rbox(UP, FRONT, -0.065, -0.04, -0.015, 0.015),
      rbox(FRONT - 0.012, FRONT + 0.012, -0.068, -0.04, -PZ1, PZ1),
      ...[-1, 1].flatMap((s) => [
        rbox(BACK - 0.005, BACK + 0.005, 0.085, 0.167, ...pz(s)),
        rbox(FRONT - 0.007, FRONT + 0.007, -0.042, 0.09, ...pz(s)),
      ]),
      part.cylinder(0.03, 0.06, { rot: [90, 0, 0] }),
      rbox(UP - 0.12, UP - 0.016, VP - 0.0125, VP + 0.0125, -0.015, 0.015),
    ];
    // A weight on the tail puts the fork's centre of mass on its pivot: off to one side, the motor never quite
    // holds it still.
    const tail = 0.15, rb = balance(rockerParts, Math.PI / 2 - QS);
    const side = Math.sqrt(rb.moment / (tail * trig.cos(QS)) / 0.07);
    rockerParts.push(part.box([side, side, 0.07], { at: [0, tail, 0], color: '#55504a' }));
    rockerParts.push(shaft(ZF + 0.012 - ZC));
    const rocker = r.body({ name: 'rocker', at: [rx, ry, ZC], rot: [0, 0, 84], mass: 0.6, role: 'worked', parts: rockerParts });
    r.hinge(board, rocker, {
      at: [rx, ry, ZC], axis: [0, 0, 1], stops: [0, -TIP], stiffness: 600, damping: 60, maxForce: 3,
      handle: { name: 'rocker', at: [0, 0, ZF + 0.012 - ZC], normal: [0, 0, 1] },
    });

    // The flap, pivoted at its middle under the drop. It starts tipped to the right.
    const flap = r.body({
      name: 'flap', at: [FX, FY, ZC], rot: [0, 0, 90 - FLAP_TILT], mass: 0.25, role: 'worked',
      parts: [part.box([0.02, 0.24, 0.08]), part.cylinder(0.02, 0.012, { at: [0, 0, 0.046], rot: [90, 0, 0], visualOnly: true }), shaft(ZF + 0.012 - ZC)],
    });
    r.hinge(board, flap, {
      at: [FX, FY, ZC], axis: [0, 0, 1], stops: [0, deg(2 * FLAP_TILT)], stiffness: 300, damping: 80, maxForce: 6,
      handle: { name: 'flap', at: [0, 0, ZF + 0.012 - ZC], normal: [0, 0, 1] },
    });

    // The seesaw: the cup on the far end of the long arm, the gate post standing on it under the right run, and
    // the counterweight on the short arm. Weighted to rest with the gate up, against its lower stop.
    const sx = (x: number) => x - PX, sy = (y: number) => y - YB;
    const sbox = (x0: number, x1: number, y0: number, y1: number, z0 = -0.04, z1 = 0.04): PartDef =>
      part.box([x1 - x0, y1 - y0, z1 - z0], { at: [(sx(x0) + sx(x1)) / 2, (sy(y0) + sy(y1)) / 2, (z0 + z1) / 2] });
    const c0 = XL - CUP_W - 0.02, c1 = XL - 0.005; // the cup's outer walls
    const seesawParts: PartDef[] = [
      sbox(c0, CW_X + 0.06, YB - 0.02, YB + 0.02, -0.03, 0.03),
      // The cup: a floor, a low near wall under the run's end, and a tall far wall that catches the ball.
      sbox(c0, c1, CUP_FLOOR - 0.02, CUP_FLOOR, -0.044, 0.044),
      sbox(c1 - 0.015, c1, CUP_FLOOR - 0.02, Y_END - 0.05, -0.044, 0.044),
      sbox(c0, c0 + 0.015, CUP_FLOOR - 0.02, Y_END + 0.1, -0.044, 0.044),
      // The gate post, splitting into two prongs that stand up beside the run's floor strip.
      sbox(GX - 0.012, GX + 0.012, YB + 0.02, YG - 0.04, -0.044, 0.044),
      ...[-1, 1].map((s) => sbox(GX - 0.007, GX + 0.007, YG - 0.042, YG + 0.08, s > 0 ? PZ0 : -PZ1, s > 0 ? PZ1 : -PZ0)),
      part.cylinder(0.04, 0.08, { rot: [90, 0, 0] }),
    ];
    const SEESAW_MASS = 1.5;
    const sb = balance(seesawParts);
    const cupX = (c0 + c1) / 2 - PX;
    const lean = (KEYS - 0.5) * BALL * -cupX; // kg m the counterweight wins by: one ball and a half
    const cwMass = (lean - (SEESAW_MASS * sb.moment) / sb.vol) / (CW_X - PX);
    const seesaw = r.body({ name: 'seesaw', at: [PX, YB, ZC], mass: SEESAW_MASS, color: '#e9b84a', parts: seesawParts });
    r.hinge(board, seesaw, { at: [PX, YB, ZC], axis: [0, 0, 1], limits: [0, SWING], friction: 3 });
    const cw = r.box({ name: 'counterweight', at: [CW_X, YB - 0.1, ZC], size: [0.14, 0.16, 0.06], mass: cwMass, color: '#55504a' });
    r.weld(seesaw, cw);

    // The three balls in a row, the front one against the pins: the red one in the variant's place, blue ones in the
    // other two.
    const blueNames = ['blue ball 1', 'blue ball 2'];
    const balls = [0, 1, 2].map((place) => {
      const [x, y] = q(FRONT - 0.0285 - place * PITCH, R + 0.001);
      const isRed = place === v.redPlace;
      return r.ball({
        name: isRed ? 'red ball' : blueNames.shift()!, at: [x, y, ZC], radius: R, mass: BALL,
        color: isRed ? RED : BLUE, linearDamping: 0.15,
      });
    });

    const goal = r.zone({ name: 'goal cup', at: [XR + 0.02 + CUP_W / 2, GOAL_FLOOR + 0.06, ZC], size: [CUP_W - 0.01, 0.12, D] });
    r.goal(goal.holds(balls[v.redPlace]));
  },
});
