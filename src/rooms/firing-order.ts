//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Glass-cylinder engine: a five-cylinder engine with no fuel but one iron weight, winding an ore skip up a glass shaft.
//
// Five glass cylinders stand in a row over a crankshaft in a glass crankcase. Each piston works its throw through a
// connecting rod, and the throws are a fifth of a turn apart, so the pistons come over the top in a firing order set by
// which throw each rides on, never along the row. Nothing turns the shaft but the 10 kg weight set on a piston's crown,
// and a weighted piston drives its crank forward only on its way down from past the top: at the top it pushes straight
// through the shaft, and on its way up it drives the shaft backwards. Near the bottom the crown sinks below the
// cylinder's head, which takes the weight off it. So a stroke ends with the next pin 58 degrees down and the one after
// it 14 degrees short of the top, still rising: after every stroke the highest piston is the wrong one.
//
// The drum that winds the 9 kg skip's cable turns loose on its own axle beside the shaft, held by a pawl on its
// toothed wheel, and a dog on the shaft pushes a lug on the drum round. The shaft turns either way. When a rising
// piston is loaded, the shaft runs back and the skip stays where it is, but the dog swings away from the lug, and that
// turn has to be won back before the drum winds again: a wrong load costs up to two extra strokes. (The shaft can run
// back 300 degrees before the dog meets the lug from the other side.) After a stroke, a guess runs the shaft back as
// often as it does nothing, so trying pistons one after another loses ground.
//
// At the start one piston stands 30 degrees past the top, the highest. The next in the firing order is 42 degrees
// short of the top, high but rising; the third is low and rising, the fourth at the bottom and the fifth two thirds of
// the way down. The weight goes on the five in firing order, each time on the piston that came over the top during the
// last stroke, and the fifth stroke brings the skip to its outline. (Loading the one two thirds of the way down first
// adds a short stroke and also works.) Loading the high rising piston first or the highest piston after a stroke runs
// the shaft back, and going along the row from either end, even three times over, never brings the skip to the top.
//
// Variants: the order changes, the engine does not. Every variant has the same five throws at the same angles and the
// same weight, skip and outline; only which piston rides which throw differs, and so the firing order. The weight goes
// on:
//   v0  4, 5, 3, 1, 2   (piston 4 highest at the start, 5 high but rising)
//   v1  1, 4, 2, 3, 5   (1 highest, 4 high but rising)
//   v2  2, 5, 1, 4, 3   (2 highest, 5 high but rising)
//   v3  3, 1, 5, 2, 4   (3 highest, 1 high but rising)
// Five puts open the door only if each is the next in this engine's firing order: a first stroke of 100 degrees and
// four of 72 wind in the 388 degrees the outline needs, and no put winds in more. Where another variant's order parts
// from this one's (at the first put, since each variant starts on a different piston), the weight goes on a piston
// that runs the shaft back, turns it a short way or not at all, and the strokes after only win back what was lost, so
// the skip ends at least a stroke (11 cm) short. Played on each other, the solutions leave it 4 to 26 cm up of the 60.
// Along the row from either end, three times over, it gets no higher than 38 cm in any variant.
// A player tells them apart by looking: at the start a different piston stands highest in each, and through the glass
// the throws show which way each pin is going, a pin past the top leaning towards the player and a rising one away,
// so the other high piston is seen to be rising. Or by trying: the wrong piston runs the shaft back, and the skip
// stays where it is.
//
// The five pistons and rods balance each other at every angle (with five throws even the rods' lean cancels), and the
// dog and the lug each have a balance weight opposite them, so neither the shaft nor the drum has a heavy side and the
// free shaft stays where a stroke leaves it. The shaft is damped through its body and has only a little bearing
// friction: with a stiffer bearing it would creep by itself. The drum is sized so the weight still out-pulls the skip
// when its crown reaches the head, so every winding stroke ends there. The drum's toothed wheel is also its flywheel:
// it gives the drum enough inertia that the skip hanging on it cannot set the pawl buzzing. The crankcase is closed (a
// glass deck on top, slotted only for the rods) and the cylinders' heads are solid, so the weight can only go on a
// crown, on a cylinder's head, or somewhere harmless.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const D2R = Math.PI / 180;

