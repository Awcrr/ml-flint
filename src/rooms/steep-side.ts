//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ridge and trolleys: a brass ball has to reach a glass case at the top of a ridge, and it gets there only riding up the
// gentle side, hauled by the steep one.
//
// A ridge of rails peaks in the middle of the room: a steep run (50°) climbs to it from the left floor, a gentle
// run (15°) from a deck on the right. A trolley rides each run on free wheels, and one cable over a pulley at the
// peak joins them, so one rises as far as the other falls. Along a slope only the slope's share of a weight pulls
// (sin 50° is three times sin 15°), so the steep trolley outpulls the empty gentle one: the gentle trolley rests on
// its top stop near the peak, by the glass case, and the steep one hangs a little short of its foot. The steep
// trolley carries an open cup on a post. The gentle trolley's cup sits on a pin atop a fork, a weighted bob hanging
// below its far side, and from an arm out of its near side hangs a lever, on one of three pegs, with a pin at its
// foot; a dog stands beside the run just under the top of its travel. Coming down, the lever knocks the dog flat and
// passes; coming up, it catches on the dog, which tips the cup forward until the lever rides over the dog's top and
// lets the cup swing back. A brass ball in the cup is by then far enough forward to tip it the rest of the way, and
// it pours into the case. The lever catches only if it hangs in line with the dog: on another peg it passes by,
// touching nothing, and the cup comes up untipped. The lever is carried from peg to peg and goes nowhere else. The
// gentle cup's floor is two strips either side of a slot as wide as the trough's: the brass rides on them, an iron
// drops straight through, past the fork's open middle, and rolls away. (An iron riding up in that cup would tip it
// past the dog and hold it leaning out over the case for seconds, time enough to drop the brass in by hand.)
//
// So the brass must arrive at the top of the gentle run riding up from below: down with the gentle trolley, then
// back up hauled by the steep side, with the lever in line with the dog. Put in the gentle cup, the brass carries that
// trolley down; then an iron ball in the steep trolley, now up beside the peak, outpulls the brass on the gentle slope
// and hauls it up past the dog. An iron put in the steep trolley first, so that the brass set in the gentle cup stays
// up at the top, leaves it there: it never came past the dog. The brass in the steep cup at the foot moves nothing:
// the steep side pulls far harder still.
//
// Variants: which peg the dog stands in line with, the first (v0, where the lever starts), the second (v1) or the
// third (v2); nothing else differs. v0's answer is the room's own: the brass, then the iron. v1's and v2's put the
// lever on their peg first. A player tells the variants apart by looking along the arm at the dog, or by trying,
// cheaply and undoably: a lever on the wrong peg comes up past the dog without catching, and taking the iron out of
// the steep cup lets the brass ride down again for another try. No variant's answer opens another, and none lies on
// the way to another's: played on another variant, each leaves the brass at the top untipped and held up by the iron,
// the very state the room's crux is about, and moving the lever then does nothing, since it has passed the dog. Only
// the brass riding down again, the iron out, and up again, the iron back, tries another peg. The answers are
// neighbouring pegs: moving the lever from peg to peg opens nothing without a ride
// down and up for each, and a lever one peg out passes the dog untouched.
//
// Riding up past a lever on a wrong peg, the brass comes to the top untipped, and the trolley's stop there jolts it
// forward in the cup. Each trolley's drag keeps that stop slow, and the cup's drag on its pin keeps the brass from
// throwing it over: the fastest arrivals, with the brass dropped back into the cup or moved into it from the steep cup
// while the empty trolley sprints up, tip the cup a little over 3°, where the brass tips it the rest of the way only
// from some 13°.
//
// Pulls along the runs, in kilograms' weight (mass times the sine of the slope): steep trolley 0.79 bare, 1.40
// with an iron; gentle trolley, its cup and lever 0.26 empty, 1.04 with the brass. So the brass goes down against the
// bare steep trolley by 0.25 and comes back up with an iron by 0.36. It takes some 0.14 to tip the cup past the dog:
// less stalls the trolley against it. The brass put back in the empty cup as the dog tips it pours too, if an iron is
// hauling the cup up: the cup's drag on its pin holds it tipped some 15° to 22° for over a second. That is the answer
// by another hand, the lever on the dog's peg and the cup hauled up past the dog after the brass rode it down; hauled
// up by the bare steep trolley, the empty cup is tipped too gently for that, and the brass put back stays. An iron set
// on a rail ahead of the gentle trolley once it is down rides up in front of it, its 0.21 added to the gentle side,
// which only makes the climb harder; at the top the case's legs leave no room to set one there. The case holds the brass
// in a deep trough with a slot along its bottom that an iron drops through, onto a chute that returns it to a basket
// behind the ridge. The trough's near side is a wall standing plumb, its top a sharp edge just under the cup's lip at
// full tip and its back falling steeply away from it; its far side slopes at 70°. So no ball set down by hand rests
// anywhere it could roll in from: a piece set down is lifted at most 6 cm to clear what it overlaps; a ball on the 70°
// slope would need 11 cm, one over the slot sits on the chute 10 cm below and overlaps the slot's edges however it is
// lifted, and one set on the wall's top edge rolls back off it, away from the case, the wall's face being plumb under
// the edge. (With the trough's sides at 55°, the brass set on its near side, open in front of the cup, would roll
// straight in: two actions in any variant.) The chute runs too far under the slot for a ball set on it to be lifted
// into the trough. The steep cup takes one ball: a second one set on top rolls off, or, an iron below the brass, rides
// along stacked. The gentle cup takes only the brass, and each strip's inner edge is bevelled square to it, so it rests
// on a face: on bare edges it can sink slowly through them.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const D2R = Math.PI / 180;
const ZR = -1.4; // the ridge's centre line
const GAUGE = 0.17; // rail centre to rail centre
const RAIL = 0.03;
const PX = -0.3, YP = 0.92; // the peak's rail top
const S_ANG = 50 * D2R, G_ANG = 15 * D2R;
const Y_FOOT = 0.04, Y_DECK = 0.6;
const LS = (YP - Y_FOOT) / trig.sin(S_ANG);
const LG = (YP - Y_DECK) / trig.sin(G_ANG);

