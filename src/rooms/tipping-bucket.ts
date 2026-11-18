//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tipping bucket: a gate that a bucket of balls lifts, and a stop that drops behind it while it is up.
//
// A gentle ramp runs from a loading funnel down to a gate and on into a glass box, where it runs over three holes,
// one of them the cup. To its left a lever on a post carries a bucket on its long arm and a counterweight on its
// short arm, which reaches over the box; the gate hangs from its end across the ramp. The counterweight holds the
// bucket up and the gate shut. Three balls in the bucket outweigh it: the bucket sinks and lifts the gate, and near
// the bottom of its swing the balls roll to its far side, it tips over on its hinge and pours them into the tray.
// Empty, it rises again, and the gate drops back a couple of seconds after it lifted. Below the funnel the ramp runs
// in a glass tunnel. A ball's length above the gate a stop hangs in the tunnel on a cord, which runs up over a pulley
// and down to the short arm's end: as the gate rises the stop drops into the channel behind it, and as the gate comes
// down the cord lifts the stop again. The gate and the stop are never open together, so only a ball already waiting
// between them when the bucket sinks gets through, one ball each time. A ball dropped in the funnel rolls down and
// waits at the gate, and one dropped after it waits behind it. So a ball has to be waiting at the gate already when
// the third grey goes into the bucket. Filling the bucket first just opens and shuts the gate with the ramp empty; a
// ball dropped in meanwhile, however quickly, is held at the stop and rolls on to the gate once it lifts. The greys
// come back to the tray, so it can be tried again.
//
// A ball through the gate drops into the first empty hole it rolls onto, fills it, and stays: the next rolls over it to
// the next hole. The holes are alike but for the cup, which is lined in gold and painted, and which hole is the cup
// is the variant, counted from the gate: v0 the first, v1 the second, v2 the third. So the gold has to go through after
// as many balls as there are holes before the cup, each on its own tip, waiting at the gate while three greys go into
// the bucket: v0 the gold, then three greys; v1 a grey (grey 4) that way first, then the gold; v2 two greys (4 and 5)
// one after the other, then the gold. Five greys and the gold: two can be spent in the holes and three still tip the
// bucket. A ball through the gate is behind glass, out of reach, until the room is started again, so the gold through
// too soon or too late lies in a plain hole for good. No answer lies on the way to another's: played on another
// variant, a solution leaves the gold one or two holes from the cup, with a grey in the cup or the cup empty; and since
// the first wrong try loses the gold, a sweep through the answers or a near miss never reaches another. A player tells
// the variants apart by looking into the box from in front, where the cup's gold and paint show which hole it is; or
// by trying, at the cost of starting again: the first ball through drops into the first hole.
//
// The bucket hangs on a hinge level with its floor, the balls resting just right of it and above it against its
// right wall, where the floor falls; an iron bar under the floor keeps it upright when empty. Tilted with the lever
// past the floor's fall, the balls roll to the left wall, the load swings over the hinge and the bucket tips right
// over to its stop. The lever's damping keeps the gate clear of a ball from 1.05 s to 2.67 s after the third grey,
// long enough for a waiting ball to roll under it. The cord hangs taut with the gate shut, so the stop closes the
// channel (under 7 cm left beneath it) once the gate has risen about 2 cm, a third of a second after the third grey,
// and is down to 1.4 cm by the time the gate is open a ball's width. The stop hangs 11.6 cm above the gate: the gate
// swings back on the arm's arc as it lifts and pushes the waiting ball and any behind it up to 2 cm back, and from here
// the stop comes down ahead of the top of the ball queued behind and holds it, whatever waits behind that. At 15 cm the
// stop would come down behind that ball's top, and with a third ball behind it the second could not move back under the
// stop, which the cord ties to the lever, and the lever would jam with the gate 3 cm up. From 10.75 to 12.5 cm it
// passes one ball a tip with three queued; nearer, it pins the waiting ball. The tunnel, the glass round the gate's
// slot and the funnel's tall back leave nowhere below the funnel to put a ball: the nearest point a ball can be aimed
// at inside the tunnel is over 40 cm above the stop, a second's roll from rest. The counterweight includes the stop's
// pull on the short arm. The long arm is a round bar and the stop's top a ridge, so nothing set on them stays there;
// the tunnel's roof has raised edges, so a ball set on it stays on it.
//
// Inside the box the ramp falls at 18 degrees, so a ball keeps going over a full hole. Each hole is 8.8 cm long, the
// channel's width across, and its floor falls 4 degrees to its downhill end, so a ball in it rests there, its top
// 2 mm above the floor's line; on a level floor it would come back to the uphill end and the next ball lodge in the gap
// it left. The answers hold with the ramp falling anywhere from 12 to 28 degrees, a hole's floor 5.6 to 7.55 cm deep at
// its downhill edge (at 7.85 a ball stops on a full hole), its tilt from 2 to 8 degrees and its length from 8.4 to
// 9.4 cm. The channel's walls go on through the box, glass above the floor so the holes show from in front, and the box
// reaches nearer the post to make room. Past the third hole there is room for a ball against the box's left wall,
// though no more than three balls can go through, one a tip, with three left to tip the bucket.
//
// Played with the goal hidden. The cup is painted, and the balls are alike but for colour, so the cup's lining and
// rims are the gold ball's gold, to show that the gold ball is the one it wants: in v0 a grey sent first fills it for
// good, and would look like success. Which hole is the cup shows already, so this gives nothing away.

