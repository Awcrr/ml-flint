//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gatehouse winch: one crank, three jobs, and a worm that holds what it lifts.
//
// A low wall runs across the room with a gateway in it, closed by a 30 kg portcullis that slides in grooves in the
// gatehouse posts. It hangs from two chains, one at each top corner, which run up under the gatehouse beam to a
// winch beside the gateway. A 60 kg sledge carrying a dressed stone stands before the gateway; its rope runs out
// through the bars and straight on, beyond the wall, to a capstan by the far wall. The sledge's outline is beyond
// the gateway, against a buffer.
//
// The winch has one crank at waist height. It turns a square shaft, and the selector lever slides a pinion along
// the shaft into mesh with one of three gears, one at each of its stops, front, middle and back. In v0 (the
// variants are below) they stand in this order:
// - front (yellow): the big gear above the shaft, whose drum winds the left chain: 15 cm a click;
// - middle (blue): a small gear to the right, on the worm's shaft; the worm turns a wheel under it, and the drum
//   beside the wheel winds the right chain: 1.9 cm a click;
// - back (green): the gear below the shaft, whose line shaft runs back through the wall and turns a cross shaft
//   along the far wall through a pair of mitre gears, and the capstan through another: 16 cm of rope a click.
// A gear the pinion has left turns freely. So the yellow drum, left, runs back under the portcullis's weight, and
// the portcullis drops until the right chain holds it. The worm's wheel never turns its worm, so the right chain
// stays where the worm left it.
//
// Crux: raised the fast way, on the left chain, the portcullis drops shut as soon as the selector leaves the
// yellow gear's stop (from 75 cm to the sill), and the right chain hangs slack under the beam all the while it is
// up. Raised through the worm it stays up when the selector goes on to the capstan, and the sledge is hauled under
// it. The stone's top is 44 cm up and the bars' feet are 1 cm up when shut: 22 clicks of the worm (41 cm) stop the
// stone at the bars, 23 (43 cm) let it through, and the solution gives 26 (49 cm); then 19 clicks of the capstan
// bring the sledge in, and the solution gives 21. The trap: crank it up fast, slide the selector on to the
// capstan, and haul the sledge against the bars, its middle 2.1 m short of its outline. A worm that holds also
// catches the portcullis when it drops from the left chain onto the right (4 mm of give after a 63 cm fall), so
// raising it by the worm and then fast only lets it fall back to the worm's height.
//
// Variants: the three gears change places along the shaft, and the trains behind them do not. Each gear stands at
// its stop beside the shaft, above, to the right or below it as in v0, and its shaft runs back from there to its
// drum, its worm or the wall, so every rate and margin above, and the trap, are the same in each. Front, middle and
// back, and the answer:
//   v0  yellow, blue, green   selector 1 on, crank 26 (the worm), selector 1 on, crank 21 (the capstan)
//   v1  yellow, green, blue   selector 2 on, crank 26 (the worm), selector 1 back, crank 21
//   v2  green, yellow, blue   selector 2 on, crank 26 (the worm), selector 2 back past the yellow gear, crank 21
// The capstan stands at a different stop in each, and the selector visits the worm and the capstan in a different
// order: middle then back, back then middle, back then front. In each the yellow gear comes before the worm along
// the shaft from where the pinion starts, so whoever cranks where the pinion stands and goes on from there meets
// the fast lift, and sees it drop, before the worm: in v1 cranking where the pinion starts and then one stop on is
// the trap itself; in v0 the portcullis drops onto the worm; in v2 the pinion starts on the capstan, the yellow
// gear next. Only these three orders put the yellow gear before the worm, so the worm stands at the back in both
// v1 and v2, which differ in where the capstan is. Played on another variant, a solution's 26 clicks go into the
// yellow gear, which lifts the portcullis fast and drops it as the selector leaves, into the green, which hauls
// the sledge against the bars, or
// (v1's and v2's on each other) into the worm; and its 21 then go into the worm or the yellow gear, never the
// capstan with the portcullis held up. So the sledge ends at the bars, 2.07 m short of its outline, or where it
// stood, 3.00 m short. The notes name the three gears and not their stops. A player tells the variants apart by
// looking: which gear the pinion stands beside at each stop, the blue one with the worm on its shaft and the green
// one with its line shaft running back through the wall; at the start the pinion is beside the yellow gear in v0
// and v1 and the green in v2, and the next stop on has the blue gear in v0 and the green in v1. Or by trying,
// cheaply: one click of the crank at a stop lifts the portcullis 15 cm or 1.6 cm, or draws the sledge 13 cm toward
// the bars, and none of it costs anything: a click back lowers the portcullis again, and a sledge hauled to the
// bars first is no loss, since raised by the worm the bars slide up its stone's face and the haul goes on.
//
// How it is built. With the worm wheel and the spur wheel on one drum's shaft, a worm that holds its wheel would
// hold the drum however it was turned, and the spur train could never let it fall. So each has its own drum and
// chain, and a chain only pulls: whichever drum has wound in less hangs slack, drawn sagging. The capstan stands
// in line with the gateway, so its rope runs straight; the drive reaches it by two pairs of mitre gears. The
// yellow drum's bearing is stiff enough (friction 3) that a dropped portcullis leaves only 4 cm of its chain run
// out past the sill. The bars are solid to their iron shoes, so the stone meets a flat face and never wedges the
// portcullis up (but over the last centimetre). Each shoe is round underneath, as deep as its bar: with square
// feet, a portcullis dropped from the left chain would come down on the top edge of whatever was pressed against
// the bars, the skids, the deck or the stone, and rest there, and the capstan would then haul the sledge through
// under it with the worm only 15 cm up. A round shoe meets such an edge side-on and slides past it.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

