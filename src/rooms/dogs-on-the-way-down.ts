//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Dumbwaiter and cups: a dumbwaiter carries one ball at a time up a glass shaft, and empties it at the first
// dog it comes down onto.
//
// A car rides a guide up the back of the shaft, hung by a cable over two pulleys from a drum and crank beside
// it, 15 cm a click. Its floor is a tray on a pivot across its middle, weighted so that it rests on its stop,
// its floor falling a little to the left lip, where a ball waits; a tail reaches out through a slot in the
// left wall. Three chutes leave the right wall, and outside the left wall, beside each chute, hangs a dog: a short
// pawl hinged just beyond the tail's tip, reaching in under it. Going up, the tail lifts the dog, and the dog drops
// back behind it. Coming down, the tail lands on the dog, which stands on its stop: held there while the car goes on
// down, the tray tips right and the ball rolls off into that chute, until the tail slides off the dog's tip and the
// tray drops back onto its stop. Each chute runs on to its own well in the cabinet beside the shaft, the lowest
// chute's well nearest and the higher chutes over the nearer wells to theirs, and at the foot of each well stands a
// cup, behind the glass. The cups stand at three heights; the lowest is trimmed in silver, the middle one in gold.
// So the car empties at the first dog it comes down onto, and to fill a cup the ball must go up just past the dog of
// the chute over that cup's well and come back down. Stopping the car level with a chute does nothing; taking a ball
// past a higher dog empties it into that dog's chute on the way down, and the top of the shaft is past the top dog.
// The balls go in through the hatch at the bottom and wait on the rack outside it; a ball dropped into the empty
// shaft rolls back out to the rack.
//
// Variants: which well's cup stands lowest, which in the middle and which on top. The shaft, the drum, the car, the
// dogs, the chutes and the wells are the same in all three; the cups' floors stand at 20, 45 and 70 cm, in a
// different order under the wells (the near well is the lowest chute's, the far well the top chute's):
//   v0  near well the lowest cup, middle well the middle cup, far well the top cup: gold up 6 and down, silver up 3
//       and down
//   v1  near well the lowest cup, middle well the top cup, far well the middle cup: gold up to the top (9) and down,
//       silver up 3 and down
//   v2  near well the middle cup, middle well the lowest cup, far well the top cup: gold up 3 and down, silver up 6
//       and down
// The car moves exactly alike in every variant, whatever is clicked and whenever, so a ball leaves the tray by the
// same chute and ends in the same well in all three: the near well's after 3 to 5 clicks up and back, the middle
// well's after 6 to 8, the far well's from the top, and below 3 it comes back on the tray. The middle cup stands
// under a different well in each variant, so no play of any kind, a solution, a sweep, the counts of all three in
// turn or a plan timed to catch the car between stops, puts the gold in the middle cup in two variants: no variant's
// solution opens another, and no one plan solves two. A player tells them apart by looking at the cups, which stands
// lowest and which in the middle by their heights and their silver and gold trims, and which well each stands under.
//
// How it is built. The car's guide is heavily damped, so it comes down at about 11 cm/s however many stops it
// is sent: even five stops at once, the tray stays tipped on a dog long enough to empty. One stop past a dog,
// the tail's underside stands 6.5 cm over it, 2 cm more than the dog needs to fall back behind the tail, and one
// stop down from there tips the tray 15 degrees; the tail slides off at about 26 degrees, in the next stop. The
// tray's weight sits well left of its pivot, so a ball set down anywhere on it never tips it. The tray and the
// balls are frictionless: a ball resting on a tray hung from a cable otherwise creeps round on the spot. The
// dogs are heavy, so the tail resting on one does not set it chattering. The top of the shaft has a third dog, not a
// fixed bar tipping the tray as the car arrives: a bar holding the tray down while the cable holds the car up buzzes
// in this engine. A ball drops down its well onto a ramp at the foot, which runs out under the well's right wall into
// the cup, so the cup keeps a glass lid over it, out of reach behind the front glass anyway. The cabinet is built of
// the same parts in the same order in every variant, some of them at other heights, and nothing in it touches the car,
// the tray or the dogs, so the engine steps them alike in all three until a ball is in a well. The hatch's top is
// below the lowest chute, so nothing set down through it can reach a chute.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const SX = -0.2; // the shaft's centre line
const HW = 0.19; // half the shaft's inside width
const G = 0.02; // glass
const ZBK = -2.94; // the backboard's face
const ZC = -2.905; // the car's back plate and the cable
const ZT = -2.78; // the tray's centre line, and the line the tail, the dogs and the balls move in
const TD = 0.18; // the tray's depth
const ZF = -2.67; // the front glass's inside face
const STEP = 0.15; // the car's travel a click
const STOPS = 9;
const TURN = Math.PI / 2;
const RD = STEP / TURN; // the drum's radius
const P0 = 0.45; // the tray's pivot at the bottom
const P = (k: number) => P0 + k * STEP;
const TRAY = 0.17; // half the tray's width
const SLOPE = 4; // the tray's floor falls this many degrees to its left lip
const TAIL = 0.34; // pivot to the tail's tip
const TAIL_T = 0.03;
const DOG_C = 0.025; // the dog's hinge stands this far beyond the tail's tip
const DOG_B = 0.035; // and the dog reaches this far in under the tail
const DOG_T = 0.032;
const GAP = 0.065; // one stop past a dog, the tail's underside stands this far over the dog
const K1 = 3, K2 = 6, K3 = 9; // one stop past each dog, lowest first; the top stop is past the top dog
const dogTop = (k: number) => P(k) - TAIL_T / 2 - GAP;
const MOUTH = 0.3;
const F1 = dogTop(K1) - 0.22, F2 = dogTop(K2) - 0.22, F3 = dogTop(K3) - 0.22;
const X0 = SX + HW; // the right wall's inside face, where the chutes start
const CHUTE = trig.tan((8 * Math.PI) / 180); // the chutes fall this much a metre
const WELL = 0.11; // a well's inside width
const WALL = 0.015;
const CUP = 0.13; // a cup's inside length
const OPEN = 0.11; // the opening at a well's foot, under its right wall, from the ramp to the wall
// Each chute ends over its own well, the lowest chute's nearest the shaft; at the foot of each well a ramp runs out
// under the well's right wall into its cup.
const wellX = (well: number) => X0 + G + well * (WELL + WALL + CUP + WALL); // a well's inside left side
const cupX = (well: number) => wellX(well) + WELL + WALL; // its cup's inside left end
const XE = cupX(2) + CUP; // the cabinet's end wall
const FOOT = [0.25, 0.5, 0.75]; // the ramp's foot in the well of the lowest, the middle and the top cup
const TOPY = P(STOPS) + 0.32;
const YP = TOPY + 0.17, RW = 0.05; // the pulleys
const XD = SX - 0.9, YD = 1.15; // the drum
const CAR_DAMP = 550;
const RACK = 0.37; // the plinth's top at the back of the shaft
const FALL = trig.tan((4 * Math.PI) / 180); // the plinth's top falls this much a metre towards the front
const ZR = ZF + G + 0.26; // the rack's lip

