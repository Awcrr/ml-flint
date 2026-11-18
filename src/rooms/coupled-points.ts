//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Staircase of points: a steel ball runs down a glass-fronted case through three sets of points, and one lever
// throws all three.
//
// The ball goes in a hopper on top of the case and drops onto a rail inside. From there the way down is a
// staircase of three points. At each, a hinged tongue either lies in line with a spill rail that runs off to
// the chute at the right-hand side, and so to the tray below, or dips, and drops the ball onto the rail one
// step lower, which runs on into the next points. Only dipping all three times brings the ball to the cup.
//
// One lever beside the case throws all three tongues. It slides a cam bar along the foot of the case, and a
// tappet rod stands on the bar under each tongue's crank. Two of the bar's cams are ramps, under the two tongues
// that dip with the lever as built, and turn them together early in the lever's swing; the third is a block that
// turns its tongue the other way, late in it. Whichever way the lever stands, that tongue is set against the other
// two, and the whole route can never be set at once. The ball has to be held between points while the lever is
// thrown behind it. Just before the second and the third hub a stop pin can be lifted through the rail, its knob
// out in front of the glass.
//
// Variants: which tongue the cams set against the other two, and so which pins hold the ball, and which way the
// lever stands when the ball goes in.
//   v0: the second. Pins up; ball in, with the first and third tongues dipped; it waits at the first pin. Lever
//       over, first pin down: it waits at the second. Lever back, second pin down.
//   v1: the third. Second pin up; ball in, with the first and second dipped; it runs through both and waits at
//       the second pin. Lever over, pin down.
//   v2: the first. Lever over, so that the first tongue dips; first pin up; ball in; it waits at the first pin.
//       Lever back, pin down: it runs through the second and third.
// So knowing that the ball must wait on a pin while the lever is thrown is not the whole answer: which tongue
// stands against the others, and so which pin holds the ball and where the lever stands when it goes in, is
// found in the case. One variant's solution played on another sends the ball onto a level tongue and down the
// chute. v0's and v1's put the ball in with the lever as built, where v2's first tongue lies level, and v2's
// with the lever over, where theirs does. v0's drops the first pin with the lever over, where v1's second tongue
// lies level; v1's lets the ball run on past the first pin with the lever as built, where v0's does. A player
// tells them apart by looking: through the glass, which tongue lies level while the other two dip, and on the
// bar, which tappet stands high on a block while the other two stand at the foot of their ramps. Or by trying,
// cheaply and undoably: a throw of the lever shows which tongues turn which way, and a ball that spills comes
// back to the tray.
//
// The ball keeps its speed from one set of points to the next, and the lever is heavy and slow. The tongues that
// dip with the lever as built turn early in its swing and the odd one late, so all three lie level through the
// middle of the swing, and between the turns of any two neighbours lies most of it: the lever cannot be thrown
// behind a rolling ball, since by the time the next tongue moves, the ball has long gone by.
//
// The glass is thick, and so are the case's sides. A piece set down against a wall, or against glass, goes to the
// nearest place it fits as much as half its width and 6 cm more from where it is aimed, 9.5 cm for the ball, and a
// thin pane would let that reach through into the channel: aimed at the glass, the ball would go down in the cup, or
// on a rail past any tongue. The nearest place the ball can rest in the channel lies 11 cm behind the glass's face
// and 11.5 cm in from a side's outer face, so the only way in is the hopper.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

type P2 = [number, number]; // a point in the board's plane: x across the case from its centre line, and height

const R = 0.035; // the ball
const GAP = 2 * R + 0.008; // the channel's depth, from the back board to the glass
const ZB = -2.3; // the back board's face
const ZC = ZB + GAP / 2; // the channel's mid-plane, where the ball runs
const ZG = ZB + GAP; // the glass's inner face
const GT = 0.075; // the glass's thickness (see the end of the header)
const ZF = ZG + GT; // the glass's outer face
const WALL = 0.08; // the case's sides', as thick for the same reason
const X0 = -0.55; // the case's centre line in the room

