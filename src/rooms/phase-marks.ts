//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pusher and glass case: a crank shoves a block along a channel, through a doorway, onto its outline in a glass case.
//
// The crank drives a pusher along the channel through a crank pin and a connecting rod, so one turn is one stroke
// out and back. A gate shuts the doorway. It rides on a long bar whose foot rests on a cam, and the cam's shaft is
// turned from the crank's by a small gear and a gear eight times its size, so the cam goes round once, the other way,
// for every eight strokes. The cam is a round disc with one tooth, and the gate is up only while the tooth is under
// the foot, about one turn of the crank in eight: it starts to rise just after the block would meet it in one push,
// stands at full height from the middle of that stroke's return to the middle of the next push, and is down again
// before the end of the return after it. With the pusher drawn back in the middle of that turn the tooth stands
// square under the foot, and a push either way from there carries the block under the gate; from the rests a turn
// before and after, the foot is down on the disc when the block reaches the gate. The tooth is never under the foot
// at the start, and the block starts in front of the pusher, so the first stroke, cranked either way, is a shut-gate
// stroke: the block meets the gate and the pusher stalls. Forcing the crank only stalls it again, and since the crank
// can never get past the stall the cam never comes round. The block has to be lifted out, the crank turned with the
// channel empty until the tooth comes up under the foot with the pusher drawn back, and the block set back in front
// of the pusher for the next stroke, which carries it under the open gate into the case.
//
// Variants: where the tooth is set on the cam's shaft, and so how many empty turns, and which way, bring it up under
// the foot. A turn of the crank is an eighth of a turn of the cam, and the crank goes six turns either way.
//   v0: the tooth hangs straight down: four turns either way (take, 32 left clicks, put the block back, 4 left).
//   v1: the tooth points up and to the left, towards the crank, an eighth of a turn round from the foot: one turn of
//       left clicks (take, 8 left, put, 4 left). Right clicks would need seven turns, past the crank's end.
//   v2: the tooth points up and to the right, along the bench: one turn of right clicks (take, 8 right, put, 4
//       right), the mirror of v1.
// From the right rest the block goes in pushed either way. Every other rest has the foot down on the disc when the
// block reaches the gate, so each rest opens one variant at most, and one variant's solution played in another pushes
// the block at a shut gate and stalls. The answers are never on neighbouring rests: the start lies between v1's and
// v2's, and three shut rests between either of them and v0's, so a near miss of any answer, a turn too few or too
// many, is shut in every variant.
// Knowing that the gate opens on a later stroke is not the answer: which turn, and which
// way, are found in the room. A player tells the variants apart by where the tooth points, or by trying, cheaply and
// undoably: cranked with the channel empty, the gate rises on one turn in eight, and a block pushed at a shut gate
// only stalls the pusher until it is lifted out again. The cam's drive is lightly damped, so it keeps up with the
// crank: turned as fast as it goes, the cam lags it by under 30 degrees of the crank (with a hinge's default damping
// it lagged over a third of a turn), and a gate left up by fast cranking never lets the block in from another
// variant's rest.
//
// The pusher's narrow snout, at the block's mid-height, passes a slot in the foot of the gate, so an empty stroke
// runs free under a shut gate while the block, wider than the slot, is stopped square across its face. Behind the
// doorway a flap hangs from a pin on the wall's inner face, a little wider and taller than the doorway, and swings only
// into the case: the snout lifts it a little at the end of each stroke, the block lifts it on the way in and it comes
// to rest lying on the block. It hides the case floor from the slot (and from the open doorway), so the block cannot
// be set down in the case by aiming through the gate; it can only be pushed in. The case is just long enough for the
// block: however fast the crank is turned, the block stops on its outline. The cam's tooth stands at full height over
// 24 degrees of the cam, and its flanks are spirals that fall from there to the disc over 20 degrees each at an even
// rate, so the foot climbs and drops them smoothly and fast cranking never flings it; the cam shaft and the crank are
// each balanced by a counterweight.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

const YF = 0.72; // the bench top: the channel's floor
const ZC = -1.3; // the channel's centre line, the plane the crank, rod and pusher work in
const CW = 0.14; // the channel's inside width: 5 mm either side of the block
const WALL = 0.035;
const WALL_H = 0.05; // at its outer edge; 2 cm less at the inner
const BLOCK: Vec3 = [0.18, 0.08, 0.13];