import { defineRoom, part, volume } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const R = 0.04; // ball radius
const BALL = 0.35; // ball mass
const ZM = -2.15; // the plane the lever, ramp and bucket work in
const BENCH = 0.45; // the bench's top
const PX = -0.45, PY = 1.12; // the lever's pivot
const S = 0.5; // pivot to the gate
const L = 0.95; // pivot to the bucket's hinge
const GX = PX + S, BX = PX - L;
const TMAX = 0.42; // the lever's swing, radians
const THRESHOLD = 2.3; // balls the counterweight balances: two hold, three tip
const SLOPE = deg(5); // the ramp falls this much to the left
const YR = PY - 0.25; // the ramp floor's top under the gate
const rampY = (x: number) => YR + (x - GX) * trig.tan(SLOPE);
const CH = 0.05; // the channel's half width
const CW = 0.015; // its walls
const POCKET_X = GX + 0.8;
const GT = 0.04; // the gate's thickness
const BOX_L = PX + 0.05, BOX_R = GX - GT / 2 - 0.012; // the glass box's walls, outside faces: the left one clears the post
const BOX_TOP = YR + 0.13;
const G = 0.012; // glass thickness
const ZI = CH + 0.025; // the box's inside half depth

// Inside the box the ramp runs on, more steeply, to the box's left wall, with three holes in it, each the channel's
// width across and a little over a ball's length along: a ball rolling onto an empty hole drops in and stays, and the
// next rolls over it. One of the three is the cup.
const IN_R = BOX_R - G; // the box's right wall, inside face, where the ramp comes in
const SLOPE_IN = deg(18); // the ramp's fall inside the box
const boxY = (x: number) => rampY(IN_R) + (x - IN_R) * trig.tan(SLOPE_IN); // the ramp's top inside the box
const PIT_L = 0.088; // a hole's length along the ramp
const PIT_D = 0.068; // its floor below the ramp's top at its downhill edge
const PIT_TILT = trig.tan(deg(4)); // its floor falls a little to its downhill edge, where a ball in it rests
const PIT_GAP = 0.02; // the floor between two holes
const PIT_R = IN_R - 0.01; // the first hole's uphill edge, just inside the box
const pitX = (i: number) => PIT_R - i * (PIT_L + PIT_GAP); // hole i's uphill edge; it runs PIT_L downhill from there
const holeFloor = (a: number) => (x: number) => boxY(a) - PIT_D + (x - a) * PIT_TILT; // the floor of the hole whose downhill edge is a
const BASE = boxY(BOX_L) - PIT_D - 0.03; // the box's floor, under the lowest hole

// The glass tunnel over the ramp, from the gate up to the funnel, and the stop that drops through its roof a
// ball's length above the gate. The stop hangs on a cord that runs up over a pulley and down to the short arm's
// end, so it falls as far as the gate rises, until it rests just clear of the channel floor.
const TUN_L = GX + GT / 2 + 0.012, TUN_R = POCKET_X - 0.13; // the tunnel's ends
const TH = 0.095; // its inside height above the channel floor
const HOP = 0.18; // the funnel's sides and back, above the channel floor at its top end
const XS = GX + 0.116; // the stop: room for one ball between it and the gate, and it comes down ahead of the next one's top
const ST = 0.02, SW = 2 * CH - 0.006, SH = 0.13; // its thickness, width and height
const STOP_GAP = 0.088; // the gap under it when the gate is shut: a ball rolls through
const DROP = 0.08; // how far it falls
const STOP_MASS = 0.08;
const DEPTH = 5; // the room's depth: the pulley hangs from the back wall
const RW = (XS - GX) / 2, XW = GX + RW, YW = PY + 0.33; // the pulley: its rim over the arm's end and over the stop

