//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cams and shutter: three cams, each harder to turn the steeper it climbs, and an iron shutter whose slot two of
// them could put on the beam, though the weak crank can turn only one of them that far under it.
//
// A lamp on the left wall shines across the room at a target in a hood on the right wall. Midway an iron shutter
// stands across the beam on a vertical guide; resting down, its slot sits below the beam. An arm reaches forward
// from the shutter's foot to a roller resting over a bare splined shaft, which a crank turns 4 degrees a click,
// as many turns as you like either way. The crank is weak. Three cams wait on the bench, each with a counterweight
// behind it so the shaft has no heavy side, and each goes on the shaft only stood up, its counterweight to the back
// and its base circle turned up under the roller. The snail climbs 7 cm in a slow spiral over four fifths of a turn
// and drops at a step onto a low ledge; behind the ledge stands a thorn, rising 25 cm over a sixteenth of a turn to
// stand as tall as the pointed cam. The round eccentric rises 12 cm over half a turn. The pointed cam rises 26 cm to
// its point over five twelfths of a turn, by a flank to a shoulder 7 cm up, a flank to a shoulder 12 cm up and a
// flank to the point, its flanks all about as steep. A cam is a wedge wrapped round a shaft: the steeper it climbs,
// the harder it is to turn. Which cam lights the target turns on the shutter: of the cams that could hold its slot
// on the beam, the crank turns only the one that climbs there least steeply, and only if the shutter is light enough
// for that one.
//
// Variants. The shutter is solid iron in all three, its plate 4 cm thick for every 14 kg, and its slot is cut at
// one of the three heights where two cams hold the shutter (to its middle, below the beam with the shutter down):
//     v0  thick plate, 26 kg (7.4 cm)     slot 7 cm down     the snail, 63 to 72 clicks forward (the solution 68)
//     v1  middling plate, 9 kg (2.6 cm)   slot 13 cm down    the eccentric, 39 to 51 clicks either way (45)
//     v2  thin plate, 3.5 kg (1 cm)       slot 26 cm down    the pointed cam on its point, 45 clicks either way
// At each depth two cams have a place that holds the slot on the beam, so matching the cams' shapes to the slot's depth
// leaves two, and only what each climb asks of the crank under this plate leaves one (a cam's highest point matches the
// slot only in v1, at the eccentric's top; in v0 none does and in v2 two). In v0 the snail's spiral tops out at the
// slot, where the pointed cam's lower shoulder stands, and the eccentric passes it on the way to its top: under the
// heavy plate only the snail turns; the eccentric lifts a centimetre and stalls, as if the crank only needed more
// strength (the trap), and the pointed cam stalls at the foot of its flank. In v1 the eccentric tops out at the slot,
// where the pointed cam's upper shoulder stands, and the snail's thorn passes it: the eccentric turns; the pointed cam
// stalls at the foot of its flank, and the snail turns to the top of its spiral, 4 cm short, drops onto its ledge and
// stalls at the thorn. In v2 the pointed cam's point and the snail's thorn reach the slot, and the eccentric tops out
// 13 cm short: the light plate lets the crank drive the pointed cam up its flanks and over its shoulders to the point,
// but the thorn, more than three times as steep, stalls it here too. So no variant's answer opens another, and no one
// cam opens more than one: the snail opens only v0, the eccentric only v1 and the pointed cam only v2, however far
// either way they are cranked. A player tells the variants apart by looking: the plate is seven times as thick in v0 as
// in v2, which shows in the walls of its slot and in a pale strip along its top edge, and the slot sits 7, 13 or 26 cm
// under the beam. Or by trying, cheaply and undoably: a cam on the shaft and a few clicks show whether the crank turns
// it and how far it lifts, and a cam comes off again whichever way the shaft stands, the snail too once it has dropped
// off its step.
//
// The numbers: the shutters weigh 255, 88 and 34 N. The snail's spiral needs 0.014 N·m of crank for every newton on the
// roller, the eccentric 0.06 at its steepest, the pointed cam's flanks 0.17 and the thorn 0.65; so under the heavy
// plate the snail needs 3.5 N·m and the eccentric 15, under the middling one the eccentric 5.3 and the pointed cam 15,
// and under the light one the pointed cam 5.7 and the thorn 22. The crank gives 10 N·m. In the engine each answer needs
// 6.3 or 6.4 (the snail more than its spiral says, for the dips where its tracks hand over), and a cam that would hold
// the slot but should not opens its variant only with a crank 16 N·m strong or more: the eccentric in v0 at 17, the
// pointed cam in v1 at 16 and in v0 at 50, while the thorn stalls a crank of 30 N·m at its foot under every plate,
// either way round. The slot is 4.4 cm tall, and it reaches the beam about a centimetre before the answer holds the
// shutter at the top of its climb; the cams the crank turns but that should not open a variant fall 4 cm or more short
// of that (the snail in v1). With 90 stops a turn each answer holds the slot on the beam over a few of them, far round
// from where the cam goes on: ten before the snail's step, thirteen over the eccentric's round top, one or two at the
// pointed cam's point. Clicked fast, five stops at a time, the crank can throw the shutter higher than a cam holds it
// (the heavy plate 4.2 cm on the eccentric, against the slot at 5.1), but it falls straight back.
//
// How it is built. The cams are flat convex pieces, at least 4 cm thick: the engine's contacts on much thinner convex
// pieces come out wrong at some angles. A convex piece spans at most half a turn, so the snail is three sectors on
// three tracks side by side, each sector carrying the roller for a third of the climb, and the roller has a shoe over
// each track. Where one track hands over to the next, both dip a few millimetres over 40 degrees, so neither sector's
// corner comes within reach of its shoe, which sinks a millimetre or so into the cam under the load. The last sector
// ends in a true radial step, and the ledge and the thorn follow on the last track. The ledge, 1.2 cm up, is out of
// every slot and too high for the snail to go on the shaft with it under the roller, and from it the thorn meets the
// shoe's underside: rising straight from the step's foot, the thorn would meet the shoe's side and not turn at any
// strength. The thorn's tip, like every place a slot is held, stands on a stop. Each piece of the pointed cam's lobe
// runs from the foot of a flank to the end of the shoulder above it, the upper flanks and the point one piece: split at
// the point, the shoe would catch on the seam there and stall the crank. Where a flank rises from a shoulder, and where
// the thorn rises from the ledge, the two pieces overlap and dip like the snail's tracks, or the shoe catches on the
// upper piece's corner. What meets the cam is a narrow shoe flush with the underside of the drawn roller (the engine's
// ball and cylinder contacts on many-sided pieces push at the wrong angle under this load); cams and shoes are slick. A
// heavy flywheel on the shaft keeps a cam welded to it from twisting on the weld. The shutter rests on its guide's stop
// with the roller just clear of a cam's base circle; a cam's bore fits the shaft's 90 splines one click apart, so a cam
// goes on whichever way the shaft stands, at an angle that puts its base circle under the roller.