// The crank and its rod. One turn is one stroke, 2R out and back.
const R = 0.16;
const ROD = 0.51;
const XC = -0.7;
const YC = YF - 0.1; // the crank's centre, level with the wrist pin on the pusher's keel
const XW0 = XC - R + ROD; // the wrist pin with the pusher drawn back
const SLED = 0.42; // the pusher's body: long enough that its tail never uncovers the channel floor
const SLED_H = 0.075;
const SNOUT = 0.11; // the narrow nose that passes through the gate's slot
const TIP0 = XW0 + 0.02 + SLED + SNOUT;
const XG = TIP0 + 2 * R - 0.08; // the gate's back face; the nose reaches 8 cm past it
const X0 = XW0 + 2 * R + 0.05; // where the channel floor starts, just past the pusher's tail at full stroke
const CASE_END = XG + 0.08 + BLOCK[0] + 0.006; // the inside of the case's far pane, just past the outline
const XEND = CASE_END + 0.07; // the far end of the bench

// The gate and the bar that carries it.
const LIFT = BLOCK[1] + 0.025;
const GATE_T = 0.025;
const GATE_W = 0.19;
const GATE_H = 0.132;
const SLOT_W = 0.05;
const SLOT_H = 0.07; // above the floor
const DOOR_H = BLOCK[1] + 0.025;
const DOOR_W = CW + 0.03; // wider than the channel, so the block's corners never meet its jambs
const CASE_W = 0.12; // half the case's width, and the bench top's
const ZF = ZC + 0.17; // the plane of the cam, its follower and the bar
// The flap hung behind the doorway, on the wall's inner face (the wall runs from XG + 0.03 to XG + 0.06).
const FLAP_T = 0.006;
const FLAP_X = XG + 0.06 + 0.005; // its pin, a knuckle's radius off the wall
const FLAP_Y = YF + DOOR_H + 0.012; // above the doorway's top, behind the brick over it
const FLAP_L = FLAP_Y - (YF + 0.004); // down to just above the bench top
const FLAP_W = DOOR_W + 0.02; // a centimetre past each jamb

// Gears and cam. The big gear has eight times the small one's teeth, so the cam goes round once in eight strokes.
const XK = XC + 0.16, YK = YC - 0.28; // the cam shaft, below and right of the crank shaft
const SPAN = trig.hypot(XK - XC, YK - YC);
const TEETH = 10, RATIO = 8;
const RS = SPAN / (RATIO + 1), RB = RATIO * RS; // pitch circles touching
const LINE = (trig.atan2(YK - YC, XK - XC) * 180) / Math.PI; // the line of centres, for setting the teeth to interleave
const ZG = ZC + 0.13; // the plane of the gears, between the rails' posts and the cam
const R0 = 0.1, R1 = R0 + LIFT;
const CAM_T = 0.03;
const TOP = 12; // degrees either side of the tooth's middle where it stands at full height, R1
const FLANK = 20; // degrees round which each flank falls to the base circle, the same drop for every degree
const TIP = 0.014; // the follower's rounded foot

/** A slab in the x-y plane at z, from a convex 2D outline, as a hull. */
const slab = (outline: [number, number][], z: number, t: number, o: { color?: number | string } = {}): PartDef =>
  part.hull(outline.flatMap(([x, y]) => [[x, y, z - t / 2], [x, y, z + t / 2]] as Vec3[]), o);
/** A point at radius r, a degrees round from straight up (towards -x). */
const polar = (r: number, a: number): [number, number] => [-r * trig.sin(deg(a)), r * trig.cos(deg(a))];