// The engine. Throw R, rod L (pin to pin), crankshaft axis at YC along x, on the line ZC.
const R = 0.16;
const L = 0.48;
const YC = 0.42;
const ZC = -1.2;
const N = 5;
const XS = [-0.92, -0.52, -0.12, 0.28, 0.68]; // cylinders 1 to 5, left to right
const SPACING = (2 * Math.PI) / N; // the throws are a fifth of a turn apart
// The variants: the order the pins come over the top, starting with the one just past it when the room is built. The
// throws are the same in each; pistons 1 to 5 ride on them at these angles past the top at the start:
//   v0 4, 5, 3, 1, 2: 174, 102, -114, 30, -42
//   v1 1, 4, 2, 3, 5: 30, -114, 174, -42, 102
//   v2 2, 5, 1, 4, 3: -114, 30, 102, 174, -42
//   v3 3, 1, 5, 2, 4: -42, 174, 30, 102, -114
const VARIANTS = [[4, 5, 3, 1, 2], [1, 4, 2, 3, 5], [2, 5, 1, 4, 3], [3, 1, 5, 2, 4]] as const;
type Order = (typeof VARIANTS)[number];
// How far past the top the first pin stands. Forward is positive: the top of a throw moving towards the player.
const FIRST = 30 * D2R;
const startAngles = (order: Order) => XS.map((_, i) => FIRST - (order as readonly number[]).indexOf(i + 1) * SPACING);
const W_MASS = 10; // the iron weight
const SKIP_MASS = 9;
// A loaded piston's crown sinks below its cylinder's head when its throw is LAND past the top (going forward) or
// short of it (going back), and the head takes the weight off it: that ends a stroke, with the next pin 58 degrees
// past the top and the one after it 14 degrees short. The drum is sized so the weight would out-pull the skip until
// BALANCE, a little further on.
const LAND = 130 * D2R;
const BALANCE = LAND + 8 * D2R;
const lever = (a: number) => trig.sin(a) * (1 + (R * trig.cos(a)) / Math.sqrt(L * L - R * R * trig.sin(a) ** 2));
const R_DRUM = (W_MASS * R * lever(BALANCE)) / SKIP_MASS; // 8.9 cm

// The crankcase. On the left the drum turns loose on its own axle, with a heavy toothed wheel that its pawl holds;
// the crankshaft runs from its dog, beside the drum, to its flywheel on the right.
const CASE_X0 = -1.48, CASE_X1 = XS[N - 1] + 0.35, CASE_Z = 0.27;
const XW = CASE_X0 + 0.07, WHEEL_R = 0.17; // the drum's toothed flywheel
const XD = XW + 0.16; // the drum
const DRUM_W = 0.1;
// The dog stands a degree behind the lug. The lug is wide, so the shaft can run back 300 degrees before the dog meets
// it from the other side; stopped there, the shaft has a pin 17 degrees past the top, never one on a dead centre.
const LUG = { x0: XD + DRUM_W / 2 + 0.012, x1: XD + 0.12, r0: 0.05, r1: 0.13, a: 83.5 * D2R, half: 20 * D2R };
const DOG = { x0: XD + 0.075, x1: XD + 0.11, r0: 0.03, r1: 0.13, a: 53 * D2R, half: 9.5 * D2R };
const XF = XS[N - 1] + 0.25, FLY_R = 0.18; // the crankshaft's flywheel
const shaftX = (DOG.x0 + CASE_X1) / 2;

