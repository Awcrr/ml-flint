//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Power takeoff: drive a small tractor forward into the loading bay, then winch a crate up the ramp onto its bed.
//
// The tractor's bed is a pair of deep side rails with the gap between them open, and the bay is the head of a
// narrow ramp that rises between those rails: with the tractor in the bay the rails' tops meet the ramp's head, and
// a crate hauled up the ramp slides straight onto them. The tractor stands on a floor track backed a quarter metre
// too far, past the bay: its rails straddle the ramp, two steps forward of the end of the track, where a catch beside
// the track holds it. The crate waits at the ramp's foot on gripping boards, roped to the winch drum on the tractor's
// back. The gearbox is open on the side facing the player: a countershaft in the middle and three shafts round it,
// left, below and right, each with a lever that slides a gear in between it and the countershaft. One of the three
// carries the flywheel, which the crank turns; one a sprocket chained to the winch drum; one a sprocket chained to an
// axle. So the lever on the flywheel's shaft is the clutch, the one on the axle's shaft the gear lever, and the one on
// the drum's shaft the takeoff. The brake lever presses a shoe on the front tyre.
//
// So the clutch cuts off everything behind it, and the gear lever cuts off only the wheels. The winch takes its
// drive from the countershaft, between them: it winds with the clutch in and the gear lever out. And the rope
// pulls the tractor as hard as it pulls the crate, so the brake must hold the tractor while it winds. Throwing
// the clutch out stops the winch with the wheels. Winding in gear drives the tractor too: back, away from the bay,
// to the end of the track, where the catch holds it and the crate jams against the rails' ends. In neutral with the
// brake off, the rope drags the tractor back there, and the catch holds it too. Braked where it starts, the tractor
// still stands over the ramp and the crate jams against the rail ends; driven on forward of the bay, the bed no
// longer meets the ramp's head, and the crate drops off it or hangs over the gap. Clutch in, gear in, a crank click
// forward into the bay; gear out, brake on, takeoff in, and crank until the crate stands against the headboard.
//
// Variants: which shaft carries the flywheel, which the drum's sprocket and which the axle's, and so which lever is
// the clutch, which the gear lever and which the takeoff. The left and lower shafts' chains reach the rear axle, the
// right shaft's the front axle; the right shaft never drives the drum, as its chain would cross the countershaft.
//   v0: the flywheel on the right shaft, the drum's chain from the left, the rear axle's from the lower: the right
//       and lower levers in, a right click of the crank, the lower lever out, brake on, the left lever in, crank.
//   v1: the flywheel on the left shaft, the drum's chain from the lower, the front axle's from the right: the left
//       and right levers in, a right click, the right lever out, brake on, the lower lever in, crank.
//   v2: the flywheel on the right shaft, the drum's chain from the lower, the rear axle's from the left, the two
//       chains crossing: the right and left levers in, a right click, the left lever out, brake on, the lower lever
//       in, crank.
// So knowing that a takeoff winds in neutral is not the answer: which lever comes out to wind is a different one in
// each, and is found in the room. Of the sixteen ways to set the three levers and the brake with the tractor in the
// bay, each variant winds the crate home with one, its own; the rest leave the crate on its boards, or run the
// tractor back onto the catch. One variant's solution played in another leaves the tractor where it starts, or
// drives it into the bay and then throws out the clutch, so the crank turns nothing, or ends with the clutch and the
// gear lever in, so the wind runs the tractor back onto the catch; the crate never leaves its boards. A player tells
// them apart by looking, at which shaft carries the crank and where each chain runs, one up to the drum behind the
// gearbox and one down to a wheel; or by trying, cheaply and undoably: with one lever in, a click of the crank turns
// the countershaft only if that lever is on the flywheel's shaft, and a second lever in then shows the drum or the
// wheels turning (a click forward, or for the wheels either way: one click back takes the tractor one step of the
// two to the end of the track, and only a second reaches the catch).
//
// The tractor starts past the bay rather than short of it, because the rope only ever pulls the tractor back. From
// short of the bay, the rope dragging it in neutral would carry it back through the bay, and pulling the brake as
// it got there would park it without the gear lever ever being touched. From past the bay the rope only takes it
// further away, so only the drive, in gear, brings it into the bay, and then the gear must come out to wind.
//
// The gear lever has neutral and in gear, and no reverse, since the crank turns either way. The track is straight, and
// the rails passing either side of a narrow ramp do what a track running down the ramp would: past the bay the tractor
// stands over the ramp and its bed no longer meets it.
//
// How it is built. The tractor rides a passive slide along the track. Every shaft is a hinge on it, and the drive
// is couplings: the countershaft follows the crank while the clutch is in (and stands still while it is out), the
// tractor's travel follows the countershaft while the gear is in, the drum follows it while the takeoff is in, the
// winch shaft follows the drum by its chain, and the wheels and the sliding gears follow whatever turns them. The
// gears and chains are drawn, so nothing meshes by itself. The countershaft and the shafts round it have gears of
// one size, so each shaft turns as the crank does, and the sprockets set the ratios, the same in every variant: a
// crank click runs the tractor 0.25 m by either axle and winds 0.15 m of rope. The levers' grips stand out in front
// of the chains. The engine can outdrive the brake: in gear, the gear's coupling wins. The brake holds the tractor
// to a hidden block under the floor that keeps pace with the tractor except while the brake is on with the gear
// out, so it always grips where the tractor stands. The winch pulls at most 480 N: enough to break the crate off its
// boards and haul it up the ramp, well under its weight, and well under what the brake and the drive hold. Cranked
// on with the crate home, the winch holds it against the headboard, whose cheeks keep it square. The bed's rails
// reach almost to the floor, so a crate dropped off the ramp's head meets their ends and cannot wedge itself under
// the bed. With the tractor in the bay or forward of it and the crate still low, the straight line from the crate to
// the drum passes under the ramp's head, so the rope rides over the head there, and leaves it as the crate climbs.
// The rails' tops stand 3 cm under the ramp's head, so a crate hauled up climbs onto them with the tractor up to 6.7
// cm short of the bay (its outline takes 6), and the few centimetres a taut rope drags the tractor back while the
// gear comes out before the brake, as in the solution, never jam it.
//
// The catch is a pawl on a pin beside the track, sprung upright against a stop and folding only backward, and a
// footstep low on the tractor's near side, between its wheels. Running back to the end of the track, the step lays the
// pawl down and passes over it, and 12 cm on, at the end, the pawl stands up again in front of the step's face; driven
// forward, the step meets it 11 cm on, and the stop holds it against the whole drive. Nothing else of the tractor
// passes the pawl. The tractor starts a single step from the bay, because it can back no further than 0.8 m behind the
// bay, where the headboard meets the ramp's head; so the end of the track can be two steps behind the start, and a
// click back from the start does not reach the catch.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