import { defineRoom, part, type BodyRef, type Builder } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

const ZC = -1.0; // the beam's line and the shutter's centre
const YB = 1.0; // beam height
const ZCAM = ZC + 0.6; // the plane the cam turns in, in front of the frame
const YS = 0.4; // shaft height
const R0 = 0.08; // every cam's base circle
const RHO = 0.025; // the roller
const GAP = 0.006; // roller to base circle, with the shutter down
const YR = YS + R0 + GAP + RHO; // the roller's centre, shutter down
// The pointed cam and the eccentric are 4 cm thick and meet the middle of the roller. The snail runs on three
// tracks side by side, each as thick, and the roller has a shoe over each.
const T = 0.04;
const TRACK = 0.042; // track spacing
const SNAIL_T = 2 * TRACK + T;
const SHOE_T = 0.014;
const DIP = 0.005;
const ROLLER_LEN = SNAIL_T + 0.004;
const CW_R = 0.2;
const CAM_MASS = 4;
const STALL = 10; // N·m the crank can give
const TURNS = 8;
const STEP = 4; // degrees a click
const PER_TURN = 360 / STEP; // clicks a turn, and splines on the shaft
const SHAFT_MASS = 3;
const WHEEL_R = 0.13;
// Each cam's lift, and the three heights a slot is cut at. Each height is reached by two cams in a way that holds
// the shutter there: the snail's spiral tops out at the lowest, where the pointed cam's lower shoulder stands; the
// eccentric tops out at the middle one, where the pointed cam's upper shoulder stands; and the pointed cam's point
// reaches the highest, as the snail's thorn does.
const SNAIL_LIFT = 0.07, ECCENTRIC_LIFT = 0.12, POINTED_LIFT = 0.26;
// The snail: its spiral climbs to SPIRAL_END degrees and drops at a step onto a low ledge, and from the ledge's end
// the thorn rises steeply to its tip and falls as steeply to the base circle at THORN_BACK.
const SPIRAL_END = 290, LEDGE = 0.012, THORN_FOOT = 302, THORN_TIP = 324, THORN_BACK = 348;
// The pointed cam, its point at 180 degrees: from the point down each side, a flank to the upper shoulder, the
// shoulder, a flank to the lower shoulder, the shoulder, and a flank to the base circle, all about as steep.
const FLANK_TOP = 48, SHOULDER = 30, FLANK_MID = 18, FLANK_FOOT = 24;
// The shutter: an iron plate across the beam, turned 45 degrees to face the room. One iron in every variant, so
// its thickness shows its weight: 4 cm for every 14 kg.
const YAW = 45;
const GW = 0.6;
const IRON_THICKNESS_PER_KG = 0.04 / 14;
const ARM_Y = YS + 0.25; // the arm to the roller, clear over the counterweights' sweep (CW_R)
const P_BOTTOM = ARM_Y - 0.015, P_TOP = 1.45;
const SLOT = 0.044, SLOT_W = 0.13;