// --- The winch: the crank's shaft along z at XC, YC; the pinion's three stops along it.
const XC = -1.2, YC = 0.95;
const ZK = 1.58; // the crank, in front of the winch's front bearing
const Z1 = 1.15, Z2 = 0.9, Z3 = 0.65; // the pinion's stops: front, middle, back
const STOP_Z = [Z1, Z2, Z3];
const STEP = Math.PI / 2; // a click of the crank
const BACK = 200, AHEAD = 400; // fifty turns back, a hundred on: the crank never runs out
const RP = 0.12, NP = 24; // the pinion: teeth 3.1 cm apart round every spur gear
const RA = 0.18, NA = 36; // the big yellow gear
const RB = 0.06, NB = 12; // the small blue gear on the worm's shaft
const RC = 0.12, NC = 24; // the green gear on the line shaft
const YA = YC + RP + RA;
const XB = XC + RP + RB;
const YCC = YC - RP - RC;
const ZD = 0.36; // the drums and the worm, behind the stops
// The yellow drum: the big gear turns two thirds of the crank's turn; 15 cm a click.
const RD1 = 0.15 / (STEP * (RP / RA));
// The worm: two starts, under it a wheel of 30 teeth. A click turns the worm half a turn and the wheel a 30th of a
// turn; the blue drum beside it takes in 1.9 cm of chain.
const RW = 0.03, NW = 30, PW = 0.04, STARTS = 2;
const RWH = (NW * PW) / (2 * Math.PI);
const YWH = YC - RW - RWH;
const RD2 = 0.09;
const XD2 = XB + 0.12; // the blue drum, right of the wheel

// --- The wall, the gateway and the portcullis.
const ROOM_X = 3.5;
const WALL_H = 1.0, WALL_T = 0.3;
const GX = 0.6, GW = 1.1; // the gateway's middle and clear width
const POST = 0.2, POST_D = 0.3, POST_H = 2.36;
const BEAM_Y = 2.36; // the beam's underside
const PW_ = 1.2, PH = 1.2, P0 = 0.01; // the portcullis: width (into the posts' grooves), height, bottom
const LIFT = 0.82;
const PORT_MASS = 30;
const EYE_Y = P0 + PH + 0.05;
const EYE_DX = 0.5;
const CHAIN_Y = BEAM_Y - 0.06; // the chains' runs under the beam
const XP3 = -1.75; // the third post, holding the beam over the winch
// The capstan, beyond the gateway by the far wall. The line shaft turns a cross shaft along the far wall through one
// pair of mitre gears, and the cross shaft turns the capstan through another.
const ZX = -2.9; // the cross shaft, and the capstan's middle
const RBV = 0.08, HBV = 0.03;
const RCAP = 0.1; // where the rope lies on the capstan: 16 cm a click
const XCAP = GX + RCAP; // the rope runs straight back from the capstan's side through the middle of the gateway

