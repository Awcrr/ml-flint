//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Stepped spreader: one crank pushes two crates apart along a bench, one twice as fast as the other.
//
// A bench along the back wall carries two channels, running left and right from a gearbox in the middle. The crank
// turns the shaft through a star wheel, and the shaft carries a stepped pinion: a big gear and a small gear. The upper
// rack runs over the big gear and out to the right; the lower rack runs under the small gear and out to the left. Each
// rack ends in a paddle that hangs down into its channel behind a crate, so a click spreads the crates, the right one
// 16 cm and the left one 8. The paddles only push: cranked back, they draw away and the crates stay where they were
// left. Each crate rides a rail notched at every step of its paddle, the notches marked on the channel's floor, and
// stands only in a notch, a quarter of a step ahead of the paddle that pushed it there. Each rail ends a notch past
// its outline, where the bench ends; a block pushed off the end drops into a bin. On the shelf lie three blocks, 16 cm
// square in section and 16, 32 and 48 cm long. Lengthwise each pushes by its length, the short one 16 cm any way
// round; crosswise the middle and long ones lie across the tops of the channel's walls and push 16 cm.
//
// The paddles move together and only push, so a crate cranked past its outline stays past it, and how far to crank
// must be settled first. A crate left short is made up by cranking back, packing the gap behind it, and cranking
// again: a paddle with nothing packed only comes back to its crate, while one with a block pushes the block and its
// crate on by the block's length. Every block pushes a whole number of 16 cm, and 16 cm is one notch on the right and
// two on the left, so how many notches each crate is short at a count of clicks decides the clicks and the blocks.
// The variants move the outlines, and the rails' ends with them:
//     v0  right 64 cm out (four notches), left 64 (eight). At four clicks the right crate is home and the left is
//         four of its notches, 32 cm, short: the middle block lengthwise behind it (or the short block and another
//         crosswise), and four clicks again.
//     v1  right 128 cm (eight notches), left 24 (three). The left crate is home at three clicks, and the right is then
//         80 cm short, more than the 48 cm gap behind it: the long block goes in, and three clicks take the right
//         crate to 96; then the middle block goes into the gap that opens behind the long one, and three clicks again
//         take it home. Every way packs twice (the others: the middle block first, at two clicks, then the long one
//         with it; or the long block first, then all three at two clicks): one packing, at any count, cannot bring
//         both crates home.
//     v2  right 96 cm (six notches), left 56 (seven). Six clicks bring the right crate home with the left one notch,
//         8 cm, short, and no block is 8 cm; seven send the right one past. Five leave each crate 16 cm short: the short
//         block behind the right crate and the long one crosswise behind the left, and five again. Other ways, by the
//         same packing: after six clicks, 16 cm behind the left crate at five, 32 at three or 48 at one; after four or
//         five, the long block behind the right crate and the middle one behind the left at three.
// These are all the ways of cranking and packing (each block lengthwise, crosswise or stood on end, behind either
// crate, taken out and put back any number of times), and every other leaves a crate at least
// a notch, 8 or 16 cm, off its outline, four times the outline's 2 cm or more.
//
// The shaft steps whole or not at all, so there is no position between notches to creep a crate to. The crank's two
// lugs turn between the star wheel's spokes with 19.5 degrees of play either way, and the shaft is held in a notch at
// every step. Turned past halfway, the shaft runs on to its next step by itself, in a sixth of a second; let go short
// of halfway, it falls back. The crank is a heavy handwheel worked gently (2 N m), so a click reversed the moment the
// shaft passes halfway, even five stops at once, cannot bring a lug back round against the shaft before it is in its
// next notch: both paddles have gone 0.988 of a step at the least, past the three quarters at which each crate crosses
// the middle of its notch, and the crates go on into their next notches together. Reversed short of halfway, the
// paddles have gone half a step at the most, and both crates fall back into the notches they stood in. However the
// clicks are timed, the crates end where whole clicks leave them, both a notch on or neither; when a lug does catch the
// shaft later and turns it back, the crates stay in the notches they reached.
//
// No variant's answer opens another, timed or not. The crates only go out, a notch at a time, and the outlines go out
// on the right as they come in on the left (64, 96 and 128 against 64, 56 and 24): whichever variant's outlines the
// crates have reached, each other variant's lie at least a notch behind one crate or the other.
//
// A player tells the variants apart by looking: the outlines stand on the rails' notches, the right one four, six or
// eight from the start and the left one eight, seven or three, and the rails end a notch past them. Or by trying, a
// click at a time from the start, which pushes neither crate past its outline until one is home: in v0 the right
// crate gets home first with the left four notches short, in v1 the left first, and in v2 the right with the left one
// notch short.
//
// The crates ride their rails on joints and are held in their notches with up to 60 N, so a block tipped off one or
// dropped beside it moves it under a millimetre, and a block set down slanted is turned straight, lengthwise or
// crosswise, by the push. The blocks are 4 mm short of their lengths, so they go into gaps of the same length, and a
// crate pushed up by them is drawn on into its notch. The crates and blocks slide on a greased bench and are damped.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const X0 = -0.45; // the shaft, left of the room's centre
const YB = 0.75; // the bench top, which is the channels' floor
const ZC = -1.95; // the channels' centre line
const ZS = -2.18; // the small gear and the lower rack
const ZG = -2.3; // the big gear and the upper rack
const STEP = Math.PI / 4; // one click of the crank, and one step of the shaft
const STEPS = 7; // the shaft's steps, from its start to its stop
const RB = 0.16 / STEP; // the big gear's pitch radius: 16 cm of rack a step
const RS = 0.08 / STEP; // the small gear's: 8 cm a step
const PITCH = (2 * Math.PI * RB) / 24; // 24 and 12 teeth: one pitch for both gears and both racks
const H = YB + 0.45; // the shaft
const YU = H + RB + 0.032; // the upper rack's bar, clear of the big gear's tips
const YL = H - RS - 0.026; // the lower rack's bar
const Z0 = -2.42, Z1 = -1.72, ZM = (Z0 + Z1) / 2; // the shaft's ends and middle
const ZW = Z1 - 0.012; // the star wheel's spokes, just inside the shaft's front end
const ZK = Z1 + 0.03; // the crank's hub, just in front of it
const R_IN = 0.05, R_OUT = 0.12; // the spokes run between these radii
const R_LUG = 0.09; // the crank's two lugs
const SPOKE = 0.004, LUGW = 0.004; // the spokes' and the lugs' thickness: a lug has 19.5 degrees of play either way
// Distances out from the shaft, along each channel.
const G = 0.3; // each paddle's face at the start
const CRATE = 0.25;
/** How far each crate stands ahead of its paddle when it sits in a notch the paddle has pushed it to. */
const LEAD = (side: Side) => (side > 0 ? 0.04 : 0.02);
const SC = (side: Side) => G + LEAD(side) + CRATE / 2; // each crate's centre at the start
const INNER = 0.29; // between the channel walls
const WALL = 0.03;
const PLATE: Vec3 = [0.03, 0.18, 0.23];
const PLATE_Y = YB + 0.03 + PLATE[1] / 2;
const U = 0.16; // the blocks are U square in section and one, two or three U long, each 4 mm short: U is a right notch
const SHORT = 0.004;
const W = U - SHORT; // their width and height
const SHELF_Y = 1.64;
const DAMP = 5;
const UPPER = 0;
const LOWER = 4;
const CRATES = 3;