type Cam = 'snail cam' | 'eccentric cam' | 'pointed cam';
interface Variant {
  /** The shutter's weight (kg), shown by its plate's thickness. */
  shutterMass: number;
  /** How far the shutter rises before its slot comes up to the beam (m), shown by the slot's depth. */
  slotEdge: number;
  /** The one cam the crank turns under this shutter far enough to hold the slot on the beam, and the clicks that do. */
  answerCam: Cam;
  answerClicks: number;
}
// Each slot comes up to the beam a centimetre or so before its cam holds the shutter at the top of its climb.
const VARIANTS: Variant[] = [
  { shutterMass: 26, slotEdge: 0.051, answerCam: 'snail cam', answerClicks: 68 },
  { shutterMass: 9, slotEdge: 0.104, answerCam: 'eccentric cam', answerClicks: 45 },
  { shutterMass: 3.5, slotEdge: 0.24, answerCam: 'pointed cam', answerClicks: 45 },
];
const IRON = '#4f5160';
const CAM_COLOUR = 2;
const CW_COLOUR = '#5d6070';
const BENCH_Y = 0.72;

type Pt = [number, number];
/**
 * A point of a cam's profile, in the cam's own frame, which is the shaft's when it is seated: angles are measured
 * from straight up and clockwise as the player sees it, so psi is the point that comes under the roller when the
 * crank has turned psi forward.
 */
const at2 = (psi: number, rad: number): Pt => [rad * trig.sin(deg(psi)), rad * trig.cos(deg(psi))];
/** First moment of a polygon's area (x, y), whichever way round it runs. */
function moment(poly: Pt[]): Pt {
  let a = 0, mx = 0, my = 0;
  poly.forEach(([x0, y0], i) => {
    const [x1, y1] = poly[(i + 1) % poly.length];
    const c = x0 * y1 - x1 * y0;
    a += c / 2;
    mx += ((x0 + x1) * c) / 6;
    my += ((y0 + y1) * c) / 6;
  });
  return a < 0 ? [-mx, -my] : [mx, my];
}

/**
 * A cam cut from its profile into flat convex sectors. Each sector [a, b, track, lead, trail] spans the angles a
 * to b (degrees) on one track across the cam's thickness (-1, 0 or 1, or null for the whole thickness), and
 * dips `lead` and `trail` degrees at its two ends, DIP deep at the very end, so that where one track hands the
 * roller to the next neither track's corner stands within reach of its shoe.
 */