const WOOD = '#c9b48f', DARK = '#5e5548', CAR = '#6f8fb8', GOLD = '#e2b437', SILVER = '#c3c8ce';

// The variants: how high the cup at the foot of each well stands, and so which chute, and which dog, fills the lowest
// cup, the middle cup and the top cup. rank[i] is the place of the cup under the i-th chute from the bottom: 0 the
// lowest cup, 1 the middle cup, 2 the top cup. The shaft, the car, the drum and the dogs are the same in each.
interface Variant { rank: readonly number[] }
const VARIANTS: Variant[] = [{ rank: [0, 1, 2] }, { rank: [0, 2, 1] }, { rank: [1, 0, 2] }];
const DOGS = [K1, K2, K3];

export default defineRoom({
  id: 'dogs-on-the-way-down',
  number: 83,
  title: 'Dumbwaiter and cups',
  group: 'Rolling balls',
  abilities: [],
  goal: 'Put the gold ball in the middle cup and the silver ball in the lowest cup.',
  notes: 'The crank winds the car up and down the shaft. Its floor is a tray on a pivot across its middle; the tray\'s tail reaches out through the slot in the left wall, past the three dogs. Balls go onto the tray through the hatch at the bottom.',
  palette: 'meadow',
  size: [6, 3, 6],
  spawn: { at: [-0.3, -0.7], look: [-0.3, 1.22, -2.8] },
  variants: VARIANTS,
  solution: ({ rank }: Variant) => {
    // Each ball just past the dog of the chute over its cup's well, and back down.
    const gold = DOGS[rank.indexOf(1)], silver = DOGS[rank.indexOf(0)];
    return [
      { take: 'gold ball' },
      { put: 'gold ball', on: 'tray' },
      { click: 'crank', times: gold },
      { click: 'crank', times: -gold },
      { take: 'silver ball' },
      { put: 'silver ball', on: 'tray' },
      { click: 'crank', times: silver },
      { click: 'crank', times: -silver },
    ];
  },
  build(r, { rank }: Variant) {
    // The frame: the backboard, the car's guide and the dogs' brackets.
    const bx0 = SX - 0.5, bx1 = XE + G + 0.06;
    const frameParts: PartDef[] = [
      part.box([bx1 - bx0, TOPY + 0.04, ZBK + 3.0], { at: [(bx0 + bx1) / 2, (TOPY + 0.04) / 2, (ZBK - 3.0) / 2], color: '#efe6d2' }),
      part.box([0.04, TOPY - RACK, ZC - 0.012 - ZBK], { at: [SX, (TOPY + RACK) / 2, (ZBK + ZC - 0.012) / 2], color: DARK }),
    ];
    for (const k of [K1, K2, K3]) {
      const hy = dogTop(k) - DOG_T / 2, hx = SX - TAIL - DOG_C;
      frameParts.push(
        part.box([0.03, 0.03, ZT - 0.03 - ZBK], { at: [hx, hy, (ZBK + ZT - 0.03) / 2], color: DARK, visualOnly: true }),
        part.box([0.015, 0.025, 0.06], { at: [hx - 0.0225, hy + DOG_T / 2 + 0.0125, ZT], color: DARK, visualOnly: true }),
        part.box([0.015, 0.05, 0.02], { at: [hx - 0.0225, hy + 0.015, ZT - 0.04], color: DARK, visualOnly: true }),
        part.box([0.1, 0.1, 0.006], { at: [hx - 0.01, hy, ZBK + 0.003], color: DARK, visualOnly: true }),
      );
    }
    const frame = r.body({ name: 'frame', at: [0, 0, 0], fixed: true, parts: frameParts });

    // The plinth: the shaft's floor falls out under the hatch to the rack where the balls wait. The rack's rim stands
    // 2 mm proud of the plinth's faces outside, so the two never share a face.
    const plinth: Vec3[] = [];
    for (const x of [SX - HW - G, SX + HW + G]) plinth.push([x, 0, ZBK], [x, RACK, ZBK], [x, 0, ZR], [x, RACK - (ZR - ZBK) * FALL, ZR]);
    const proud = 0.002;
    r.body({
      name: 'plinth', at: [0, 0, 0], fixed: true, color: WOOD,
      parts: [
        part.hull(plinth),
        part.box([2 * (HW + G + proud), 0.1, 0.02 + proud], { at: [SX, RACK - (ZR - ZBK) * FALL + 0.045 - 0.05, ZR - 0.01 + proud / 2] }),
        ...[-1, 1].map((sx) => part.box([0.02 + proud, 0.1, ZR - ZF - G], { at: [SX + sx * (HW + G - 0.01 + proud / 2), RACK - (ZR - ZBK) * FALL + 0.045 - 0.05, (ZR + ZF + G) / 2] })),
      ],
    });

    // The glass: the left wall, slotted for the tail; the right wall, open at the three chutes; the front, open
    // at the hatch.
    const hatchTop = P0 + 0.11;
    const glass = (parts: PartDef[]) => r.body({ at: [0, 0, 0], fixed: true, role: 'glass', parts });
    const lx = SX - HW - G / 2, slot = 0.03, y0 = RACK - 0.01;
    glass([
      part.box([G, TOPY - y0, ZT - slot - ZBK], { at: [lx, (TOPY + y0) / 2, (ZBK + ZT - slot) / 2], clear: true }),
      part.box([G, TOPY - y0, ZF - ZT - slot], { at: [lx, (TOPY + y0) / 2, (ZF + ZT + slot) / 2], clear: true }),
    ]);
    const rx = X0 + G / 2;
    const segs: [number, number][] = [[y0, F1], [F1 + MOUTH, F2], [F2 + MOUTH, F3], [F3 + MOUTH, TOPY]];
    glass(segs.map(([a, b]) => part.box([G, b - a, ZF - ZBK], { at: [rx, (a + b) / 2, (ZF + ZBK) / 2], clear: true })));
    glass([
      part.box([2 * (HW + G), TOPY - hatchTop, G], { at: [SX, (TOPY + hatchTop) / 2, ZF + G / 2], clear: true }),
      part.box([XE - X0 - G, TOPY, G], { at: [(XE + X0 + G) / 2, TOPY / 2, ZF + G / 2], clear: true }),
    ]);
    // The shaft's corner posts, the lintel over the hatch, and the cap.
    const postX = [SX - HW - G - 0.0125, XE + G + 0.0125];
    r.body({
      name: 'shaft', at: [0, 0, 0], fixed: true, color: DARK,
      parts: [
        ...postX.map((x) => part.box([0.025, TOPY, 0.03], { at: [x, TOPY / 2, ZF + G + 0.015] })),
        part.box([2 * (HW + G), 0.015, 0.02], { at: [SX, hatchTop + 0.0075, ZF + G + 0.01] }),
        // Strips along the edges of the slot in the left wall.
        ...[-1, 1].map((sz) => part.box([G + 0.006, TOPY - y0, 0.008], { at: [lx, (TOPY + y0) / 2, ZT + sz * (slot + 0.004)], visualOnly: true })),
        part.box([XE + G + 0.02 - (SX - HW - G - 0.04), 0.04, ZF + G + 0.02 - ZBK], { at: [(XE + G + 0.02 + SX - HW - G - 0.04) / 2, TOPY + 0.02, (ZF + G + 0.02 + ZBK) / 2], color: WOOD }),
      ],
    });

    // The cabinet: three chutes, each running on to its own well, and at the foot of each well a ramp out under the
    // well's right wall into a cup with a glass lid, trimmed in silver for the lowest cup and gold for the middle one.
    // The cups stand on pedestals of the variant's heights. A higher chute runs on over the nearer wells and cups, and
    // the wall between a cup and the next well rises to that well's chute.
    const throughDepth = (outline: [number, number][]) => part.hull(outline.flatMap(([x, y]): Vec3[] => [[x, y, ZBK], [x, y, ZF]]));
    const midZ = (ZF + ZBK) / 2, depth = ZF - ZBK;
    const cab: PartDef[] = [part.box([G, TOPY, ZF + G - ZBK], { at: [XE + G / 2, TOPY / 2, (ZF + G + ZBK) / 2] })];
    const lids: PartDef[] = [];
    const cups: { left: number; foot: number }[] = [];
    [F1, F2, F3].forEach((F, well) => {
      const wellLeft = wellX(well), wellRight = wellLeft + WELL, cupLeft = cupX(well), cupRight = cupLeft + CUP;
      const chuteEnd = F - (wellLeft - X0) * CHUTE, foot = FOOT[rank[well]], base = foot - 0.09;
      cab.push(throughDepth([[X0, F], [wellLeft, chuteEnd], [wellLeft, chuteEnd - 0.03], [X0, F - 0.03]]));
      if (well > 0) cab.push(part.box([WALL, chuteEnd - 0.03, depth], { at: [wellLeft - WALL / 2, (chuteEnd - 0.03) / 2, midZ] }));
      const wallTop = (well === 0 ? F + MOUTH : chuteEnd) + 0.08;
      cab.push(part.box([WALL, wallTop - foot - OPEN, depth], { at: [wellRight + WALL / 2, (wallTop + foot + OPEN) / 2, midZ] }));
      cab.push(throughDepth([[wellLeft, foot + 0.022], [cupLeft, foot], [cupLeft, base], [wellLeft, base]]));
      const cupFloor: [number, number][] = [[cupLeft, foot - 0.044], [cupRight, foot - 0.054]];
      cab.push(throughDepth([...cupFloor, [cupRight, base], [cupLeft, base]]));
      cab.push(part.box([cupRight - wellLeft, base, depth], { at: [(wellLeft + cupRight) / 2, base / 2, midZ] }));
      // The cup's trim along the glass, from its floor up to its rim.
      const trim = [...cupFloor, [cupRight, foot], [cupLeft, foot]].flatMap(([x, y]): Vec3[] => [[x, y, ZF - 0.012], [x, y, ZF]]);
      cab.push(part.hull(trim, { color: [SILVER, GOLD, WOOD][rank[well]] }));
      lids.push(part.box([CUP, 0.01, depth], { at: [cupLeft + CUP / 2, foot + 0.095, midZ], clear: true }));
      cups[rank[well]] = { left: cupLeft, foot };
    });
    r.body({ name: 'cabinet', at: [0, 0, 0], fixed: true, color: WOOD, parts: cab });
    glass(lids);
    const cupZone = (place: number) => r.zone({ name: `cup ${place}`, at: [cups[place].left + CUP / 2, cups[place].foot, midZ], size: [CUP, 0.1, depth] });
    const lowest = cupZone(0), middle = cupZone(1);

    // The car: a back plate on the guide, hung from the cable by its crosshead.
    const car = r.body({
      name: 'car', at: [SX, P0, ZC], mass: 3, color: CAR,
      parts: [
        part.box([0.12, 0.26, 0.02], { at: [0, 0.11, 0] }),
        part.box([0.12, 0.03, 0.03], { at: [0, 0.255, 0] }),
        part.cylinder(0.012, ZT - TD / 2 - ZC + 0.01, { at: [0, 0, (ZT - TD / 2 - ZC) / 2], rot: [90, 0, 0], color: DARK, visualOnly: true }),
      ],
    });
    r.slide(frame, car, { at: [SX, P0, ZC], axis: [0, 1, 0], limits: [-0.005, STOPS * STEP + 0.03], friction: CAR_DAMP });

    // The tray: its floor falls a little to the left lip, so a ball rests there; a tail out through the slot, and
    // a weight under its left half that holds it down on its stop.
    const lip = (x: number, w: number, z: number, d: number, h: number) => part.box([w, h, d], { at: [x, h / 2 - 0.015, z] });
    const tray = r.body({
      name: 'tray', at: [SX, P0, ZT], mass: 3, color: CAR, friction: 0,
      parts: [
        part.box([2 * TRAY, 0.02, TD], { rot: [0, 0, SLOPE] }),
        lip(-TRAY + 0.0075, 0.015, 0, TD, 0.055),
        lip(0, 2 * TRAY, TD / 2 - 0.005, 0.01, 0.045),
        lip(0, 2 * TRAY, -TD / 2 + 0.005, 0.01, 0.045),
        part.box([TAIL - TRAY, TAIL_T, 0.03], { at: [-(TAIL + TRAY) / 2, 0, 0] }),
        part.box([0.13, 0.05, 0.15], { at: [-0.095, -0.035, 0] }),
      ],
    });
    r.hinge(car, tray, { at: [SX, P0, ZT], axis: [0, 0, -1], limits: [0, 0.6], friction: 0.05 });

    // The dogs, on brackets outside the left wall.
    for (const k of [K1, K2, K3]) {
      const hy = dogTop(k) - DOG_T / 2, hx = SX - TAIL - DOG_C;
      const dog = r.body({
        name: k === K1 ? 'lowest dog' : k === K2 ? 'middle dog' : 'top dog', at: [hx, hy, ZT], mass: 1.5, color: 0, friction: 0.2,
        parts: [
          part.box([DOG_C + DOG_B + 0.03, DOG_T, 0.05], { at: [(DOG_C + DOG_B - 0.03) / 2, 0, 0] }),
          part.cylinder(0.021, 0.056, { rot: [90, 0, 0], visualOnly: true }),
          part.cylinder(0.012, 0.07, { rot: [90, 0, 0], color: DARK, visualOnly: true }),
        ],
      });
      r.hinge(frame, dog, { at: [hx, hy, ZT], axis: [0, 0, 1], limits: [0, 1.4], friction: 0.02 });
    }

    // The drum and its crank on a post beside the shaft, and the cable up over two pulleys to the car.
    const post = r.body({
      at: [XD, 0, -2.97], fixed: true, color: WOOD,
      parts: [part.box([0.1, YP + 0.1, 0.06], { at: [0, (YP + 0.1) / 2, 0] }), part.cylinder(0.02, 0.06, { at: [0, YD, 0.04], rot: [90, 0, 0], color: DARK })],
    });
    const drum = r.body({
      name: 'drum', at: [XD, YD, ZC], mass: 20, role: 'worked',
      parts: [
        part.cylinder(RD, 0.05, { rot: [90, 0, 0] }),
        part.cylinder(RD + 0.03, 0.01, { at: [0, 0, -0.03], rot: [90, 0, 0] }),
        part.cylinder(0.17, 0.02, { at: [0, 0, 0.035], rot: [90, 0, 0] }),
      ],
    });
    const winch = r.hinge(post, drum, {
      at: [XD, YD, ZC], axis: [0, 0, -1], stops: Array.from({ length: STOPS + 1 }, (_, i) => i * TURN),
      stiffness: 300, damping: 80, maxForce: 14,
      handle: { name: 'crank', at: [0, 0, 0.045], normal: [0, 0, 1] },
    });
    const wheel = (x: number) => [
      part.cylinder(RW, 0.025, { at: [x, YP, ZC], rot: [90, 0, 0], color: DARK }),
      part.cylinder(0.01, 0.07, { at: [x, YP, ZC - 0.03], rot: [90, 0, 0] }),
    ];
    r.body({ at: [0, 0, 0], fixed: true, color: WOOD, parts: [...wheel(XD + RD + RW), ...wheel(SX - RW), part.box([0.04, YP - TOPY, 0.04], { at: [SX - RW, (YP + TOPY) / 2, ZC - 0.05] })] });
    r.cable({
      points: [
        [r.room, [XD + RD, YD, ZC]],
        [r.room, [XD + RD, YP, ZC]],
        [r.room, [XD + RD + RW, YP + RW, ZC]],
        [r.room, [SX - RW, YP + RW, ZC]],
        [r.room, [SX, YP, ZC]],
        [car, [SX, P0 + 0.27, ZC]],
      ],
      drum: { joint: winch, radius: RD },
    });

    // The balls wait on the rack outside the hatch.
    const ball = (name: string, x: number, color: string): BodyRef => r.ball({
      name, at: [x, RACK - (ZR - 0.05 - ZBK) * FALL + 0.042, ZR - 0.06], radius: 0.04, mass: 0.4,
      color, friction: 0, restitution: 0, linearDamping: 0.05, angularDamping: 0.4, carry: true,
    });
    const gold = ball('gold ball', SX - 0.07, GOLD);
    const silver = ball('silver ball', SX + 0.07, SILVER);

    r.goal(middle.holds(gold), lowest.holds(silver));
  },
});