type V2 = [number, number];
const TAU = 2 * Math.PI;

const ZT = -0.9; // the track's centre line
const XB = -1.1; // the ramp's head: where the bed's rail ends stand with the tractor in the bay
const H = 0.45; // the ramp's head
const RAMP = 1.0; // the ramp's run along the track
const RAMP_W = 0.3;
const BOARD = 0.012; // the gripping boards' thickness
const CRATE: Vec3 = [0.45, 0.4, 0.6];
const TOE = XB - RAMP;
const CRATE_X = TOE - 0.25;

// The drive: a crank click turns the flywheel an eighth of a turn; in gear that runs the tractor 0.25 m (a left
// click back, a right click forward), and the winch takes in 0.15 m of rope (a left click winds).
const STEP = TAU / 8;
const TRAVEL = 0.25;
const HAUL = 0.15;
const START = 1; // crank clicks forward from the start into the bay
const BACK = 2; // crank clicks back from the start to the end of the track, where the catch holds the tractor
const AHEAD = 4; // crank clicks forward from the bay to the front of the track
const S0 = START * TRAVEL;
const PULL = 480; // the winch's greatest pull, newtons

// The tractor, in its own frame: u forward from the bed's rail ends, y up, w toward the player.
const BED = H - 0.03; // the rails' tops, a little under the ramp's head
const RAIL_L = 0.8; // the bed's length
const RAIL_IN = 0.2, RAIL_OUT = 0.29; // the rails' inner and outer faces, either side of the centre line
const HEAD = RAIL_L; // the headboard's back face
const HEADBOARD = 0.3; // its height above the bed
const R_WHEEL = 0.3, R_FRONT = 0.19;
const DRUM = 0.1; // the drum's barrel radius
const PLATE = 0.5; // the gearbox's back plate
const WG = 0.53; // the gears' plane

// The gearbox (u, y in the tractor's frame). The countershaft stands in the middle, and three shafts stand round it
// at one distance, each with a lever that slides a gear in between it and the countershaft. One of the three carries
// the flywheel and its crank, one a sprocket chained to the winch drum, one a sprocket chained to an axle: which
// carries which is the variant. Their gears are all one size, so with the gears in every one of them turns as the
// crank does, and the sprockets set the ratios: travel per crank radian R_WHEEL SAS / SA (R_FRONT SFS / SF by the
// front axle), rope per crank radian DRUM SDS / SD.
const COUNTERSHAFT: V2 = [1.48, 0.92];
const RH = 0.08, RS = 0.08, RK = 0.06; // the countershaft's gear, the shafts' round it, the sliding gears
const SPOKE_DEG = [150, 260, 10]; // where the three shafts stand round the countershaft: left, below, right
const SPOKES: V2[] = SPOKE_DEG.map((deg) => [COUNTERSHAFT[0] + 0.26 * trig.cos((deg / 360) * TAU), COUNTERSHAFT[1] + 0.26 * trig.sin((deg / 360) * TAU)]);
const LEVERS = ['left lever', 'lower lever', 'right lever']; // the levers to the shafts left, below and right of the countershaft
const A: V2 = [1.08, R_WHEEL]; // rear axle
const D: V2 = [0.96, DRUM + BED + CRATE[1] / 2]; // drum: the rope leaves its underside level with a loaded crate's middle
const FRONT: V2 = [1.8, R_FRONT];
const SA = 0.05, SAS = (SA * (TRAVEL / STEP)) / R_WHEEL; // the rear axle's sprocket, and its shaft's
const SF = 0.035, SFS = (SF * (TRAVEL / STEP)) / R_FRONT; // the front axle's sprocket, and its shaft's
const SD = 0.03, SDS = (SD * (HAUL / STEP)) / DRUM; // the drum's sprocket, and the winch shaft's
const W_AXLE = 0.035, W_DRUM = 0.055; // the planes of the two chains, in front of the gears
const W_GRIP = 0.075; // the levers' grips stand in front of the chains