interface Run { foot: [number, number]; u: [number, number]; n: [number, number]; rot: number; len: number }
const STEEP: Run = { foot: [PX - LS * trig.cos(S_ANG), Y_FOOT], u: [trig.cos(S_ANG), trig.sin(S_ANG)], n: [-trig.sin(S_ANG), trig.cos(S_ANG)], rot: 50, len: LS };
const GENTLE: Run = { foot: [PX + LG * trig.cos(G_ANG), Y_DECK], u: [-trig.cos(G_ANG), trig.sin(G_ANG)], n: [trig.sin(G_ANG), trig.cos(G_ANG)], rot: -15, len: LG };
/** A point `s` up the run from its low end, `h` out from the rail tops, at depth z. */
const on = (r: Run, s: number, h: number, z = ZR): Vec3 => [r.foot[0] + s * r.u[0] + h * r.n[0], r.foot[1] + s * r.u[1] + h * r.n[1], z];
/** The rail top's height over x. */
const railY = (x: number) => (x < PX ? YP - (PX - x) * trig.tan(S_ANG) : YP - (x - PX) * trig.tan(G_ANG));

// Balls.
const RB = 0.055, MB = 3.0; // brass
const RI = 0.032, MI = 0.8; // iron
const SPIN = 0.3; // the balls' angular damping: they still roll freely, but a spin on the spot dies away

// The gentle cup's lever hangs on one of three pegs along an arm out from the cup's near side, this far in front of the
// ridge line; it starts on the first. Ten centimetres apart, a lever on one peg passes clear of a dog standing in line
// with another, and of its mount. The bob that holds the cup back on its stop and swings it upright again hangs from
// the cup itself, on its far side, so the cup stands the same whether or not the lever is on it. (With the bob on the
// lever, a cup whose lever was taken off as it rode up with the brass would tip forward when the trolley stopped at the
// top, and pour the brass into the case.)
const LEVER_PEGS = [0.16, 0.26, 0.36], Z_BOB = -0.15;
// The masses: the cup with its bob and arm 0.34 kg, the lever (bar and pin) 0.07, and the gentle trolley 0.59.
const CUP_M = 0.34, LEVER_M = 0.07, ARM_R = 0.008;

// Trolleys: a chassis on four wheels, built where they rest at the start: the gentle one on its top stop, the steep
// one hanging from the cable a little short of its foot stop. (Pressed against two stops at once, the cable would
// keep them both chattering; and with the steep trolley on its stop and the gentle one hanging, a brass ball held up
// in the gentle cup would shake it.)
const CH_L = 0.26, CH_T = 0.03, CH_W = 0.2, CH_H = 0.015 + CH_T / 2;
const TRAVEL = 0.6;
const G_TOP = LG - 0.5;
const S_LOW = 0.17, S_SLACK = 0.02;
const HC = 0.05; // the cable runs this far over the rail tops
const FRICTION = 12; // each trolley's drag, so a run takes a few seconds
// The gentle cup's drag on its pin: it tips only as fast as something keeps pushing it (the dog, or the brass well
// forward), so a jolt at the top stop does not throw the brass forward far enough to tip it. Twice as much
// lags the cup behind the dog and the brass never passes its balance.
const CUP_DRAG = 2;