// --- The sledge and its rope.
const SLEDGE_MASS = 60;
const SL = 1.0, SW = 0.76; // length, width
const SZ = 1.45; // its middle at the start
const ROPE_Y = 0.22;
const BUFFER_Z = -2.05; // the buffer's face, where the sledge's front stops
const GOAL_Z = BUFFER_Z + SL / 2;

// Colours.
const STONE = '#d9cbb2', TIMBER = '#8a6446', OAK = '#a57d55', IRON = '#5d5a66', DARK = '#3d3a44', GRANITE = '#a7a19a';
const YELLOW = 2, BLUE = 3, GREEN = 5;

// The variants: which train's gear stands at each of the selector's stops, front to back. The yellow gear winds the
// left chain, the blue gear turns the worm, the green gear turns the capstan.
type Train = 'yellow' | 'blue' | 'green';
type Variant = readonly [front: Train, middle: Train, back: Train];
const VARIANTS: readonly Variant[] = [
  ['yellow', 'blue', 'green'],
  ['yellow', 'green', 'blue'],
  ['green', 'yellow', 'blue'],
];
// The solution's clicks: 26 of the worm, where 23 let the stone through, and 21 of the capstan, where 19 bring the
// sledge in.
const WORM_CLICKS = 26, HAUL_CLICKS = 21;

const disc = (r: number, h: number, o: { at?: Vec3; color?: number | string; visualOnly?: boolean; rot?: Vec3 } = {}) =>
  part.cylinder(r, h, { rot: [90, 0, 0], ...o });
const rodX = (r: number, h: number, o: { at?: Vec3; color?: number | string; visualOnly?: boolean } = {}) =>
  part.cylinder(r, h, { rot: [0, 0, 90], ...o });
/** A spur gear about z: teeth only drawn, so gears near each other never rub. */
const spur = (r: number, n: number, o: { at?: Vec3; color?: number | string } = {}) =>
  part.gear(r, 0.035, n, { rot: [90, 0, 0], visualOnly: true, ...o });
const box = (size: Vec3, at: Vec3, o: { color?: number | string; visualOnly?: boolean } = {}) => part.box(size, { at, ...o });