const RAIL = 0.02;
const SG = deg(6); // the rails' fall, and a tongue's when it lies in line
const S0 = deg(5); // the first rail's fall
const DIP = deg(35); // a dipped tongue's fall
const THROW = DIP - SG; // how far each tongue turns
const LT = 0.24; // tongue length
const STEP: P2 = [0.4, -0.187]; // from one hub to the next
const Y1 = 1.16;
const HUBS: P2[] = [0, 1, 2].map((i) => [-0.45 + i * STEP[0], Y1 + i * STEP[1]]);
const SIDE = 0.85; // the case's inner walls
const CHUTE = 0.75; // the chute runs between here and the right-hand wall
const LID = Y1 + 0.12; // the lid's underside
const CUP_Y = HUBS[2][1] - 0.19; // the cup's floor at its backstop
const CUP: [number, number] = [HUBS[2][0] + 0.12, HUBS[2][0] + 0.36];
const BOT = CUP_Y - 0.06; // the case's floor; the chute opens through it
const SLOT: [number, number] = [-0.82, -0.72]; // the hopper's slot in the lid
const PIN_BACK = 0.07; // a stop pin, this far before its hub
const PIN_UP = 0.055; // a stop pin's lift

// The linkage, in front of the glass. Each hub carries a crank; a tappet hangs from the crank's pin and stands on
// the cam bar. A cam is a raised block with one sloping end: as the bar slides under a tappet, the slope lifts
// or lowers it, and with it the tongue, over a fifth of the lever's swing.
const SWING = deg(36); // the lever's swing
const TRAVEL = 0.15; // the bar's
const LEVER_ARM = TRAVEL / (2 * trig.sin(SWING / 2)); // the lever's short arm, down to the bar
const LEVER_LEN = 0.4; // its handle, up from the pivot
const CRANK = 0.08;
const LIFT = 2 * CRANK * trig.sin(THROW / 2); // a tappet's rise as its tongue turns
const EARLY: [number, number] = [0.05, 0.25], LATE: [number, number] = [0.75, 0.95]; // where in the swing each tongue turns
const TAPX = HUBS.map((h) => h[0] + CRANK);
const CAM_LO = BOT - 0.012; // the bar's top, and its cams' tops
const CAM_HI = CAM_LO + LIFT;
const ROLL = 0.011; // a tappet's roller
const BAR_Y = CAM_LO - 0.018; // the bar's centre line
const PIVOT: P2 = [SIDE + WALL + 0.17, BAR_Y + LEVER_ARM * trig.cos(SWING / 2)];
const ZH = ZF + 0.012, ZA = ZF + 0.022, ZR = ZF + 0.032; // hubs, cranks, tappets and bar
const ZK = ZB - 0.06; // hidden blocks in the back board that carry the linkage's mass

const wx = (x: number) => X0 + x;
const t6 = trig.tan(SG);
const rot = (v: P2, a: number): P2 => [v[0] * trig.cos(a) - v[1] * trig.sin(a), v[0] * trig.sin(a) + v[1] * trig.cos(a)];
// Top lines. A rail runs into its hub a millimetre above the tongue's pivot; a spill rail carries on the line
// of the tongue lying level, a step lower.
const row = (h: P2, slope: number) => (x: number) => h[1] + 0.001 - (x - h[0]) * trig.tan(slope);
const spill = (h: P2) => (x: number) => h[1] - (x - h[0]) * t6 - 0.0015;
const row0 = row(HUBS[0], S0), row1 = row(HUBS[1], SG), row2 = row(HUBS[2], SG);
const spills = HUBS.map(spill);
const levelTip = (h: P2) => h[0] + LT * trig.cos(SG) + 0.003;

/** A rail whose top face runs from p to q, as a part of a body at the room's origin. */
function rail(p: P2, q: P2, o: { t?: number; color?: string } = {}): PartDef {
  const [a, b] = p[0] <= q[0] ? [p, q] : [q, p];
  const ang = trig.atan2(b[1] - a[1], b[0] - a[0]);
  const t = o.t ?? RAIL;
  const cx = (a[0] + b[0]) / 2 + (trig.sin(ang) * t) / 2, cy = (a[1] + b[1]) / 2 - (trig.cos(ang) * t) / 2;
  return part.box([trig.hypot(b[0] - a[0], b[1] - a[1]), t, GAP], { at: [wx(cx), cy, ZC], rot: [0, 0, (ang * 180) / Math.PI], color: o.color });
}