// Heights. The wrist pin of a piston whose throw stands at angle a.
const wristY = (a: number) => YC + R * trig.cos(a) + Math.sqrt(L * L - R * R * trig.sin(a) ** 2);
const PLINTH = YC - 0.24;
const DECK0 = YC + 0.26, DECK1 = YC + 0.28; // the crankcase's glass deck, clear over the throws, slotted for the rods
const SKIRT0 = -0.05, CROWN = 0.37, PLATE = 0.03, PLATE_R = 0.09; // the piston, from its wrist pin
const CYL_R = 0.105;
const HEAD1 = wristY(LAND) + CROWN + PLATE; // the top of a cylinder's head, level with a crown at LAND
const HEAD0 = YC + R + L + 0.05; // the solid head reaches down to here, clear of the rod's small end at the top
const BARREL0 = DECK1 + 0.05;
const WT_R = 0.085, WT_H = 0.075; // the weight: a round iron block with a lifting eye

// The skip and its glass shaft, beside the engine on the left. The cable runs in the plane z = ZK.
const XK = XD - 0.57, ZK = ZC + R_DRUM;
const SKIP: Vec3 = [0.26, 0.2, 0.26];
const SKIP_Y0 = PLINTH + 0.02 + SKIP[1] / 2;
const BAIL = 0.1; // the bail's eye above the skip's centre
// Five strokes, a long one and four of a fifth of a turn, wind in 388 degrees of cable (less its slack).
const STROKES = 5;
const SLACK = 0.003;
const LIFT = R_DRUM * (LAND - FIRST + (STROKES - 1) * SPACING) - SLACK;
const SHAFT_HALF = 0.19, SHAFT_TOP = SKIP_Y0 + LIFT + SKIP[1] / 2 + BAIL + 0.08;
const YH = SHAFT_TOP + 0.2, SHEAVE = 0.05; // the head sheaves

/** The furthest a rod reaches from the line (in z) between two heights, over a whole turn, plus its half-thickness. */
function rodReach(y0: number, y1: number): number {
  let m = 0;
  for (let k = 0; k < 360; k++) {
    const a = k * D2R, pz = R * trig.sin(a), py = YC + R * trig.cos(a), wy = wristY(a);
    for (const y of [y0, y1]) if (y >= py && y <= wy) m = Math.max(m, Math.abs((pz * (wy - y)) / (wy - py)));
  }
  return m + 0.03;
}
const SLOT_Z = rodReach(DECK0, DECK1) + 0.02;
const SLOT_X = 0.04; // half-width: the rod is 3.5 cm thick

const cylX = (r: number, h: number, o: { at?: Vec3; color?: string | number; visualOnly?: boolean } = {}) =>
  part.cylinder(r, h, { rot: [0, 0, 90], ...o });
const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { color?: string | number; visualOnly?: boolean; clear?: boolean } = {}): PartDef =>
  part.box([x1 - x0, y1 - y0, z1 - z0], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });
/** A sector of a ring about the x axis (angle past the top, towards +z), in a body's own coordinates. */
const sector = (s: { x0: number; x1: number; r0: number; r1: number; a: number; half: number }, ox: number, o: { color?: string | number; visualOnly?: boolean } = {}): PartDef => {
  const pts: Vec3[] = [];
  for (const x of [s.x0 - ox, s.x1 - ox]) {
    for (const a of [s.a - s.half, s.a + s.half]) for (const r of [s.r0, s.r1]) pts.push([x, r * trig.cos(a), r * trig.sin(a)]);
    pts.push([x, s.r1 * trig.cos(s.a), s.r1 * trig.sin(s.a)]);
  }
  return part.hull(pts, o);
};