// The catch at the end of the track: a footstep low on the tractor's near side, between its wheels, and a sprung pawl
// standing beside the track. Running back to the end of the track the step folds the pawl and passes over it, and the
// pawl then stands up in front of the step, so the tractor cannot be driven forward again.
const STEP_U0 = 1.48, STEP_U1 = 1.56; // the step's back and front faces
const STEP_Y0 = 0.075, STEP_Y1 = 0.125; // its underside and top
const STEP_W0 = 0.29, STEP_W1 = 0.6; // from the body's side out past the wheels
const PAWL_W = 0.52, PAWL_H = 0.12, PAWL_T = 0.03, PAWL_Z = 0.07; // the pawl's place across the track, its height, thickness, width
const PAWL_AHEAD = 0.12; // its hinge in front of the step's front face with the tractor at the end of the track

/** The point at distance ra from a and rb from b, to the left (side 1) or right (side -1) of a to b. */
function meet(a: V2, ra: number, b: V2, rb: number, side: 1 | -1): V2 {
  const d = trig.hypot(b[0] - a[0], b[1] - a[1]);
  const x = (d * d + ra * ra - rb * rb) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - x * x));
  const n: V2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  return [a[0] + n[0] * x - side * n[1] * h, a[1] + n[1] * x + side * n[0] * h];
}
/** A sliding gear: where it meshes gears a and b, and the way out of mesh (away from both). */
function slider(a: V2, ra: number, b: V2, rb: number, r: number, side: 1 | -1) {
  const at = meet(a, ra + r, b, rb + r, side);
  const ua = [at[0] - a[0], at[1] - a[1]], ub = [at[0] - b[0], at[1] - b[1]];
  const la = trig.hypot(ua[0], ua[1]), lb = trig.hypot(ub[0], ub[1]);
  const s = [ua[0] / la + ub[0] / lb, ua[1] / la + ub[1] / lb], n = trig.hypot(s[0], s[1]);
  return { at, out: [s[0] / n, s[1] / n] as V2, r };
}
const SLIDE = 0.065; // how far a sliding gear moves between in mesh and out
const M_IDLER = 0.1; // the sliding gears are light
// Each sliding gear stands clockwise of its line from the countershaft (as the player sees it), so the three grips
// stand one in each gap between the shafts.
const SLIDERS = SPOKES.map((p) => slider(COUNTERSHAFT, RH, p, RS, RK, -1));

/**
 * A version of the room: which of the three shafts round the countershaft (0 left, 1 below, 2 right) carries the
 * flywheel, which the sprocket chained to the winch drum, and which the one chained to an axle: the rear axle from the
 * left or lower shaft, the front axle from the right one.
 */
interface Variant { crank: number; drum: number; axle: number }

const IRON = '#4f5559', STEEL = '#9aa3a8', TYRE = '#3a3634', RED = '#c9553d', WOOD = '#b98a5a', BRASS = '#e8c34a';
const BLUE = '#5f9fd6', CREAM = '#efe4cc', HUB = '#d9d2c3';

/** A gear drawn as a disc with teeth in the w plane: drawn only, so gears never mesh by themselves. */
function gear(r: number, at: Vec3, colour: string, width = 0.03): PartDef[] {
  const n = Math.max(8, Math.round(r / 0.0062));
  const tooth = ((TAU * r) / n) * 0.5;
  const parts: PartDef[] = [part.cylinder(r * 0.86, width, { at, rot: [90, 0, 0], color: colour, visualOnly: true })];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    parts.push(part.box([r * 0.26, tooth, width], {
      at: [at[0] + trig.cos(a) * r * 0.9, at[1] + trig.sin(a) * r * 0.9, at[2]], rot: [0, 0, (a * 180) / Math.PI], color: colour, visualOnly: true,
    }));
  }
  parts.push(part.cylinder(Math.min(0.03, r * 0.35), width + 0.008, { at, rot: [90, 0, 0], color: IRON, visualOnly: true }));
  return parts;
}

/** A flat bar in a w plane from p to q (body coordinates). */
const bar = (p: V2, q: V2, w: number, width: number, colour: string, depth = 0.016): PartDef => {
  const len = trig.hypot(q[0] - p[0], q[1] - p[1]);
  return part.box([len + width, width, depth], {
    at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, w], rot: [0, 0, (trig.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI], color: colour, visualOnly: true,
  });
};