type Side = 1 | -1; // right, left
/** A version of the room: where the outlines are, where the channels end, and the answer that follows. */
interface Variant {
  /** How far out the right and left outlines are from where their crates start (m): on notches. */
  out: [number, number];
  /** Where the right and left channels end, a notch past their outlines. */
  end: [number, number];
  /**
   * The answer, in passes: the crank turned back to its start, `open` clicks forward and back to make room behind
   * the crates, these blocks set down in the gaps, and the crank turned `clicks` forward.
   */
  passes: { open?: number; clicks: number; packs: Pack[] }[];
}
/** A block set down in the gap behind the crate on one side, against what is already there; lengthwise or crosswise. */
interface Pack { block: string; side: Side; crosswise?: boolean }
const LENGTH: Record<string, number> = { 'short block': U - SHORT, 'middle block': 2 * U - SHORT, 'long block': 3 * U - SHORT };
const VARIANTS: Variant[] = [
  { out: [0.64, 0.64], end: [0.8, 0.72], passes: [{ open: 4, clicks: 4, packs: [{ block: 'middle block', side: -1 }] }] },
  {
    out: [1.28, 0.24], end: [1.44, 0.32], passes: [
      { open: 3, clicks: 3, packs: [{ block: 'long block', side: 1 }] },
      { clicks: 3, packs: [{ block: 'middle block', side: 1 }] },
    ],
  },
  {
    out: [0.96, 0.56], end: [1.12, 0.64],
    passes: [{ open: 5, clicks: 5, packs: [{ block: 'short block', side: 1 }, { block: 'long block', side: -1, crosswise: true }] }],
  },
];
/** How far a paddle goes a click: the right one on the big gear's rack, the left on the small one's. */
const rate = (side: Side) => (side > 0 ? 0.16 : 0.08);

