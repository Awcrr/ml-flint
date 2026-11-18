//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cabinet behind the partition: a board partition crosses the room, too high to see over, with a slot through it at
// chest height, divided by three posts into four openings 25 cm wide and 16 cm tall. Behind it, against it, stands a low cabinet whose fall front
// is held shut by a gravity latch; boards standing on its top divide it into four bays, one behind each opening. The
// latch's tail stands in one bay, and in each of the other three waits a bolt to lock the door. The player never sees
// them directly: a large mirror hung from the ceiling over the far side, tilted down towards the partition, shows the
// cabinet's top, the latch and the bolts. A pole lies on a rack under the slot.
//
// The latch is a yellow bar along the door's top, pivoted on a bracket at one end of the cabinet, its nose dropped into
// a keeper on the door. From the bar its tail, a broad plate, rises towards the partition in its bay. A pole pushed
// through that bay's opening meets the underside of the tail, which slopes up towards the slot, rides under it and
// lifts it; the nose comes out of its keeper and the door, its weight outboard of its hinge, falls open flat into its
// outline. In each other bay stands the pink push board of a bolt: a rod sliding in two guides towards a staple on an
// arm of the door. A pole through that bay's opening shoves the bolt home through its staple, and a ratchet keeps it
// there; lifted then, the latch only lets the door open 2 degrees onto the bolt, and the door stays shut until the room
// is reset. The boards between the bays, behind the posts, keep a pole that went in through one opening from reaching
// another bay.
//
// Variants: which bay the tail stands in, counted from the left as the player faces the partition. v0: the second bay,
// the latch pivoted at the right-hand end of the cabinet; v1: the fourth, pivoted at the right-hand end; v2: the first,
// pivoted at the left-hand end. Each is answered by one push (or pull) through that bay's opening; the third bay always
// holds a bolt. Through any other opening the pole shoves a bolt home and locks the door, so each variant's answer,
// played on another, locks that one; and as a locked door stays locked until the reset, a plan that tries the openings
// in turn opens only the variant whose opening it tries first. A player tells the variants apart by looking in the
// mirror, where the yellow plate stands in one bay of the four, between pink boards, with the bar running to it from
// its bracket; or by trying, an opening at a time with a reset between, watching in the mirror whether a board slides
// home or the door falls.
//
// Crux: a mirror facing you shows each thing on the side where it really is: the yellow tail, seen in the second bay
// from the left of the mirror, stands behind the second opening from the left. Taken as a view from a camera on the far
// wall looking back, the picture would seem flipped, the tail in the third bay; the pole goes through the third
// opening, shoves a bolt home and locks the door. With four bays none is its own mirror image, so in every variant the
// flipped reading lands on a bolt: v0's on the third bay, v1's on the first, v2's on the fourth.
//
// How it is built. A brush over the slot, drawn only, stops the eye and the crosshair, not the pole: its dense back lies
// flush on the partition's far face, 15 cm past the slot all round, so a line of sight through an opening at any slant
// meets it. The posts between the openings are solid and 5 cm wide: a pole aimed at one stops there and goes into
// neither opening. Nothing behind the partition has a handle, so nothing there can be clicked. The pole goes down only
// into its rack's seat, so it is never set down through the slot and lost behind the partition. A workbench 95 cm deep
// runs the length of the partition, and on its front edge a glass screen, drawn only, stands from just over eye height
// (1.62 m) to the ceiling and on past the side walls, as does the partition. A camera standing back
// stops at whatever is drawn, so it never comes nearer the partition than the screen above the eye, and never round the
// partition's end or over its top; nothing behind the partition is in sight over it (checked in each variant from
// 18,720 poses: the player every 40 cm along the bench and up to 1.6 m back, turned every 15 degrees and pitched from
// straight down to 20 degrees up, against every corner of the latch, the bolts, the keeper and the staples). The pole is
// held 32 cm below and 20 cm right of the eye and comes at the crosshair from there, so the slot's top (1.28 m) is under
// the hand and every stroke through it runs level or down; the tail's underside slopes up at 38 degrees from the bar to
// 1.31 m, 20 cm behind the slot, so a pole coming through at any height the slot allows meets it; and a stroke drifts
// left behind the partition, so the tail reaches 12.5 cm left of its bay's middle (20 in the first bay, which has no
// board on its left) and 10 cm right. Lifting, the tail's top swings towards the pivot; in the second bay, the only one
// with a board on that side, the plate stops 4 cm short of it and comes to rest against it 7 degrees up, the nose 12 cm
// out of its keeper. The latch bar stands 12.5 cm over the carcass, its nose hanging 9.5 cm below it into the
// keeper, so the staples of the bolts it passes over go under it as the door falls open (lower, they caught it and held
// the door at 9 degrees). The latch weighs 0.8 kg and its nose rests against the keeper with no gap, so the door leans
// on it without rattling. The door is a 6 kg fall front 1.5 m wide with a 1.5 kg iron pull, hinged along its inner
// bottom edge so its weight tips it outward; it lies flat in its outline about 1.1 s after the latch lifts. The mirror
// is 2 m by 1.35 m, 0.9 m behind the partition, 2.8 m up.
//
// Strokes aimed across the slot at heights 1.15 to 1.25 m, from 1.25 to 1.75 m back, standing in line with the aim or
// up to 30 cm to either side: aimed within 10 cm of the middle of the tail's opening, a push all but always opens the
// door; aimed within 10 cm of the middle of a bolt's opening, it all but always shoves that bolt home and never opens
// the door; aimed at a post or past the slot's ends it does nothing; and no stroke moves anything in a bay other than
// the one behind its opening. A pull does the same as a push; a Shift push from 2 and 2.4 m back opens the door through
// the tail's opening, and locks it through a bolt's, every time. Steep strokes from up to 2 m to either side, plain and
// Shift, push and pull, reach no bay but the one behind the opening they pass; strokes over the partition, at the
// mirror, the ceiling and the far wall, move nothing. With a bolt home, more strokes through the tail's opening leave
// the door at the 2 degrees the bolt allows, and pulls at its push board never draw it back.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const D2R = Math.PI / 180;

