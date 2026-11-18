//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ball clock: get the gold ball into the cup at the bottom of a ball clock whose racks pass on only the ball
// that tips them.
//
// The clock stands behind glass against the back wall. In front of it an open trough holds a line of balls,
// the gold one first and four grey behind it, running to a pocket at the foot of a lift wheel, where a grey
// already waits. One click of the crank turns the wheel once round: its paddle sweeps the ball in the pocket
// up the track, over the top and onto the feed rail into the clock, and the next ball in the line rolls into
// the pocket. In the clock the ball runs onto rack 1, then rack 2, then down to the cup. Each rack is a tray
// sloping down to a closed end, pivoted along its back edge, with a counterweight behind the pivot that holds
// it level under two balls but not three. A ball that comes rolls to the closed end and waits, until the tray
// holds two. A third one tips the tray forward: the floor is cut back at the open end, where the third ball
// lies, so it drops off first, into the chute that runs on to the next rack; the two waiting balls drop off
// the deep part of the floor into the chute back to the trough, and the empty tray swings back. Each rack
// starts with one grey on it. The cup holds one ball: any that come later wait in the channel behind it.
//
// So a rack passes on only the ball that tips it, and the balls already on it go back. The gold has to arrive
// when every rack is full, as the one ball that tips them all: it must be the fifth ball lifted. Cranked up
// in the order the line has it, it is second: it tips rack 1, which the pocket's grey has just filled, and
// parks on rack 2 until a grey tips it back out, and that grey takes the cup. Swapped into the pocket and
// sent first, it waits on rack 1 until the next ball tips it back to the trough. Set down at the back of the
// line it is sixth, and the fifth, a grey, takes the cup. The line has to be reordered: the gold set down at the back of the
// trough, the last grey, now in front of it, lifted out and set down behind it, and five turns of the crank.
//
// How it is built. A tray hinged along its length counts balls by weight whatever their order and speed:
// every ball on it pulls with the same arm about the pivot, so two hold and three tip, and a ball rolling or
// striking along the tray adds no turn. The counterweight is part of the tray's own body (welded on, it let
// the tray tip under two). The lift is a paddle on a hub sweeping a fixed track: an outer rail carries the
// ball up the lower half, and two strips with the paddle's slot between them carry it over the top and run
// on as the feed, until the paddle's circle has dropped away below them. The trough's spur comes in square to
// the wheel, so the line presses the pocket's ball against the track's back lip and never along the track.
// The wheel turns slowly, so balls reach the clock seconds apart and each rack has tipped and swung back
// before the next one comes, however fast the crank is worked. The cup sits under rack 2's return chute, so
// nothing set down from above reaches it.