// Balancing. Every part of a body has the same density, so a shaft balances when the volumes of its parts,
// each times its offset from the axis, cancel.
const CRANK_PARTS: PartDef[] = [
  part.cylinder(0.02, 0.28, { at: [0, 0, 0.16], rot: [90, 0, 0] }),
  part.box([R + 0.04, 0.04, 0.02], { at: [-(R + 0.04) / 2 + 0.02, 0, 0.03] }),
  part.cylinder(0.012, 0.055, { at: [-R, 0, 0.0175], rot: [90, 0, 0] }),
];
const CRANK_CW_H = 0.1, CRANK_CW_T = 0.025;
/** The crank's counterweight: a block from the shaft out along +x, as long as cancels the arm and the pin. */
const CRANK_CW = (() => {
  const arm = (R + 0.04) * 0.04 * 0.02 * (-(R + 0.04) / 2 + 0.02);
  const pin = Math.PI * 0.012 ** 2 * 0.055 * -R;
  // h t w * w / 2 = -(arm + pin)
  return Math.sqrt((-2 * (arm + pin)) / (CRANK_CW_H * CRANK_CW_T));
})();

/**
 * The cam's tooth, pointing straight up: a slab from the shaft out to an arc at full height, with flanks that fall
 * from it to the base circle as spirals, so the foot rises and falls at an even rate. It stands on a round disc, the
 * base circle; each variant turns the tooth, and the counterweight, on the shaft.
 */
const TOOTH: [number, number][] = (() => {
  const steps = FLANK / 2;
  const flank = (side: number, i: number) => polar(R0 - 0.002 + ((R1 - R0 + 0.002) * i) / steps, side * (TOP + FLANK - 2 * i));
  const right = Array.from({ length: steps + 1 }, (_, i) => flank(-1, i));
  const top = Array.from({ length: TOP - 1 }, (_, i) => polar(R1, -TOP + 2 + 2 * i));
  const left = Array.from({ length: steps + 1 }, (_, i) => flank(1, steps - i));
  return [[0, 0], ...right, ...top, ...left];
})();
/** The tooth's pull: the first moment of its area about the shaft, in y (positive: it stands up), times its thickness. */
const CAM_PULL = TOOTH.reduce((sum, [x0, y0], i) => {
  const [x1, y1] = TOOTH[(i + 1) % TOOTH.length];
  return sum + ((y0 + y1) * (x0 * y1 - x1 * y0)) / 6;
}, 0) * CAM_T;
/** A half disc at the shaft's back end, on the side away from the tooth, that cancels it: (2/3) r^3 t = pull. */
const CAM_CW_T = 0.045;
const CAM_CW_R = trig.cbrt((3 * CAM_PULL) / (2 * CAM_CW_T));
const CAM_CW: [number, number][] = Array.from({ length: 46 }, (_, i) => polar(CAM_CW_R, 90 + i * 4));
/** An outline turned a degrees about the shaft, the way polar counts. */
const turned = (outline: [number, number][], a: number): [number, number][] => {
  const c = trig.cos(deg(a)), s = trig.sin(deg(a));
  return outline.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};

/**
 * A version of the room: how many turns of the crank with the channel empty (positive for left clicks) bring the cam's
 * tooth up under the foot, with the pusher drawn back. The cam turns an eighth of a turn the other way for each turn of
 * the crank, so its tooth is set that many eighths round from straight up: down, up towards the crank, or up towards
 * the channel.
 */
interface Variant { turns: number }