type Sector = [number, number, -1 | 0 | 1 | null, number, number];
function cam(r: Builder, name: string, at: [number, number], yaw: number, sectors: Sector[], profile: (psi: number) => number): BodyRef {
  const parts: PartDef[] = [];
  let mx = 0, my = 0;
  for (const [a, b, track, lead, trail] of sectors) {
    const arc: Pt[] = [];
    // A point every two degrees: coarser facets make the lift lumpy, and much finer ones the engine's hull
    // builder merges wrongly.
    const n = Math.ceil((b - a) / 2);
    for (let i = 0; i <= n; i++) {
      const psi = a + ((b - a) * i) / n;
      const dip = DIP * Math.max(lead ? 1 - (psi - a) / lead : 0, trail ? 1 - (b - psi) / trail : 0, 0);
      // The ends take the profile from just inside, so a step is a clean radial face.
      arc.push(at2(psi, profile(i === n ? b - 1e-6 : i === 0 ? a + 1e-6 : psi) - dip));
    }
    const [z0, z1] = [(track ?? 0) * TRACK - T / 2, (track ?? 0) * TRACK + T / 2];
    const [sx, sy] = moment([[0, 0], ...arc]);
    mx += sx * (z1 - z0);
    my += sy * (z1 - z0);
    parts.push(part.hull([[0, 0, z0], [0, 0, z1], ...arc.flatMap(([x, y]) => [[x, y, z0], [x, y, z1]] as Vec3[])]));
  }
  return finish(r, name, at, yaw, parts, [mx, my], sectors.some((x) => x[2]) ? SNAIL_T : T);
}

/**
 * Add the hub, the splined bore and a half-disc counterweight behind the profile that balances it. The cam
 * lies on the bench on its counterweight and hub, profile up, steady because it is balanced.
 */
function finish(r: Builder, name: string, at: [number, number], yaw: number, parts: PartDef[], [mx, my]: Pt, thick = T): BodyRef {
  // Every counterweight sits behind the snail's thickness, clear of all three of the roller's shoes.
  const cwz = SNAIL_T / 2 + 0.015;
  // (mx, my) is the profile's first moment of volume about the shaft.
  const m = trig.hypot(mx, my);
  const ux = -mx / m, uy = -my / m; // the counterweight's side
  const tc = m / ((2 / 3) * CW_R ** 3);
  const half: Vec3[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 24;
    const x = CW_R * (trig.cos(a) * ux - trig.sin(a) * uy), y = CW_R * (trig.cos(a) * uy + trig.sin(a) * ux);
    half.push([x, y, -cwz], [x, y, -cwz - tc]);
  }
  const back = cwz + tc;
  parts.push(
    part.hull(half, { color: CW_COLOUR }),
    part.cylinder(0.045, back - thick / 2, { at: [0, 0, -(back + thick / 2) / 2], rot: [90, 0, 0], color: CW_COLOUR }),
    // The splined bore.
    part.gear(0.027, thick + 0.004, PER_TURN, { rot: [90, 0, 0], color: '#2e2c3a', visualOnly: true }),
  );
  return r.body({
    name, at: [at[0], BENCH_Y + back + 0.002, at[1]], rot: [-90, 0, yaw], mass: CAM_MASS, carry: true, role: 'loose',
    // Damped, so a cam dropped on its edge stops rocking.
    color: CAM_COLOUR, friction: 0.04, linearDamping: 0.3, angularDamping: 1.5, parts,
  });
}

/** A point of the shutter's plate (thickness x, height y, width z) in the shutter's frame, turned with it. */
const turn = ([x, y, z]: Vec3): Vec3 => {
  const c = trig.cos(deg(YAW)), s = trig.sin(deg(YAW));
  return [x * c + z * s, y, -x * s + z * c];
};
const plateBox = (size: Vec3, at: Vec3, o: { color?: string; visualOnly?: boolean } = {}) =>
  part.box(size, { at: turn(at), rot: [0, YAW, 0], ...o });