export default defineRoom<Variant>({
  id: 'gatehouse-winch',
  number: 158,
  title: 'Gatehouse winch',
  group: 'Gears and cranks',
  abilities: [],
  goal: 'Haul the sledge through the gateway into its outline.',
  notes: 'The crank turns the square shaft and the pinion on it. The selector lever slides the pinion along the shaft into mesh with one gear at each of its three stops: the yellow gear, whose drum winds the left chain; the blue gear on the worm\'s shaft, and the worm turns the wheel whose drum winds the right chain; and the green gear, whose shaft turns the capstan through two pairs of mitre gears, and the capstan winds the sledge\'s rope. A gear the pinion leaves turns freely. A worm turns its wheel, but the wheel cannot turn the worm. A chain only pulls.',
  palette: 'meadow',
  size: [2 * ROOM_X, 3.4, 7.6],
  spawn: { at: [0.9, 3.4], look: [-0.45, 0.85, -0.2] },
  variants: VARIANTS,
  // The selector to the blue gear's stop, the worm wound up, then the selector to the green gear's stop and the capstan.
  solution: (stops) => {
    const wormStop = stops.indexOf('blue'), capstanStop = stops.indexOf('green');
    return [
      ...(wormStop ? [{ click: 'selector', times: wormStop }] : []),
      { click: 'crank', times: WORM_CLICKS },
      { click: 'selector', times: capstanStop - wormStop },
      { click: 'crank', times: HAUL_CLICKS },
    ];
  },
  build(r, stops) {
    // Where each train's gear stands along the crank's shaft: at its stop.
    const stopZOf = (train: Train) => STOP_Z[stops.indexOf(train)];
    const zYellow = stopZOf('yellow'), zBlue = stopZOf('blue'), zGreen = stopZOf('green');
    // --- The works: wall, gatehouse, beam, the winch's frame and the capstan's bearings, one fixed body, so
    // everything jointed to it moves through it freely.
    const xl = GX - GW / 2 - POST, xr = GX + GW / 2 + POST;
    // Where the chains' runs pass through the left gatehouse post's head: a slot across it, from just under them up.
    const slotFoot = CHAIN_Y - 0.02, slotHalf = 0.065;
    const works = r.body({
      name: 'works', at: [0, 0, 0], fixed: true, color: STONE,
      parts: [
        // The wall either side of the gatehouse, with a coping.
        box([xl + ROOM_X, WALL_H, WALL_T], [(xl - ROOM_X) / 2, WALL_H / 2, 0]),
        box([ROOM_X - xr, WALL_H, WALL_T], [(ROOM_X + xr) / 2, WALL_H / 2, 0]),
        box([xl + ROOM_X, 0.05, WALL_T + 0.06], [(xl - ROOM_X) / 2, WALL_H + 0.025, 0], { color: OAK, visualOnly: true }),
        box([ROOM_X - xr, 0.05, WALL_T + 0.06], [(ROOM_X + xr) / 2, WALL_H + 0.025, 0], { color: OAK, visualOnly: true }),
        // The gatehouse posts and beam; a third post on the wall holds the beam over the winch.
        box([POST, slotFoot, POST_D], [xl + POST / 2, slotFoot / 2, 0], { color: OAK }),
        ...[-1, 1].map((side) => box([POST, POST_H - slotFoot, POST_D / 2 - slotHalf], [xl + POST / 2, (POST_H + slotFoot) / 2, side * (POST_D / 2 + slotHalf) / 2], { color: OAK })),
        box([POST, POST_H, POST_D], [xr - POST / 2, POST_H / 2, 0], { color: OAK }),
        box([xr - XP3 + 0.1, 0.14, POST_D], [(xr + XP3 - 0.1) / 2, BEAM_Y + 0.07, 0], { color: OAK }),
        box([0.16, BEAM_Y - WALL_H, 0.2], [XP3, (BEAM_Y + WALL_H) / 2, 0], { color: OAK }),
        // The dark grooves the portcullis runs in.
        box([0.02, BEAM_Y, 0.07], [xl + POST + 0.009, BEAM_Y / 2, 0], { color: DARK, visualOnly: true }),
        box([0.02, BEAM_Y, 0.07], [xr - POST - 0.009, BEAM_Y / 2, 0], { color: DARK, visualOnly: true }),
        // The winch's bed, its front standard (the crank's bearing) and its back frame (the drums' bearings).
        box([0.85, 0.3, 1.3], [XC + 0.08, 0.15, 0.85], { color: TIMBER }),
        box([0.1, YC - 0.3, 0.1], [XC, (YC + 0.3) / 2 - 0.03, ZK - 0.13], { color: IRON }),
        disc(0.05, 0.07, { at: [XC, YC, ZK - 0.13], color: IRON }),
        box([0.08, YA + 0.1 - 0.3, 0.08], [XC - 0.26, (YA + 0.1 + 0.3) / 2, 0.2], { color: IRON }),
        box([0.08, YA + 0.1 - 0.3, 0.08], [XD2 + 0.12, (YA + 0.1 + 0.3) / 2, 0.2], { color: IRON }),
        box([XD2 + 0.12 - (XC - 0.26) + 0.08, 0.08, 0.08], [(XD2 + 0.12 + XC - 0.26) / 2, YA + 0.1, 0.2], { color: IRON }),
        // The selector's rail, left of the crank's shaft, on two legs.
        box([0.05, 0.05, Z1 - Z3 + 0.36], [XC - 0.28, YC + 0.06, (Z1 + Z3) / 2], { color: IRON }),
        box([0.05, YC - 0.27, 0.05], [XC - 0.28, (YC + 0.3) / 2 + 0.03, Z3 - 0.17], { color: IRON }),
        box([0.05, YC - 0.27, 0.05], [XC - 0.28, (YC + 0.3) / 2 + 0.03, Z1 + 0.17], { color: IRON }),
        // Bearings for the line shaft through the wall and beyond it, for the cross shaft along the far wall, and the
        // capstan's pad.
        box([0.12, 0.12, 0.34], [XC, YCC, 0], { color: IRON, visualOnly: true }),
        box([0.12, YCC - 0.03, 0.1], [XC, (YCC - 0.03) / 2, -1.4], { color: IRON }),
        box([0.12, YCC - 0.03, 0.1], [XC, (YCC - 0.03) / 2, ZX + 0.3], { color: IRON }),
        box([0.1, YCC - 0.03, 0.12], [-0.45, (YCC - 0.03) / 2, ZX], { color: IRON }),
        box([0.1, YCC - 0.03, 0.12], [XCAP - 0.3, (YCC - 0.03) / 2, ZX], { color: IRON }),
        box([0.4, 0.06, 0.4], [XCAP, 0.03, ZX], { color: TIMBER }),
        // The buffer the sledge is hauled against.
        box([0.9, 0.14, 0.12], [GX, 0.07, BUFFER_Z - 0.06], { color: TIMBER }),
      ],
    });

    // --- The crank and its square shaft.
    const crank = r.body({
      name: 'crank', at: [XC, YC, ZK], mass: 4, role: 'worked',
      parts: [
        disc(0.05, 0.06),
        box([0.04, 0.04, ZK - (ZD + 0.1)], [0, 0, -(ZK - (ZD + 0.1)) / 2], { visualOnly: true, color: IRON }),
      ],
    });
    const crankJ = r.hinge(works, crank, {
      at: [XC, YC, ZK], axis: [0, 0, 1],
      stops: Array.from({ length: BACK + AHEAD + 1 }, (_, i) => (i - BACK) * STEP), start: BACK,
      stiffness: 300, damping: 80, maxForce: 60,
      handle: { name: 'crank', at: [0, 0, 0.032], normal: [0, 0, 1] }, // on its axis, so it stays under the crosshair
    });

    // --- The selector: a carriage on the rail, its fork in the pinion's collar, a tall lever standing up from it
    // clear of the yellow gear; and the pinion, turning on the carriage.
    const SX = XC - 0.28, SY = YC + 0.06, LEVER = YA + RA + 0.1 - SY;
    const carriage = r.body({
      name: 'selector', at: [SX, SY, Z1], mass: 2, role: 'worked',
      parts: [
        box([0.09, 0.09, 0.12], [0, 0, 0]),
        box([0.24, 0.03, 0.03], [0.13, -0.06, 0.045], { visualOnly: true }),
        box([0.035, LEVER, 0.035], [0, LEVER / 2, 0], { visualOnly: true }),
      ],
    });
    r.slide(works, carriage, {
      at: [SX, SY, Z1], axis: [0, 0, -1], stops: [0, Z1 - Z2, Z1 - Z3], start: 0,
      stiffness: 2500, damping: 500, maxForce: 300,
      handle: { name: 'selector', at: [0, LEVER, 0], normal: [0, 1, 0] },
    });
    const pinion = r.body({
      name: 'pinion', at: [XC, YC, Z1], mass: 1.5, role: 'worked',
      parts: [spur(RP, NP), disc(0.045, 0.05), disc(0.05, 0.025, { at: [0, 0, 0.045], visualOnly: true })],
    });
    const pinionJ = r.hinge(carriage, pinion, { at: [XC, YC, Z1], axis: [0, 0, 1], friction: 0.1, stiffness: 3000, damping: 100, maxForce: 60 });
    r.couple(crankJ, pinionJ, 1);

    // --- The big yellow gear, and the left chain's drum behind it.
    const zd = ZD - zYellow;
    const topGear = r.body({
      name: 'yellow gear', at: [XC, YA, zYellow], rot: [0, 0, 180 / NA], mass: 6, color: YELLOW,
      parts: [
        spur(RA, NA), disc(0.035, 0.05),
        disc(0.02, zYellow - ZD, { at: [0, 0, zd / 2], visualOnly: true, color: IRON }),
        disc(RD1, 0.12, { at: [0, 0, zd] }),
        disc(RD1 + 0.03, 0.012, { at: [0, 0, zd + 0.066], visualOnly: true }),
        disc(RD1 + 0.03, 0.012, { at: [0, 0, zd - 0.066], visualOnly: true }),
      ],
    });
    const topJ = r.hinge(works, topGear, { at: [XC, YA, zYellow], axis: [0, 0, 1], friction: 3, stiffness: 3000, damping: 300, maxForce: 120 });

    // --- The small blue gear and the worm on its shaft.
    const zw = ZD - zBlue;
    const wormShaft = r.body({
      name: 'blue gear', at: [XB, YC, zBlue], rot: [0, 0, 180 / NB], mass: 2, color: BLUE,
      parts: [
        spur(RB, NB), disc(0.025, 0.05),
        disc(0.016, zBlue - ZD + 0.1, { at: [0, 0, (zw - 0.1) / 2], visualOnly: true, color: IRON }),
        part.worm(RW, 0.16, STARTS, { at: [0, 0, zw], rot: [90, 0, 0], pitch: PW }),
      ],
    });
    r.hinge(works, wormShaft, { at: [XB, YC, zBlue], axis: [0, 0, 1], friction: 0.5, stiffness: 3000, damping: 100, maxForce: 60 });

    // --- The worm's wheel, under the worm, and the right chain's drum beside it.
    const wheel = r.body({
      name: 'worm wheel', at: [XB, YWH, ZD], mass: 8, color: BLUE,
      parts: [
        part.gear(RWH, 0.03, NW, { rot: [0, 0, 90], visualOnly: true }),
        rodX(0.035, 0.05),
        rodX(0.022, XD2 - XB + 0.14, { at: [(XD2 - XB) / 2, 0, 0], visualOnly: true, color: IRON }),
        rodX(RD2, 0.1, { at: [XD2 - XB, 0, 0] }),
        rodX(RD2 + 0.03, 0.012, { at: [XD2 - XB - 0.056, 0, 0], visualOnly: true }),
        rodX(RD2 + 0.03, 0.012, { at: [XD2 - XB + 0.056, 0, 0], visualOnly: true }),
      ],
    });
    const wheelJ = r.hinge(works, wheel, { at: [XB, YWH, ZD], axis: [1, 0, 0], friction: 0.5, stiffness: 6000, damping: 300, maxForce: 300 });

    // --- The green gear and its line shaft, back through the wall to a mitre gear at the far wall.
    const zb = ZX + RBV - HBV / 2 - zGreen;
    const lineShaft = r.body({
      name: 'green gear', at: [XC, YCC, zGreen], rot: [0, 0, 180 / NC], mass: 4, color: GREEN,
      parts: [
        spur(RC, NC), disc(0.035, 0.05),
        disc(0.022, -zb, { at: [0, 0, zb / 2], visualOnly: true, color: IRON }),
        part.bevel(RBV, HBV, 16, { at: [0, 0, zb], rot: [-90, 0, 0], visualOnly: true }),
        disc(0.03, 0.04, { at: [0, 0, zb + 0.03] }),
      ],
    });
    r.hinge(works, lineShaft, { at: [XC, YCC, zGreen], axis: [0, 0, 1], friction: 0.3, stiffness: 3000, damping: 100, maxForce: 80 });

    // --- The cross shaft along the far wall, a mitre gear at each end: one meshing the line shaft's, one over the capstan.
    const crossLen = XCAP - XC - 2 * RBV + HBV;
    const crossShaft = r.body({
      name: 'cross shaft', at: [XC + RBV - HBV / 2, YCC, ZX], mass: 3, color: GREEN,
      parts: [
        part.bevel(RBV, HBV, 16, { rot: [0, 0, 90], visualOnly: true }),
        rodX(0.022, crossLen, { at: [crossLen / 2, 0, 0], visualOnly: true, color: IRON }),
        rodX(0.03, 0.04, { at: [0.03, 0, 0] }),
        part.bevel(RBV, HBV, 16, { at: [crossLen, 0, 0], rot: [11.25, 0, -90], visualOnly: true }),
      ],
    });
    r.hinge(works, crossShaft, { at: [XC + RBV - HBV / 2, YCC, ZX], axis: [1, 0, 0], friction: 0.3, stiffness: 3000, damping: 100, maxForce: 80 });

    // --- The capstan, under its mitre gear: a drum with whelps, on a pad by the far wall.
    const ycap = 0.36;
    const top = YCC - RBV - ycap; // the mitre gear's back face, over the capstan's middle
    const capParts: PartDef[] = [
      part.cylinder(RCAP, 0.4),
      part.cylinder(RCAP + 0.05, 0.04, { at: [0, 0.2, 0], visualOnly: true }),
      part.cylinder(RCAP + 0.035, 0.03, { at: [0, -0.19, 0], visualOnly: true }),
      part.cylinder(0.025, top - 0.2, { at: [0, (top + 0.2) / 2, 0], visualOnly: true, color: IRON }),
      part.bevel(RBV, HBV, 16, { at: [0, top + HBV / 2, 0], visualOnly: true }),
    ];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * Math.PI;
      capParts.push(box([0.025, 0.36, 0.03], [trig.cos(a) * (RCAP + 0.008), 0, trig.sin(a) * (RCAP + 0.008)], { visualOnly: true }));
    }
    const capstan = r.body({ name: 'capstan', at: [XCAP, ycap, ZX], mass: 15, color: GREEN, parts: capParts });
    const capJ = r.hinge(works, capstan, { at: [XCAP, ycap, ZX], axis: [0, 1, 0], friction: 0.5, stiffness: 3000, damping: 200, maxForce: 50 });

    // --- The portcullis, in the gatehouse's grooves: timber bars shod with iron, and an eye at each top corner. Each
    // bar stands on a round iron shoe as deep as the bar, so the bar's face runs down into the shoe's round and there
    // is no square edge at its foot to come down on the top edge of whatever is pressed against the bars.
    const bars = [-0.575, -0.45, -0.27, -0.09, 0.09, 0.27, 0.45, 0.575]; // the rope runs out between the middle two
    const BAR_D = 0.045, SHOE = BAR_D / 2;
    const portcullis = r.body({
      name: 'portcullis', at: [GX, P0 + PH / 2, 0], mass: PORT_MASS, color: TIMBER, friction: 0.3,
      parts: [
        box([PW_, 0.08, 0.06], [0, PH / 2 - 0.04, 0]),
        box([PW_, 0.06, 0.05], [0, 0.14, 0]),
        box([PW_, 0.06, 0.05], [0, -PH / 2 + 0.33, 0]),
        ...bars.map((x) => box([0.05, PH - SHOE, BAR_D], [x, SHOE / 2, 0])),
        ...bars.map((x) => rodX(SHOE, 0.05, { at: [x, -PH / 2 + SHOE, 0], color: IRON })),
        ...bars.map((x) => box([0.056, 0.05, 0.05], [x, -PH / 2 + SHOE + 0.025, 0], { color: IRON, visualOnly: true })),
        ...[-EYE_DX, EYE_DX].map((x) => box([0.05, 0.06, 0.03], [x, PH / 2 + 0.03, 0], { color: IRON })),
      ],
    });
    r.slide(works, portcullis, { at: [GX, P0 + PH / 2, 0], axis: [0, 1, 0], limits: [0, LIFT], friction: 2 });

    // --- The two chains: off their drums, up to the beam, along under it and down to the portcullis's corners.
    const chain = (name: string, run: Vec3[], drum: { joint: typeof topJ; radius: number }, eye: Vec3) => {
      const pts: Vec3[] = [...run, eye];
      const span = pts.slice(1).reduce((n, q, k) => n + trig.hypot(q[0] - pts[k][0], q[1] - pts[k][1], q[2] - pts[k][2]), 0);
      r.cable({ name, points: pts.map((q, k) => [k === pts.length - 1 ? portcullis : r.room, q]), length: span + 0.003, drum });
    };
    chain('left chain', [[XC + RD1, YA, ZD], [XC + RD1, CHAIN_Y, 0.05], [GX - EYE_DX, CHAIN_Y, 0.05]], { joint: topJ, radius: -RD1 }, [GX - EYE_DX, EYE_Y, 0]);
    chain('right chain', [[XD2, YWH, ZD + RD2], [XD2, CHAIN_Y, -0.05], [GX + EYE_DX, CHAIN_Y, -0.05]], { joint: wheelJ, radius: RD2 }, [GX + EYE_DX, EYE_Y, 0]);

    // --- The sledge: two skids, a deck and a dressed stone on it, and an iron eye for its rope.
    const sledge = r.body({
      name: 'sledge', at: [GX, 0, SZ], mass: SLEDGE_MASS, color: TIMBER, friction: 0,
      parts: [
        box([0.08, 0.06, SL], [-SW / 2 + 0.06, 0.03, 0]),
        box([0.08, 0.06, SL], [SW / 2 - 0.06, 0.03, 0]),
        box([SW, 0.06, SL - 0.04], [0, 0.09, 0], { color: OAK }),
        box([0.6, 0.32, 0.7], [0, 0.28, 0.05], { color: GRANITE }),
        box([0.06, 0.06, 0.04], [0, ROPE_Y, -SL / 2], { color: IRON }),
      ],
    });
    // The rope, from the capstan's side straight back through the gateway to the sledge's eye, a little slack.
    const tie: Vec3 = [GX, ROPE_Y, SZ - SL / 2 - 0.02];
    const off: Vec3 = [GX, ROPE_Y, ZX];
    r.cable({ name: 'sledge rope', points: [[r.room, off], [sledge, tie]], length: tie[2] - off[2] + 0.03, drum: { joint: capJ, radius: -RCAP } });

    r.goal(r.outline(sledge, { at: [GX, 0, GOAL_Z], horizontal: 0.1 }));
  },
});