// The bucket, in its own frame with the hinge at the origin, level with its floor: the inside runs from x = BL
// to BR, the floor falls BETA towards the right wall, and the balls rest against that wall in a row across.
const BL = -0.085, BR = 0.055, BZ = 0.15, BT = 0.01;
const SEATS = [-0.095, 0, 0.095]; // where the three balls sit across the bucket, 1.5 cm apart
const BETA = deg(16);
const BALL_Y = 0.035; // a ball resting against the right wall, its centre's height
const FLOOR_R = BALL_Y - (R * (1 + trig.sin(BETA))) / trig.cos(BETA); // the floor's top at the right wall
const floorY = (x: number) => FLOOR_R + (BR - x) * trig.tan(BETA);
const SHELL_MASS = 0.2, BALLAST_MASS = 0.35;
const BALLAST: [number, number, number, number] = [0.035, FLOOR_R - 0.04, 0.07, 0.035]; // centre x, y; size x, y
const BMAX = deg(100); // how far the bucket tips over on its hinge
const PRONG = BZ + BT + 0.018; // the fork's prongs, either side of the bucket
const FORK = 0.19; // the fork's crossbar, this far right of the bucket's hinge: clear of the ballast as it tips,
// and too far from the bucket's wall for a ball to lodge between them

// The tray the bucket pours into, sloping down to the left.
const TRAY_R = -1.12, TRAY_L = -1.95, TRAY_Y = BENCH + 0.04, TRAY_Z = 0.16;
const TRAY_SLOPE = deg(3);
const trayY = (x: number) => TRAY_Y + (x - TRAY_L) * trig.tan(TRAY_SLOPE);

const WOOD = '#b48658', DARK = '#6e5038', IRON = '#55504a', LEVER = '#5f86b8', COPPER = '#c27a45';
const GOLD = '#f2b51d', GREY = '#9a9ea4';

/** A box whose top face runs from (x0, y0) to (x1, y1) in the x-y plane, `t` thick, spanning z0..z1. */
function strip(x0: number, y0: number, x1: number, y1: number, t: number, z0: number, z1: number, o: { color?: string; visualOnly?: boolean; clear?: boolean; unlined?: boolean } = {}): PartDef {
  const len = trig.hypot(x1 - x0, y1 - y0), a = trig.atan2(y1 - y0, x1 - x0);
  return part.box([len, t, z1 - z0], {
    at: [(x0 + x1) / 2 + (trig.sin(a) * t) / 2, (y0 + y1) / 2 - (trig.cos(a) * t) / 2, (z0 + z1) / 2],
    rot: [0, 0, (a * 180) / Math.PI], ...o,
  });
}

/** An axis-aligned box from corner to corner. */
function block(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { color?: string; visualOnly?: boolean; clear?: boolean; unlined?: boolean } = {}): PartDef {
  return part.box([x1 - x0, y1 - y0, z1 - z0], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });
}

/** Volume-weighted mean x of the solid parts, and their volume. */
function centre(parts: PartDef[]): { x: number; v: number } {
  let m = 0, v = 0;
  for (const p of parts.filter((p) => !p.visualOnly)) {
    m += volume(p.shape) * p.at[0];
    v += volume(p.shape);
  }
  return { x: m / v, v };
}

/** Where a ball resting on the ramp at x has its centre. */
const onRamp = (x: number): Vec3 => [x, rampY(x) + R / trig.cos(SLOPE), ZM];

interface Variant {
  /** Which hole in the box is the cup, counted from the gate: the balls through before the gold fill the holes before it. */
  cup: 0 | 1 | 2;
}
const VARIANTS: Variant[] = [{ cup: 0 }, { cup: 1 }, { cup: 2 }];
/** The greys that go down the ramp ahead of the gold, one per hole before the cup; the bucket takes greys 1 to 3. */
const DECOYS = ['grey ball 4', 'grey ball 5'];