import { defineRoom, part, volume, type BodyRef, type Builder } from '../core/builder.ts';
import { add, deg, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const R = 0.04; // ball radius
const BALL = 0.4; // ball mass

// The case against the back wall.
const BOARD = -2.92; // the back board's face
// A rack: a tray pivoted along its back edge. Local frame: x along the tray (+x the open end), y up, z forward.
const L = 0.36; // tray length
const SLOPE = 4; // degrees down to the closed end
const LEAN = 5; // degrees the tray leans back, so balls lie against its back wall
const W0 = 0.035; // the back wall's face, in front of the pivot
const FL = -0.01; // the floor's top
const DEEP = 0.065; // the floor in front of the balls, where the waiting balls lie
const SHALLOW = 0.022; // the floor in front of the balls at the open end
const CW_Z = -0.09; // the counterweight's centre, behind the pivot
const TIP = 30; // degrees a tray tips forward, to its stop
const HOLD = 2.5; // the counterweight holds this many balls' worth: two hold, three tip
const RX = -0.55; // the racks' centre along x
const XC = RX - L / 2; // closed end
const XDIV = XC + 4 * R; // the floor steps back here, between the second and third ball
const RACK_ROT: Vec3 = [-LEAN, 0, SLOPE];
const rackQ = quatFromEuler(RACK_ROT);
const rackPoint = (hinge: Vec3, p: Vec3): Vec3 => add(hinge, rotate(rackQ, p));
const BALL_ARM = rotate(rackQ, [0, FL + R, W0 + R])[2]; // a waiting ball's centre in front of the pivot
// The chutes under each tray, below its tipped front edge.
const CH_DROP = 0.13; // chute floor below the pivot at the step
const CH_FRONT = 0.21; // chute's front wall face, in front of the pivot
const CH_SLOPE = 5; // degrees, falling away from the step both ways
const CH_BALL_Z = CH_FRONT - R - 0.004; // where a ball rolls along a chute, against its front wall (tilted 3 degrees)

const Z_H1 = BOARD + 0.14; // rack 1's pivot
const Z_H2 = Z_H1 + CH_BALL_Z - BALL_ARM; // rack 2's balls run on the line of rack 1's chute
const GLASS = Z_H2 + CH_FRONT + 0.025; // the pane's back face
const CASE_X0 = -0.97, CASE_X1 = -0.11, CASE_Y0 = 0.86, CASE_Y1 = 1.74;

// The lift: a paddle wheel beside the case, its track just behind the pane's plane.
const WX = 0.46; // wheel centre
const WY = 1.2;
const RB = 0.44; // the ball's path
const ZW = GLASS - 0.03; // the track's plane
const OUTER = RB + R + 0.004; // the outer rail's face
const STRIP = 0.0125; // the strips' centres either side of the plane
const STRIP_R = RB - Math.sqrt(R * R - STRIP * STRIP) - 0.004; // the strips' top
const PADDLE_TIP = RB + R - 0.01;
const REST = -20; // the paddle's rest, degrees from the bottom (counterclockwise is +)
const TURNS = 40;
// The trough, in front of the pane.
const ZT = GLASS + 0.084; // the line of balls
const POCKET_Y = WY - OUTER; // the outer rail's face under the pocket
const TROUGH_X0 = CASE_X0 - 0.05; // upper end, past the return outlet
const TROUGH_DROP = 0.06; // the trough falls this much to the corner
// The feed: the strips run on straight from the top of the wheel, falling 4 degrees, until the paddle's circle
// has dropped away below them; then a plain rail runs back into the case to rack 1's entry, falling FEED_SLOPE.
const FEED0: Vec3 = [WX, WY + STRIP_R, ZW];
const SLOT = 0.34;
const FEED1: Vec3 = [WX - SLOT * trig.cos(deg(4)), WY + STRIP_R - SLOT * trig.sin(deg(4)), ZW];
const FEED_SLOPE = 4.5;
const ENTRY_END: Vec3 = [L / 2 + 0.13, FL, W0 + R + 0.01]; // where the feed joins rack 1's entry run, tray frame
const Y_H1 = (() => {
  const off = rotate(rackQ, ENTRY_END);
  const d = trig.hypot(FEED1[0] - (RX + off[0]), FEED1[2] - (Z_H1 + off[2]));
  return FEED1[1] - d * trig.tan(deg(FEED_SLOPE)) - off[1];
})();
const Y_H2 = Y_H1 - 0.27;

const wood = '#7b5a43', trim = '#5e4433', brass = '#c9a64a', rail = '#a49d94', steel = '#8d97a3', grey = '#b9b4ab';

/** Polar point about the wheel's centre: angle in degrees from straight down, counterclockwise as seen from the front. */
const polar = (r: number, a: number, z = ZW): Vec3 => [WX + r * trig.sin(deg(a)), WY - r * trig.cos(deg(a)), z];

/** Boxes round an arc about the wheel's axis, each `t` thick outward from radius `r`, spanning z0..z1. */
function arc(r: number, t: number, a0: number, a1: number, n: number, z0: number, z1: number, o: { color?: string; tilt?: (a: number) => number } = {}): PartDef[] {
  const out: PartDef[] = [];
  const step = (a1 - a0) / n;
  for (let i = 0; i < n; i++) {
    const a = a0 + (i + 0.5) * step;
    const len = 2 * r * trig.tan(deg(Math.abs(step)) / 2) + 0.002;
    out.push(part.box([len, t, z1 - z0], { at: polar(r + t / 2, a, (z0 + z1) / 2), rot: [o.tilt?.(a) ?? 0, 0, a], color: o.color }));
  }
  return out;
}

/** A box whose top face's centre line runs from a to b, `w` wide across, `t` thick below. */
function slab(a: Vec3, b: Vec3, w: number, t: number, o: { color?: string; up?: number; side?: number; visualOnly?: boolean; roll?: number } = {}): PartDef {
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const yaw = trig.atan2(-d[2], d[0]);
  const pitch = trig.atan2(d[1], trig.hypot(d[0], d[2]));
  const q = quatFromEuler([0, (yaw * 180) / Math.PI, (pitch * 180) / Math.PI]);
  const len = trig.hypot(...d);
  const up = o.up ?? -t / 2; // centre's offset along the slab's up from the centre line
  const mid = add(scaleV(add(a, b), 0.5), add(scaleV(rotate(q, [0, 1, 0]), up), scaleV(rotate(q, [0, 0, 1]), o.side ?? 0)));
  return part.box([len, t, w], { at: mid, rot: [o.roll ?? 0, (yaw * 180) / Math.PI, (pitch * 180) / Math.PI], color: o.color, visualOnly: o.visualOnly });
}
const scaleV = (v: Vec3, s: number): Vec3 => [v[0] * s, v[1] * s, v[2] * s];

/** A run of rail: floor from a to b, a wall each side (hl left and hr right of the direction of travel, 0 for none). */
function run(a: Vec3, b: Vec3, o: { inner?: number; hl?: number; hr?: number; color?: string } = {}): PartDef[] {
  const inner = o.inner ?? 2 * R + 0.012, t = 0.012;
  const out = [slab(a, b, inner + 2 * t, t, { color: o.color })];
  for (const [side, h] of [[-1, o.hl ?? 0.03], [1, o.hr ?? 0.03]] as [number, number][]) {
    if (h > 0) out.push(slab(a, b, t, h, { up: h / 2, side: side * (inner + t) / 2, color: o.color }));
  }
  return out;
}

const T = 0.012; // plate thickness

/** A box in a rack's frame (fixed parts that must line up with the tray: its entry runs). */
const rackBox = (hinge: Vec3, size: Vec3, at: Vec3, color = rail): PartDef =>
  part.box(size, { at: rackPoint(hinge, at), rot: RACK_ROT, color });

/** The run onto a tray's open end, in the tray's own plane, from just past its end to `len` beyond. */
function entryRun(hinge: Vec3, len: number, o: { endWall?: boolean } = {}): PartDef[] {
  const u0 = L / 2 + 0.008, u1 = L / 2 + len, um = (u0 + u1) / 2, w = 2 * R + 0.02;
  const out = [
    rackBox(hinge, [u1 - u0, T, w], [um, FL - T / 2, W0 + w / 2]),
    rackBox(hinge, [u1 - u0, 0.07, T], [um, FL + 0.035 - T, W0 - T / 2]),
    rackBox(hinge, [u1 - u0, 0.03, T], [um, FL + 0.015 - T, W0 + w + T / 2]),
  ];
  if (o.endWall) out.push(rackBox(hinge, [T, 0.09, w + 2 * T], [u1 + T / 2, FL + 0.045 - T, W0 + w / 2]));
  return out;
}

/** One rack: the tray (with its counterweight) on its pin, and the two chutes under its front edge. */
function rack(r: Builder, name: string, hinge: Vec3, frame: PartDef[], bEnd: number): BodyRef {
  const [hx, hy, hz] = hinge;
  const xc = XC - RX, xd = XDIV - RX; // along the tray, from its centre
  const ball = W0 + R; // a waiting ball's centre, across the tray
  const parts: PartDef[] = [
    // The floor: deep where the waiting balls lie, cut back at the open end.
    part.box([xd - xc + T, T, DEEP + R], { at: [(xc - T + xd) / 2, FL - T / 2, W0 + (DEEP + R) / 2] }),
    part.box([L / 2 - xd, T, SHALLOW + R], { at: [(xd + L / 2) / 2, FL - T / 2, W0 + (SHALLOW + R) / 2] }),
    // The back wall, and the closed end.
    part.box([L + T, 0.07, T], { at: [-T / 2, FL + 0.035 - T, W0 - T / 2] }),
    part.box([T, 0.05, 2 * R + 0.02], { at: [xc - T / 2, FL + 0.025 - T, ball + 0.01] }),
    // A web joining the back wall to the counterweight, round the pin.
    part.box([L - 0.04, 0.03, W0 - T - CW_Z - 0.03], { at: [0, 0, (W0 - T + CW_Z + 0.03) / 2] }),
  ];
  // The counterweight behind the pin, sized so the tray holds HOLD balls' worth. The tray's own parts and the
  // weight share one density, so the volumes set the balance.
  const cw = part.box([L - 0.04, 0.06, 0.06], { at: [0, 0, CW_Z], color: '#4d4a46' });
  const all = [...parts, cw];
  let vz = 0, vol = 0;
  for (const p of all) { vz += volume(p.shape) * rotate(rackQ, p.at)[2]; vol += volume(p.shape); }
  const density = -(HOLD * BALL * BALL_ARM) / vz;
  all.push(part.cylinder(0.009, L + 0.07, { rot: [0, 0, 90], color: brass, visualOnly: true }));
  const tray = r.body({ name, at: hinge, rot: RACK_ROT, mass: density * vol, role: 'worked', color: '#c98b4e', friction: 0.3, parts: all });
  r.hinge(r.room, tray, { at: hinge, axis: [1, 0, 0], limits: [0, deg(TIP)], friction: 0.25 });
  // Brackets from the back board to the pin's ends.
  for (const x of [hx - L / 2 - 0.045, hx + L / 2 + 0.045]) {
    frame.push(part.box([0.025, 0.05, hz - BOARD + 0.015], { at: [x, hy, (BOARD + hz) / 2], color: trim }));
  }

  // The chutes under the front edge: floors falling away from the step both ways, tilted 3 degrees toward
  // the front wall; a divider at the step. A ball off the deep floor runs left, one off the cut-back floor right.
  const y0 = hy - CH_DROP, zb = hz + 0.05, zf = hz + CH_FRONT, fall = trig.tan(deg(CH_SLOPE));
  const chute = (x1: number) => {
    const lo = Math.min(XDIV, x1), hi = Math.max(XDIV, x1), mid = y0 - ((hi - lo) / 2) * fall;
    const pitch = x1 > XDIV ? -CH_SLOPE : CH_SLOPE;
    frame.push(part.box([hi - lo, T, zf - zb], { at: [(lo + hi) / 2, mid - T / 2, (zb + zf) / 2], rot: [3, 0, pitch], color: steel }));
    frame.push(part.box([hi - lo, 0.06, T], { at: [(lo + hi) / 2, mid + 0.018, zf + T / 2], rot: [0, 0, pitch], clear: true }));
    frame.push(part.box([hi - lo, 0.022, T], { at: [(lo + hi) / 2, mid, zb - T / 2], rot: [0, 0, pitch], color: steel }));
  };
  chute(XA_END);
  chute(bEnd);
  frame.push(part.box([0.008, 0.034, zf - zb], { at: [XDIV, y0 + 0.012, (zb + zf) / 2], color: rail }));
  return tray;
}

const XA_END = CASE_X0 + 0.16; // the deep floors' chutes end over the return shaft
const XB1_END = RX + L / 2 + 0.09; // rack 1's on-chute ends over rack 2's entry run
const CUP_X = RX + L / 2 + 0.13; // where rack 2's on-chute drops its ball
const CUP_END = XA_END + T; // the cup's far wall, the return shaft's side: rack 2's return chute runs over the cup
const Z_C2 = Z_H2 + CH_BALL_Z; // the line balls run along in rack 2's chutes, and the cup

export default defineRoom({
  id: 'ball-clock',
  number: 119,
  title: 'Ball clock',
  group: 'Rolling balls',
  abilities: ['combined-mechanisms', 'planning', 'quantitative-reasoning'],
  goal: 'Get the gold ball into the cup at the bottom of the glass cabinet.',
  notes: 'One click of the crank turns the lift wheel once round, sweeping the ball in the pocket up into the cabinet; the next ball in the trough rolls into the pocket. Each rack holds two balls; a third tips it over. The cup holds one ball. Any ball in the trough can be lifted out and set back.',
  palette: 'twilight',
  size: [7, 3.2, 6],
  spawn: { at: [-0.05, -0.95], look: [-0.05, 1.1, -2.6] },
  solution: [
    { take: 'gold ball' },
    { put: 'gold ball', at: [TROUGH_X0 + 0.06, POCKET_Y + 0.018 + TROUGH_DROP, ZT] },
    { take: 'grey ball 5' },
    { put: 'grey ball 5', at: [TROUGH_X0 + 0.06, POCKET_Y + 0.018 + TROUGH_DROP, ZT] },
    { click: 'crank', times: 5 },
  ],
  build(r) {
    const frame: PartDef[] = [];
    const hinge1: Vec3 = [RX, Y_H1, Z_H1];
    const hinge2: Vec3 = [RX, Y_H2, Z_H2];
    rack(r, 'rack 1', hinge1, frame, XB1_END);
    rack(r, 'rack 2', hinge2, frame, CUP_X - 0.04);
    frame.push(...entryRun(hinge1, 0.15));
    frame.push(...entryRun(hinge2, 0.2, { endWall: true }));

    // The cup: rack 2's on-chute drops its ball into a channel along the foot of the case, which runs left into
    // a brass cup one ball long. The first ball to come down sits in the cup; any later ones wait
    // behind it in the channel.
    const cw = 2 * R + 0.012, chY0 = CASE_Y0 + 0.03, chFall = trig.tan(deg(3));
    const chX1 = CUP_X + 0.07; // the channel's right end, under the drop
    const chY = (x: number) => chY0 + (x - CUP_END) * chFall;
    frame.push(slab([CUP_END - T, chY(CUP_END - T), Z_C2], [chX1, chY(chX1), Z_C2], cw + 2 * T, T, { color: rail }));
    frame.push(slab([CUP_END + 2 * R + 0.01, chY(CUP_END + 2 * R + 0.01), Z_C2], [chX1, chY(chX1), Z_C2], T, 0.035, { up: 0.0175, side: -(cw + T) / 2, color: rail }));
    frame.push(slab([CUP_END + 2 * R + 0.01, chY(CUP_END + 2 * R + 0.01), Z_C2], [chX1, chY(chX1), Z_C2], T, 0.03, { up: 0.015, side: (cw + T) / 2, color: rail }));
    frame.push(part.box([T, 0.16, cw + 2 * T], { at: [chX1 + T / 2, chY(chX1) + 0.08, Z_C2], color: rail }));
    frame.push(part.box([0.16, 0.12, T], { at: [chX1 - 0.08, chY(chX1) + 0.06, Z_C2 - cw / 2 - T / 2], color: rail }));
    frame.push(part.box([0.16, 0.12, T], { at: [chX1 - 0.08, chY(chX1) + 0.06, Z_C2 + cw / 2 + T / 2], clear: true }));
    // The cup itself, at the channel's left end.
    const cupY = chY(CUP_END + R);
    frame.push(
      part.box([T, 0.1, cw + 2 * T], { at: [CUP_END - T / 2, cupY + 0.04, Z_C2], color: brass }),
      part.box([2 * R + 0.01 + T, 0.1, T], { at: [CUP_END + R + 0.005 - T / 2, cupY + 0.04, Z_C2 - cw / 2 - T / 2], color: brass }),
      part.box([2 * R + 0.01 + T, 0.03, T], { at: [CUP_END + R + 0.005 - T / 2, cupY + 0.005, Z_C2 + cw / 2 + T / 2], color: brass }),
      part.box([T, 0.1, T], { at: [CUP_END + 2 * R + 0.01, cupY + 0.04, Z_C2 - cw / 2 - T / 2], color: brass }),
      part.box([2 * R + 0.01, T, cw], { at: [CUP_END + R + 0.005, cupY - T / 2 + 0.0005, Z_C2], rot: [0, 0, 3], color: brass }),
    );

    // The return shaft at the left: both deep-floor chutes drop into it, and its floor runs out through the pane.
    const sx0 = CASE_X0 + T, sx1 = XA_END, sz0 = Z_H1 + 0.04, outY = CASE_Y0 + 0.03;
    const backY = outY + (GLASS - sz0) * trig.tan(deg(14));
    // Its floor funnels the balls into a channel one ball wide along the left wall, so they leave in single file.
    const cx1 = sx0 + 2 * R + 0.02;
    frame.push(slab([(sx0 + cx1) / 2, backY, sz0], [(sx0 + cx1) / 2, outY, GLASS + 0.016], cx1 - sx0, T, { color: rail }));
    const fy = (z: number) => outY + (GLASS - z) * trig.tan(deg(14));
    const rise = (sx1 - cx1) * trig.tan(deg(20));
    const funnel: Vec3[] = [];
    for (const [x, dy] of [[cx1, 0], [sx1, rise]]) for (const z of [sz0, GLASS]) for (const d of [0, -T]) funnel.push([x, fy(z) + dy + d, z]);
    frame.push(part.hull(funnel, { color: rail }));
    frame.push(part.box([T, Y_H2 - CH_DROP - 0.04 - CASE_Y0, GLASS - sz0], { at: [sx1 + T / 2, (Y_H2 - CH_DROP - 0.04 + CASE_Y0) / 2, (sz0 + GLASS) / 2], color: trim }));
    frame.push(part.box([sx1 - sx0, Y_H1 - CASE_Y0, T], { at: [(sx0 + sx1) / 2, (Y_H1 + CASE_Y0) / 2, sz0 - T / 2], color: trim }));

    // The case: back board, sides, floor, lid; the pane in front, with the return's outlet at its foot.
    const cx = (CASE_X0 + CASE_X1) / 2, cwid = CASE_X1 - CASE_X0, cdep = GLASS - BOARD;
    frame.push(
      part.box([cwid + 0.1, CASE_Y1 - CASE_Y0 + 0.1, 0.05], { at: [cx, (CASE_Y0 + CASE_Y1) / 2, BOARD - 0.025], color: wood }),
      part.box([cwid, T, cdep], { at: [cx, CASE_Y0 - T / 2, BOARD + cdep / 2], color: trim }),
      part.box([cwid + 0.1, 0.03, cdep + 0.04], { at: [cx, CASE_Y1 + 0.015, BOARD + cdep / 2 + 0.01], color: trim }),
      part.box([0.03, CASE_Y1 - CASE_Y0, cdep + 0.02], { at: [CASE_X0 - 0.015, (CASE_Y0 + CASE_Y1) / 2, BOARD + cdep / 2 + 0.01], color: trim }),
    );
    // The right side, with a hole where the feed comes in.
    const e1 = rackPoint(hinge1, ENTRY_END), f = (CASE_X1 + 0.015 - FEED1[0]) / (e1[0] - FEED1[0]);
    const hy = FEED1[1] + f * (e1[1] - FEED1[1]), hz = FEED1[2] + f * (e1[2] - FEED1[2]);
    const [h0, h1, k0, k1] = [hy - 0.03, hy + 0.11, hz - 0.085, hz + 0.085];
    const za = BOARD, zc = GLASS + 0.01, xs = CASE_X1 + 0.015;
    frame.push(
      part.box([0.03, h0 - CASE_Y0, zc - za], { at: [xs, (CASE_Y0 + h0) / 2, (za + zc) / 2], color: trim }),
      part.box([0.03, CASE_Y1 - h1, zc - za], { at: [xs, (h1 + CASE_Y1) / 2, (za + zc) / 2], color: trim }),
      part.box([0.03, h1 - h0, k0 - za], { at: [xs, (h0 + h1) / 2, (za + k0) / 2], color: trim }),
      part.box([0.03, h1 - h0, zc - k1], { at: [xs, (h0 + h1) / 2, (k1 + zc) / 2], color: trim }),
    );
    // A stand under the case.
    frame.push(part.box([cwid - 0.1, CASE_Y0 - T, 0.3], { at: [cx, (CASE_Y0 - T) / 2, BOARD + 0.16], color: trim }));
    r.body({ name: 'clock frame', at: [0, 0, 0], fixed: true, friction: 0.3, parts: frame });

    const hx0 = sx0 + 2 * R + 0.02 + T, holeTop = outY + 0.1;
    r.body({
      name: 'pane', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [
        part.box([CASE_X1 - hx0, CASE_Y1 - CASE_Y0, 0.01], { at: [(hx0 + CASE_X1) / 2, (CASE_Y0 + CASE_Y1) / 2, GLASS + 0.005], clear: true }),
        part.box([hx0 - CASE_X0, CASE_Y1 - holeTop, 0.01], { at: [(CASE_X0 + hx0) / 2, (holeTop + CASE_Y1) / 2, GLASS + 0.005], clear: true }),
      ],
    });

    // The lift. The track: an outer rail up the lower right quarter with a lip each side (none in front of the
    // pocket, where the trough's spur comes in), then two strips over the top that run on as the feed.
    const track: PartDef[] = [];
    const lz0 = ZW - R - 0.008, lz1 = ZW + R + 0.008;
    // Round the pocket the rail leans back a little, so a ball coming in off the spur settles against the back lip,
    // square in the paddle's path.
    track.push(...arc(OUTER, T, -35, 105, 14, lz0, lz1, { color: rail, tilt: (a) => (a < 30 ? -6 : 0) }));
    track.push(...arc(OUTER - 0.03, 0.03 + T, -35, 105, 14, lz0 - T, lz0, { color: rail }));
    track.push(...arc(OUTER - 0.03, 0.03 + T, -35, -9, 3, lz1, lz1 + T, { color: rail }));
    track.push(...arc(OUTER - 0.03, 0.03 + T, 9, 105, 10, lz1, lz1 + T, { color: rail }));
    for (const s of [-1, 1]) track.push(...arc(STRIP_R - 0.008, 0.008, 78, 180, 12, ZW + s * STRIP - 0.004, ZW + s * STRIP + 0.004, { color: rail }));
    track.push(...arc(STRIP_R - 0.02, 0.06, 78, 180, 12, lz0 - T, lz0, { color: rail }));
    track.push(...arc(STRIP_R - 0.02, 0.06, 78, 180, 12, lz1, lz1 + T, { color: rail }));
    // The strips run on straight, with lips, until the paddle's circle is below them.
    for (const s of [-1, 1]) {
      track.push(slab(FEED0, FEED1, 0.008, 0.008, { side: s * STRIP, color: rail }));
      track.push(slab(FEED0, FEED1, T, 0.05, { up: 0.015, side: s * (R + 0.008 + T / 2), color: rail }));
    }
    // Then a plain rail back into the case, onto rack 1's entry run.
    track.push(...run([FEED1[0], FEED1[1] - 0.003, FEED1[2]], rackPoint(hinge1, ENTRY_END), { color: rail, hl: 0.04, hr: 0.04 }));
    // A round backboard behind the wheel, and a post carrying the axle.
    track.push(part.cylinder(0.5, 0.02, { at: [WX, WY, lz0 - T - 0.03], rot: [90, 0, 0], color: wood }));
    track.push(part.box([0.08, WY - 0.02, 0.06], { at: [WX, (WY - 0.02) / 2, lz0 - T - 0.07], color: trim }));
    track.push(part.box([0.5, 0.06, 0.3], { at: [WX, 0.03, lz0 - T - 0.07], color: trim }));
    track.push(part.cylinder(0.02, 0.08, { at: [WX, WY, lz0 - T - 0.0], rot: [90, 0, 0], color: brass, visualOnly: true }));

    // The trough: falling gently from its upper end under the return to a corner in front of the wheel, where a
    // short spur turns straight back into the pocket at the foot of the track.
    const zf = ZT + R + 0.006, zb = ZT - R - 0.006, side = R + 0.006 + T / 2;
    const xl = WX - side + T / 2, xr = WX + side - T / 2; // the spur's inner faces
    const spurEnd = POCKET_Y + (R + 0.008) * trig.tan(deg(6)) + 0.002; // the rail's front edge, leaning back
    const spurTop = spurEnd + (ZT - lz1) * trig.tan(deg(6));
    const troughY = (x: number) => spurTop + (xl - x) * (TROUGH_DROP / (xl - TROUGH_X0));
    const tA: Vec3 = [TROUGH_X0 - T, troughY(TROUGH_X0 - T), ZT];
    const tEnd = (x: number): Vec3 => [x, troughY(x), ZT];
    // The trough's floor leans back a little, so the line runs along its back wall and turns into the spur cleanly.
    const trough: PartDef[] = [];
    trough.push(slab(tA, tEnd(xl), zf - zb + 2 * T, T, { color: rail, roll: -3 }));
    trough.push(slab(tA, tEnd(xl - T), T, 0.035, { up: 0.0175, side: -side, color: rail }));
    trough.push(slab(tA, tEnd(xr + T), T, 0.035, { up: 0.0175, side, color: rail }));
    trough.push(part.box([T, 0.05, zf - zb + 2 * T], { at: [TROUGH_X0 - T / 2, troughY(TROUGH_X0) + 0.015, ZT], color: rail }));
    // A glass guard round the upper end, which catches the balls dropping out of the return.
    const bsX = XA_END + 0.06, gy = troughY(TROUGH_X0) + 0.1;
    trough.push(part.box([bsX - TROUGH_X0 + T, 0.12, T], { at: [(TROUGH_X0 - T + bsX) / 2, gy, zf + T / 2], clear: true }));
    trough.push(part.box([T, 0.12, zf - zb], { at: [TROUGH_X0 - T / 2, gy, ZT], clear: true }));
    // The spur: the corner and its floor fall straight back into the pocket, between two walls that stop short
    // of the wheel's track.
    trough.push(slab([WX, spurTop, zf + T], [WX, spurEnd, lz1], xr - xl + 2 * T, T, { color: rail }));
    trough.push(part.box([T, 0.04, zb - lz1 - T], { at: [xl - T / 2, spurTop + 0.012, (zb + lz1 + T) / 2], color: rail }));
    trough.push(part.box([T, 0.04, zf + T - lz1 - T], { at: [xr + T / 2, spurTop + 0.012, (zf + T + lz1 + T) / 2], color: rail }));
    // Legs under the trough.
    for (const x of [TROUGH_X0 + 0.05, (TROUGH_X0 + WX) / 2, WX]) {
      track.push(part.box([0.04, troughY(x) - T, 0.04], { at: [x, (troughY(x) - T) / 2, ZT], color: trim }));
    }
    r.body({ name: 'lift frame', at: [0, 0, 0], fixed: true, friction: 0.3, parts: track });
    r.body({ name: 'trough', at: [0, 0, 0], fixed: true, friction: 0.05, parts: trough });

    // The wheel: a hub and one paddle, balanced by a weight opposite; one click turns it once round.
    const paddleLen = PADDLE_TIP - 0.05, pr = (PADDLE_TIP + 0.05) / 2;
    const cwLen = 0.12, cwr = 0.05 + cwLen / 2;
    const cwArea = (paddleLen * 0.022 * 0.012 * pr) / (cwLen * cwr);
    const along = (a: number, rr: number): Vec3 => [rr * trig.sin(deg(a)), -rr * trig.cos(deg(a)), 0];
    const wheel = r.body({
      name: 'wheel', at: [WX, WY, ZW], mass: 1.2, role: 'worked', friction: 0.05,
      parts: [
        part.cylinder(0.07, 0.05, { rot: [90, 0, 0] }),
        part.box([0.022, paddleLen, 0.012], { at: along(REST, pr), rot: [0, 0, REST] }),
        part.box([Math.sqrt(cwArea), cwLen, Math.sqrt(cwArea)], { at: along(REST + 180, cwr), rot: [0, 0, REST], color: '#4d4a46' }),
      ],
    });
    r.hinge(r.room, wheel, {
      at: [WX, WY, ZW], axis: [0, 0, 1], stops: Array.from({ length: TURNS + 1 }, (_, i) => i * 2 * Math.PI),
      stiffness: 120, damping: 190, maxForce: 12,
      handle: { name: 'crank', at: [0, 0, 0.025], normal: [0, 0, 1] },
    });
    r.seat({ name: 'pocket', at: [WX, POCKET_Y + R + 0.002, ZW], radius: 0.1 });

    // The balls: one grey waiting on each rack.
    const onRack = (hinge: Vec3) => rackPoint(hinge, [XC - RX + R + 0.002, FL + R + 0.002, W0 + R + 0.002]);
    r.ball({ name: 'grey ball 6', at: onRack(hinge1), radius: R, mass: BALL, carry: true, color: grey });
    r.ball({ name: 'grey ball 7', at: onRack(hinge2), radius: R, mass: BALL, carry: true, color: grey });
    // A grey waits in the pocket; the gold is first in the line, then four greys.
    const spurY = POCKET_Y + 0.007 + (ZT - (ZW + R + 0.008)) * trig.tan(deg(6));
    r.ball({ name: 'grey ball 1', at: [WX, POCKET_Y + R + 0.004, ZW - 0.006], radius: R, mass: BALL, carry: true, color: grey });
    const gold = r.ball({ name: 'gold ball', at: [WX, POCKET_Y + R + 0.012, ZW + 2 * R], radius: R, mass: BALL, carry: true, color: brass });
    for (let i = 2; i <= 5; i++) {
      const x = WX - 0.07 - 0.085 * (i - 2);
      r.ball({ name: `grey ball ${i}`, at: [x, spurY + (WX - x) * (TROUGH_DROP / (WX - TROUGH_X0)) + R + 0.006, ZT - 0.004], radius: R, mass: BALL, carry: true, color: grey });
    }
    const cup = r.zone({ name: 'cup', at: [CUP_END + R + 0.005, cupY + R, Z_C2], size: [2 * R, 0.05, cw], look: 'paint' });
    r.goal(cup.holds(gold));
  },
});