export default defineRoom<Variant>({
  id: 'gentle-cam',
  number: 96,
  title: 'Cams and shutter',
  group: 'Cams and linkages',
  abilities: [],
  goal: 'Light the target through the slot in the iron shutter.',
  notes: 'The crank turns the splined shaft, and any cam on the bench fits it. The roller on the shutter\'s arm rides whatever cam is on the shaft. The shutter is solid iron, so the thicker it is the heavier; the crank is weak.',
  palette: 'twilight',
  size: [4.4, 3.2, 6],
  spawn: { at: [-0.2, 1.8], look: [-0.15, 0.68, ZC + 0.35] },
  variants: VARIANTS,
  solution: (v) => [
    // The cam stood up off the bench, its counterweight to the back and its base circle up under the roller.
    { take: v.answerCam },
    { put: v.answerCam, at: [0, YS + 0.02, ZCAM + 0.06], rot: [0, 0, 0] },
    { click: 'crank', times: v.answerClicks },
  ],
  build(r, v) {
    // The plate's thickness, and how far the shutter rises before the slot's middle is on the beam.
    const GT = IRON_THICKNESS_PER_KG * v.shutterMass;
    const SLOT_LIFT = v.slotEdge + SLOT / 2;
    // The lamp, and the target in a hood open towards the room.
    r.emitter({ at: [-2.06, YB, ZC], dir: [1, 0, 0] });
    const target = r.receiver({ name: 'target', at: [2.07, YB, ZC], facing: [-1, 0, 0] });
    r.body({
      name: 'hood', at: [2.05, YB, ZC], fixed: true,
      parts: [
        part.box([0.3, 0.025, 0.4], { at: [0, 0.2, -0.02] }),
        part.box([0.3, 0.4, 0.025], { at: [0, 0, -0.21] }),
        part.box([0.3, 0.025, 0.4], { at: [0, -0.2, -0.02] }),
      ],
    });

    // The frame: two posts the shutter runs between, a lintel, and the shaft's two bearings on pedestals, both
    // behind the cam so that nothing stands in front of it.
    const edge = GW / 2 + 0.05, frameTop = P_TOP + 0.42;
    const guideH = frameTop - P_BOTTOM - 0.1, guideY = P_BOTTOM + guideH / 2;
    const zf = ZCAM - 0.24 - ZC, zb = ZCAM - 0.42 - ZC; // the two bearings
    const frame = r.body({
      name: 'frame', at: [0, 0, ZC], fixed: true,
      parts: [
        ...[-1, 1].flatMap((s) => [
          plateBox([0.06, frameTop, 0.06], [0, frameTop / 2, s * edge]),
          plateBox([0.2, 0.04, 0.16], [0, 0.02, s * edge]),
          // Guides wrapping the shutter's edges, and the stops it rests on: drawn only, the slide holds it.
          plateBox([GT + 0.05, guideH, 0.012], [0, guideY, s * (edge - 0.03)], { visualOnly: true }),
          plateBox([0.012, guideH, 0.05], [GT / 2 + 0.012, guideY, s * (GW / 2 + 0.005)], { visualOnly: true }),
          plateBox([0.012, guideH, 0.05], [-GT / 2 - 0.012, guideY, s * (GW / 2 + 0.005)], { visualOnly: true }),
          plateBox([0.09, 0.04, 0.08], [0, P_BOTTOM - 0.02, s * (GW / 2 - 0.01)], { visualOnly: true }),
        ]),
        plateBox([0.1, 0.07, 2 * edge + 0.1], [0, frameTop + 0.035, 0]),
        ...[zf, zb].flatMap((z) => [
          part.box([0.08, YS - 0.04, 0.05], { at: [0, (YS - 0.04) / 2, z] }),
          part.box([0.18, 0.03, 0.12], { at: [0, 0.015, z] }),
          part.box([0.11, 0.1, 0.06], { at: [0, YS, z], color: IRON, visualOnly: true }),
        ]),
      ],
    });

    // The shutter: an iron plate with a slot, and an arm forward from its foot to the roller. The roller hangs
    // from a strap in front of the cam's plane, clear of the counterweight behind it.
    const gy = (P_BOTTOM + P_TOP) / 2, h = (P_TOP - P_BOTTOM) / 2, w = GW / 2;
    const sy = YB - SLOT_LIFT - gy, lo = sy - SLOT / 2, hi = sy + SLOT / 2;
    const band = (size: Vec3, at: Vec3) => plateBox(size, at, { color: '#6c6f80', visualOnly: true });
    const zr = ZCAM - ZC, yr = YR - gy, ya = ARM_Y - gy;
    const strapZ = zr + SNAIL_T / 2 + 0.017;
    const shutterParts: PartDef[] = [
      plateBox([GT, lo + h, GW], [0, (lo - h) / 2, 0]),
      plateBox([GT, h - hi, GW], [0, (hi + h) / 2, 0]),
      plateBox([GT, SLOT, w - SLOT_W / 2], [0, sy, -(w + SLOT_W / 2) / 2]),
      plateBox([GT, SLOT, w - SLOT_W / 2], [0, sy, (w + SLOT_W / 2) / 2]),
      part.box([0.03, 0.03, strapZ + 0.008], { at: [0, ya, (strapZ + 0.008) / 2], color: IRON }),
      part.box([0.03, ya - yr + 0.03, 0.016], { at: [0, (ya + yr) / 2 - 0.0075, strapZ], color: IRON }),
      // What meets the cam: a narrow shoe over each track, flush with the roller's underside.
      ...[-1, 0, 1].map((k) => part.box([0.01, 0.02, SHOE_T], { at: [0, yr - RHO + 0.01, zr + k * TRACK], color: '#a7a9b8' })),
      part.cylinder(RHO, ROLLER_LEN, { at: [0, yr, zr], rot: [90, 0, 0], color: '#a7a9b8', visualOnly: true }),
      part.cylinder(0.008, strapZ - zr, { at: [0, yr, (strapZ + zr) / 2], rot: [90, 0, 0], color: '#a7a9b8', visualOnly: true }),
    ];
    for (const sx of [-1, 1]) {
      const x = sx * (GT / 2 + 0.004);
      for (const y of [-h + 0.06, h - 0.06]) shutterParts.push(band([0.01, 0.05, GW + 0.004], [x, y, 0]));
      shutterParts.push(band([0.01, 0.025, SLOT_W + 0.05], [x, hi + 0.0125, 0]), band([0.01, 0.025, SLOT_W + 0.05], [x, lo - 0.0125, 0]));
      shutterParts.push(band([0.01, SLOT, 0.025], [x, sy, SLOT_W / 2 + 0.0125]), band([0.01, SLOT, 0.025], [x, sy, -SLOT_W / 2 - 0.0125]));
    }
    // A pale strip along the plate's top edge, as wide as the plate is thick, so its thickness reads from the floor.
    shutterParts.push(band([GT + 0.002, 0.006, GW + 0.002], [0, h + 0.002, 0]));
    const shutter = r.body({ name: 'shutter', at: [0, gy, ZC], mass: v.shutterMass, color: IRON, friction: 0, parts: shutterParts });
    r.slide(frame, shutter, { at: [0, gy, ZC], axis: [0, 1, 0], limits: [0, 0.32], friction: 25 });

    // The splined shaft and its crank: weak, and any number of turns either way. A heavy flywheel between the
    // bearings keeps a cam welded to the shaft from twisting on it.
    const front = zr + 0.2, back = zb - 0.05;
    const shaft = r.body({
      name: 'shaft', at: [0, YS, ZCAM], mass: SHAFT_MASS, role: 'worked',
      parts: [
        part.gear(0.022, front - back, PER_TURN, { at: [0, 0, (front + back) / 2 - zr], rot: [90, 0, 0] }),
        part.cylinder(WHEEL_R, 0.05, { at: [0, 0, (zf + zb) / 2 - zr], rot: [90, 0, 0], color: IRON }),
      ],
    });
    r.hinge(frame, shaft, {
      at: [0, YS, ZCAM], axis: [0, 0, 1],
      stops: Array.from({ length: 2 * PER_TURN * TURNS + 1 }, (_, i) => deg((i - PER_TURN * TURNS) * STEP)), start: PER_TURN * TURNS,
      stiffness: 300, damping: 80, maxForce: STALL,
      handle: { name: 'crank', at: [0, 0, front - zr - 0.015], normal: [0, 0, 1] },
    });

    // The bench and the three cams lying on it, profile up.
    const bx = -1.08, bz = -0.1;
    r.body({
      name: 'bench', at: [bx, 0, bz], fixed: true,
      parts: [
        part.box([1.5, 0.05, 0.62], { at: [0, BENCH_Y - 0.025, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.06, BENCH_Y - 0.05, 0.06], { at: [sx * 0.68, (BENCH_Y - 0.05) / 2, sz * 0.25] }))),
      ],
    });
    // Pointed: a sixth of a turn of base circle, then the lobe, rising to its point by its two shoulders. The engine's
    // pieces are convex, so the lobe is cut where a flank rises from a shoulder, and the upper flanks and the point are
    // one piece, so the shoe crosses the point without catching on a seam. Where a shoulder meets a flank the two
    // pieces overlap by SEAM degrees each way and both dip there, as the snail's tracks do where they hand over, so
    // neither piece's corner stands within reach of the shoe, which sinks a little into the cam under the load.
    const half = FLANK_TOP + SHOULDER + FLANK_MID + SHOULDER + FLANK_FOOT, SEAM = 4;
    const p1 = 180 - half, p2 = p1 + FLANK_FOOT + SHOULDER, p3 = p2 + FLANK_MID + SHOULDER;
    const pointed = cam(r, 'pointed cam', [bx - 0.5, bz + 0.02], 90,
      [[-p1, 0, null, 0, 0], [0, p1, null, 0, 0], [p1, p2 + SEAM, null, 0, 2 * SEAM], [p2 - SEAM, p3 + SEAM, null, 2 * SEAM, 2 * SEAM],
        [p3 - SEAM, 360 - p3 + SEAM, null, 2 * SEAM, 2 * SEAM], [360 - p3 - SEAM, 360 - p2 + SEAM, null, 2 * SEAM, 2 * SEAM], [360 - p2 - SEAM, 360 - p1, null, 2 * SEAM, 0]],
      (p) => {
        let d = Math.abs(p - 180); // from the point
        if (d <= FLANK_TOP) return R0 + POINTED_LIFT - ((POINTED_LIFT - ECCENTRIC_LIFT) * d) / FLANK_TOP;
        if ((d -= FLANK_TOP + SHOULDER) <= 0) return R0 + ECCENTRIC_LIFT;
        if (d <= FLANK_MID) return R0 + ECCENTRIC_LIFT - ((ECCENTRIC_LIFT - SNAIL_LIFT) * d) / FLANK_MID;
        if ((d -= FLANK_MID + SHOULDER) <= 0) return R0 + SNAIL_LIFT;
        return R0 + SNAIL_LIFT * Math.max(0, 1 - d / FLANK_FOOT);
      });
    // Snail: a spiral climbing SNAIL_LIFT from the base circle round to SPIRAL_END, on three tracks that each carry
    // the roller for a third of the climb and overlap by 40 degrees; then on the last track a true radial step down
    // onto the ledge, and the thorn, rising steeply from the ledge and falling as steeply to the base circle.
    const snail = cam(r, 'snail cam', [bx + 0.45, bz + 0.02], 0,
      [[-15, 105, -1, 0, 40], [65, 210, 0, 40, 40], [170, SPIRAL_END, 1, 40, 0],
        [SPIRAL_END, THORN_FOOT + SEAM, 1, 0, 2 * SEAM], [THORN_FOOT - SEAM, THORN_BACK, 1, 2 * SEAM, 0]],
      (p) => {
        if (p <= SPIRAL_END) return R0 + (SNAIL_LIFT * p) / SPIRAL_END;
        if (p <= THORN_FOOT) return R0 + LEDGE;
        if (p <= THORN_TIP) return R0 + LEDGE + ((POINTED_LIFT - LEDGE) * (p - THORN_FOOT)) / (THORN_TIP - THORN_FOOT);
        return R0 + (POINTED_LIFT * (THORN_BACK - p)) / (THORN_BACK - THORN_TIP);
      });
    // Eccentric: a disc set off the shaft by half the lift.
    const e = ECCENTRIC_LIFT / 2;
    const eccentric = finish(r, 'eccentric cam', [bx - 0.03, bz - 0.06], 0,
      [part.cylinder(R0 + e, T, { at: [0, -e, 0], rot: [90, 0, 0] })], [0, -Math.PI * (R0 + e) ** 2 * e * T]);

    // A cam's bore fits the shaft's splines at any of their angles, one a click apart, but it only goes on at one
    // where its base circle is under the roller (the others would push into the roller).
    for (let k = 0; k < PER_TURN; k++) {
      r.seat({ name: `shaft seat ${k}`, body: shaft, at: [0, YS, ZCAM], rot: [0, 0, -STEP * k], radius: 0.15, accepts: [pointed, snail, eccentric], attach: 'weld', axis: [0, 0, 1] });
    }

    r.goal(target.lit);
  },
});