// The cups: a ball rests against the back wall.
const IN = 0.12; // inside width
// The steep cup's front and back walls are tall, so that a ball set on another wedges in.
const WALL = 0.012, CUP_H = 0.1, SIDE_H = 0.06;
// The gentle cup hangs on a pivot atop a fork at the front of its trolley, tipped back against its stop. Its floor
// is two strips with a slot between them as wide as the trough's: the brass rides on the strips, an iron drops
// straight through, past the fork's open middle, onto the chassis and away.
const PIV_S = 0.12, PIV_H = 0.45;
const TILT = 12;
const C_SLOT = 0.08;
const RB_C = 0.08; // the brass's centre over the pivot, in the cup's frame
const FLOOR = RB_C - Math.sqrt(RB * RB - (C_SLOT / 2) ** 2); // the strips' tops over the pivot
const LIP = 0.125, SIDE_TOP = 0.085; // the front and back walls' tops, and the sides', over the pivot
const BACK = RB; // the back wall's inner face behind the pivot: the brass sits right over it
const LEVER = 0.32, R_PIN = 0.012; // pivot to pin, pin radius
// The steep cup stands on a post over its chassis.
const S_POST = 0.3, S_TILT = 5; // its floor falls towards the peak, so a ball rests against the wall

// The dog: a blade on a pin beside the gentle run, standing square to the run so that it folds flat along it.
// Measured along the run from the lever's pin with the trolley at the top; the lever rides up the blade as the
// cup tips and over its top at some 22°, after a brass ball has tipped the cup past its balance (12°).
const DOG_GAP = 0.12;
const DOG_T = 0.012, DOG_L = 0.08;
const RISE = LEVER * (trig.cos(15 * D2R) - trig.cos(37 * D2R)); // the pin's climb up the blade by then

// The case at the peak, in front of the gentle cup at the top: a deep trough with a slot along its bottom. Its near side
// is a wall standing plumb, its top a sharp edge just under the cup's lip at full tip, its back falling steeply from
// that edge; its far side slopes at 70°. A ball set down is lifted at most 6 cm to clear what it overlaps, and nothing
// in the trough lets it rest within that: on a 70° slope it would have to be lifted 11 cm, and beside the plumb wall it
// is over the slot. The brass comes to rest against the wall and on the slope.
const NEAR: [number, number] = [-0.07, -0.135]; // the near wall's top edge, from the pivot
const NEAR_W = 0.045; // the near wall's thickness at its foot
const SLOT_Y = -0.27, SLOT = 0.08, FAR_TOP = -0.11;
const FAR_ANG = 70 * D2R;
const TR_Z = 0.09; // the trough's half length, end wall to end wall
const EAVE = -0.06, ROOF_X = -0.17; // the roof's eaves, and its near end: clear of the cup's swing
const CHUTE_W = 0.1; // the chute's width between its rails

const BRASS = '#d9a93a', IRON = '#56606b', WOOD = '#b98b5c', STEEL = '#7f8a92', DARK = '#4b5258', LIGHT = '#9fb1ba';

/** The variants: which of the cup's pegs the dog stands in line with. */
const VARIANTS = [0, 1, 2] as const;
type Peg = (typeof VARIANTS)[number];