export default defineRoom<Variant>({
  id: 'phase-marks',
  number: 70,
  title: 'Pusher and glass case',
  group: 'Cams and linkages',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Push the block through the doorway onto its outline.',
  notes: 'The crank drives the pusher through a connecting rod: one turn, one stroke out and back. The small gear on the crank shaft turns the big gear on the cam shaft, and the bar riding the cam carries the gate. A flap hangs inside the doorway.',
  palette: 'orchard',
  size: [6, 3, 5.5],
  spawn: { at: [0.05, ZC + 1.35], look: [-0.05, 0.52, ZC] },
  variants: [{ turns: 4 }, { turns: 1 }, { turns: -1 }],
  solution: (v) => [
    { take: 'block' },
    { click: 'crank', times: 8 * v.turns },
    { put: 'block', at: [TIP0 + 0.03 + BLOCK[0] / 2, YF, ZC] },
    { click: 'crank', times: 4 * Math.sign(v.turns) },
  ],
  build(r, v) {
    const parts: PartDef[] = [];
    /** A box between two corners, given as ranges in x, y and z (either way round). */
    const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { color?: string | number; clear?: boolean } = {}) =>
      parts.push(part.box([Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o }));
    const dark = '#8d7b66';

    // The bench: a cabinet with one unbroken top from the channel's start to under the case.
    box(X0, XEND, YF - 0.04, YF, ZC - CASE_W, ZC + CASE_W);
    box(X0 + 0.02, XEND - 0.02, 0, YF - 0.04, ZC - CASE_W + 0.02, ZC + CASE_W - 0.02);
    box(X0, XEND, 0, 0.06, ZC - CASE_W, ZC + CASE_W, { color: dark });
    // Posts under the rails' tail.
    for (const s of [-1, 1]) box(XW0 + 0.01, XW0 + 0.05, 0, YF, ZC + s * (CW / 2), ZC + s * (CW / 2 + WALL));
    // The low wall with its doorway, and the glass case behind it.
    const xw0 = XG + 0.03, xw1 = XG + 0.06, top = YF + 0.17, g = 0.006;
    const brick = '#b9876a';
    box(xw0, xw1, YF, top, ZC - CASE_W, ZC - DOOR_W / 2, { color: brick });
    box(xw0, xw1, YF, top, ZC + DOOR_W / 2, ZC + CASE_W, { color: brick });
    box(xw0, xw1, YF + DOOR_H, top, ZC - DOOR_W / 2, ZC + DOOR_W / 2, { color: brick });
    box(xw1, CASE_END + g, YF, top, ZC - CASE_W, ZC - CASE_W + g, { clear: true });
    box(xw1, CASE_END + g, YF, top, ZC + CASE_W - g, ZC + CASE_W, { clear: true });
    box(CASE_END, CASE_END + g, YF, top, ZC - CASE_W, ZC + CASE_W, { clear: true });
    box(xw1, CASE_END + g, top, top + g, ZC - CASE_W, ZC + CASE_W, { clear: true });
    // Two small brackets on the wall's inner face, above the doorway, carrying the flap's pin.
    for (const s of [-1, 1]) box(xw1, xw1 + 0.012, FLAP_Y - 0.008, FLAP_Y + 0.008, ZC + s * (FLAP_W / 2 + 0.002), ZC + s * (FLAP_W / 2 + 0.012), { color: dark });
    // Guides on the cabinet's front, either side of the bar.
    const yBar = YK + R1 + 0.012; // the bar's underside, clear of the cam's highest point
    for (const x of [X0 + 0.12, XG - 0.12]) {
      box(x - 0.02, x + 0.02, yBar - 0.03, yBar + LIFT + 0.055, ZF + 0.0145, ZF + 0.0245);
      for (const y of [yBar - 0.03, yBar + LIFT + 0.04]) box(x - 0.02, x + 0.02, y, y + 0.015, ZC + CASE_W - 0.02, ZF + 0.0145);
    }
    // The crank's stand: a post to its left and an arm to the bearing. The cam shaft's bearing behind.
    box(XC - 0.16, XC - 0.11, 0, YC + 0.03, ZC + 0.22, ZC + 0.27, { color: dark });
    box(XC - 0.16, XC + 0.04, YC - 0.03, YC + 0.03, ZC + 0.22, ZC + 0.27, { color: dark });
    box(XK - 0.03, XK + 0.03, 0, YK - 0.03, ZC - 0.12, ZC - 0.08, { color: dark });
    box(XK - 0.04, XK + 0.04, YK - 0.04, YK + 0.04, ZC - 0.13, ZC - 0.08, { color: dark });
    // The channel's walls, running on back past the floor's start as the rails the pusher slides between. Their
    // tops slope down into the channel, so a block set down off the centre line slides in and lands square.
    for (const s of [-1, 1]) {
      parts.push(part.hull([XW0 - 0.02, XG - 0.005].flatMap((x) => [
        [x, YF, ZC + s * (CW / 2)], [x, YF, ZC + s * (CW / 2 + WALL)],
        [x, YF + WALL_H, ZC + s * (CW / 2 + WALL)], [x, YF + WALL_H - 0.02, ZC + s * (CW / 2)],
      ] as Vec3[])));
    }
    // The whole frame is slick (steel), so the block slides wherever it is pushed or dropped.
    const frame = r.body({ name: 'frame', at: [0, 0, 0], fixed: true, friction: 0.1, parts });

    // The crank: an arm with the pin and a counterweight, the small gear, and the shaft out to the handle.
    const crank = r.body({
      name: 'crank', at: [XC, YC, ZC], mass: 1.0, role: 'worked',
      parts: [
        ...CRANK_PARTS,
        part.box([CRANK_CW, CRANK_CW_H, CRANK_CW_T], { at: [CRANK_CW / 2, 0, 0.03], color: '#5b524a' }),
        part.gear(RS, 0.025, TEETH, { at: [0, 0, ZG - ZC], rot: [90, LINE, 0], color: '#d6a94e', visualOnly: true }),
      ],
    });
    const crankJ = r.hinge(frame, crank, {
      at: [XC, YC, ZC], axis: [0, 0, 1],
      stops: Array.from({ length: 97 }, (_, i) => (i - 48) * (Math.PI / 4)), start: 48,
      stiffness: 300, damping: 80, maxForce: 4,
      handle: { name: 'crank', at: [0, 0, 0.3], normal: [0, 0, 1] },
    });

    // The connecting rod, from the crank pin to the wrist pin on the pusher's tail.
    const rod = r.body({
      name: 'rod', at: [XC - R + ROD / 2, YC, ZC], mass: 0.15, role: 'worked',
      parts: [
        part.box([ROD, 0.025, 0.018]),
        part.cylinder(0.022, 0.018, { at: [-ROD / 2, 0, 0], rot: [90, 0, 0] }),
        part.cylinder(0.022, 0.018, { at: [ROD / 2, 0, 0], rot: [90, 0, 0] }),
      ],
    });
    r.hinge(crank, rod, { at: [XC - R, YC, ZC], axis: [0, 0, 1], friction: 0.01 });

    // The pusher: a sled between the rails, a narrow snout at the block's mid-height, and a keel for the wrist pin.
    const sx0 = XW0 + 0.02, sy = YF + 0.01 + SLED_H / 2;
    const pusher = r.body({
      name: 'pusher', at: [sx0 + SLED / 2, sy, ZC], mass: 0.8, role: 'worked',
      parts: [
        part.box([SLED, SLED_H, CW - 0.012]),
        part.box([SNOUT + 0.01, 0.03, 0.03], { at: [SLED / 2 + SNOUT / 2 - 0.005, YF + BLOCK[1] / 2 - sy, 0] }),
        // A keel under the tail, down between the rails, carrying the wrist pin.
        ...[-1, 1].map((s) => part.box([0.045, YF + 0.01 - YC + 0.03, 0.02], { at: [XW0 + 0.0025 - (sx0 + SLED / 2), (YF + 0.01 + YC - 0.03) / 2 - sy, s * 0.021] })),
      ],
    });
    r.slide(frame, pusher, { at: [sx0 + SLED / 2, sy, ZC], axis: [1, 0, 0], limits: [-0.02, 2 * R + 0.02], friction: 0.3 });
    r.hinge(rod, pusher, { at: [XW0, YC, ZC], axis: [0, 0, 1], friction: 0.01 });

    // The cam shaft: the big gear, the cam (its disc and tooth), and the counterweight at the back end. The tooth is
    // set where this variant's turns of the crank bring it up under the foot.
    const tooth = (360 / RATIO) * v.turns;
    const cam = r.body({
      name: 'cam', at: [XK, YK, ZC], mass: 5.0, role: 'worked', friction: 0.02,
      parts: [
        part.cylinder(0.018, 0.29, { at: [0, 0, 0.045], rot: [90, 0, 0] }),
        part.cylinder(R0, CAM_T, { at: [0, 0, ZF - ZC], rot: [90, 0, 0], color: 3 }),
        slab(turned(TOOTH, tooth), ZF - ZC, CAM_T, { color: 3 }),
        slab(turned(CAM_CW, tooth), -0.03 - CAM_CW_T / 2, CAM_CW_T, { color: '#5b524a' }),
        part.gear(RB, 0.025, RATIO * TEETH, { at: [0, 0, ZG - ZC], rot: [90, LINE + 180 + 180 / (RATIO * TEETH), 0], color: '#d6a94e', visualOnly: true }),
      ],
    });
    // Lightly damped, so the cam keeps up with the crank however fast it is turned (see the header).
    const camJ = r.hinge(frame, cam, { at: [XK, YK, ZF], axis: [0, 0, 1], stiffness: 300, damping: 10 });
    r.couple(crankJ, camJ, -1 / RATIO);

    // The lifter: a follower riding the cam, a bar along the cabinet's front, a riser and an arm to the gate.
    const yTip = YK + R0 + TIP + 0.001;
    const lifter = r.body({
      name: 'lifter', at: [XK, yTip, ZF], mass: 0.45, role: 'worked', friction: 0.02, color: 3,
      parts: [
        part.ball(TIP),
        part.cylinder(0.005, yBar - yTip, { at: [0, (yBar - yTip) / 2, 0] }),
        part.box([XG + GATE_T - XK + 0.03, 0.025, 0.025], { at: [(XG + GATE_T - XK) / 2, yBar + 0.0125 - yTip, 0] }),
        part.box([GATE_T, YF + GATE_H - 0.01 - yBar, 0.025], { at: [XG + GATE_T / 2 - XK, (YF + GATE_H - 0.01 + yBar) / 2 - yTip, 0] }),
        part.box([GATE_T, 0.025, ZF - (ZC + GATE_W / 2) + 0.0125], { at: [XG + GATE_T / 2 - XK, YF + GATE_H - 0.0225 - yTip, (ZC + GATE_W / 2 - ZF) / 2 + 0.006] }),
        // The gate: two legs either side of the slot the pusher's snout passes through, and the plate above.
        ...[-1, 1].map((s) => part.box([GATE_T, GATE_H - 0.003, (GATE_W - SLOT_W) / 2], {
          at: [XG + GATE_T / 2 - XK, YF + 0.003 + (GATE_H - 0.003) / 2 - yTip, ZC + s * (SLOT_W + GATE_W) / 4 - ZF],
        })),
        part.box([GATE_T, GATE_H - SLOT_H, SLOT_W], { at: [XG + GATE_T / 2 - XK, YF + (SLOT_H + GATE_H) / 2 - yTip, ZC - ZF] }),
        // A ridge along the gate's top, too steep to set anything on.
        part.hull([-1, 1].flatMap((s) => [[XG - XK, YF + GATE_H - yTip, s * GATE_W / 2 + ZC - ZF], [XG + GATE_T - XK, YF + GATE_H - yTip, s * GATE_W / 2 + ZC - ZF], [XG + GATE_T / 2 - XK, YF + GATE_H + 0.03 - yTip, s * GATE_W / 2 + ZC - ZF]] as Vec3[])),
      ],
    });
    r.slide(frame, lifter, { at: [XK, yTip, ZF], axis: [0, 1, 0], limits: [-0.01, LIFT + 0.03], friction: 2 });

    // The flap: a plate hung from a pin on the inside of the wall, just wider and taller than the doorway, so it shuts
    // it from behind. It swings only into the case: the snout or the block lifts it, and it drops back by its weight.
    const flap = r.body({
      name: 'flap', at: [FLAP_X, FLAP_Y, ZC], mass: 0.08, friction: 0.1, color: '#7c8b93',
      parts: [
        part.box([FLAP_T, FLAP_L, FLAP_W], { at: [0, -FLAP_L / 2, 0] }),
        part.cylinder(0.005, FLAP_W, { rot: [90, 0, 0] }),
      ],
    });
    r.hinge(frame, flap, { at: [FLAP_X, FLAP_Y, ZC], axis: [0, 0, 1], limits: [0, 1.4], friction: 0.012 });

    // The block, in the channel in front of the pusher's snout.
    const block = r.box({
      name: 'block', at: [TIP0 + 0.02 + BLOCK[0] / 2, YF + BLOCK[1] / 2 + 0.001, ZC], size: BLOCK, mass: 0.6, carry: true, color: 2, friction: 0.1,
    });

    r.goal(r.outline(block, { at: [XG + 0.08 + BLOCK[0] / 2, YF + BLOCK[1] / 2, ZC] }));
  },
});