/** An upright box between two x and two heights (board coordinates) and two depths. */
function block(x0: number, x1: number, y0: number, y1: number, z: [number, number] = [ZB, ZG], color?: string): PartDef {
  return part.box([x1 - x0, y1 - y0, z[1] - z[0]], { at: [wx((x0 + x1) / 2), (y0 + y1) / 2, (z[0] + z[1]) / 2], color });
}

/** A drawn bar from p to q (board plane), w wide, at depth z, in a body's frame whose origin is at `o`. */
function bar(o: P2, p: P2, q: P2, z: number, w: number, color?: string): PartDef {
  const dx = q[0] - p[0], dy = q[1] - p[1];
  return part.box([trig.hypot(dx, dy), w, 0.008], {
    at: [(p[0] + q[0]) / 2 - o[0], (p[1] + q[1]) / 2 - o[1], z], rot: [0, 0, (trig.atan2(dy, dx) * 180) / Math.PI], visualOnly: true, color,
  });
}

/** A drawn pin or disc on an axis square to the glass. */
const disc = (at: P2, z: number, r: number, h: number, color?: string): PartDef =>
  part.cylinder(r, h, { at: [at[0], at[1], z], rot: [90, 0, 0], visualOnly: true, color });

const WOOD = '#8a6446', FELT = '#3e6b57', RAILS = '#efe6d2', STEEL = '#c9d2d8', BRASS = '#d8b45a', CUPC = '#f2a03d';

/** A version of the room: which tongue (0, 1 or 2, from the top) the cams set against the other two. */
interface Variant { odd: 0 | 1 | 2 }