/** A chain in a w plane round a sprocket of radius rp at p and one of radius rq at q: its two straight runs. */
const chain = (p: V2, rp: number, q: V2, rq: number, w: number): PartDef[] => {
  const d = trig.hypot(q[0] - p[0], q[1] - p[1]), base = trig.atan2(q[1] - p[1], q[0] - p[0]);
  const tilt = trig.asin((rp - rq) / d);
  return [-1, 1].map((side) => {
    const n = base + side * (TAU / 4 + tilt);
    return bar([p[0] + rp * trig.cos(n), p[1] + rp * trig.sin(n)], [q[0] + rq * trig.cos(n), q[1] + rq * trig.sin(n)], w, 0.014, '#2b2b2b', 0.012);
  });
};

export default defineRoom<Variant>({
  id: 'power-takeoff',
  number: 105,
  title: 'Power takeoff',
  group: 'Ratchets and clutches',
  abilities: ['combined-mechanisms', 'planning'],
  goal: 'Bring the tractor into the loading bay and winch the crate onto its bed.',
  notes: 'The crank turns the flywheel. Three shafts stand round the countershaft: one carries the flywheel, one a sprocket chained to the winch drum, and one a sprocket chained to an axle. Each has a lever that slides a gear in between it and the countershaft: the clutch on the flywheel\'s shaft, the gear lever on the axle\'s shaft, the takeoff on the drum\'s shaft. The brake lever presses a shoe on the front tyre. A catch beside the end of the track holds the tractor once it has run back there.',
  palette: 'sunroom',
  size: [9, 3, 6.5],
  spawn: { at: [0.25, 2.4], look: [0.07, 0.55, ZT] },
  variants: [
    { crank: 2, drum: 0, axle: 1 },
    { crank: 0, drum: 1, axle: 2 },
    { crank: 2, drum: 1, axle: 0 },
  ],
  solution: (v) => [
    { click: LEVERS[v.crank], times: 1 },
    { click: LEVERS[v.axle], times: 1 },
    { click: 'crank', times: -START },
    { click: LEVERS[v.axle], times: -1 },
    { click: 'brake lever', times: 1 },
    { click: LEVERS[v.drum], times: 1 },
    { click: 'crank', times: 15 },
  ],
  build(r, v) {
    // --- The track, the ramp and the gripping boards.
    const X0 = XB - S0; // the bed's rail ends at the start, over the ramp
    const x1 = XB + AHEAD * TRAVEL + 2.4, x0 = X0 - BACK * TRAVEL - 0.2;
    const track: PartDef[] = [];
    // The rails and sleepers lie flat, a few millimetres high, since the tyres stand on the floor and roll over them.
    for (const side of [-1, 1]) track.push(part.box([x1 - x0, 0.006, 0.08], { at: [(x0 + x1) / 2, 0.003, side * 0.4], color: STEEL, visualOnly: true }));
    // The sleepers, but none under the gripping boards.
    for (let x = x0 + 0.1; x < x1; x += 0.3) if (x > TOE) track.push(part.box([0.08, 0.004, 0.98], { at: [x, 0.002, 0], color: WOOD, visualOnly: true }));
    for (const x of [x0 - 0.06, x1 + 0.06]) for (const side of [-1, 1]) track.push(part.box([0.1, 0.14, 0.14], { at: [x, 0.07, side * 0.4], color: RED, visualOnly: true }));
    // The bay: hazard stripes either side of the track, from the ramp's head to where the tractor's nose stands.
    for (const side of [-1, 1]) for (let i = 0; i < 18; i++) {
      track.push(part.box([0.06, 0.004, 0.14], { at: [XB + 0.03 + i * 0.12, 0.002, side * 0.7], color: i % 2 ? '#2f2d2b' : BRASS, visualOnly: true }));
    }
    // The catch's pawl stands on a pin between two cheeks, its spring against a post in front of it.
    const pawlX = X0 - BACK * TRAVEL + STEP_U1 + PAWL_AHEAD;
    for (const side of [-1, 1]) track.push(part.box([0.05, 0.035, 0.012], { at: [pawlX, 0.0175, PAWL_W + side * (PAWL_Z / 2 + 0.008)], color: IRON, visualOnly: true }));
    track.push(part.cylinder(0.008, PAWL_Z + 0.04, { at: [pawlX, 0.012, PAWL_W], rot: [90, 0, 0], color: STEEL, visualOnly: true }));
    track.push(part.box([0.014, 0.08, 0.04], { at: [pawlX + 0.07, 0.04, PAWL_W], color: IRON, visualOnly: true }));
    track.push(part.cylinder(0.01, 0.055, { at: [pawlX + 0.035, 0.06, PAWL_W], rot: [0, 0, 90], color: STEEL, visualOnly: true }));
    r.body({ name: 'track', at: [0, 0, ZT], fixed: true, parts: track });

    const ramp = r.body({
      name: 'ramp', at: [0, 0, ZT], fixed: true, friction: 0.1, color: '#c9b79c',
      parts: [part.hull([
        [TOE, 0, -RAMP_W / 2], [TOE, 0, RAMP_W / 2], [XB, 0, -RAMP_W / 2], [XB, 0, RAMP_W / 2], [XB, H, -RAMP_W / 2], [XB, H, RAMP_W / 2],
      ])],
    });
    const bEnd = TOE + (BOARD * RAMP) / H; // the ramp's slope comes up through the boards' top where they end
    r.body({
      name: 'boards', at: [0, 0, ZT], fixed: true, friction: 1.0, color: '#4b4a46',
      parts: [-0.24, -0.08, 0.08, 0.24].map((z) => part.box([0.7, BOARD, 0.15], { at: [bEnd - 0.35, BOARD / 2, z] })),
    });
    const crateParts: PartDef[] = [part.box(CRATE)];
    for (const x of [-0.16, 0.16]) crateParts.push(part.box([0.035, CRATE[1] + 0.004, CRATE[2] + 0.004], { at: [x, 0, 0], color: IRON, visualOnly: true }));
    crateParts.push(part.box([0.02, 0.08, 0.08], { at: [CRATE[0] / 2 + 0.01, 0, 0], color: IRON, visualOnly: true }));
    const crate = r.body({ name: 'crate', at: [CRATE_X, BOARD + CRATE[1] / 2 + 0.001, ZT], mass: 60, friction: 0.4, color: WOOD, parts: crateParts });

    // --- The tractor.
    const at = (u: number, y: number, w: number): Vec3 => [X0 + u, y, ZT + w];
    // The axle the gear lever's shaft chains to, that axle's sprocket and the shaft's, and its wheels' radius.
    const toFront = v.axle === 2;
    const [axleAt, axleSprocket, shaftSprocket, wheelR] = toFront ? [FRONT, SF, SFS, R_FRONT] : [A, SA, SAS, R_WHEEL];
    const body: PartDef[] = [];
    for (const side of [-1, 1]) {
      // The bed: two deep rails, the gap between them open over the ramp; the headboard either side of the rope's slot.
      body.push(part.box([RAIL_L, BED - 0.04, RAIL_OUT - RAIL_IN], { at: [RAIL_L / 2, (BED + 0.04) / 2, (side * (RAIL_IN + RAIL_OUT)) / 2] }));
      body.push(part.box([0.04, HEADBOARD, 0.24], { at: [HEAD + 0.02, BED + HEADBOARD / 2, side * 0.17] }));
      // Cheeks at the headboard's ends cradle the crate's front corners, flared so a crate a little off centre is led in.
      // (A hull is drawn about its own origin, so its points are given about its middle.)
      const wi = CRATE[2] / 2 + 0.006, wo = wi + 0.03, u0 = HEAD - 0.1, u1 = HEAD - 0.05;
      const mid: Vec3 = [(u0 + HEAD) / 2, BED + 0.06, (side * (wi + wo)) / 2];
      body.push(part.hull([[u0, wo], [u1, wi], [HEAD, wi], [HEAD, wo]].flatMap(([u, w]) => [BED, BED + 0.12].map((y) => [u - mid[0], y - mid[1], side * w - mid[2]] as Vec3)), { at: mid }));
    }
    body.push(part.box([1.1, 0.3, 0.56], { at: [HEAD + 0.04 + 0.55, 0.35, 0] }));
    // The footstep the catch holds, on a hanger down from the body's side.
    body.push(part.box([STEP_U1 - STEP_U0, STEP_Y1 - STEP_Y0, STEP_W1 - STEP_W0], { at: [(STEP_U0 + STEP_U1) / 2, (STEP_Y0 + STEP_Y1) / 2, (STEP_W0 + STEP_W1) / 2], color: IRON }));
    body.push(part.box([0.04, 0.2 - STEP_Y1 + 0.01, 0.02], { at: [(STEP_U0 + STEP_U1) / 2, (0.2 + STEP_Y1) / 2, STEP_W0 - 0.005], color: IRON, visualOnly: true }));
    // Drawn only: the headboard's top bar, the gearbox housing, the casing above the mudguard that carries its plate out
    // past the tyres, the plate, the bonnet and grille, the seat, the steering wheel, the exhaust, the mudguards.
    body.push(part.box([0.04, 0.04, 0.58], { at: [HEAD + 0.02, BED + HEADBOARD - 0.02, 0], visualOnly: true }));
    body.push(part.box([0.62, 0.68, 0.52], { at: [1.41, 0.84, 0.0], visualOnly: true }));
    const casingBack = 0.25, casingFront = PLATE - 0.015;
    body.push(part.box([0.54, 0.44, casingFront - casingBack], { at: [1.41, 0.92, (casingBack + casingFront) / 2], visualOnly: true }));
    body.push(part.box([0.72, 0.68, 0.02], { at: [1.43, 0.84, PLATE - 0.01], color: CREAM, visualOnly: true }));
    body.push(part.box([0.42, 0.36, 0.42], { at: [1.93, 0.66, 0], visualOnly: true }));
    body.push(part.box([0.03, 0.3, 0.34], { at: [2.15, 0.66, 0], color: IRON, visualOnly: true }));
    body.push(part.box([0.2, 0.05, 0.32], { at: [1.12, 1.205, -0.05], color: IRON, visualOnly: true }));
    body.push(part.box([0.04, 0.24, 0.32], { at: [1.02, 1.32, -0.05], color: IRON, visualOnly: true }));
    body.push(part.cylinder(0.015, 0.28, { at: [1.55, 1.24, -0.05], rot: [0, 0, 30], color: IRON, visualOnly: true }));
    body.push(part.cylinder(0.11, 0.02, { at: [1.48, 1.36, -0.05], rot: [0, 0, 60], color: IRON, visualOnly: true }));
    body.push(part.cylinder(0.025, 0.45, { at: [2.0, 1.05, -0.12], color: IRON, visualOnly: true }));
    for (const side of [-1, 1]) body.push(part.box([0.7, 0.03, 0.18], { at: [A[0], 2 * R_WHEEL + 0.04, side * 0.4], visualOnly: true }));
    // The far mudguard's bracket from the gearbox housing (the near one runs into the plate).
    body.push(part.box([0.24, 0.024, 0.06], { at: [1.28, 2 * R_WHEEL + 0.04, -0.285], visualOnly: true }));
    // The chains: from the output shaft's sprocket down to its axle's, and from the winch shaft's to the drum's.
    body.push(...chain(axleAt, axleSprocket, SPOKES[v.axle], shaftSprocket, WG + W_AXLE), ...chain(D, SD, SPOKES[v.drum], SDS, WG + W_DRUM));
    // Bosses on the plate behind the countershaft and the shafts round it.
    for (const p of [COUNTERSHAFT, ...SPOKES]) body.push(part.cylinder(0.04, 0.02, { at: [p[0], p[1], PLATE + 0.01], rot: [90, 0, 0], color: IRON, visualOnly: true }));
    // The brake: a lever before the front tyre. Its shoe stands a little off the tread, on an arm square to the
    // tread, so pulling the lever back presses it straight in. Its pin stands on a bracket out from the body's front
    // corner, inside the tyre.
    const SHOE_ANGLE = TAU / 8, SHOE_ARM = 0.14;
    const shoe: V2 = [FRONT[0] + (R_FRONT + 0.04) * trig.cos(SHOE_ANGLE), FRONT[1] + (R_FRONT + 0.04) * trig.sin(SHOE_ANGLE)];
    const BP: V2 = [shoe[0] + SHOE_ARM * trig.sin(SHOE_ANGLE), shoe[1] - SHOE_ARM * trig.cos(SHOE_ANGLE)];
    const toShoe: V2 = [shoe[0] - BP[0], shoe[1] - BP[1]];
    const bracketBack = 1.9, bracketFront = BP[0] + 0.015;
    body.push(part.box([bracketFront - bracketBack, 0.03, 0.045], { at: [(bracketBack + bracketFront) / 2, BP[1], 0.2725], visualOnly: true }));
    body.push(part.cylinder(0.008, 0.1, { at: [BP[0], BP[1], 0.3], rot: [90, 0, 0], color: IRON, visualOnly: true }));
    const tractor = r.body({ name: 'tractor', at: at(0, 0, 0), mass: 100, color: RED, parts: body });
    const drive = r.slide(r.room, tractor, {
      at: at(0, 0, 0), axis: [1, 0, 0], limits: [-BACK * TRAVEL, (START + AHEAD) * TRAVEL], friction: 150,
      stiffness: 30000, damping: 5000, maxForce: 1200,
    });

    // The catch: a pawl on a pin beside the track, sprung upright against a stop. It folds only backward, so the step
    // running back over it lays it down, and once the step is past it stands up again in front of the step's face.
    const pawlAt: Vec3 = [pawlX, 0.012, ZT + PAWL_W];
    const pawl = r.body({
      name: 'catch', at: pawlAt, mass: 3, friction: 0, color: RED,
      parts: [part.box([PAWL_T, PAWL_H, PAWL_Z], { at: [0, PAWL_H / 2, 0] })],
    });
    r.hinge(r.room, pawl, { at: pawlAt, axis: [0, 0, 1], limits: [0, 1.5], notches: { at: [0], hold: 2 }, stiffness: 40, damping: 2, friction: 0 });

    /** A shaft turning about w through p, on the tractor or on a carriage: a small hub collides, the rest is drawn. */
    const shaft = (name: string, p: V2, mass: number, parts: PartDef[], parent = tractor, o: Partial<Parameters<typeof r.hinge>[2]> = {}) => {
      const b = r.body({ name, at: at(p[0], p[1], 0), mass, role: 'worked', parts: [part.cylinder(0.014, 0.02, { at: [0, 0, WG], rot: [90, 0, 0], color: IRON }), ...parts] });
      return r.hinge(parent, b, { at: at(p[0], p[1], 0), axis: [0, 0, 1], friction: 0.5, ...o });
    };

    // The flywheel and its gear on one of the three shafts: the crank turns them.
    const flywheel: PartDef[] = [...gear(RS, [0, 0, WG], BRASS), part.cylinder(0.07, 0.03, { at: [0, 0, WG + 0.03], rot: [90, 0, 0], color: IRON, visualOnly: true })];
    for (let i = 0; i < 3; i++) flywheel.push(part.box([0.135, 0.022, 0.03], { at: [0, 0, WG + 0.034], rot: [0, 0, i * 60], color: '#6b7378', visualOnly: true }));
    const crank = shaft('flywheel', SPOKES[v.crank], 6, flywheel, tractor, {
      stops: Array.from({ length: 121 }, (_, i) => (i - 60) * STEP), start: 60, friction: 0,
      handle: { name: 'crank', at: [0, 0, WG + 0.05], normal: [0, 0, 1] },
    });

    /**
     * A gear on a carriage that slides it in between two gears, built slid out: the slide's second stop puts it in
     * mesh. Its grip stands out beyond the gear, on the side it slides out to.
     */
    const sliding = (name: string, gearName: string, o: (typeof SLIDERS)[number]) => {
      const p: V2 = [o.at[0] + o.out[0] * SLIDE, o.at[1] + o.out[1] * SLIDE];
      const grip: V2 = [o.out[0] * (o.r + 0.075), o.out[1] * (o.r + 0.075)];
      const carriage = r.body({
        name, at: at(p[0], p[1], 0), mass: 0.6, role: 'worked',
        parts: [
          part.box([0.04, 0.04, 0.012], { at: [0, 0, PLATE + 0.012], color: IRON }),
          part.cylinder(0.012, W_GRIP, { at: [0, 0, WG + W_GRIP / 2], rot: [90, 0, 0], color: IRON, visualOnly: true }),
          bar([0, 0], grip, WG + W_GRIP, 0.03, IRON),
          bar([-o.out[0] * 0.02, -o.out[1] * 0.02], [o.out[0] * (o.r + 0.075), o.out[1] * (o.r + 0.075)], PLATE + 0.006, 0.05, '#c7bba1', 0.008),
        ],
      });
      // The slide's anchor sits at the carriage's block: a slide whose body hangs far off its line does not hold.
      const j = r.slide(tractor, carriage, {
        at: at(p[0], p[1], PLATE + 0.012), axis: [-o.out[0], -o.out[1], 0], stops: [0, SLIDE], start: 0,
        stiffness: 8000, damping: 1200, maxForce: 200,
        handle: { name, at: [grip[0] / 2, grip[1] / 2, WG + W_GRIP + 0.008], normal: [0, 0, 1], along: [o.out[0], o.out[1], 0], look: 'lift' },
      });
      const idler = shaft(gearName, p, M_IDLER, gear(o.r, [0, 0, WG], BLUE), carriage, { maxForce: 3, stiffness: 30, damping: 3 });
      return { j, idler };
    };
    // The levers by where they stand; by what each does in this variant, the clutch, the gear lever and the takeoff.
    const levers = SLIDERS.map((o, i) => sliding(LEVERS[i], LEVERS[i].replace('lever', 'gear'), o));
    const clutch = levers[v.crank], gearLever = levers[v.axle], takeoff = levers[v.drum];

    const counter = shaft('countershaft', COUNTERSHAFT, 2, gear(RH, [0, 0, WG], BRASS));
    const output = shaft('output shaft', SPOKES[v.axle], 2, [...gear(RS, [0, 0, WG], BRASS), ...gear(shaftSprocket, [0, 0, WG + W_AXLE], IRON, 0.012)]);
    const winch = shaft('winch shaft', SPOKES[v.drum], 2, [...gear(RS, [0, 0, WG], BRASS), ...gear(SDS, [0, 0, WG + W_DRUM], IRON, 0.012)]);
    const wheel = (r0: number, w: number, width: number): PartDef[] => [
      part.cylinder(r0, width, { at: [0, 0, w], rot: [90, 0, 0], color: TYRE, visualOnly: true }),
      part.cylinder(r0 * 0.6, width + 0.006, { at: [0, 0, w], rot: [90, 0, 0], color: HUB, visualOnly: true }),
      part.box([r0 * 1.1, 0.04, width + 0.012], { at: [0, 0, w], color: RED, visualOnly: true }),
      part.box([0.04, r0 * 1.1, width + 0.012], { at: [0, 0, w], color: RED, visualOnly: true }),
    ];
    // The driven axle has a sprocket out on the gearbox side, and its shaft reaches out to it; the other's shaft
    // reaches out only to its hub in the gears' plane.
    const sprocket = (r0: number, w0: number): PartDef[] => [
      ...gear(r0, [0, 0, WG + W_AXLE], IRON, 0.012),
      part.cylinder(0.02, WG + W_AXLE - w0, { at: [0, 0, (WG + W_AXLE + w0) / 2], rot: [90, 0, 0], color: IRON, visualOnly: true }),
    ];
    const stub = (w0: number): PartDef => part.cylinder(0.012, WG - w0, { at: [0, 0, (WG + w0) / 2], rot: [90, 0, 0], color: IRON, visualOnly: true });
    const rearShaft = part.cylinder(0.02, 0.8, { rot: [90, 0, 0], color: IRON, visualOnly: true });
    const axle = shaft('rear axle', A, 8, [...wheel(R_WHEEL, 0.4, 0.14), ...wheel(R_WHEEL, -0.4, 0.14), ...(toFront ? [rearShaft, stub(0.4)] : sprocket(SA, -0.4))]);
    const front = shaft('front axle', FRONT, 4, [...wheel(R_FRONT, 0.36, 0.11), ...wheel(R_FRONT, -0.36, 0.11), ...(toFront ? sprocket(SF, -0.36) : [stub(0.36)])]);

    // The winch drum on the tractor's back, its sprocket out on the gearbox side.
    const drumBody = r.body({
      name: 'drum', at: at(D[0], D[1], 0), mass: 10, role: 'worked',
      parts: [
        part.cylinder(DRUM, 0.32, { rot: [90, 0, 0], color: '#7d6a55' }),
        // The flanges stop just short of the headboard's face.
        part.cylinder(DRUM + 0.015, 0.02, { at: [0, 0, 0.17], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        part.cylinder(DRUM + 0.015, 0.02, { at: [0, 0, -0.17], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        part.cylinder(0.02, WG + W_DRUM - 0.17, { at: [0, 0, (WG + W_DRUM + 0.17) / 2], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        ...gear(SD, [0, 0, WG + W_DRUM], IRON, 0.012),
      ],
    });
    const drum = r.hinge(tractor, drumBody, { at: at(D[0], D[1], 0), axis: [0, 0, 1], friction: 0.3, stiffness: 400, damping: 120, maxForce: PULL * DRUM });
    // The rope: off the drum's underside, back through the headboard's slot to the crate's front face. While the crate
    // is low and the drum well forward, the rope rides over the ramp's head, a rope's thickness above its edge.
    const leave = at(D[0], D[1] - DRUM, 0);
    const tie: Vec3 = [CRATE_X + CRATE[0] / 2, BOARD + CRATE[1] / 2, ZT];
    r.cable({ points: [[tractor, leave], [ramp, [XB, H + 0.012, ZT], { over: true }], [crate, tie]], drum: { joint: drum, radius: DRUM } });

    // The brake lever, on its pin.
    const brakeBody = r.body({
      name: 'brake lever', at: at(BP[0], BP[1], 0), mass: 2, role: 'worked',
      parts: [
        part.cylinder(0.016, 0.03, { at: [0, 0, 0.36], rot: [90, 0, 0], color: IRON }),
        bar([0, -0.03], [0, 0.42], 0.43, 0.035, IRON),
        bar([0, 0], toShoe, 0.43, 0.035, IRON),
        part.box([0.03, 0.13, 0.1], { at: [toShoe[0], toShoe[1], 0.36], rot: [0, 0, (SHOE_ANGLE * 180) / Math.PI], color: '#2b2927', visualOnly: true }),
        part.cylinder(0.03, 0.02, { at: [0, 0, 0.44], rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ],
    });
    const brake = r.hinge(tractor, brakeBody, {
      at: at(BP[0], BP[1], 0), axis: [0, 0, 1], stops: [0, 0.18], start: 0, stiffness: 600, damping: 120,
      handle: { name: 'brake lever', at: [0, 0.33, 0.438], normal: [0, 0, 1], along: [0, 1, 0], look: 'lift' },
    });

    // The brake's grip: a hidden block under the floor keeps pace with the tractor except while the brake is on
    // with the gear out, and the brake holds the tractor to it.
    const block = r.box({ name: 'brake block', at: [X0, -0.1, ZT], size: [0.1, 0.05, 0.1], mass: 5, role: 'fixed' });
    const grip = r.slide(r.room, block, { at: [X0, -0.1, ZT], axis: [1, 0, 0], friction: 50, limits: [-BACK * TRAVEL - 1, (START + AHEAD) * TRAVEL + 1] });

    // The drive. Ratios follow the drawn gears and sprockets; a left click on the crank runs the tractor back and winds
    // the winch. The winch shaft turns with the drum by its chain, driven or free.
    r.couple(clutch.j, counter, 0, 0, { clutch: { joint: clutch.j, engaged: 0 } });
    r.couple(crank, counter, RS / RH, 0, { clutch: { joint: clutch.j, engaged: 1 } });
    r.couple(crank, clutch.idler, -RS / RK, 0, { clutch: { joint: clutch.j, engaged: 1 } });
    r.couple(counter, gearLever.idler, -RH / RK, 0, { clutch: { joint: gearLever.j, engaged: 1 } });
    r.couple(counter, takeoff.idler, -RH / RK, 0, { clutch: { joint: takeoff.j, engaged: 1 } });
    r.couple(counter, drum, (RH / RS) * (SDS / SD), 0, { clutch: { joint: takeoff.j, engaged: 1 } });
    r.couple(drum, winch, SD / SDS);
    r.couple(grip, drive, 1, 0, { clutch: { joint: brake, engaged: 1 } });
    r.couple(counter, drive, -wheelR * (RH / RS) * (shaftSprocket / axleSprocket), 0, { clutch: { joint: gearLever.j, engaged: 1 } });
    r.couple(drive, grip, 1, 0, { clutch: { joint: brake, engaged: 0 } });
    r.couple(drive, grip, 1, 0, { clutch: { joint: gearLever.j, engaged: 1 } });
    r.couple(drive, axle, -1 / R_WHEEL);
    r.couple(drive, output, (-1 / wheelR) * (axleSprocket / shaftSprocket));
    r.couple(drive, front, -1 / R_FRONT);

    r.goal(
      r.outline(tractor, { at: [XB, 0, ZT] }),
      r.outline(crate, { at: [XB + HEAD - CRATE[0] / 2 - 0.01, BED + CRATE[1] / 2, ZT], horizontal: 0.08 }),
    );
  },
});