// The room: the partition crosses it at PZ; the player is on the near side (z > PZ), the cabinet on the far side.
const W = 5, H = 3.4, D = 6;
const PZ = -0.8, PT = 0.04, PH = 1.8;
const FAR = PZ - PT / 2; // the partition's far face
const NEAR = PZ + PT / 2;
/** World z at a depth behind the partition's far face. */
const zAt = (d: number) => FAR - d;
// The slot through the partition, at chest height, 16 cm tall, divided by three posts into four openings 25 cm wide,
// one in front of each bay of the cabinet behind.
const SY0 = 1.12, SY1 = 1.28;
const BAYS = [-0.45, -0.15, 0.15, 0.45]; // the openings' middles, left to right as the player faces the partition
const POSTS = [-0.3, 0, 0.3];
const POST = 0.05;
const OPENING = 0.25;
const SX = BAYS[3] + OPENING / 2; // half the slot's width
// The workbench along the near face, which keeps the player back from the partition.
const BENCH = 0.95, BENCH_Y = 0.75;
// A glass screen stands on the workbench's front edge from just over eye height to the ceiling.
const SCREEN_Y = 1.62;

// The cabinet: a carcass from 1 cm behind the partition, and across its front a fall front hinged along its bottom.
const CW = 0.75; // half its width
const CT = 0.92; // its top
const CD = 0.56; // the carcass's depth: the door's inner face
const DT = 0.04; // the door's thickness
const DB = 0.12; // the door's bottom edge
const DZ = zAt(CD + DT / 2); // the door's mid-plane
const OPEN = 90; // degrees the door falls open to, lying flat