export default defineRoom<Variant>({
  id: 'coupled-points',
  number: 50,
  title: 'Staircase of points',
  group: 'Locks and linkages',
  abilities: ['combined-mechanisms', 'planning'],
  goal: 'Send the ball into the cup behind the glass.',
  notes: 'The lever slides the cam bar along the foot of the case. A tappet rod stands on the bar under each tongue\'s crank, and the cams lift or lower the tappets as the bar goes by. Each stop pin, lifted, rises through its rail. A ball that spills runs down to the tray.',
  palette: 'meadow',
  size: [6, 3, 5],
  spawn: { at: [-0.45, -0.9], look: [wx(0.06), 0.84, ZC] },
  // The second tongue set against the others, the third, the first.
  variants: [{ odd: 1 }, { odd: 2 }, { odd: 0 }],
  solution: (v) => {
    const ballIn: SolutionStep[] = [{ take: 'ball' }, { put: 'ball', at: [wx((SLOT[0] + SLOT[1]) / 2), LID + 0.06, ZF + 0.12] }];
    // Held at both pins, the lever thrown behind it each time.
    if (v.odd === 1) {
      return [
        { click: 'upper pin', times: 1 },
        { click: 'lower pin', times: 1 },
        ...ballIn,
        { click: 'lever', times: 1 },
        { click: 'upper pin', times: -1 },
        { click: 'lever', times: -1 },
        { click: 'lower pin', times: -1 },
      ];
    }
    // Through the first two points as built, held at the lower pin while the lever goes over.
    if (v.odd === 2) return [{ click: 'lower pin', times: 1 }, ...ballIn, { click: 'lever', times: 1 }, { click: 'lower pin', times: -1 }];
    // In with the lever over, held at the upper pin while it comes back.
    return [{ click: 'lever', times: 1 }, { click: 'upper pin', times: 1 }, ...ballIn, { click: 'lever', times: -1 }, { click: 'upper pin', times: -1 }];
  },
  build(r, v) {
    const full: [number, number] = [ZB - 0.08, ZF + 0.012];
    const [h1, h2, h3] = HUBS;
    const parts: PartDef[] = [
      // The back board, the sides, the lid with the hopper's slot, and the floor with the chute's mouth.
      block(-SIDE - WALL, SIDE + WALL, BOT - 0.05, LID + 0.03, [ZB - 0.08, ZB], FELT),
      block(-SIDE - WALL, -SIDE, BOT - 0.05, LID + 0.03, full, WOOD),
      block(SIDE, SIDE + WALL, BOT - 0.05, LID + 0.03, full, WOOD),
      block(-SIDE, SLOT[0], LID, LID + 0.03, [ZB, ZF + 0.012], WOOD),
      block(SLOT[1], SIDE, LID, LID + 0.03, [ZB, ZF + 0.012], WOOD),
      block(SLOT[0], SLOT[1], LID, LID + 0.03, [ZG, ZF + 0.012], WOOD),
      block(-SIDE, CHUTE, BOT - 0.05, BOT, [ZB, ZF + 0.012], WOOD),
      block(CHUTE, SIDE, BOT - 0.05, BOT, [ZG, ZF + 0.012], WOOD),
      // The glass.
      { ...block(-SIDE, SIDE, BOT, LID, [ZG, ZF]), clear: true },
      // The first rail, from under the slot to the first hub.
      rail([-SIDE, row0(-SIDE)], [h1[0] + 0.002, row0(h1[0] + 0.002)], { color: RAILS }),
      // The steps: from under each dipped tongue down to the next hub.
      rail([h1[0] + 0.1, row1(h1[0] + 0.1)], [h2[0] + 0.002, row1(h2[0] + 0.002)], { color: RAILS }),
      rail([h2[0] + 0.1, row2(h2[0] + 0.1)], [h3[0] + 0.002, row2(h3[0] + 0.002)], { color: RAILS }),
      // The spill rails, on from each tongue lying level to the chute.
      ...HUBS.map((h, i) => rail([levelTip(h), spills[i](levelTip(h))], [CHUTE, spills[i](CHUTE)], { color: RAILS })),
      // The chute's inner wall, open where the spill rails come in.
      block(CHUTE - 0.02, CHUTE, spills[1](CHUTE) + 2 * R + 0.03, spills[0](CHUTE) - RAIL, undefined, RAILS),
      block(CHUTE - 0.02, CHUTE, spills[2](CHUTE) + 2 * R + 0.03, spills[1](CHUTE) - RAIL, undefined, RAILS),
      block(CHUTE - 0.02, CHUTE, BOT, spills[2](CHUTE) - RAIL, undefined, RAILS),
      // The cup under the last points: a floor leaning to its backstop, and a lip.
      rail([CUP[0], CUP_Y + 0.012], [CUP[1], CUP_Y], { color: CUPC }),
      block(CUP[1], CUP[1] + 0.02, CUP_Y - RAIL, spills[2](CUP[1] + 0.02) - 0.01, undefined, CUPC),
      block(CUP[0] - 0.02, CUP[0], CUP_Y - RAIL, CUP_Y + 0.06, undefined, CUPC),
      // The front frame round the glass; the bottom rail is deep, for the cam bar to run along.
      block(-SIDE - WALL, -SIDE + 0.015, BOT - 0.05, LID + 0.03, [ZF, ZF + 0.012], WOOD),
      block(SIDE - 0.015, SIDE + WALL, BOT - 0.05, LID + 0.03, [ZF, ZF + 0.012], WOOD),
      block(-SIDE, SIDE, LID - 0.015, LID + 0.03, [ZF, ZF + 0.012], WOOD),
      block(-SIDE, SIDE, BOT - 0.05, BOT + 0.008, [ZF, ZF + 0.012], WOOD),
      // The lever's bracket on the case's side.
      block(SIDE + WALL, PIVOT[0] + 0.03, PIVOT[1] - 0.035, PIVOT[1] + 0.035, [ZF - 0.03, ZA - 0.006], WOOD),
    ];
    const caseBody = r.body({ name: 'case', at: [0, 0, 0], fixed: true, friction: 0.4, parts });

    // The cabinet the case stands on; its top is a tray that leans to its front lip.
    const TRAY_TOP = BOT - 0.17, TZ0 = ZB - 0.08, TZ1 = ZF + 0.28;
    const tray = (z: number) => TRAY_TOP - trig.tan(deg(3)) * (z - TZ0);
    r.body({
      name: 'tray', at: [0, 0, 0], fixed: true, friction: 0.5,
      parts: [
        block(-SIDE - WALL, SIDE + WALL, 0, TRAY_TOP - 0.06, [TZ0, TZ1], WOOD),
        part.box([2 * (SIDE + WALL), 0.06, TZ1 - TZ0], { at: [wx(0), (tray(TZ0) + tray(TZ1)) / 2 - 0.03, (TZ0 + TZ1) / 2], rot: [3, 0, 0], color: FELT }),
        block(-SIDE - WALL, SIDE + WALL, tray(TZ1) - 0.02, tray(TZ1) + 0.035, [TZ1 - 0.02, TZ1], WOOD),
        block(-SIDE - WALL, SIDE + WALL, tray(TZ0) - 0.02, BOT - 0.05, [TZ0, TZ0 + 0.02], WOOD),
        block(-SIDE - WALL, -SIDE, tray(TZ1) - 0.02, BOT - 0.05, [TZ0, TZ1], WOOD),
        block(SIDE, SIDE + WALL, tray(TZ1) - 0.02, BOT - 0.05, [TZ0, TZ1], WOOD),
      ],
    });

    // The hopper on the lid: a trough falling to the back, over the slot.
    const hz0 = ZG, hz1 = ZF + 0.2, hy0 = LID + 0.03 + 0.012, hy1 = LID + 0.03 + 0.036;
    const tilt = trig.atan2(hy1 - hy0, hz1 - hz0);
    r.body({
      name: 'hopper', at: [0, 0, 0], fixed: true, friction: 0.4, color: BRASS,
      parts: [
        part.box([SLOT[1] - SLOT[0], 0.012, trig.hypot(hz1 - hz0, hy1 - hy0)], { at: [wx((SLOT[0] + SLOT[1]) / 2), (hy0 + hy1) / 2 - 0.006, (hz0 + hz1) / 2], rot: [(-tilt * 180) / Math.PI, 0, 0], color: '#a8843a' }),
        block(SLOT[0] - 0.012, SLOT[0], LID + 0.03, hy1 + 0.035, [ZB - 0.02, hz1]),
        block(SLOT[1], SLOT[1] + 0.012, LID + 0.03, hy1 + 0.035, [ZB - 0.02, hz1]),
        block(SLOT[0], SLOT[1], LID + 0.03, hy1 + 0.05, [ZB - 0.02, ZB]),
        // A low lip along the front, its top sloping back into the trough, so nothing rests on it.
        part.hull([[hz1, hy1 - 0.006], [hz1, hy1 + 0.01], [hz1 - 0.035, hy1 - 0.006 - 0.035 * trig.tan(tilt)]].flatMap(([z, y]) => SLOT.map((x): Vec3 => [wx(x), y, z]))),
      ],
    });

    // The lever beside the case, pivoted half way up; built thrown to the right. Its short arm hangs down to
    // the cam bar's end.
    const lever = r.body({
      name: 'lever', at: [wx(PIVOT[0]), PIVOT[1], ZA], rot: [0, 0, (-SWING / 2) * 180 / Math.PI], mass: 1.5, role: 'worked',
      parts: [
        part.cylinder(0.03, 0.02, { rot: [90, 0, 0] }),
        part.box([0.03, LEVER_LEN + LEVER_ARM, 0.02], { at: [0, (LEVER_LEN - LEVER_ARM) / 2, 0] }),
        part.ball(0.032, { at: [0, LEVER_LEN, 0] }),
        disc([0, -LEVER_ARM], (ZR - ZA) / 2, 0.009, ZR - ZA + 0.014, BRASS),
      ],
    });
    const throwLever = r.hinge(caseBody, lever, {
      at: [wx(PIVOT[0]), PIVOT[1], ZA], axis: [0, 0, 1], stops: [0, SWING], start: 0,
      stiffness: 20, damping: 14, maxForce: 20,
      handle: { name: 'lever', at: [0, LEVER_LEN - 0.12, 0.01], normal: [0, 0, 1], along: [0, 1, 0], look: 'grip' },
    });
    // Each part of the linkage below follows the lever, a fraction L of the way through its swing: the bar in
    // step with it, each tongue and its tappet over its part of the swing, driven past its limits either side so
    // it rests hard against one or the other.
    const follow = (j: ReturnType<typeof r.hinge>, span: [number, number], full: number) => {
      const k = full / (span[1] - span[0]) / SWING;
      r.couple(throwLever, j, k, -k * span[0] * SWING);
    };

    // The cam bar. Its solid part is a block hidden in the back board, so it touches nothing, and its slide is
    // anchored there (a slide's motor does not take hold of a body whose mass sits off its anchor).
    const barO: P2 = [0.6, BAR_Y];
    const zb = ZR - ZK;
    const pinX = PIVOT[0] - LEVER_ARM * trig.sin(SWING / 2); // the lever's pin, as built
    const barParts: PartDef[] = [
      part.box([0.04, 0.03, 0.03]),
      bar(barO, [TAPX[0] - 1.25 * TRAVEL, BAR_Y], [pinX + 0.03, BAR_Y], zb, 0.036),
      // The forked end round the lever's pin, which rises and falls a little as the lever swings.
      bar(barO, [pinX - 0.016, BAR_Y - 0.004], [pinX - 0.016, BAR_Y + 0.03], zb + 0.004, 0.01),
      bar(barO, [pinX + 0.016, BAR_Y - 0.004], [pinX + 0.016, BAR_Y + 0.03], zb + 0.004, 0.01),
    ];
    // The cams, as they stand under the tappets with the lever as built; the bar moves right as the lever goes
    // over. Those under the tongues that dip as built are ramps that rise early in the swing; the odd one's is a
    // block that falls late.
    const cam = (x0: number, x1: number, x2: number, x3: number): PartDef => part.hull(
      [[x0, CAM_LO - 0.002], [x1, CAM_HI], [x2, CAM_HI], [x3, CAM_LO - 0.002]].flatMap(([x, y]) => [-1, 1].map((s): Vec3 => [x - barO[0], y - barO[1], zb + s * 0.006])),
      { visualOnly: true, color: BRASS },
    );
    for (const i of [0, 1, 2].filter((tongueIndex) => tongueIndex !== v.odd)) barParts.push(cam(TAPX[i] - 1.2 * TRAVEL, TAPX[i] - 1.2 * TRAVEL, TAPX[i] - EARLY[1] * TRAVEL, TAPX[i] - EARLY[0] * TRAVEL));
    const oddTap = TAPX[v.odd];
    barParts.push(cam(oddTap - LATE[1] * TRAVEL, oddTap - LATE[0] * TRAVEL, oddTap + 0.25 * TRAVEL, oddTap + 0.25 * TRAVEL));
    const camBar = r.body({ name: 'cam bar', at: [wx(barO[0]), barO[1], ZK], mass: 0.5, role: 'worked', parts: barParts });
    const barSlide = r.slide(caseBody, camBar, { at: [wx(barO[0]), barO[1], ZK], axis: [1, 0, 0], stiffness: 2500, damping: 400, maxForce: 200 });
    r.couple(throwLever, barSlide, TRAVEL / SWING);

    // The three tongues, each on a hub whose stem runs out through the glass to a crank, and the tappet that
    // stands on the bar under the crank's pin.
    for (let i = 0; i < 3; i++) {
      const h = HUBS[i];
      const dipped = i !== v.odd;
      const a = -(dipped ? DIP : SG);
      const mid: P2 = [(LT / 2) * trig.cos(a) + (trig.sin(a) * RAIL) / 2, (LT / 2) * trig.sin(a) - (trig.cos(a) * RAIL) / 2];
      const tip = rot([CRANK, 0], dipped ? -THROW / 2 : THROW / 2);
      const body = r.body({
        name: `tongue ${i + 1}`, at: [wx(h[0]), h[1], ZC], mass: 0.3, role: 'worked', color: 2, friction: 0.4,
        parts: [
          part.box([LT, RAIL, 0.05], { at: [mid[0], mid[1], 0], rot: [0, 0, (a * 180) / Math.PI] }),
          // A counterweight hidden in the back board, the blade's mirror through the hub, so the hub carries no
          // turning load and the tongue rests still wherever it is thrown.
          part.box([LT, (RAIL * 0.05) / 0.03, 0.03], { at: [-mid[0], -mid[1], ZB - 0.02 - ZC], rot: [0, 0, (a * 180) / Math.PI] }),
          disc([0, 0], (ZH - ZC) / 2, 0.008, ZH - ZC, BRASS),
          disc([0, 0], ZH - ZC, 0.024, 0.012),
          bar([0, 0], [0, 0], tip, ZA - ZC, 0.02),
          disc(tip, (ZA + ZR) / 2 - ZC, 0.008, ZR - ZA + 0.012, BRASS),
        ],
      });
      const j = r.hinge(caseBody, body, { at: [wx(h[0]), h[1], ZC], axis: [0, 0, 1], limits: dipped ? [0, THROW] : [-THROW, 0], stiffness: 60, damping: 6, maxForce: 6 });
      follow(j, dipped ? EARLY : LATE, dipped ? THROW : -THROW);

      // The tappet: a rod from the crank's pin down to a roller on the bar. Like the bar, it carries its mass
      // in a block hidden in the back board.
      const top: P2 = [h[0] + tip[0], h[1] + tip[1]];
      const foot: P2 = [TAPX[i], (dipped ? CAM_LO : CAM_HI) + ROLL];
      const ko: P2 = [TAPX[i], h[1] - 0.12];
      const tappet = r.body({
        name: `tappet ${i + 1}`, at: [wx(ko[0]), ko[1], ZK], mass: 0.2, role: 'worked',
        parts: [
          part.box([0.03, 0.03, 0.03]),
          bar(ko, foot, [top[0], top[1] + 0.012], zb, 0.012),
          disc([foot[0] - ko[0], foot[1] - ko[1]], zb, ROLL, 0.012, BRASS),
          // A short slot at its head for the crank's pin, which swings a little across it.
          bar(ko, [top[0] - 0.012, top[1] + 0.014], [top[0] + 0.012, top[1] + 0.014], zb + 0.004, 0.008),
          bar(ko, [top[0] - 0.012, top[1] - 0.014], [top[0] + 0.012, top[1] - 0.014], zb + 0.004, 0.008),
        ],
      });
      const s = r.slide(caseBody, tappet, { at: [wx(ko[0]), ko[1], ZK], axis: [0, 1, 0], limits: dipped ? [0, LIFT] : [-LIFT, 0], stiffness: 2500, damping: 400, maxForce: 200 });
      follow(s, dipped ? EARLY : LATE, dipped ? LIFT : -LIFT);
    }

    // The stop pins, one in the rail before the second hub and one before the third. Each rises through its
    // rail; its stem runs out through the glass to a knob.
    const pin = (name: string, x: number, top: (x: number) => number) => {
      const low = Math.min(top(x - 0.008), top(x + 0.008)) - 0.003;
      const at: Vec3 = [wx(x), low - 0.045, ZC];
      const zk = ZF + 0.02 - ZC;
      const body = r.body({
        name, at, mass: 0.15, role: 'worked', color: 0,
        parts: [
          part.box([0.016, 0.09, 0.05]),
          disc([0, 0.035], zk / 2, 0.006, zk, BRASS),
          part.box([0.05, 0.035, 0.02], { at: [0, 0.035, zk], visualOnly: true }),
        ],
      });
      r.slide(caseBody, body, {
        at, axis: [0, 1, 0], stops: [0, PIN_UP], start: 0, stiffness: 2500, damping: 500, maxForce: 25,
        handle: { name, at: [0, 0.035, zk + 0.01], normal: [0, 0, 1], look: 'slide' },
      });
    };
    pin('upper pin', h2[0] - PIN_BACK, row1);
    pin('lower pin', h3[0] - PIN_BACK, row2);

    const bz = TZ1 - 0.02 - R - 0.002;
    const ball = r.ball({
      name: 'ball', at: [wx(0.3), tray(bz) + R + 0.003, bz], radius: R, mass: 0.5,
      color: STEEL, carry: true, restitution: 0.05, linearDamping: 0.05,
    });

    const cup = r.zone({ name: 'cup', at: [wx((CUP[0] + CUP[1]) / 2), CUP_Y + R + 0.005, ZC], size: [CUP[1] - CUP[0], 2 * R, GAP] });
    r.goal(cup.holds(ball));
  },
});