/**
 * The steps of a variant's answer. Each block goes into the gap behind its crate, against the crate or against the
 * blocks a paddle has already pushed up behind it.
 */
function answer(v: Variant): SolutionStep[] {
  const steps: SolutionStep[] = [];
  const sides: Side[] = [1, -1];
  const crate = { 1: 0, [-1]: 0 } as Record<Side, number>; // the notch each crate stands at, out from its start
  const packed = { 1: 0, [-1]: 0 } as Record<Side, number>; // the length of the blocks behind it
  let at = 0; // the crank's stop
  for (const { open, clicks, packs } of v.passes) {
    if (at > 0) steps.push({ click: 'crank', times: -at });
    if (open) steps.push({ click: 'crank', times: open }, { click: 'crank', times: -open });
    const reach = Math.max(open ?? 0, at);
    // Blocks pushed along before stand where the paddle left them, their back at its face; else the crate's back.
    const front = {} as Record<Side, number>;
    for (const side of sides) {
      crate[side] = Math.max(crate[side], rate(side) * reach);
      front[side] = packed[side] > 0 ? G + rate(side) * at : G + LEAD(side) + crate[side];
    }
    for (const { block, side, crosswise } of packs) {
      const along = crosswise ? W : LENGTH[block];
      front[side] -= along + 0.003;
      packed[side] += along;
      steps.push({ take: block }, { put: block, at: [X0 + side * (front[side] + along / 2), YB, ZC], ...(crosswise ? { yaw: 90 } : {}) });
    }
    // Cranked again, each paddle pushes its packing up to the crate, and the crate to the notch nearest.
    for (const side of sides) {
      const pushed = rate(side) * clicks + packed[side] - LEAD(side);
      crate[side] = Math.max(crate[side], Math.round(pushed / rate(side)) * rate(side));
    }
    steps.push({ click: 'crank', times: clicks });
    at = clicks;
  }
  return steps;
}

function teeth(x0: number, x1: number, y: number, h: number): PartDef[] {
  const out: PartDef[] = [];
  for (let k = Math.ceil(x0 / PITCH - 0.5); (k + 0.5) * PITCH < x1; k++) {
    out.push(part.box([PITCH / 2, h, 0.04], { at: [(k + 0.5) * PITCH, y, 0], visualOnly: true }));
  }
  return out;
}

function paddle(x: number, rackY: number, rackZ: number): PartDef[] {
  const z = ZC - rackZ, top = PLATE_Y + PLATE[1] / 2;
  return [
    part.box([0.03, 0.04, z + 0.02], { at: [x, 0, z / 2] }),
    part.box([0.03, rackY - top, 0.04], { at: [x, (top - rackY) / 2, z] }),
    part.box(PLATE, { at: [x, PLATE_Y - rackY, z] }),
  ];
}