// The latch: a bar along the door's top LY high, above the staples, pivoted at one end of the cabinet, its nose hanging
// down into a keeper on the door to NOSE_Y; its tail, a broad plate rising from the bar towards the partition in one
// bay, its top edge TAIL_D behind the slot. The plate reaches TAIL_OUT left of its bay's middle, where a stroke drifts
// (TAIL_END in the first bay, which has no board on its left), and TAIL_IN right of it, 4 cm short of the board there:
// the side its top swings towards as it lifts, when the latch pivots at the right-hand end.
const LY = CT + 0.125;
const NOSE_T = 0.024, NOTCH = 0.028, NOSE_Y = CT + 0.015;
const TAIL_OUT = 0.125, TAIL_IN = 0.1, TAIL_END = 0.2;
const TAIL_D = 0.2, TAIL_TOP = 1.31;
const TAIL_FOOT_D = 0.52, TAIL_FOOT_Y = LY + 0.015;

// The bolts, one in each other bay: a rod along z, a broad push board at its near end BOARD_D behind the slot, its
// tongue shooting BOLT_TRAVEL through a staple on an arm of the door.
const BY = CT + 0.045;
const BOARD_D = 0.12, BOARD_L = 0.125, BOARD_R = 0.115, BOARD_TOP = 1.33;
const ROD = 0.24; // board to tongue end
const BOLT_TRAVEL = 0.12;
const STAPLE_D = 0.41;
// Boards standing on the carcass between the bays, behind the posts.
const DIV_TOP = 1.34, DIV_D0 = 0.015, DIV_D1 = 0.46;

interface Variant {
  /** The bay the latch's tail stands in, from 0 at the left as the player faces the partition. */
  tail: number;
}
const VARIANTS: Variant[] = [{ tail: 1 }, { tail: 3 }, { tail: 0 }];