export default defineRoom<Variant>({
  id: 'tipping-bucket',
  number: 94,
  title: 'Tipping bucket',
  group: 'Rolling balls',
  abilities: ['combined-mechanisms', 'planning', 'quantitative-reasoning'],
  goal: 'Get the gold ball into the cup in the glass box.',
  notes: 'The lever carries the bucket on its long arm and a counterweight on its short arm; the gate hangs from the short arm\'s end, and a cord from there runs over the pulley to the stop in the tunnel. All six balls weigh the same. A ball that drops into a hole in the ramp stays there and fills it.',
  palette: 'orchard',
  size: [6, 3, DEPTH],
  spawn: { at: [0.55, -0.7], look: [-0.3, 0.88, ZM] },
  variants: VARIANTS,
  // Each ball ahead of the gold, and then the gold, waits at the gate while three greys go into the bucket.
  solution: (v): SolutionStep[] => [...DECOYS.slice(0, v.cup), 'gold ball'].flatMap((ball): SolutionStep[] => [
    { take: ball },
    { put: ball, at: [POCKET_X - 0.05, rampY(POCKET_X - 0.05), ZM] },
    ...['grey ball 1', 'grey ball 2', 'grey ball 3'].flatMap((grey): SolutionStep[] => [{ take: grey }, { put: grey, on: 'bucket' }]),
  ]),
  build(r, v) {
    // --- The bench and everything fixed on it, one body: the lever's post, the ramp, the glass box, the tray.
    // The lever is hinged to it, so its gate never rubs the channel or the glass.
    const fixed: PartDef[] = [];
    const benchL = -2.12, benchR = 1.08, benchF = ZM + 0.34, benchB = -2.5;
    fixed.push(block(benchL, benchR, BENCH - 0.06, BENCH, benchB, benchF, { color: WOOD }));
    for (const x of [benchL + 0.08, benchR - 0.08]) for (const z of [benchB + 0.08, benchF - 0.08]) {
      fixed.push(block(x - 0.04, x + 0.04, 0, BENCH - 0.06, z - 0.04, z + 0.04, { color: DARK }));
    }
    // The post behind the lever, its foot, and the axle.
    fixed.push(block(PX - 0.04, PX + 0.04, BENCH, PY + 0.04, ZM - 0.13, ZM - 0.05, { color: DARK }));
    fixed.push(block(PX - 0.11, PX + 0.11, BENCH, BENCH + 0.03, ZM - 0.2, ZM + 0.02, { color: DARK }));
    fixed.push(part.cylinder(0.014, 0.16, { at: [PX, PY, ZM - 0.03], rot: [90, 0, 0], color: IRON, visualOnly: true }));

    // The ramp: a channel from the pocket down under the gate and into the glass box.
    const x0 = BOX_R - G, x1 = POCKET_X + 0.02;
    const zc0 = ZM - CH - CW, zc1 = ZM + CH + CW;
    fixed.push(strip(x0, rampY(x0), x1, rampY(x1), 0.03, zc0, zc1, { color: WOOD }));
    for (const s of [-1, 1]) {
      const za = ZM + s * CH, zb = ZM + s * (CH + CW);
      fixed.push(strip(BOX_R - G, rampY(BOX_R - G) + 0.05, x1, rampY(x1) + 0.05, 0.05, Math.min(za, zb), Math.max(za, zb), { color: DARK }));
    }
    // The pocket: a funnel at the channel's top end, its sides flared out from the channel walls and a tall,
    // wide back, so a ball goes in from above and nothing can be aimed down the tunnel from the far end.
    const py = rampY(x1), fz0 = CH + CW - 0.004, fz1 = fz0 + HOP - 0.045, FT = 0.012;
    fixed.push(block(x1, x1 + 0.02, py - 0.03, py + HOP, ZM - fz1 - 0.01, ZM + fz1 + 0.01, { color: DARK }));
    for (const s of [-1, 1]) {
      const side: Vec3[] = [];
      for (const x of [TUN_R, x1 + 0.005]) for (const o of [0, FT]) {
        side.push([x, rampY(x) + 0.045 - o, ZM + s * (fz0 + o)], [x, rampY(x) + HOP - o, ZM + s * (fz1 + o)]);
      }
      fixed.push(part.hull(side, { color: DARK }));
      // Its lower end, closed beside the tunnel.
      const end: Vec3[] = [];
      for (const x of [TUN_R - FT, TUN_R]) end.push([x, rampY(x) + 0.045, ZM + s * fz0], [x, rampY(x) + HOP, ZM + s * fz1], [x, rampY(x) + HOP, ZM + s * (CH + CW)]);
      fixed.push(part.hull(end, { color: DARK }));
    }
    // Legs under the ramp.
    for (const x of [0.3, POCKET_X - 0.06]) fixed.push(block(x - 0.03, x + 0.03, BENCH, rampY(x) - 0.028, ZM - 0.03, ZM + 0.03, { color: DARK }));

    // The glass box over the end of the ramp and its holes. The ramp comes in through an opening in its right wall,
    // which the gate covers, and runs on to its left wall, solid down to the box's floor, with the channel's walls on
    // either side of it, which go down past the holes' floors, so each hole is walled all round.
    const glass = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => block(x0, x1, y0, y1, z0, z1, { clear: true });
    const base = BASE;
    fixed.push(block(BOX_L - 0.01, BOX_R + 0.01, base - 0.02, base, ZM - ZI - G - 0.01, ZM + ZI + G + 0.01, { color: DARK }));
    // Between xa and xb (xa > xb), the ramp's top and below it down to y (the box's floor, or a hole's): a quadrilateral
    // across z0 to z1.
    const quad = (xa: number, xb: number, top: (x: number) => number, y: number, z0: number, z1: number, o: { color: string; visualOnly?: boolean; unlined?: boolean }) =>
      part.hull([[xa, top(xa)], [xb, top(xb)], [xb, y], [xa, y]].flatMap(([x, yy]) => [[x, yy, z0], [x, yy, z1]] as Vec3[]), o);
    const inR = IN_R, inL = BOX_L + G;
    const holes = [0, 1, 2].map((i) => [pitX(i) - PIT_L, pitX(i)] as const);
    const ends = [inR, ...holes.flatMap(([a, b]) => [b, a]), inL];
    for (let k = 0; k < ends.length; k += 2) fixed.push(quad(ends[k], ends[k + 1], boxY, base, ZM - CH, ZM + CH, { color: WOOD }));
    fixed.push(block(inR, BOX_R, base, rampY(BOX_R) - 0.03, ZM - CH - CW, ZM + CH + CW, { color: WOOD })); // under the ramp, in the box's wall
    for (const [a, b] of holes) fixed.push(quad(b, a, holeFloor(a), base, ZM - CH, ZM + CH, { color: WOOD }));
    for (const s of [-1, 1]) {
      const za = ZM + s * CH, zb = ZM + s * (CH + CW);
      // Below the floor, the holes' sides; above it, glass, so the holes show from in front.
      fixed.push(quad(inR, inL, boxY, base, Math.min(za, zb), Math.max(za, zb), { color: DARK }));
      fixed.push(strip(inR, boxY(inR) + 0.05, inL, boxY(inL) + 0.05, 0.05, Math.min(za, zb), Math.max(za, zb), { clear: true }));
    }
    // Each hole lined: dark, but the cup in the gold ball's gold, with a gold rim across the channel at either edge.
    const t = 0.002;
    holes.forEach(([a, b], i) => {
      const o = { color: i === v.cup ? GOLD : DARK, visualOnly: true, unlined: true }, floor = holeFloor(a);
      fixed.push(strip(a, floor(a) + t, b, floor(b) + t, t, ZM - CH, ZM + CH, o));
      fixed.push(block(a, a + t, floor(a), boxY(a), ZM - CH, ZM + CH, o));
      fixed.push(block(b - t, b, floor(b), boxY(b), ZM - CH, ZM + CH, o));
      for (const s of [-1, 1]) fixed.push(part.hull([[b, boxY(b)], [a, boxY(a)], [a, floor(a)], [b, floor(b)]].flatMap(([x, y]) => [[x, y, ZM + s * CH - (s > 0 ? t : 0)], [x, y, ZM + s * CH + (s > 0 ? 0 : t)]] as Vec3[]), o));
      if (i === v.cup) for (const x of [a - 0.008, b]) fixed.push(strip(x, boxY(x) + 0.001, x + 0.008, boxY(x + 0.008) + 0.001, 0.001, ZM - CH, ZM + CH, { color: GOLD, visualOnly: true }));
    });
    fixed.push(block(PX + 0.16, BOX_R - 0.04, BENCH, base - 0.02, ZM - 0.05, ZM + 0.05, { color: DARK }));
    fixed.push(glass(BOX_L, BOX_L + G, base, BOX_TOP, ZM - ZI, ZM + ZI));
    fixed.push(glass(BOX_R - G, BOX_R, YR + 0.1, BOX_TOP, ZM - ZI, ZM + ZI));
    for (const s of [-1, 1]) {
      fixed.push(glass(BOX_R - G, BOX_R, base, YR + 0.1, s > 0 ? zc1 : ZM - ZI, s > 0 ? ZM + ZI : zc0));
      fixed.push(glass(BOX_L, BOX_R, base, BOX_TOP, s > 0 ? ZM + ZI : ZM - ZI - G, s > 0 ? ZM + ZI + G : ZM - ZI));
    }
    fixed.push(glass(BOX_L, BOX_R, BOX_TOP, BOX_TOP + G, ZM - ZI - G, ZM + ZI + G));
    // Its frame: dark edges along the corners and round the lid, so it reads as a case.
    const e = 0.012, zo = ZI + G;
    for (const x of [BOX_L, BOX_R]) for (const z of [-zo, zo]) {
      fixed.push(block(x - e / 2, x + e / 2, base, BOX_TOP + G, ZM + z - e / 2, ZM + z + e / 2, { color: DARK, visualOnly: true }));
    }
    for (const z of [-zo, zo]) fixed.push(block(BOX_L - e / 2, BOX_R + e / 2, BOX_TOP + G - e, BOX_TOP + G, ZM + z - e / 2, ZM + z + e / 2, { color: DARK, visualOnly: true }));
    for (const x of [BOX_L, BOX_R]) fixed.push(block(x - e / 2, x + e / 2, BOX_TOP + G - e, BOX_TOP + G, ZM - zo, ZM + zo, { color: DARK, visualOnly: true }));

    // The tunnel: glass sides standing on the channel walls and a glass roof, with a slot the stop drops through.
    // Between the box and the tunnel the gate rises in a slot walled with glass at front and back, and a frame
    // round the tunnel's lower end stands up above its roof as a lip, so a ball set on the roof stays clear of the
    // gate. Nothing can be put on the ramp anywhere below the pocket.
    const zw = CH + CW, zo2 = ZI + G;
    const roofTop = (x: number) => rampY(x) + TH + G;
    for (const s of [-1, 1]) {
      const za = ZM + s * (zw - G), zb = ZM + s * zw, zg = ZM + s * ZI, zc = ZM + s * zo2;
      fixed.push(strip(TUN_L, rampY(TUN_L) + TH, TUN_R + 0.01, rampY(TUN_R + 0.01) + TH, TH - 0.045, Math.min(za, zb), Math.max(za, zb), { clear: true }));
      // The gate's slot: glass at front and back, on a sill beside the channel wall.
      fixed.push(glass(BOX_R - G, TUN_L + 0.006, rampY(BOX_R) + 0.04, BOX_TOP + G, Math.min(zg, zc), Math.max(zg, zc)));
      fixed.push(block(BOX_R - G, TUN_L + 0.006, rampY(BOX_R) - 0.03, rampY(BOX_R) + 0.05, Math.min(zb - s * 0.003, zc), Math.max(zb - s * 0.003, zc), { color: DARK }));
      // The frame's sides, round the tunnel's open end.
      fixed.push(block(TUN_L - 0.004, TUN_L + 0.008, rampY(TUN_L) - 0.03, roofTop(TUN_L), Math.min(za, zc), Math.max(za, zc), { clear: true }));
    }
    fixed.push(block(TUN_L - 0.004, TUN_L + 0.008, roofTop(TUN_L) - 0.004, BOX_TOP + G, ZM - zo2, ZM + zo2, { clear: true }));
    const sx0 = XS - ST / 2 - 0.003, sx1 = XS + ST / 2 + 0.003, sz = SW / 2 + 0.003;
    fixed.push(strip(TUN_L, roofTop(TUN_L), sx0, roofTop(sx0), G, ZM - zw, ZM + zw, { clear: true }));
    fixed.push(strip(sx1, roofTop(sx1), TUN_R + 0.01, roofTop(TUN_R + 0.01), G, ZM - zw, ZM + zw, { clear: true }));
    for (const s of [-1, 1]) {
      const za = ZM + s * sz, zb = ZM + s * zw;
      fixed.push(strip(sx0 - 0.004, roofTop(sx0 - 0.004), sx1 + 0.004, roofTop(sx1 + 0.004), G, Math.min(za, zb), Math.max(za, zb), { clear: true }));
    }
    // Glass rails along the roof's edges, so a ball set on it stays there; dark edges along the tunnel's top and
    // round its lower end and the gate's slot, so it reads as a case.
    for (const z of [-zw, zw]) {
      fixed.push(strip(TUN_L, roofTop(TUN_L) + 0.02, TUN_R + 0.01, roofTop(TUN_R + 0.01) + 0.02, 0.02, ZM + z - e / 2, ZM + z + e / 2, { clear: true }));
      fixed.push(strip(TUN_L, roofTop(TUN_L) + 0.001, TUN_R, roofTop(TUN_R) + 0.001, e / 2, ZM + z - e / 2, ZM + z + e / 2, { color: DARK, visualOnly: true }));
    }
    for (const z of [-zo2, zo2]) {
      fixed.push(block(TUN_L - 0.004, TUN_L + 0.008, rampY(TUN_L) + 0.04, BOX_TOP + G, ZM + z - e / 2, ZM + z + e / 2, { color: DARK, visualOnly: true }));
      fixed.push(block(BOX_R, TUN_L, BOX_TOP + G - e, BOX_TOP + G, ZM + z - e / 2, ZM + z + e / 2, { color: DARK, visualOnly: true }));
    }
    fixed.push(block(TUN_L - 0.004, TUN_L + 0.008, BOX_TOP + G - e, BOX_TOP + G, ZM - zo2, ZM + zo2, { color: DARK, visualOnly: true }));
    // The pulley, on an arm from the back wall.
    const wall = -DEPTH / 2;
    fixed.push(block(XW - 0.015, XW + 0.015, YW - 0.02, YW + 0.02, wall, ZM - 0.025, { color: DARK }));
    fixed.push(block(XW - 0.012, XW + 0.012, YW - 0.2, YW - 0.02, wall, wall + 0.03, { color: DARK }));
    fixed.push(part.cylinder(0.008, 0.06, { at: [XW, YW, ZM - 0.02], rot: [90, 0, 0], color: IRON, visualOnly: true }));
    fixed.push(part.cylinder(RW + 0.006, 0.026, { at: [XW, YW, ZM], rot: [90, 0, 0], color: WOOD, visualOnly: true }));
    fixed.push(part.cylinder(0.018, 0.03, { at: [XW, YW, ZM], rot: [90, 0, 0], color: IRON, visualOnly: true }));

    // The tray: a shallow box sloping down to the left, under where the bucket pours.
    fixed.push(strip(TRAY_L, trayY(TRAY_L), TRAY_R, trayY(TRAY_R), 0.02, ZM - TRAY_Z, ZM + TRAY_Z, { color: WOOD }));
    for (const s of [-1, 1]) {
      const za = ZM + s * TRAY_Z, zb = ZM + s * (TRAY_Z + 0.015);
      fixed.push(strip(TRAY_L, trayY(TRAY_L) + 0.045, TRAY_R, trayY(TRAY_R) + 0.045, 0.065, Math.min(za, zb), Math.max(za, zb), { color: DARK }));
    }
    for (const x of [TRAY_L - 0.015, TRAY_R]) {
      fixed.push(block(x, x + 0.015, trayY(x) - 0.02, trayY(x) + 0.07, ZM - TRAY_Z - 0.015, ZM + TRAY_Z + 0.015, { color: DARK }));
    }
    fixed.push(block(TRAY_L, TRAY_R, BENCH, trayY(TRAY_L) - 0.02, ZM - 0.1, ZM + 0.1, { color: DARK }));

    const bench = r.body({ name: 'bench', at: [0, 0, 0], fixed: true, friction: 0.4, parts: fixed });

    // --- The lever: a round long arm ending in a fork that holds the bucket's hinge, a square short arm with the
    // gate hanging from its end. Built level, with the bucket up and the gate down.
    const gateBottom = YR + 0.008 - PY, wallTop = rampY(GX) + 0.05 - PY;
    const leverParts: PartDef[] = [
      part.cylinder(0.045, 0.08, { rot: [90, 0, 0] }),
      part.box([S + 0.02, 0.04, 0.04], { at: [(S + 0.02) / 2, 0, 0] }),
      part.cylinder(0.02, L - FORK, { at: [-(L - FORK) / 2, 0, 0], rot: [0, 0, 90] }),
      part.cylinder(0.02, 2 * PRONG + 0.03, { at: [-L + FORK, 0, 0], rot: [90, 0, 0] }),
      ...[-1, 1].map((s) => part.cylinder(0.013, FORK + 0.04, { at: [-L + FORK / 2 - 0.01, 0, s * PRONG], rot: [0, 0, 90] })),
      // The gate: a narrow plate down in the channel, a wider one above its walls, and a hanger.
      part.box([GT, wallTop + 0.01 - gateBottom, 2 * CH - 0.006], { at: [S, (wallTop + 0.01 + gateBottom) / 2, 0] }),
      part.box([GT, -0.1 - wallTop, 2 * ZI - 0.008], { at: [S, (wallTop - 0.1) / 2, 0] }),
      part.box([0.03, 0.1, 0.03], { at: [S, -0.05, 0] }),
    ];
    const LEVER_MASS = 1.2;
    const lc = centre(leverParts);
    // The bucket's shell: floor, walls and two ends that slope up from the right wall to the left. The ballast
    // is a separate iron bar welded under the floor.
    const fx0 = BL - BT, fx1 = BR + BT, low = floorY(BR) - BT - 0.004;
    const end = (z0: number, z1: number) => part.hull([[fx0, low], [fx1, low], [fx1, 0.05], [fx0, 0.11]].flatMap(([x, y]) => [[x, y, z0], [x, y, z1]] as Vec3[]));
    const bucketParts: PartDef[] = [
      strip(fx0, floorY(fx0), fx1, floorY(fx1), BT, -BZ - BT, BZ + BT),
      block(BL - BT, BL, floorY(BL) - BT, 0.11, -BZ - BT, BZ + BT),
      block(BR, BR + BT, low, 0.05, -BZ - BT, BZ + BT),
      end(-BZ - BT, -BZ),
      end(BZ, BZ + BT),
      ...[-1, 1].map((s) => part.cylinder(0.018, 0.012, { at: [0, 0, s * (BZ + BT + 0.006)], rot: [90, 0, 0], color: IRON, visualOnly: true })),
    ];
    const shellX = centre(bucketParts).x;
    // The counterweight balances the empty bucket and THRESHOLD balls resting against the bucket's right wall.
    const CWX = 0.24, CWY = 0.08;
    const ballX = BR - R;
    // The stop hangs on the short arm's end through its cord, pulling the same way as the bucket.
    const ccw = SHELL_MASS * (L - shellX) + BALLAST_MASS * (L - BALLAST[0]) + THRESHOLD * BALL * (L - ballX) + STOP_MASS * S - LEVER_MASS * lc.x;
    const cwMass = ccw / CWX;

    const lever = r.body({ name: 'lever', at: [PX, PY, ZM], mass: LEVER_MASS, color: LEVER, parts: leverParts });
    r.hinge(bench, lever, { at: [PX, PY, ZM], axis: [0, 0, 1], limits: [0, TMAX], friction: 8 });
    const cw = r.box({ name: 'counterweight', at: [PX + CWX, PY + CWY, ZM], size: [0.12, 0.12, 0.12], mass: cwMass, color: IRON });
    r.weld(lever, cw);

    const bucket = r.body({ name: 'bucket', at: [BX, PY, ZM], mass: SHELL_MASS, color: COPPER, parts: bucketParts });
    r.hinge(lever, bucket, { at: [BX, PY, ZM], axis: [0, 0, 1], limits: [0, BMAX], friction: 0.05 });
    const ballast = r.box({ name: 'ballast', at: [BX + BALLAST[0], PY + BALLAST[1], ZM], size: [BALLAST[2], BALLAST[3], 2 * BZ], mass: BALLAST_MASS, color: IRON });
    r.weld(bucket, ballast);
    // A ball set down anywhere over the bucket goes to a free place against its right wall.
    for (const dz of SEATS) r.seat({ body: bucket, at: [BX + ballX, PY + BALL_Y, ZM + dz], radius: 0.3 });

    // The stop: a plate on a slide through the tunnel's roof, hung from the short arm's end by a cord over the pulley.
    const stopY = rampY(XS) + STOP_GAP + SH / 2;
    // Its top is a ridge, so nothing set on it stays there.
    const ridge: Vec3[] = [];
    for (const z of [-SW / 2, SW / 2]) ridge.push([-ST / 2, SH / 2 - 0.014, z], [ST / 2, SH / 2 - 0.014, z], [0, SH / 2, z]);
    const stop = r.body({ name: 'stop', at: [XS, stopY, ZM], mass: STOP_MASS, color: LEVER, parts: [
      part.box([ST, SH - 0.014, SW], { at: [0, -0.007, 0] }),
      part.hull(ridge),
    ] });
    r.slide(bench, stop, { at: [XS, stopY, ZM], axis: [0, 1, 0], limits: [-DROP, 0.005], friction: 0.5 });
    r.cable({ name: 'cord', points: [[lever, [GX, PY + 0.02, ZM]], [bench, [XW - RW, YW, ZM]], [bench, [XW + RW, YW, ZM]], [stop, [XS, stopY + SH / 2, ZM]]] });

    // The pocket, and the balls waiting in the tray against its left end, in two rows.
    r.seat({ name: 'pocket', at: onRamp(POCKET_X - 0.045), radius: 0.12 });
    const trayBall = (i: number): Vec3 => {
      const x = TRAY_L + R + 0.002 + Math.floor(i / 4) * (2 * R + 0.004);
      return [x, trayY(x) + R + 0.002, ZM - 0.123 + (i % 4) * 0.082];
    };
    const ball = { radius: R, mass: BALL, carry: true, linearDamping: 0.1, angularDamping: 0.3 };
    const gold = r.ball({ name: 'gold ball', at: trayBall(1), color: GOLD, ...ball });
    [0, 2, 3, 5, 6].forEach((k, i) => r.ball({ name: `grey ball ${i + 1}`, at: trayBall(k), color: GREY, ...ball }));

    // The cup: the inside of its hole, below the floor, so a ball rolling over it, or resting on a ball in it, is not in.
    const [ca, cb] = holes[v.cup], cupTop = boxY(ca) - 0.006, cupBottom = holeFloor(ca)(cb) + t;
    const cup = r.zone({ name: 'cup', at: [(ca + cb) / 2, (cupTop + cupBottom) / 2, ZM], size: [PIT_L, cupTop - cupBottom, 2 * CH] });
    r.goal(cup.holds(gold));
  },
});