export default defineRoom<Variant>({
  id: 'stepped-spreader',
  number: 25,
  title: 'Stepped spreader',
  group: 'Gears and cranks',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Push the left crate and the right crate onto their outlines.',
  notes: 'The crank turns the shaft through a star wheel a whole step at a time: turned past halfway, the shaft goes on to the next step; short of it, it falls back. The shaft carries a big gear and a small gear. The upper rack runs over the big gear and the lower rack under the small one, and each ends in a paddle that pushes its crate. Each crate rides a rail with a notch at every step of its paddle, and stops only in a notch. The blocks on the shelf fit the channels.',
  palette: 'workshop',
  size: [6, 3, 5],
  spawn: { at: [X0 + 0.55, 0.25], look: [X0, 0.98, -2.0] },
  variants: VARIANTS,
  solution: answer,
  build(r, v) {
    // Each channel ends where its crate, at the end of its rail, stands flush with the bench's end.
    const [ER, EL] = [SC(1) + v.end[0] + CRATE / 2, SC(-1) + v.end[1] + CRATE / 2];
    const parts: PartDef[] = [part.box([ER + EL, 0.05, 0.74], { at: [(ER - EL) / 2, YB - 0.025, -2.12] })];
    for (const x of [-EL + 0.05, ER - 0.05]) for (const z of [-2.44, -1.8]) {
      parts.push(part.box([0.06, YB - 0.05, 0.06], { at: [x, (YB - 0.05) / 2, z] }));
    }
    for (const [from, to] of [[0.18, ER], [-EL, -0.18]]) {
      for (const s of [-1, 1]) {
        parts.push(part.box([to - from, 0.06, WALL], { at: [(from + to) / 2, YB + 0.03, ZC + s * (INNER + WALL) / 2] }));
      }
    }
    // The rails, drawn on the channels' floors, with a mark at each notch and a stop at the end.
    for (const side of [1, -1] as Side[]) {
      const end = side > 0 ? v.end[0] : v.end[1], from = SC(side), to = SC(side) + end;
      parts.push(part.box([to - from, 0.004, 0.03], { at: [side * (from + to) / 2, YB + 0.002, ZC], visualOnly: true, color: '#5b4a3a' }));
      for (let k = 0; k * rate(side) <= end + 1e-6; k++) {
        parts.push(part.box([0.008, 0.005, 0.07], { at: [side * (from + k * rate(side)), YB + 0.0025, ZC], visualOnly: true, color: '#3d3128' }));
      }
      parts.push(part.box([0.02, 0.03, 0.05], { at: [side * (to + CRATE / 2 - 0.01), YB + 0.015, ZC], visualOnly: true, color: '#3d3128' }));
    }
    for (const z of [-2.42, -1.79]) {
      parts.push(part.box([0.08, H - YB + 0.05, 0.05], { at: [0, (YB + H + 0.05) / 2, z] }));
      parts.push(part.cylinder(0.045, 0.06, { at: [0, H, z], rot: [90, 0, 0], visualOnly: true }));
    }
    parts.push(part.box([0.04, YU + 0.08 - H, 0.04], { at: [0, (YU + 0.08 + H) / 2, -2.42], visualOnly: true }));
    parts.push(part.box([0.04, 0.04, 0.14], { at: [0, YU + 0.06, -2.36], visualOnly: true }));
    parts.push(part.cylinder(0.022, 0.05, { at: [0, YU + 0.042, ZG], rot: [90, 0, 0], visualOnly: true }));
    parts.push(part.box([0.04, YL - 0.042 - YB, 0.04], { at: [0, (YL - 0.042 + YB) / 2, ZS], visualOnly: true }));
    parts.push(part.cylinder(0.022, 0.05, { at: [0, YL - 0.042, ZS], rot: [90, 0, 0], visualOnly: true }));
    const bench = r.body({ name: 'bench', at: [X0, 0, 0], fixed: true, friction: 0, parts });

    // The shaft, with the gears and the star wheel: eight spokes, a step apart, between which the crank's lugs turn.
    const spokes: PartDef[] = Array.from({ length: 8 }, (_, k) => {
      const a = STEP / 2 + k * STEP, rm = (R_IN + R_OUT) / 2;
      return part.box([R_OUT - R_IN, SPOKE, 0.024], { at: [rm * trig.cos(a), rm * trig.sin(a), ZW - ZM], rot: [0, 0, (a * 180) / Math.PI] });
    });
    const shaft = r.body({
      name: 'shaft', at: [X0, H, ZM], mass: 2, role: 'worked',
      parts: [
        part.cylinder(0.025, Z1 - Z0, { rot: [90, 0, 0] }),
        part.cylinder(0.06, 0.05, { at: [0, 0, ZG - ZM], rot: [90, 0, 0] }),
        part.cylinder(0.045, 0.05, { at: [0, 0, ZS - ZM], rot: [90, 0, 0], color: LOWER }),
        part.gear(RB, 0.04, 24, { at: [0, 0, ZG - ZM], rot: [90, 0, 0], color: UPPER, visualOnly: true }),
        part.gear(RS, 0.04, 12, { at: [0, 0, ZS - ZM], rot: [90, 0, 0], color: LOWER, visualOnly: true }),
        part.cylinder(R_OUT + 0.01, 0.006, { at: [0, 0, ZW - ZM - 0.016], rot: [90, 0, 0], visualOnly: true }),
        ...spokes,
      ],
    });
    // Forward is clockwise as the player sees it: the top of the big gear runs right, the bottom of the small one left.
    const index = r.hinge(bench, shaft, {
      at: [X0, H, ZM], axis: [0, 0, -1], limits: [0, STEPS * STEP],
      notches: { at: Array.from({ length: STEPS + 1 }, (_, k) => k * STEP), hold: 1 },
      stiffness: 60, damping: 1,
    });
    // The crank: a heavy handwheel on a hub at the shaft's end, its two lugs reaching back between spokes.
    const crankBody = r.body({
      name: 'handwheel', at: [X0, H, ZK], mass: 16, role: 'worked',
      parts: [
        part.cylinder(0.03, 0.05, { rot: [90, 0, 0] }),
        part.cylinder(0.12, 0.02, { at: [0, 0, 0.035], rot: [90, 0, 0] }),
        part.box([2 * (R_LUG + 0.006), 0.024, 0.014], { at: [0, 0, -0.018] }),
        part.box([0.024, LUGW, 0.04], { at: [R_LUG, 0, ZW - ZK + 0.006] }),
        part.box([0.024, LUGW, 0.04], { at: [-R_LUG, 0, ZW - ZK + 0.006] }),
      ],
    });
    r.hinge(bench, crankBody, {
      at: [X0, H, ZK], axis: [0, 0, -1], stops: Array.from({ length: 8 }, (_, k) => k * STEP), wrap: true, start: 0,
      stiffness: 300, damping: 100, maxForce: 2,
      handle: { name: 'crank', at: [0, 0, 0.05], normal: [0, 0, 1] },
    });

    // The racks, teeth towards their gears, long enough to stay in mesh over all the shaft's steps.
    const upper = r.body({
      name: 'upper rack', at: [X0, YU, ZG], mass: 3, role: 'worked', color: UPPER, friction: 0,
      parts: [
        part.box([G - 0.015 + 1.25, 0.04, 0.04], { at: [(G - 0.015 - 1.25) / 2, 0, 0] }),
        ...teeth(-1.25, G - 0.03, -0.02 - (0.06 * RB + 0.012) / 2, 0.06 * RB + 0.012),
        ...paddle(G - 0.015, YU, ZG),
      ],
    });
    const lower = r.body({
      name: 'lower rack', at: [X0, YL, ZS], mass: 2, role: 'worked', color: LOWER, friction: 0,
      parts: [
        part.box([0.7 + G - 0.015, 0.04, 0.04], { at: [(0.7 - G + 0.015) / 2, 0, 0] }),
        ...teeth(-G + 0.03, 0.7, 0.02 + (0.06 * RS + 0.006) / 2, 0.06 * RS + 0.006),
        ...paddle(-G + 0.015, YL, ZS),
      ],
    });
    const follow = { stiffness: 40000, damping: 1200, maxForce: 250 };
    const right = r.slide(bench, upper, { at: [X0, YU, ZG], axis: [1, 0, 0], limits: [-0.01, STEPS * 0.16 + 0.02], ...follow });
    const left = r.slide(bench, lower, { at: [X0, YL, ZS], axis: [-1, 0, 0], limits: [-0.01, STEPS * 0.08 + 0.02], ...follow });
    r.couple(index, right, RB);
    r.couple(index, left, RS);

    // The crates, each on a rail along its channel, with a catch that drops into a notch at each step of its paddle.
    const crate = (name: string, side: Side) => {
      const crateX = X0 + side * SC(side), end = side > 0 ? v.end[0] : v.end[1], step = rate(side);
      const box = r.box({
        name, at: [crateX, YB + CRATE / 2 + 0.001, ZC], size: [CRATE, CRATE, CRATE], mass: 6, color: CRATES,
        friction: 0, linearDamping: DAMP, angularDamping: DAMP,
      });
      r.slide(bench, box, {
        at: [crateX, YB + CRATE / 2 + 0.001, ZC], axis: [side, 0, 0], limits: [0, end],
        notches: { at: Array.from({ length: Math.round(end / step) + 1 }, (_, k) => k * step), hold: 60 },
        stiffness: 4000, damping: 400,
      });
      return box;
    };
    const rightCrate = crate('right crate', 1);
    const leftCrate = crate('left crate', -1);

    // A bin on the floor beyond each end of the bench, for a block pushed off it.
    const bin = (x: number) => {
      const w = 0.56, d = 0.62, h = 0.32, t = 0.03;
      r.body({
        at: [x, 0, ZC], fixed: true, color: '#9c8a70',
        parts: [
          part.box([w, 0.03, d], { at: [0, 0.015, 0] }),
          part.box([t, h, d], { at: [-(w - t) / 2, h / 2, 0] }),
          part.box([t, h, d], { at: [(w - t) / 2, h / 2, 0] }),
          part.box([w, h, t], { at: [0, h / 2, -(d - t) / 2] }),
          part.box([w, h, t], { at: [0, h / 2, (d - t) / 2] }),
        ],
      });
    };
    bin(X0 + ER + 0.32);
    bin(X0 - EL - 0.32);

    r.body({
      at: [X0, SHELF_Y, -2.37], fixed: true,
      parts: [
        part.box([1.2, 0.03, 0.26], { at: [0, -0.015, 0] }),
        part.box([0.03, 0.16, 0.03], { at: [-0.52, -0.11, -0.11] }),
        part.box([0.03, 0.16, 0.03], { at: [0.52, -0.11, -0.11] }),
      ],
    });
    const block = (name: string, x: number, mass: number) => r.box({
      name, at: [X0 + x, SHELF_Y + W / 2 + 0.001, -2.37], size: [LENGTH[name], W, W], mass, carry: true,
      friction: 0, linearDamping: DAMP, angularDamping: DAMP,
    });
    block('short block', -0.45, 1.5);
    block('middle block', -0.2, 2);
    block('long block', 0.27, 2.5);

    r.goal(
      r.outline(rightCrate, { at: [X0 + SC(1) + v.out[0], YB + CRATE / 2 + 0.001, ZC], horizontal: 0.02, angle: 1 }),
      r.outline(leftCrate, { at: [X0 - SC(-1) - v.out[1], YB + CRATE / 2 + 0.001, ZC], horizontal: 0.02, angle: 1 }),
    );
  },
});