export default defineRoom<Variant>({
  id: 'cabinet-behind-the-partition',
  number: 166,
  title: 'Cabinet behind the partition',
  group: 'Light and mirrors',
  abilities: ['spatial-cognition'],
  goal: 'Open the cabinet door into its outline.',
  notes: 'A push thrusts the pole from the hand towards the crosshair and back; a pull reaches it out, dips it and draws it back. The brushes over the slot stop the eye, not the pole. The latch bar rests with its nose in a keeper on the door; lifted, it lets the door fall open under its own weight. Each bolt slides in its guides, and pushed home through its staple on the door it stays there. The pole goes down only on its rack.',
  palette: 'sunroom',
  size: [W, H, D],
  spawn: { at: [0.2, 1.7], look: [0, 1.75, PZ] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'pole' },
    { jab: 'pole', stand: [BAYS[v.tail], NEAR + 1.3], at: [BAYS[v.tail], (SY0 + SY1) / 2, FAR - 0.006] },
  ],
  build(r, v) {
    // The partition: boards round the slot, the posts that divide it, a cap rail along the top.
    r.body({
      name: 'partition', at: [0, 0, PZ], fixed: true, color: '#c9b08a', parts: [
        part.box([W, SY0, PT], { at: [0, SY0 / 2, 0] }),
        part.box([W, PH - SY1, PT], { at: [0, (SY1 + PH) / 2, 0] }),
        part.box([W / 2 - SX, SY1 - SY0, PT], { at: [-(W / 2 + SX) / 2, (SY0 + SY1) / 2, 0] }),
        part.box([W / 2 - SX, SY1 - SY0, PT], { at: [(W / 2 + SX) / 2, (SY0 + SY1) / 2, 0] }),
        ...POSTS.map((x) => part.box([POST, SY1 - SY0, PT], { at: [x, (SY0 + SY1) / 2, 0] })),
        part.box([W, 0.04, PT + 0.04], { at: [0, PH + 0.02, 0] }),
        // On past the side walls, drawn only, where a camera standing back goes out: it cannot come round the end.
        ...[-1, 1].map((s) => part.box([1.5, PH + 0.04, PT], { at: [s * (W / 2 + 0.75), (PH + 0.04) / 2, 0], visualOnly: true })),
      ],
    });
    // A brush over the slot, drawn only: it stops the eye, not the pole. Its dense back lies flush on the partition's
    // far face and reaches well past the slot, so the eye meets it at any slant; its strips hang in the openings.
    const brush: PartDef[] = [part.box([2 * SX + 0.3, SY1 - SY0 + 0.3, 0.014], { at: [0, (SY0 + SY1) / 2, -0.006], color: '#2f2925', visualOnly: true })];
    for (const c of BAYS) {
      for (let i = 0; i < 6; i++) {
        const x = c - OPENING / 2 + 0.02 + i * 0.042;
        brush.push(part.box([0.035, SY1 - SY0 - 0.004, 0.006], { at: [x, (SY0 + SY1) / 2, 0.004 + (i % 2) * 0.008], color: i % 2 ? '#4a423c' : '#5a5048', visualOnly: true }));
      }
    }
    r.body({ name: 'brushes', at: [0, 0, FAR], fixed: true, parts: brush });

    // The workbench, wall to wall along the near face.
    const legs = [-2.2, -0.9, 0.9, 2.2].map((x) => part.box([0.06, BENCH_Y - 0.04, 0.06], { at: [x, (BENCH_Y - 0.04) / 2, BENCH / 2 - 0.06] }));
    r.body({
      name: 'workbench', at: [0, 0, NEAR], fixed: true, color: '#a8875f', parts: [
        part.box([W, 0.04, BENCH], { at: [0, BENCH_Y - 0.02, BENCH / 2] }),
        part.box([W, 0.1, 0.03], { at: [0, BENCH_Y - 0.09, BENCH - 0.015] }),
        ...legs,
      ],
    });
    // The glass screen: drawn only, so it stops the eye's crosshair and a camera standing back, never a piece or the pole.
    // It runs past the side walls, where a camera standing back goes out, so no camera comes nearer the partition than
    // the screen, above the eye; and from there nothing behind the partition is in sight over its top.
    r.body({ name: 'screen', at: [0, 0, NEAR + BENCH], fixed: true, role: 'glass', parts: [part.box([W + 3, H - SCREEN_Y, 0.012], { at: [0, (SCREEN_Y + H) / 2, 0], clear: true, visualOnly: true })] });

    // The rack on the near face under the slot, and the pole on it. The pole goes down only into the rack's seat, so it
    // is never set down through the slot and lost behind the partition.
    const rackY = 0.9, poleAt: Vec3 = [-0.6, rackY + 0.02 + 0.0175 + 0.001, NEAR + 0.05];
    r.body({
      name: 'rack', at: [0, 0, NEAR], fixed: true, color: '#8a7056', parts: [-0.55, 0.55].flatMap((x) => [
        part.box([0.04, 0.04, 0.09], { at: [x, rackY, 0.045] }), part.box([0.04, 0.06, 0.015], { at: [x, rackY + 0.02, 0.09] }),
      ]),
    });
    const pole = r.body({
      name: 'pole', at: poleAt, mass: 0.6, tool: true, seatsOnly: true, color: '#b98a4e', friction: 0.3, parts: [
        part.box([1.8, 0.035, 0.035], { at: [0.6, 0, 0] }),
        part.box([0.05, 0.04, 0.04], { at: [1.48, 0, 0], color: '#c9a227', visualOnly: true }),
      ],
    });
    r.seat({ name: 'rack seat', at: poleAt, accepts: [pole] });

    // Which bay holds the latch's tail, and so where everything stands. The latch pivots at the right-hand end of the
    // cabinet, or for the first bay at the nearer, left-hand end; its nose drops into the keeper at the tail's end away
    // from the pivot. The other three bays each hold a bolt, its rod in the middle of its push board.
    const pivotSide = v.tail === 0 ? -1 : 1;
    const towardNose = -pivotSide;
    const pivotX = pivotSide * CW;
    const tailMiddle = BAYS[v.tail];
    const tailLeft = tailMiddle - (v.tail === 0 ? TAIL_END : TAIL_OUT), tailRight = tailMiddle + TAIL_IN;
    const noseX = pivotSide < 0 ? tailRight : tailLeft;
    const pivotToNose = Math.abs(noseX - pivotX);
    const boltXs = BAYS.filter((_, bay) => bay !== v.tail).map((bayMiddle) => bayMiddle + (BOARD_R - BOARD_L) / 2);

    // The cabinet's carcass, with the latch's pivot bracket, the boards between the bays, and the bolts' guides.
    const carcass = r.body({
      name: 'carcass', at: [0, 0, 0], fixed: true, color: '#9c6b43', parts: [
        part.box([2 * CW, CT - 0.04, CD - 0.01], { at: [0, (CT - 0.04) / 2 + 0.04, zAt((0.01 + CD) / 2)] }),
        part.box([2 * CW + 0.02, 0.03, CD - 0.01 + 0.01], { at: [0, CT - 0.015, zAt((0.01 + CD) / 2) - 0.005] }),
        part.box([0.04, LY + 0.025 - CT, 0.05], { at: [pivotX + pivotSide * 0.03, (LY + 0.025 + CT) / 2, DZ] }),
        ...POSTS.map((x) => part.box([0.02, DIV_TOP - CT, DIV_D1 - DIV_D0], { at: [x, (DIV_TOP + CT) / 2, zAt((DIV_D0 + DIV_D1) / 2)] })),
        ...boltXs.flatMap((boltX) => [0.27, 0.33].flatMap((d) => [
          part.box([0.012, 0.05, 0.02], { at: [boltX - 0.024, CT + 0.025, zAt(d)] }),
          part.box([0.012, 0.05, 0.02], { at: [boltX + 0.024, CT + 0.025, zAt(d)] }),
          part.box([0.06, 0.012, 0.02], { at: [boltX, CT + 0.066, zAt(d)] }),
        ])),
      ],
    });

    // The door: a fall front hinged along its inner bottom edge, so its weight, outboard of the hinge, tips it open; a
    // keeper for the latch on its top, and for each bolt an arm reaching back over the carcass to a staple. Slick, so
    // the latch's nose slides off a keeper that has started to move.
    const dy = (DB + CT) / 2;
    const kz = (d: number) => zAt(d) - DZ; // door-local z of a depth
    const grey = '#6d6f73';
    const keeperX = noseX + pivotSide * 0.005;
    const door = r.body({
      name: 'door', at: [0, dy, DZ], mass: 6, color: 3, friction: 0.1, parts: [
        part.box([2 * CW, CT - DB, DT]),
        part.box([0.1, 0.04, 0.01], { at: [keeperX, CT - dy + 0.02, kz(CD + DT / 2 - NOTCH / 2 - 0.005)], color: grey }),
        part.box([0.1, 0.04, 0.01], { at: [keeperX, CT - dy + 0.02, kz(CD + DT / 2 + NOTCH / 2 + 0.005)], color: grey }),
        part.box([0.1, 0.01, NOTCH], { at: [keeperX, CT - dy + 0.005, 0], color: grey }),
        ...boltXs.flatMap((boltX) => [
          part.box([0.04, 0.015, CD - STAPLE_D + 0.02], { at: [boltX, CT - dy + 0.0185, kz((CD + STAPLE_D) / 2)], color: grey }),
          part.box([0.015, 0.064, 0.04], { at: [boltX - 0.0275, CT - dy + 0.043, kz(STAPLE_D)], color: grey }),
          part.box([0.015, 0.064, 0.04], { at: [boltX + 0.0275, CT - dy + 0.043, kz(STAPLE_D)], color: grey }),
          part.box([0.07, 0.015, 0.04], { at: [boltX, CT - dy + 0.0715, kz(STAPLE_D)], color: grey }),
        ]),
      ],
    });
    r.hinge(carcass, door, { at: [0, DB, zAt(CD)], axis: [-1, 0, 0], limits: [0, OPEN * D2R], friction: 2 });
    // A heavy iron pull on its face, which adds to the weight outboard of the hinge.
    const pull = r.body({
      name: 'pull', at: [0, CT - 0.12, zAt(CD + DT)], mass: 1.5, color: grey, friction: 0.1, parts: [
        part.box([0.3, 0.03, 0.03], { at: [0, 0, -0.05] }),
        part.box([0.03, 0.03, 0.05], { at: [-0.135, 0, -0.025] }),
        part.box([0.03, 0.03, 0.05], { at: [0.135, 0, -0.025] }),
      ],
    });
    r.weld(door, pull);

    // The latch: the bar, its nose against the keeper's inner cheek, the tail and the two arms that carry it.
    const lz = (d: number) => zAt(d) - DZ; // latch-local z
    const tailLen = trig.hypot(TAIL_FOOT_D - TAIL_D, TAIL_TOP - TAIL_FOOT_Y);
    const tailTilt = trig.atan2(TAIL_TOP - TAIL_FOOT_Y, TAIL_FOOT_D - TAIL_D) / D2R;
    const tailMid: Vec3 = [(tailLeft + tailRight) / 2 - pivotX, (TAIL_TOP + TAIL_FOOT_Y) / 2 - LY, lz((TAIL_D + TAIL_FOOT_D) / 2)];
    const footZ = lz(TAIL_FOOT_D);
    const latch = r.body({
      name: 'latch', at: [pivotX, LY, DZ], mass: 0.8, color: 2, friction: 0.15, parts: [
        part.box([pivotToNose + 0.05, 0.03, 0.02], { at: [towardNose * (pivotToNose + 0.01) / 2, 0, 0] }),
        part.box([0.04, LY - NOSE_Y, NOSE_T], { at: [noseX - pivotX, -(LY - NOSE_Y) / 2, NOTCH / 2 - NOSE_T / 2] }),
        part.box([tailRight - tailLeft, 0.015, tailLen], { at: tailMid, rot: [-tailTilt, 0, 0] }),
        part.box([0.02, 0.02, footZ + 0.01], { at: [tailLeft + 0.04 - pivotX, 0.012, footZ / 2] }),
        part.box([0.02, 0.02, footZ + 0.01], { at: [tailRight - 0.04 - pivotX, 0.012, footZ / 2] }),
      ],
    });
    // Its axis is turned so that the latch's angle counts up as the nose lifts, whichever end it pivots at.
    r.hinge(carcass, latch, { at: [pivotX, LY, DZ], axis: [0, 0, -pivotSide], limits: [0, 0.6], friction: 0.3 });

    // The bolts, left to right: each a rod and its push board. Pushed home it stays home.
    const bz = zAt(BOARD_D);
    boltXs.forEach((boltX, index) => {
      const bolt = r.body({
        name: `bolt ${'abc'[index]}`, at: [boltX, BY, bz], mass: 1.2, color: 4, friction: 0.15, parts: [
          part.box([0.03, 0.03, ROD], { at: [0, 0, -ROD / 2] }),
          part.box([BOARD_L + BOARD_R, BOARD_TOP - (CT + 0.01), 0.015], { at: [0, (BOARD_TOP + CT + 0.01) / 2 - BY, 0] }),
        ],
      });
      r.slide(carcass, bolt, { at: [boltX, BY, bz], axis: [0, 0, -1], limits: [0, BOLT_TRAVEL], friction: 3, ratchet: { dir: 1 } });
    });

    // The mirror, hung from the ceiling 0.9 m behind the partition and tilted 52 degrees down towards it.
    const tilt = 52, mh = 1.35, mw = 2.0, my = 2.8, mz = -1.7;
    const top: Vec3 = [0, my + (mh / 2) * trig.cos(tilt * D2R), mz + (mh / 2) * trig.sin(tilt * D2R)];
    const rods = [-1, 1].map((s) => part.box([0.02, H - top[1], 0.02], { at: [s * (mw / 2 - 0.1), (H + top[1]) / 2 - my, top[2] - mz], color: '#5d5048', visualOnly: true }));
    r.body({ name: 'mirror', at: [0, my, mz], fixed: true, color: '#8a6b4a', parts: [part.box([mw, mh, 0.03], { mirror: true, rot: [tilt, 0, 0] }), ...rods] });

    // Open, the door lies flat in front of the cabinet: turned a quarter about its hinge, its middle comes down to just
    // under the hinge line and out by half its height.
    r.goal(r.outline(door, { at: [0, DB - DT / 2, zAt(CD) - (CT - DB) / 2], rot: [-OPEN, 0, 0] }));
  },
});