export default defineRoom({
  id: 'steep-side',
  number: 102,
  title: 'Ridge and trolleys',
  group: 'Screws and wedges',
  abilities: ['combined-mechanisms', 'planning'],
  goal: 'Get the brass ball into the glass case at the peak.',
  notes: 'One cable over the pulley joins the two trolleys. The steep trolley\'s cup holds one ball; an iron drops through the slot in the gentle trolley\'s cup. The gentle cup\'s lever hangs on any of the pegs along its arm. Coming up past the dog, a lever in line with it catches on it, and the gentle trolley\'s cup is tipped forward into the case.',
  palette: 'meadow',
  size: [7, 3, 6],
  spawn: { at: [-0.15, 0.45], look: [-0.2, 0.8, ZR] },
  variants: VARIANTS,
  // The lever onto the peg in line with the dog, where it is not there already; then the brass in the gentle cup at
  // the top, which carries it down, and an iron in the steep trolley, which hauls it back up past the dog.
  solution: (peg: Peg) => [
    ...(peg === 0 ? [] : [{ take: 'cup lever' }, { put: 'cup lever', on: 'gentle cup', offset: [0, LEVER_PEGS[peg]] as [number, number] }]),
    { take: 'brass ball' },
    { put: 'brass ball', on: 'gentle cup' },
    { take: 'iron ball 1' },
    { put: 'iron ball 1', on: 'steep trolley' },
  ],
  build(r, peg: Peg) {
    // --- the ridge -------------------------------------------------------------------------------------
    const railParts = (run: Run, s0: number, s1: number, ties: number[]): PartDef[] => {
      const parts: PartDef[] = [];
      for (const dz of [-GAUGE / 2, GAUGE / 2]) {
        parts.push(part.box([s1 - s0, RAIL, RAIL], { at: on(run, (s0 + s1) / 2, -RAIL / 2, ZR + dz), rot: [0, 0, run.rot], color: STEEL }));
      }
      for (const s of ties) parts.push(part.box([0.035, 0.02, GAUGE + 0.08], { at: on(run, s, -RAIL - 0.01), rot: [0, 0, run.rot], color: WOOD, visualOnly: true }));
      return parts;
    };
    // Legs: pairs of posts from the floor to the ties, braced across.
    const legs = (x: number, top: number): PartDef[] => [
      ...[-1, 1].map((sz) => part.box([0.04, top, 0.04], { at: [x, top / 2, ZR + sz * (GAUGE / 2 + 0.03)], color: WOOD })),
      part.box([0.03, 0.03, GAUGE + 0.1], { at: [x, top * 0.45, ZR], color: WOOD, visualOnly: true }),
    ];
    const steepRails = r.body({
      name: 'steep rails', at: [0, 0, 0], fixed: true,
      parts: [
        ...railParts(STEEP, 0, LS, [0.12, 0.4, 0.68, 0.96]),
        ...legs(on(STEEP, 0.68, 0)[0], railY(on(STEEP, 0.68, 0)[0]) - RAIL - 0.02),
        // The buffer at the foot.
        part.box([0.05, 0.06, GAUGE + 0.04], { at: on(STEEP, S_LOW - S_SLACK - CH_L / 2 - 0.025, 0.03), rot: [0, 0, 50], color: DARK }),
      ],
    });
    const gentleRails = r.body({
      name: 'gentle rails', at: [0, 0, 0], fixed: true,
      parts: [
        ...railParts(GENTLE, 0, LG, [0.06, 0.36, 0.66, 0.96, 1.18]),
        ...legs(on(GENTLE, 0.66, 0)[0], railY(on(GENTLE, 0.66, 0)[0]) - RAIL - 0.02),
        ...legs(PX + 0.02, YP - RAIL - 0.02),
      ],
    });
    // The deck the gentle run climbs from.
    const deckX0 = on(GENTLE, 0, 0)[0] - 0.03, deckX1 = deckX0 + 0.55;
    r.body({
      name: 'deck', at: [0, 0, 0], fixed: true, color: WOOD,
      parts: [
        part.box([deckX1 - deckX0, 0.04, 0.46], { at: [(deckX0 + deckX1) / 2, Y_DECK - 0.02, ZR] }),
        ...[deckX0 + 0.04, deckX1 - 0.04].flatMap((x) => [-1, 1].map((sz) => part.box([0.05, Y_DECK - 0.04, 0.05], { at: [x, (Y_DECK - 0.04) / 2, ZR + sz * 0.19] }))),
        ...[-1, 1].map((sz) => part.box([deckX1 - deckX0 - 0.08, 0.04, 0.03], { at: [(deckX0 + deckX1) / 2, 0.2, ZR + sz * 0.19], visualOnly: true })),
      ],
    });
    r.box({ at: [on(GENTLE, 0, 0)[0] + 0.03, Y_DECK + 0.03, ZR], size: [0.05, 0.06, GAUGE + 0.04], fixed: true, color: DARK });

    // The pulley at the peak, between the rails.
    const RW = 0.045;
    r.body({
      at: [PX, YP + HC - RW, ZR], fixed: true, color: STEEL,
      parts: [
        part.cylinder(RW, 0.025, { rot: [90, 0, 0], color: DARK, visualOnly: true }),
        part.cylinder(0.012, GAUGE - 0.02, { rot: [90, 0, 0], visualOnly: true }),
      ],
    });

    // --- the gentle trolley ------------------------------------------------------------------------------
    const wheels = (run: Run): PartDef[] => [-1, 1].flatMap((ss) => [-1, 1].map((sz) =>
      part.cylinder(0.024, 0.02, { at: [ss * 0.09 * run.u[0] + (0.024 - CH_H) * run.n[0], ss * 0.09 * run.u[1] + (0.024 - CH_H) * run.n[1], sz * GAUGE / 2], rot: [90, 0, 0], color: DARK, visualOnly: true })));
    const gc = on(GENTLE, G_TOP, CH_H);
    const pv = on(GENTLE, G_TOP + PIV_S, 0);
    pv[1] += PIV_H;
    // The fork: a prong each side of the cup, clear of its slot, standing on the chassis's front end.
    const prongZ = IN / 2 + 0.024;
    const prongBase = railY(pv[0]) + CH_H + CH_T / 2 - 0.01 - gc[1];
    const prongH = pv[1] + 0.012 - gc[1] - prongBase;
    const gentle = r.body({
      name: 'gentle trolley', at: gc, mass: 0.59, color: 1,
      parts: [
        part.box([CH_L, CH_T, CH_W], { rot: [0, 0, GENTLE.rot] }),
        ...[-1, 1].map((sz) => part.box([0.03, prongH, 0.016], { at: [pv[0] - gc[0] + 0.01, prongBase + prongH / 2, sz * prongZ] })),
        ...wheels(GENTLE),
      ],
    });
    r.slide(gentleRails, gentle, { at: gc, axis: [GENTLE.u[0], GENTLE.u[1], 0], limits: [-TRAVEL, 0], friction: FRICTION });

    /** Parts turned by `deg` about z, around the point (x, y) of their frame. */
    const tilted = (parts: PartDef[], [ox, oy]: [number, number], deg: number): PartDef[] => {
      const c = trig.cos(deg * D2R), sn = trig.sin(deg * D2R);
      return parts.map((p) => {
        const dx = p.at[0] - ox, dy = p.at[1] - oy;
        return { ...p, at: [ox + dx * c - dy * sn, oy + dx * sn + dy * c, p.at[2]] as Vec3, rot: [p.rot[0], p.rot[1], p.rot[2] + deg] as Vec3 };
      });
    };
    // A cup in its own frame, the back wall towards +x, walls `t` thick.
    const cupShell = (front: number, back: number, floor: number, t: number): PartDef[] => {
      const len = back - front, cx = (front + back) / 2, h = CUP_H + t, hs = SIDE_H + t;
      return [
        part.box([len + 2 * t, t, IN + 2 * t], { at: [cx, floor - t / 2, 0] }),
        ...[back + t / 2, front - t / 2].map((x) => part.box([t, h, IN + 2 * t], { at: [x, floor - t + h / 2, 0] })),
        ...[-1, 1].map((sz) => part.box([len, hs, t], { at: [cx, floor - t + hs / 2, sz * (IN + t) / 2] })),
      ];
    };
    // The gentle cup: walls thin, so that most of its weight is in the bob and it swings back upright once empty; its
    // floor two strips either side of the slot, and cheeks down its sides to the pin.
    const slotCup = (front: number, back: number, t: number): PartDef[] => {
      const len = back - front, cx = (front + back) / 2, y0 = FLOOR - t;
      return [
        // Each strip's inner edge is bevelled square to the brass where it rests on it, so the brass bears on a face.
        ...[-1, 1].map((sz) => {
          const nz = C_SLOT / 2 / RB, ny = (RB_C - FLOOR) / RB, s0 = (0.9 * t) / nz;
          const zIn = C_SLOT / 2 - ny * s0, yIn = FLOOR - nz * s0, zOut = IN / 2 + t;
          const section: [number, number][] = [[zOut, FLOOR], [C_SLOT / 2, FLOOR], [zIn, yIn], [zIn, FLOOR - t], [zOut, FLOOR - t]];
          return part.hull(section.flatMap(([z, y]) => [-1, 1].map((sx): Vec3 => [cx + sx * (len / 2 + t), y, sz * z])));
        }),
        ...[back + t / 2, front - t / 2].map((x) => part.box([t, LIP - y0, IN + 2 * t], { at: [x, (LIP + y0) / 2, 0] })),
        ...[-1, 1].map((sz) => part.box([len, SIDE_TOP - y0, t], { at: [cx, (SIDE_TOP + y0) / 2, sz * (IN + t) / 2] })),
        ...[-1, 1].map((sz) => part.box([0.04, y0 + 0.02, t], { at: [0, (y0 - 0.02) / 2, sz * (IN + t) / 2], visualOnly: true })),
      ];
    };
    const down = (d: number, z: number): Vec3 => [d * trig.sin(TILT * D2R), -d * trig.cos(TILT * D2R), z];
    // The bob hangs a little behind the plumb line, so the empty cup sits firmly on its stop.
    const back = (p: Vec3, d: number): Vec3 => [p[0] + d * trig.cos(TILT * D2R), p[1] + d * trig.sin(TILT * D2R), p[2]];
    const cup = r.body({
      name: 'gentle cup', at: pv, rot: [0, 0, -TILT], mass: CUP_M, color: 1, friction: 0.5,
      parts: [
        ...slotCup(BACK - IN, BACK, 0.007),
        // The arm the lever hangs on: a rod out from the cup's side along its pin, with a collar at each peg.
        part.cylinder(ARM_R, LEVER_PEGS[2] + 0.03 - IN / 2 - 0.007, { at: [0, 0, (LEVER_PEGS[2] + 0.03 + IN / 2 + 0.007) / 2], rot: [90, 0, 0], color: DARK }),
        ...LEVER_PEGS.map((z) => part.cylinder(ARM_R + 0.006, 0.02, { at: [0, 0, z], rot: [90, 0, 0], color: STEEL, visualOnly: true })),
        part.cylinder(0.02, 0.15, { rot: [90, 0, 0], color: STEEL, visualOnly: true }),
        // The bob, plumb below the far side, a little behind the plumb line, on an arm and a hanger.
        part.box([0.02, 0.02, 0.01 - Z_BOB - IN / 2], { at: [0, 0, (Z_BOB - 0.01 - IN / 2) / 2], color: DARK, visualOnly: true }),
        part.box([0.02, 0.25, 0.016], { at: down(0.125, Z_BOB - 0.01), rot: [0, 0, TILT], color: DARK, visualOnly: true }),
        part.box([0.08, 0.08, 0.04], { at: back(down(0.25, Z_BOB), 0.015), rot: [0, 0, TILT], color: DARK }),
      ],
    });
    r.hinge(gentle, cup, { at: pv, axis: [0, 0, 1], limits: [0, 2.18], friction: CUP_DRAG });
    // The lever: a bar down from the arm past the rails, plumb while the cup rests on its stop, with a pin at its foot.
    // It rides welded on its peg, as if it were part of the cup.
    const pegAt = (k: number): Vec3 => [pv[0], pv[1], pv[2] + LEVER_PEGS[k]];
    const lever = r.body({
      name: 'cup lever', at: pegAt(0), rot: [0, 0, -TILT], mass: LEVER_M, carry: true, seatsOnly: true, color: DARK,
      parts: [
        part.box([0.02, LEVER, 0.016], { at: down(LEVER / 2, 0), rot: [0, 0, TILT] }),
        part.cylinder(R_PIN, 0.06, { at: down(LEVER, 0.01), rot: [90, 0, 0], color: STEEL }),
        part.cylinder(ARM_R + 0.009, 0.03, { rot: [90, 0, 0], visualOnly: true }),
      ],
    });
    LEVER_PEGS.forEach((_, k) => r.seat({
      name: `cup peg ${k + 1}`, body: cup, at: pegAt(k), rot: [0, 0, -TILT], accepts: [lever], radius: 0.045, attach: 'weld',
      ...(k === 0 ? { holding: lever } : {}),
    }));

    // --- the dog -------------------------------------------------------------------------------------------
    // Run coordinates: along the run from its foot (s) and out from the rail tops (n).
    const toRun = (x: number, y: number) => [(x - GENTLE.foot[0]) * GENTLE.u[0] + (y - GENTLE.foot[1]) * GENTLE.u[1], (x - GENTLE.foot[0]) * GENTLE.n[0] + (y - GENTLE.foot[1]) * GENTLE.n[1]];
    const [sPin, nPin] = toRun(pv[0], pv[1] - LEVER);
    const sDog = sPin - R_PIN - DOG_GAP - DOG_T / 2;
    const nPivot = nPin - R_PIN + RISE - DOG_L;
    // It stands in line with the variant's peg, beside the pin of a lever hung there.
    const dogZ = ZR + LEVER_PEGS[peg] + 0.025;
    const dogPivot = on(GENTLE, sDog, nPivot, dogZ);
    const dog = r.body({
      name: 'dog', at: dogPivot, rot: [0, 0, GENTLE.rot], mass: 0.15, color: 4,
      parts: [
        part.box([DOG_T, DOG_L, 0.02], { at: [0, DOG_L / 2, 0] }),
        part.box([0.02, 0.05, 0.02], { at: [-0.004, -0.025, 0] }),
        part.box([0.045, 0.03, 0.022], { at: [-0.004, -0.06, 0] }),
      ],
    });
    // Its mount: an arm out from the near rail's tie, a cheek beside the dog, and the axle.
    const mountZ = ZR + LEVER_PEGS[peg] + 0.06;
    const tie = on(GENTLE, sDog, -RAIL - 0.01, (ZR + GAUGE / 2 + mountZ) / 2);
    const dogMount = r.body({
      at: [0, 0, 0], fixed: true, color: WOOD,
      parts: [
        part.box([0.035, 0.02, mountZ - ZR - GAUGE / 2 + 0.03], { at: tie, rot: [0, 0, GENTLE.rot] }),
        part.box([0.035, dogPivot[1] - tie[1] + 0.03, 0.015], { at: [dogPivot[0], (dogPivot[1] + tie[1]) / 2, mountZ] }),
        part.cylinder(0.008, mountZ - dogZ + 0.02, { at: [dogPivot[0], dogPivot[1], (mountZ + dogZ) / 2], rot: [90, 0, 0], color: STEEL, visualOnly: true }),
      ],
    });
    r.hinge(dogMount, dog, { at: dogPivot, axis: [0, 0, 1], limits: [-1.5, 0], friction: 0.02 });

    // --- the case at the peak ------------------------------------------------------------------------------
    const hx = (x: number) => pv[0] + x, hy = (y: number) => pv[1] + y;
    const tan = trig.tan(55 * D2R), tanFar = trig.tan(FAR_ANG);
    const sx1 = NEAR[0], sx0 = sx1 - SLOT;
    const farX = sx0 - (FAR_TOP - SLOT_Y) / tanFar;
    const caseX0 = farX - 0.025;
    // Each side of the trough is a slab with a sharp top edge, so nothing can be set on it.
    const slab = (pts: [number, number][]) => part.hull(pts.flatMap(([x, y]) => [[hx(x), hy(y), ZR - TR_Z], [hx(x), hy(y), ZR + TR_Z]] as Vec3[]), { color: LIGHT });
    const bottom = SLOT_Y - 0.02, wallH = EAVE - bottom;
    const ridge = EAVE + (TR_Z + 0.015) * tan;
    const nearBack = NEAR[0] + NEAR_W, nearLeg = nearBack - 0.01;
    r.body({
      name: 'trough', at: [0, 0, 0], fixed: true, friction: 0.4,
      parts: [
        // The near wall: a ball set just off its top edge falls back, away from the case.
        slab([NEAR, [nearBack, NEAR[1] - NEAR_W * tanFar], [nearBack, bottom], [NEAR[0], bottom]]),
        slab([[farX, FAR_TOP], [sx0, SLOT_Y], [sx0, SLOT_Y - 0.02], [farX, FAR_TOP - 0.025]]),
        // Corner posts under the roof, and legs down to the ridge clear of the chute below the slot and the cup's lever.
        ...[caseX0, ROOF_X + 0.008].flatMap((x) => [-1, 1].map((sz) => part.box([0.016, wallH, 0.016], { at: [hx(x), hy(bottom + wallH / 2), ZR + sz * (TR_Z + 0.012)], color: STEEL }))),
        ...[caseX0, nearLeg].flatMap((x) => [-1, 1].map((sz) => part.box([0.02, hy(bottom) - railY(hx(x)), 0.02], { at: [hx(x), (hy(bottom) + railY(hx(x))) / 2, ZR + sz * (GAUGE / 2 + 0.015)], color: DARK }))),
      ],
    });
    // The glass: a steep ridged roof over the trough's far part, its sides and far end. The near part lies open
    // for the cup to swing into, with nothing there to set a ball on.
    const roofPts = [caseX0 - 0.01, ROOF_X].flatMap((x) => [[hx(x), hy(EAVE), ZR - TR_Z - 0.015], [hx(x), hy(EAVE), ZR + TR_Z + 0.015], [hx(x), hy(ridge), ZR]] as Vec3[]);
    r.body({
      name: 'case', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [
        part.hull(roofPts, { clear: true }),
        part.box([0.008, wallH, 2 * TR_Z], { at: [hx(caseX0), hy(bottom + wallH / 2), ZR], clear: true }),
        ...[-1, 1].map((sz) => part.box([ROOF_X - caseX0, wallH, 0.008], { at: [hx((caseX0 + ROOF_X) / 2), hy(bottom + wallH / 2), ZR + sz * (TR_Z + 0.004)], clear: true })),
      ],
    });

    // The chute under the slot: across the ridge, then down behind it to a basket.
    // It runs 10 cm under the slot: too far for a ball set down on it to be lifted into the trough.
    const chuteY0 = hy(SLOT_Y - 0.1), cx = hx((sx0 + sx1) / 2);
    const z1 = ZR - 0.12, y1 = chuteY0 - 0.062;
    const z2 = ZR - 0.62, y2 = 0.5;
    const chute = (za: number, ya: number, zb: number, yb: number): PartDef[] => {
      const len = trig.hypot(zb - za, yb - ya), a = trig.atan2(yb - ya, za - zb) / D2R;
      const mid: Vec3 = [cx, (ya + yb) / 2, (za + zb) / 2];
      return [
        part.box([CHUTE_W, 0.012, len], { at: mid, rot: [a, 0, 0], color: WOOD }),
        ...[-1, 1].map((sx) => part.box([0.012, 0.05, len], { at: [cx + sx * (CHUTE_W / 2 + 0.006), mid[1] + 0.02, mid[2]], rot: [a, 0, 0], color: WOOD })),
      ];
    };
    r.body({
      at: [0, 0, 0], fixed: true, friction: 0.3, color: WOOD,
      parts: [
        ...chute(ZR + TR_Z + 0.02, chuteY0, z1, y1),
        ...chute(z1 + 0.01, y1 - 0.005, z2, y2),
        // The basket, on a post.
        part.box([0.2, 0.012, 0.2], { at: [cx, y2 - 0.12, z2 - 0.08] }),
        ...[-1, 1].map((sx) => part.box([0.012, 0.08, 0.2], { at: [cx + sx * 0.106, y2 - 0.08, z2 - 0.08] })),
        part.box([0.2, 0.08, 0.012], { at: [cx, y2 - 0.08, z2 - 0.186] }),
        part.box([0.04, y2 - 0.13, 0.04], { at: [cx, (y2 - 0.13) / 2, z2 - 0.08] }),
      ],
    });

    // --- the steep trolley ----------------------------------------------------------------------------------
    const sc = on(STEEP, S_LOW, CH_H);
    const steep = r.body({
      name: 'steep trolley', at: sc, mass: 1.03, color: 0,
      parts: [
        part.box([CH_L, CH_T, CH_W], { rot: [0, 0, STEEP.rot] }),
        part.box([0.035, S_POST, 0.035], { at: [0, S_POST / 2, 0] }),
        ...tilted(cupShell(-IN / 2, IN / 2, S_POST, WALL), [0, S_POST], -S_TILT),
        ...wheels(STEEP),
      ],
    });
    r.slide(steepRails, steep, { at: sc, axis: [STEEP.u[0], STEEP.u[1], 0], limits: [-S_SLACK, TRAVEL + 0.03], friction: FRICTION });

    // The cable, tied to each chassis's uphill end, over the pulley.
    r.cable({
      points: [
        [gentle, on(GENTLE, G_TOP + CH_L / 2, HC)],
        [r.room, on(GENTLE, LG - 0.03, HC)],
        [r.room, on(STEEP, LS - 0.03, HC)],
        [steep, on(STEEP, S_LOW + CH_L / 2, HC)],
      ],
    });

    // --- the balls ---------------------------------------------------------------------------------------------
    // The brass on a stand by the foot of the steep run; the irons in a rack beside it.
    const standX = -1.45, standZ = ZR + 0.55, standH = 0.5;
    r.body({
      at: [standX, 0, standZ], fixed: true, color: WOOD,
      parts: [
        part.cylinder(0.12, 0.03, { at: [0, 0.015, 0] }),
        part.cylinder(0.035, standH - 0.03, { at: [0, standH / 2, 0] }),
        part.cylinder(0.07, 0.02, { at: [0, standH - 0.01, 0] }),
      ],
    });
    const brass = r.ball({ name: 'brass ball', at: [standX, standH + RB, standZ], radius: RB, mass: MB, carry: true, color: BRASS, angularDamping: SPIN });
    r.seat({ name: 'stand', at: [standX, standH + RB + 0.002, standZ], accepts: [brass], radius: 0.1 });
    const rackX = -1.0, rackZ = ZR + 0.65, rackH = 0.3;
    r.body({
      at: [rackX, 0, rackZ], fixed: true, color: WOOD,
      parts: [
        part.box([0.3, 0.025, 0.12], { at: [0, rackH - 0.0125, 0] }),
        ...[-1, 1].map((sx) => part.box([0.03, rackH - 0.025, 0.03], { at: [sx * 0.12, (rackH - 0.025) / 2, 0] })),
        ...[-1, 1].map((sz) => part.box([0.3, 0.02, 0.012], { at: [0, rackH + 0.01, sz * 0.054] })),
      ],
    });
    const irons: BodyRef[] = [1, 2].map((k) => {
      const at: Vec3 = [rackX + (k - 1.5) * 0.12, rackH + RI, rackZ];
      const b = r.ball({ name: `iron ball ${k}`, at, radius: RI, mass: MI, carry: true, color: IRON, angularDamping: SPIN });
      r.seat({ name: `rack ${k}`, at: [at[0], at[1] + 0.002, at[2]], radius: 0.07 });
      return b;
    });

    // The steep cup seats a ball against its back wall, fixed in it: it never tips. With an iron already in, the brass
    // goes in on top of it, wedged against the front wall.
    {
      const origin: Vec3 = [sc[0], sc[1] + S_POST, sc[2]];
      const c = trig.cos(S_TILT * D2R), s = trig.sin(S_TILT * D2R);
      const w = (x: number, y: number): Vec3 => [origin[0] + x * c + y * s, origin[1] - x * s + y * c, origin[2]];
      const back = IN / 2, bx = back - IN + RB, ix = back - RI;
      const seat = (name: string, at: Vec3, accepts: BodyRef[]) => r.seat({ name, body: steep, at, rot: [0, 0, -S_TILT], accepts, radius: 0.1, attach: 'weld' });
      seat('steep cup brass', w(back - RB, RB + 0.002), [brass]);
      seat('steep cup iron', w(back - RI, RI + 0.002), irons);
      seat('steep cup brass on iron', w(bx, RI + Math.sqrt((RB + RI) ** 2 - (ix - bx) ** 2) + 0.003), [brass]);
    }
    // The gentle cup seats only the brass, loose on its strips over the pivot, to pour out when it tips.
    {
      const c = trig.cos(TILT * D2R), s = trig.sin(TILT * D2R), x = BACK - RB, y = RB_C + 0.002;
      r.seat({ name: 'gentle cup brass', body: cup, at: [pv[0] + x * c + y * s, pv[1] - x * s + y * c, pv[2]], rot: [0, 0, -TILT], accepts: [brass], radius: 0.1 });
    }

    // The brass's place in the trough: against the near wall and on the far slope, over the slot.
    const restY = SLOT_Y + (RB - (SLOT - RB) * trig.sin(FAR_ANG)) / trig.cos(FAR_ANG);
    r.goal(r.outline(brass, { at: [hx(sx1 - RB), hy(restY), ZR], angle: 180 }));
  },
});