export default defineRoom({
  id: 'firing-order',
  number: 100,
  title: 'Glass-cylinder engine',
  group: 'Gears and cranks',
  abilities: ['planning'],
  goal: 'Raise the ore skip to its outline at the top of the glass shaft.',
  notes: 'The pistons work the crankshaft through their rods. The drum turns loose beside the shaft: a dog on the shaft pushes a lug on the drum round, and the drum winds the skip\'s cable. The pawl lets the drum turn only one way; the shaft turns either way. Nothing turns the shaft but the weight, set on a piston\'s crown.',
  palette: 'harbour',
  size: [7, 3, 6],
  spawn: { at: [1.0, 1.7], look: [-0.5, 0.6, ZC] },
  variants: VARIANTS,
  solution: (order) => order.flatMap((p) => [{ take: 'weight' }, { put: 'weight', on: `piston ${p}` }]),
  build(r, order) {
    const START = startAngles(order);
    const iron = '#4c5961', steel = '#a9b6bd', dark = '#34404a', brass = '#c9a24a';
    const zb = ZC - CASE_Z, zf = ZC + CASE_Z;

    // --- The frame: plinth, crankcase, cylinders, the head frame and the skip's shaft. One fixed body, so the
    // shaft, drum, pistons and skip, all jointed to it, never rub on it. Only the rods must clear it.
    const parts: PartDef[] = [
      box(CASE_X0 - 0.06, CASE_X1 + 0.06, 0, PLINTH, zb - 0.06, zf + 0.06, { color: iron }),
      box(CASE_X0, CASE_X1, PLINTH, DECK0, zb - 0.02, zb),
      box(CASE_X0 - 0.03, CASE_X0, PLINTH, DECK0, zb - 0.02, zf + 0.02, { color: iron }),
      box(CASE_X1, CASE_X1 + 0.02, PLINTH, DECK0, zb, zf, { clear: true }),
      box(CASE_X0, CASE_X1, PLINTH, DECK0, zf, zf + 0.015, { clear: true }),
      // The crankcase's corner posts.
      box(CASE_X1, CASE_X1 + 0.03, PLINTH, DECK1, zf - 0.01, zf + 0.025, { color: iron }),
      box(CASE_X1, CASE_X1 + 0.03, PLINTH, DECK1, zb - 0.02, zb + 0.01, { color: iron }),
      box(CASE_X0 - 0.03, CASE_X1 + 0.03, DECK1, DECK1 + 0.015, zb - 0.02, zb + 0.03, { color: iron }),
    ];
    // The deck: glass, solid but for a slot under each cylinder for its rod and a hole for the cable.
    const holes = [[XD - 0.03, XD + 0.03, R_DRUM + 0.03] as const, ...XS.map((x) => [x - SLOT_X, x + SLOT_X, SLOT_Z] as const)];
    let from = CASE_X0;
    for (const [x0, x1, hz] of holes) {
      parts.push(box(from, x0, DECK0, DECK1, zb, zf, { clear: true }));
      parts.push(box(x0, x1, DECK0, DECK1, zb, ZC - hz, { clear: true }));
      parts.push(box(x0, x1, DECK0, DECK1, ZC + hz, zf, { clear: true }));
      from = x1;
    }
    parts.push(box(from, CASE_X1, DECK0, DECK1, zb, zf, { clear: true }));
    // Cylinders: eight-sided glass barrels round the pistons, solid so nothing gets in beside a rod, standing on
    // iron foot rings (the barrel starts where the rods have swung in clear of its walls; the 5 cm gap under it is
    // too low for the weight) under solid iron heads with their studs.
    for (const x of XS) {
      const ap = 0.098, w = 2 * ap * trig.tan(Math.PI / 8) + 0.004;
      for (let k = 0; k < 8; k++) {
        const f = (k * Math.PI) / 4;
        parts.push(part.box([0.012, HEAD0 - BARREL0, w], { at: [x + ap * trig.cos(f), (BARREL0 + HEAD0) / 2, ZC + ap * trig.sin(f)], rot: [0, (-f * 180) / Math.PI, 0], clear: true }));
      }
      // The foot ring: eight-sided, open in the middle for the rod, its bore wider at the deck where the rod swings
      // out furthest.
      const outer = CYL_R + 0.02, side = 2 * outer * trig.tan(Math.PI / 8);
      for (const [y0, y1, inner] of [[DECK1, DECK1 + 0.025, 0.104], [DECK1 + 0.025, BARREL0, 0.094]]) {
        for (let k = 0; k < 8; k++) {
          const f = (k * Math.PI) / 4, mid = (inner + outer) / 2;
          parts.push(part.box([outer - inner, y1 - y0, side], { at: [x + mid * trig.cos(f), (y0 + y1) / 2, ZC + mid * trig.sin(f)], rot: [0, (-f * 180) / Math.PI, 0], color: iron, visualOnly: true }));
        }
      }
      parts.push(part.cylinder(CYL_R + 0.005, HEAD1 - HEAD0 - 0.025, { at: [x, (HEAD0 + HEAD1 - 0.025) / 2, ZC], color: iron }));
      parts.push(part.cylinder(CYL_R + 0.02, 0.025, { at: [x, HEAD1 - 0.0125, ZC], color: iron }));
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * 2 * Math.PI + Math.PI / 6;
        parts.push(part.cylinder(0.011, 0.03, { at: [x + trig.cos(a) * (CYL_R + 0.008), HEAD1 + 0.005, ZC + trig.sin(a) * (CYL_R + 0.008)], color: steel, visualOnly: true }));
      }
      // Two tie rods from the deck to the head, either side.
      for (const s of [-1, 1]) parts.push(box(x + s * (CYL_R + 0.005) - 0.008, x + s * (CYL_R + 0.005) + 0.008, DECK1, HEAD0, ZC - 0.008, ZC + 0.008, { color: steel, visualOnly: true }));
    }
    // Bearings in the end walls.
    parts.push(cylX(0.06, 0.05, { at: [CASE_X0 - 0.04, YC, ZC], color: brass, visualOnly: true }));
    parts.push(cylX(0.06, 0.05, { at: [CASE_X1 + 0.03, YC, ZC], color: brass, visualOnly: true }));
    // The drum's pawl, hung from the back wall and resting on its toothed wheel (drawn: the joint does the holding).
    parts.push(box(XW - 0.015, XW + 0.015, YC + 0.17, YC + 0.23, zb, ZC - 0.14, { color: iron, visualOnly: true }));
    parts.push(part.box([0.02, 0.11, 0.022], { at: [XW, YC + WHEEL_R + 0.03, ZC - 0.1], rot: [-70, 0, 0], color: steel, visualOnly: true }));
    // The head frame: a post behind the drum, a beam across to the skip's shaft.
    parts.push(box(XD - 0.03, XD + 0.03, DECK1, YH + 0.1, zb - 0.02, zb + 0.04, { color: iron }));
    parts.push(box(XK - SHAFT_HALF - 0.03, XD + 0.08, YH + 0.1, YH + 0.15, zb - 0.02, ZK + 0.05, { color: iron }));
    // The skip's shaft: a base, corner posts and a cap, glass on three sides and a dark board at the back.
    const sx0 = XK - SHAFT_HALF, sx1 = XK + SHAFT_HALF, sz0 = ZK - SHAFT_HALF, sz1 = ZK + SHAFT_HALF;
    parts.push(box(sx0 - 0.05, sx1 + 0.05, 0, PLINTH, sz0 - 0.05, sz1 + 0.05, { color: iron }));
    for (const [x, z] of [[sx0, sz0], [sx1, sz0], [sx0, sz1], [sx1, sz1]]) {
      parts.push(box(x - 0.03, x + 0.03, PLINTH, YH + 0.1, z - 0.03, z + 0.03, { color: iron }));
    }
    parts.push(box(sx0 - 0.03, sx1 + 0.03, SHAFT_TOP, SHAFT_TOP + 0.04, sz0 - 0.03, sz1 + 0.03, { color: iron }));
    parts.push(box(sx0 + 0.03, sx1 - 0.03, PLINTH, SHAFT_TOP, sz1 - 0.01, sz1 + 0.005, { clear: true }));
    parts.push(box(sx0 + 0.03, sx1 - 0.03, PLINTH, SHAFT_TOP, sz0 - 0.005, sz0 + 0.01, { color: dark }));
    parts.push(box(sx0 - 0.005, sx0 + 0.01, PLINTH, SHAFT_TOP, sz0 + 0.03, sz1 - 0.03, { clear: true }));
    parts.push(box(sx1 - 0.01, sx1 + 0.005, PLINTH, SHAFT_TOP, sz0 + 0.03, sz1 - 0.03, { clear: true }));
    // The weight's pedestal, off the engine's right end.
    const PX = CASE_X1 + 0.43;
    parts.push(box(PX - 0.15, PX + 0.15, 0, 0.36, -1.72, -1.42, { color: iron }));
    parts.push(box(PX - 0.18, PX + 0.18, 0.36, 0.4, -1.75, -1.39, { color: dark }));
    const frame = r.body({ name: 'frame', at: [0, 0, 0], fixed: true, parts });

    // --- The drum, on its own axle: the toothed flywheel, the brass drum and, on the drum's right cheek, the lug the
    // crankshaft's dog pushes round. Its mass is mostly in the flywheel, so the skip hanging on the drum cannot set
    // the pawl buzzing.
    const dp: PartDef[] = [
      cylX(0.03, DOG.x0 - CASE_X0 + 0.02, { at: [(CASE_X0 + DOG.x0) / 2 - 0.01 - XD, 0, 0], color: steel, visualOnly: true }),
      cylX(WHEEL_R, 0.06, { at: [XW - XD, 0, 0], color: iron }),
      cylX(WHEEL_R - 0.035, 0.064, { at: [XW - XD, 0, 0], color: dark, visualOnly: true }),
      cylX(0.05, 0.1, { at: [XW - XD, 0, 0], color: steel, visualOnly: true }),
      cylX(R_DRUM, DRUM_W, { color: brass }),
      cylX(R_DRUM + 0.03, 0.012, { at: [-DRUM_W / 2 - 0.006, 0, 0], color: iron, visualOnly: true }),
      cylX(R_DRUM + 0.03, 0.012, { at: [DRUM_W / 2 + 0.006, 0, 0], color: iron, visualOnly: true }),
      sector(LUG, XD, { color: brass }),
      // A boss on the left cheek, opposite the lug, so the drum has no heavy side.
      sector({ ...LUG, x0: XD - LUG.x1 + XD, x1: XD - LUG.x0 + XD, a: LUG.a + Math.PI }, XD, { color: brass }),
    ];
    // The wheel's teeth, sloped so it turns forward under the pawl.
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * 360;
      dp.push(part.wedge([0.03, 0.022, 0.05], { at: [XW - XD, trig.cos(a * D2R) * (WHEEL_R + 0.008), trig.sin(a * D2R) * (WHEEL_R + 0.008)], rot: [a, -90, 0], color: iron, visualOnly: true }));
    }
    const drum = r.body({ name: 'drum', at: [XD, YC, ZC], mass: 45, color: iron, parts: dp });
    const drumJoint = r.hinge(frame, drum, {
      at: [XD, YC, ZC], axis: [1, 0, 0], friction: 3, stiffness: 1500, damping: 150, maxForce: 150,
      ratchet: { dir: 1 },
    });

    // --- The crankshaft: the dog beside the drum, five throws and the flywheel. The shaft runs from web to web, never
    // across a throw, where its rod swings.
    const runStarts = [DOG.x0 - 0.025, ...XS.map((x) => x + 0.04)];
    const runEnds = [...XS.map((x) => x - 0.04), CASE_X1 + 0.025];
    const cp: PartDef[] = [
      ...runStarts.map((start, k) => cylX(0.035, runEnds[k] - start, { at: [(start + runEnds[k]) / 2 - shaftX, 0, 0], color: steel, visualOnly: true })),
      sector(DOG, shaftX, { color: steel }),
      // Its balance weight, opposite and clear of the drum's lug, so the shaft has no heavy side.
      sector({ ...DOG, x0: DOG.x1 + 0.015, x1: DOG.x1 + 0.015 + (DOG.x1 - DOG.x0), a: DOG.a + Math.PI }, shaftX, { color: iron }),
      cylX(FLY_R, 0.06, { at: [XF - shaftX, 0, 0], color: iron }),
      cylX(FLY_R - 0.035, 0.064, { at: [XF - shaftX, 0, 0], color: dark, visualOnly: true }),
      cylX(0.05, 0.1, { at: [XF - shaftX, 0, 0], color: steel, visualOnly: true }),
    ];
    START.forEach((a, i) => {
      const x = XS[i] - shaftX, ad = a / D2R;
      // A web either side of the pin, from the shaft out to it. (The five throws balance each other.)
      for (const s of [-1, 1]) cp.push(part.box([0.025, R + 0.09, 0.075], { at: [x + s * 0.04, (R / 2) * trig.cos(a), (R / 2) * trig.sin(a)], rot: [ad, 0, 0], color: iron }));
      cp.push(cylX(0.03, 0.1, { at: [x, R * trig.cos(a), R * trig.sin(a)], color: steel }));
    });
    const crank = r.body({ name: 'crankshaft', at: [shaftX, YC, ZC], mass: 30, color: iron, angularDamping: 22, parts: cp });
    r.hinge(frame, crank, { at: [shaftX, YC, ZC], axis: [1, 0, 0], friction: 0.5 });

    // --- Pistons and rods.
    START.forEach((a, i) => {
      const x = XS[i];
      const pin: Vec3 = [x, YC + R * trig.cos(a), ZC + R * trig.sin(a)];
      const wy = wristY(a);
      const piston = r.body({
        name: `piston ${i + 1}`, at: [x, wy, ZC], mass: 2, color: 4,
        parts: [
          part.cylinder(0.075, CROWN - SKIRT0, { at: [0, (CROWN + SKIRT0) / 2, 0] }),
          part.cylinder(PLATE_R, PLATE, { at: [0, CROWN + PLATE / 2, 0] }),
          part.cylinder(0.078, 0.012, { at: [0, CROWN - 0.06, 0], color: dark, visualOnly: true }),
          part.cylinder(0.078, 0.012, { at: [0, CROWN - 0.1, 0], color: dark, visualOnly: true }),
          cylX(0.02, 0.16, { color: steel, visualOnly: true }),
        ],
      });
      r.slide(frame, piston, { at: [x, wy, ZC], axis: [0, 1, 0], friction: 0.3 });
      const rod = r.body({
        name: `rod ${i + 1}`, at: [x, (wy + pin[1]) / 2, (ZC + pin[2]) / 2], rot: [trig.atan2(ZC - pin[2], wy - pin[1]) / D2R, 0, 0], mass: 1.5, color: steel,
        parts: [part.box([0.035, L, 0.04]), cylX(0.045, 0.035, { at: [0, -L / 2, 0] }), cylX(0.032, 0.035, { at: [0, L / 2, 0] })],
      });
      r.hinge(crank, rod, { at: pin, axis: [1, 0, 0], friction: 0.05 });
      r.hinge(piston, rod, { at: [x, wy, ZC], axis: [1, 0, 0], friction: 0.05 });
      r.seat({ name: `crown ${i + 1}`, body: piston, at: [x, wy + CROWN + PLATE + WT_H / 2 + 0.002, ZC], radius: 0.2 });
    });

    // --- The weight, on its pedestal.
    r.body({
      name: 'weight', at: [PX, 0.4 + WT_H / 2 + 0.002, -1.57], mass: W_MASS, carry: true, color: 2, friction: 0.8,
      parts: [
        part.cylinder(WT_R, WT_H),
        part.cylinder(0.012, 0.03, { at: [0, WT_H / 2 + 0.015, 0], color: steel, visualOnly: true }),
        part.box([0.07, 0.016, 0.016], { at: [0, WT_H / 2 + 0.036, 0], color: steel, visualOnly: true }),
      ],
    });

    // --- The skip, in its shaft, hung from the drum's cable over the two head sheaves.
    const skip = r.body({
      name: 'skip', at: [XK, SKIP_Y0, ZK], mass: SKIP_MASS, color: 3, linearDamping: 0.5,
      parts: [
        box(-SKIP[0] / 2, SKIP[0] / 2, -SKIP[1] / 2, -SKIP[1] / 2 + 0.03, -SKIP[2] / 2, SKIP[2] / 2),
        box(-SKIP[0] / 2, SKIP[0] / 2, -SKIP[1] / 2, SKIP[1] / 2, -SKIP[2] / 2, -SKIP[2] / 2 + 0.02),
        box(-SKIP[0] / 2, SKIP[0] / 2, -SKIP[1] / 2, SKIP[1] / 2, SKIP[2] / 2 - 0.02, SKIP[2] / 2),
        box(-SKIP[0] / 2, -SKIP[0] / 2 + 0.02, -SKIP[1] / 2, SKIP[1] / 2, -SKIP[2] / 2, SKIP[2] / 2),
        box(SKIP[0] / 2 - 0.02, SKIP[0] / 2, -SKIP[1] / 2, SKIP[1] / 2, -SKIP[2] / 2, SKIP[2] / 2),
        // Ore heaped in it, and the bail.
        part.hull([[-0.11, 0.06, -0.11], [0.11, 0.06, -0.11], [-0.11, 0.06, 0.11], [0.11, 0.06, 0.11], [0.02, 0.13, -0.01]], { color: dark, visualOnly: true }),
        box(-0.125, -0.11, 0, BAIL, -0.01, 0.01, { color: steel, visualOnly: true }),
        box(0.11, 0.125, 0, BAIL, -0.01, 0.01, { color: steel, visualOnly: true }),
        box(-0.125, 0.125, BAIL - 0.015, BAIL, -0.01, 0.01, { color: steel, visualOnly: true }),
      ],
    });
    r.slide(frame, skip, { at: [XK, SKIP_Y0, ZK], axis: [0, 1, 0], limits: [0, LIFT + 0.07], friction: 1 });
    const run: Vec3[] = [[XD, YC, ZK], [XD, YH, ZK], [XD - SHEAVE, YH + SHEAVE, ZK], [XK + SHEAVE, YH + SHEAVE, ZK], [XK, YH, ZK], [XK, SKIP_Y0 + BAIL, ZK]];
    const span = run.slice(1).reduce((n, q, k) => n + trig.hypot(q[0] - run[k][0], q[1] - run[k][1], q[2] - run[k][2]), 0);
    r.cable({ name: 'cable', points: run.map((q, k) => [k === run.length - 1 ? skip : r.room, q]), length: span + SLACK, drum: { joint: drumJoint, radius: R_DRUM } });
    for (const x of [XD - SHEAVE, XK + SHEAVE]) {
      r.body({
        at: [x, YH, ZK], fixed: true,
        parts: [part.cylinder(SHEAVE, 0.025, { rot: [90, 0, 0], color: steel }), part.cylinder(SHEAVE + 0.012, 0.006, { rot: [90, 0, 0], at: [0, 0, 0.016], color: iron, visualOnly: true })],
      });
    }

    r.goal(r.outline(skip, { at: [XK, SKIP_Y0 + LIFT, ZK] }));
  },
});
