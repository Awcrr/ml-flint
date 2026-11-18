//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Capstan: a capstan on a quay with three drums on its spindle, each winding the hawser of one of three model boats in
// three docks behind it; warp a boat into the painted berth by walking round the capstan, pushing its bars.
//
// Behind the capstan three narrow timber docks run back side by side, their walls 45 cm high, water in them, and a
// model boat (0.8 m long, a cabin and a funnel) at the back of each, its bow toward the capstan: blue on the left,
// green in the middle, violet on the right. A boat's berth is its dock's front end, against a fender; one berth is
// painted, across the front of its dock, and its boat's outline lies in it. The capstan stands on an iron pawl rim
// toothed round its top like a saw; on its spindle are three drums one above the other, their flanges painted blue
// (the bottom one), green and violet, each with a few turns of hawser round it; above them an iron drumhead at waist
// height and four timber bars through it, 1.25 m from the axle to their tips, 0.87 to 0.93 m up. Two iron pawls trail
// from the spindle's foot onto the rim's teeth. Up the front of the spindle slides the clutch, an iron rod with a
// shoe at its foot and a knob on top above the drumhead; it starts down, its shoe in the rim, clear of the drums, and
// each click raises it to the next drum up. Each drum's hawser goes down through the rim, under the quay (iron plates
// over the way) to the front of its own dock, up through the front wall and out along the water to a ring on its
// boat's stem post. Nothing can be carried, and the clutch is the only part that clicks: the capstan has no crank.
//
// The crux is the robot's body (body: true, see core/body.ts): it pushes what it walks into, up to 150 N, where it
// touches and along the way it walks. Walked round the capstan against a bar, the hauling way, it turns the capstan
// (tips going front, right, back, left seen from above, as the rim's teeth slope); nothing else turns it. A drum the
// clutch's shoe holds turns with it and winds its hawser in, 12 cm a radian, and that boat comes up its dock, 19 cm a
// side of the square walked; it reaches its fender in three turns and stops there, so no stopping is needed, and the
// shoe then slips (at 55 N m) as the robot walks on. A drum the shoe does not hold stays where it is as the spindle
// turns inside it. The bar's long arm against the drum's small one is what hauls: a boat drags 300 N on its rails, 36
// N m at its drum, and the spindle 25 N m, so hauling, the robot's 150 N turns it only from 0.41 m out along a bar
// (0.53 m with the shoe slipping), and the drumhead keeps the robot 0.56 m from the axle at the least. The box is
// "winches have handles to click": the clutch clicks, and clicking it moves no boat. The distractor is the wrong way
// round: the pawls hold, the bar gives a degree and stands, and the robot is held against it. The trap is the wrong
// drum: the goal wants the painted berth's boat home and neither other in its berth, and a boat warped home stays
// there until the reset. Warping a boat partway, to see which one comes, costs nothing.
//
// Variants: which hawser. The painted berth is the left dock's (v0), the middle one's (v1) or the right one's (v2), so
// the answer is the clutch raised one, two or three clicks, to the blue, green or violet drum, and four times round. A
// player tells them apart by looking, at which berth is painted, which boat lies in that dock and which drum is painted
// as that boat is; or by trying, raising the clutch a click and walking round to see which boat comes. No variant's
// answer opens another: it brings its own boat home and leaves the other two at the back of their docks, and once a
// wrong boat is home no further winding opens the room. Walking round with the clutch down moves no boat; with it at
// one drum, it brings one boat home. Each boat has its own dock.
//
// The solution clicks the clutch up to its drum and walks a square round the capstan, corner to corner on its axes
// 1.06 m out, four times round: each side pushes a bar a quarter turn in under a second (the walk to the first corner
// meets a bar on its way and brings the boat 15 cm); the boat is in its berth's outline after the eleventh side and
// against its fender in the twelfth, and the shoe slips for the rest.
//
// How it is built:
// - The spindle is two hinges on the rim, as brake-to-lift's crank: one a brake, a velocity motor with a high gain and
//   a low limit (25 N m), so the capstan stops soon after the robot does (13 degrees on from walking speed with a drum
//   clutched, 32 with none) and goes as hard at any speed; and one with the pawls' ratchet, which holds up to 3000 N m.
//   One hinge has one strength: a brake that light would be a pawl the robot pushes through. The boats' rails are such
//   a brake too (300 N), so a boat stays where it is left.
// - Each drum is hinged on the capstan, and its hawser winds on both hinges, the capstan's and the drum's on it, as
//   belfry-winch's drum on its shaft: what the hawser takes in is the drum's turn in the room. The clutch is the pawl
//   of a ratchet on each drum's hinge (`ratchet.pawl`), engaged at the clutch's stop for that drum: engaged, it holds
//   the drum from slipping back on the spindle, up to 55 N m, so the capstan feels the boat's drag through it; free,
//   the drum slips back as the spindle turns and winds nothing.
// - The ratchets are drums' joints, so their motors are solved with the cables, and the robot's push with them: with
//   damping 200 the pawls give about 1 degree to a push the wrong way.
// - The hawsers run under the floor: the robot walks round the capstan through wherever they would lie on the quay.
// - The docks' walls are higher than the robot's 30 cm step, so it never reaches a boat. But the robot squeezed into a
//   gap narrower than itself between a bar's end and a wall climbs the wall, whatever its height, and walks on over it
//   (an engine fault: a fixed beam at waist height 0.2 m from a 0.45 m wall does it too). So the bars' ends stay
//   0.65 m from the docks' front wall. Walks at
//   the docks' front, along it and across the capstan never raise the robot's feet above the rim's edge.
// - The bars are at the height of the straight part of the robot's capsule, so it meets them square; on the square's
//   sides the robot passes 0.75 m from the axle, and the bars reach 0.19 m past its corners.
//
// Walked round the axle, steered round with a key held, or driven by the keys in bursts, with the clutch down nothing
// opens; at a drum, each opens only that drum's variant. The drums are 12 cm.
// Pushed the wrong way round with a drum clutched, the capstan holds, its
// boat 4 mm along; a lap on one drum, a lap on another and two more on the first leave each boat where it is left, and
// the first picks up where it stopped.
//
// So that it can be played with its goal hidden, the two berths that are not painted are marked to be kept clear:
// their fenders are red, and the front of their docks, where the painted berth has its paint, carries upright red and
// white stripes. The goal asks in words that no other boat be brought home, and a wrong boat warped home stays there
// until the reset, so without the marks the room could never open again with nothing to say why. The marks tell
// nothing the painted berth does not: they
// are on whichever two berths it leaves.

import { defineRoom, not, part, type BodyRef, type JointRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

const deg = (d: number) => (d * Math.PI) / 180;
const distance = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// The capstan: its axle, the pawl rim it stands on, its spindle, the drumhead and the four bars.
const CX = 0, CZ = 1.5;
const RIM_R = 0.4, RIM_H = 0.1, TEETH = 24, TOOTH_H = 0.04; // the pawl rim, and the teeth round its top
const SPINDLE_R = 0.1, SPINDLE_TOP = 0.78; // the spindle the drums ride on, up to the drumhead
const HEAD_R = 0.3, HEAD_H = 0.24, BAR_Y = 0.9; // the drumhead, and the bars' height through it
const BAR_IN = 0.26, BAR_OUT = 1.25, BAR_W = 0.08, BAR_T = 0.07; // each bar: from, to, width and depth
const CAPSTAN_MASS = 20;
/** The spindle's own friction (N m): what the robot turns it against with no drum clutched. */
const SPINDLE_DRAG = 25;
/** The way round it may turn, the hauling way: the bars' tips go front, right, back, left, seen from above. */
const HAUL = 1;

// The three drums on the spindle, one above the other, each winding one boat's hawser.
const DRUM = 0.12; // a drum's radius: the hawser it takes in a radian
const FLANGE_R = 0.185, DRUM_H = 0.15, DRUM_MASS = 2;
/** The middle of the drum the clutch's shoe stands at, at each of its stops above the bottom one (metres up). */
const DRUM_Y = [0.245, 0.425, 0.605];
const STEP = DRUM_Y[1] - DRUM_Y[0]; // how far the clutch rises a stop
/** How hard a clutched drum holds to the spindle (N m) before its shoe slips: more than a boat's drag, less than a push. */
const CLUTCH = 55;
// The clutch: a rod down the front of the spindle, its shoe at the bottom, the knob on top that is its handle.
const ROD_R = 0.245, SHOE_LOW = DRUM_Y[0] - STEP, KNOB_Y = HEAD_H / 2 + BAR_Y + 0.06;
const HAWSER_R = 0.27; // where the hawsers go down from their drums into the rim, outside the clutch's rod

// The docks: three narrow timber docks side by side behind the capstan, the water in them, and a boat in each.
const DOCK_FRONT = -0.4, DOCK_BACK = -3.75, DOCK_H = 0.45, WALL = 0.08, LANE = 0.46;
const LANE_X = [-1, 0, 1].map((k) => k * (LANE + WALL));
const DOCK_HALF = 1.5 * LANE + 2 * WALL;
const WATER_Y = 0.32;
const BOAT_L = 0.8, BOAT_B = 0.26, HULL_LOW = 0.22, HULL_TOP = 0.38; // the hull: length, beam, keel and gunwale
const BOAT_MASS = 40, BOAT_DRAG = 300; // the boat, and its drag on its rails (N)
const FENDER = 0.04; // the fender across each dock's front end, where its boat berths
const BOAT_Z = DOCK_BACK + WALL + 0.06 + BOAT_L / 2; // each boat's middle where it starts, at its dock's back
const BERTH_Z = DOCK_FRONT - WALL - FENDER - 0.005 - BOAT_L / 2; // and in its berth, its bow against the fender
const BERTH_WITHIN = 0.08; // how near its berth a boat is in it
const LINE_Y = 0.42; // the hawsers' height along the docks

/** Each dock: its boat's colour, its drum's colour, and the clutch's stop that holds that drum. */
const DOCKS = [
  { side: 'left', color: '#3f8fc4', stop: 1 },
  { side: 'middle', color: '#5fc2b0', stop: 2 },
  { side: 'right', color: '#8f7fd0', stop: 3 },
];

// Where the robot walks: the corners of a square round the capstan, on its axes, 1.06 m out.
const ROUND = 1.06;
/** Times round that bring a boat from the back of its dock to its berth, and a little more. */
const LAPS = 4;

/** Which berth is painted: the left dock's, the middle one's or the right one's. */
interface Variant { dock: number }
const VARIANTS: readonly Variant[] = [{ dock: 0 }, { dock: 1 }, { dock: 2 }];

/** The k-th corner walked round the capstan: in front of it, then to its right, behind it and to its left. */
const corner = (k: number): [number, number] => [CX + ROUND * trig.sin((k * Math.PI) / 2), CZ + ROUND * trig.cos((k * Math.PI) / 2)];

/** A point `radius` out from the axle at `angle` degrees round (0 in front, 90 to the right), `y` up. */
const round = ({ radius, angle, y }: { radius: number; angle: number; y: number }): Vec3 => [CX + trig.sin(deg(angle)) * radius, y, CZ + trig.cos(deg(angle)) * radius];

/** A bar drawn from one point to another (in a body's frame), `width` across and `depth` up and down. */
const rod = ({ from, to, width, depth, color }: { from: Vec3; to: Vec3; width: number; depth: number; color: string }): PartDef => {
  const along: Vec3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const level = trig.hypot(along[0], along[2]);
  const across: Vec3 = [(-along[2] / level) * (width / 2), 0, (along[0] / level) * (width / 2)];
  const corners = [from, to].flatMap((end) => [-1, 1].flatMap((side) => [-1, 1].map((up): Vec3 => [end[0] + side * across[0], end[1] + (up * depth) / 2, end[2] + side * across[2]])));
  return part.hull(corners, { color, visualOnly: true });
};

const TIMBER = '#9a7a58', TIMBER_DARK = '#6e5540', IRON = '#3d4048', IRON_LIGHT = '#6a6f7a', BRASS = '#b89a52';
const ROPE = '#cdb88e', WATER = '#5f93ad', CABIN = '#e9e2d0', PAINT = 1;
/** The berths to be kept clear: red fenders, and red and white stripes across the front of their docks. */
const KEEP_CLEAR = '#c0202c', KEEP_CLEAR_LIGHT = '#f4efe6', KEEP_CLEAR_STRIPES = 6;

export default defineRoom<Variant>({
  id: 'capstan-bars',
  number: 234,
  title: 'Capstan',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'embodiment'],
  goal: 'Warp a boat into the painted berth, and no other boat into its berth.',
  notes: 'Your robot is solid here and weighs 60 kg; it pushes what it walks into, up to 150 N. The pawls at the capstan\'s foot let it turn only one way. Each drum on its spindle winds one hawser; the clutch\'s shoe, raised to a drum, makes that drum turn with the capstan.',
  palette: 'harbour',
  size: [8, 3.2, 7.6],
  spawn: { at: [-2.3, 2.3], look: [0.1, 0.3, -1.3] },
  body: true,
  variants: VARIANTS,
  solution: ({ dock }: Variant): SolutionStep[] => {
    const steps: SolutionStep[] = [{ click: 'clutch', times: DOCKS[dock].stop }, { walk: corner(0) }];
    for (let k = 1; k <= LAPS * 4; k++) steps.push({ walk: corner(k) });
    return steps;
  },
  build(r, { dock }: Variant) {
    // The pawl rim the capstan stands on: an iron ring, its teeth round its top sloping up the hauling way, and brass
    // rings in it where the hawsers go down.
    const teeth: PartDef[] = Array.from({ length: TEETH }, (_, i) => {
      const a = (i / TEETH) * 360;
      return part.wedge([0.09, TOOTH_H, 0.08], { at: [trig.sin(deg(a)) * (RIM_R - 0.055), RIM_H + TOOTH_H / 2, trig.cos(deg(a)) * (RIM_R - 0.055)], rot: [0, a + 180, 0], color: IRON_LIGHT, visualOnly: true });
    });
    const hawserAngle = (k: number) => 180 - 25 * (k - 1); // each hawser goes down behind the spindle, toward its dock
    const rim = r.body({
      name: 'pawl rim', at: [CX, 0, CZ], fixed: true, color: IRON,
      parts: [
        part.cylinder(RIM_R, RIM_H, { at: [0, RIM_H / 2, 0] }),
        ...teeth,
        ...DOCKS.map((_, k) => {
          const [x, , z] = round({ radius: HAWSER_R, angle: hawserAngle(k), y: 0 });
          return part.cylinder(0.025, 0.004, { at: [x - CX, RIM_H + 0.002, z - CZ], color: BRASS, visualOnly: true });
        }),
      ],
    });

    // The capstan: its spindle, the drumhead and its four bars, and two pawls trailing from the spindle's foot onto
    // the rim's teeth, so they ride up their slopes turning the hauling way and drop against their steps the other way.
    const bars = [45, 135, 225, 315].map((a) => {
      const mid = (BAR_IN + BAR_OUT) / 2;
      return part.box([BAR_OUT - BAR_IN, BAR_T, BAR_W], { at: [trig.sin(deg(a)) * mid, BAR_Y, trig.cos(deg(a)) * mid], rot: [0, a - 90, 0], color: TIMBER });
    });
    const pawls = [90, 270].flatMap((a) => [
      part.box([0.05, 0.05, 0.05], { at: [trig.sin(deg(a)) * (SPINDLE_R + 0.02), RIM_H + 0.04, trig.cos(deg(a)) * (SPINDLE_R + 0.02)], rot: [0, a, 0], color: IRON, visualOnly: true }),
      rod({
        from: [trig.sin(deg(a)) * (SPINDLE_R + 0.04), RIM_H + 0.05, trig.cos(deg(a)) * (SPINDLE_R + 0.04)],
        to: [trig.sin(deg(a - 30 * HAUL)) * (RIM_R - 0.06), RIM_H + TOOTH_H + 0.012, trig.cos(deg(a - 30 * HAUL)) * (RIM_R - 0.06)],
        width: 0.03, depth: 0.024, color: IRON,
      }),
    ]);
    const capstan = r.body({
      name: 'capstan', at: [CX, 0, CZ], mass: CAPSTAN_MASS, role: 'worked', color: TIMBER,
      parts: [
        part.cylinder(SPINDLE_R, SPINDLE_TOP - RIM_H - 0.005, { at: [0, (SPINDLE_TOP + RIM_H + 0.005) / 2, 0], color: IRON_LIGHT }),
        part.cylinder(HEAD_R, HEAD_H, { at: [0, BAR_Y, 0], color: IRON_LIGHT }),
        part.cylinder(HEAD_R - 0.04, 0.03, { at: [0, BAR_Y + HEAD_H / 2 + 0.015, 0], color: BRASS, visualOnly: true }),
        ...bars,
        ...pawls,
      ],
    });
    // Its spindle on the rim: friction that stops it soon after the bars are let go, and the pawls, which let it turn
    // only the hauling way and hold it there.
    r.hinge(rim, capstan, { at: [CX, 0, CZ], axis: [0, 1, 0], friction: 1e4, maxForce: SPINDLE_DRAG });
    const spindle = r.hinge(rim, capstan, { at: [CX, 0, CZ], axis: [0, 1, 0], friction: 0.01, ratchet: { dir: HAUL }, stiffness: 20000, damping: 200, maxForce: 3000 });

    // The clutch: a rod sliding up the front of the spindle, through the drumhead to a knob on top, with a shoe at its
    // foot. Down, the shoe sits in the rim, clear of the drums; each click up raises it to the next drum, the bottom
    // one first, which it then holds to the spindle.
    const knob: Vec3 = round({ radius: ROD_R, angle: 0, y: KNOB_Y });
    const clutchRod = r.body({
      name: 'clutch', at: knob, mass: 1, role: 'worked', color: IRON,
      parts: [
        part.box([0.05, 0.05, 0.05]),
        part.cylinder(0.012, KNOB_Y - SHOE_LOW, { at: [0, -(KNOB_Y - SHOE_LOW) / 2, 0], visualOnly: true }),
        part.box([0.06, 0.07, ROD_R - FLANGE_R + 0.01], { at: [0, SHOE_LOW - KNOB_Y, -(ROD_R - FLANGE_R) / 2], color: IRON_LIGHT, visualOnly: true }),
      ],
    });
    const clutch = r.slide(capstan, clutchRod, {
      at: knob, axis: [0, 1, 0], stops: [0, STEP, 2 * STEP, 3 * STEP], start: 0,
      handle: { name: 'clutch', at: [0, 0.025, 0], normal: [0, 1, 0] },
    });

    // The drums, each on the spindle and painted the colour of its boat: free, it stays where it is as the spindle
    // turns inside it; held by the clutch's shoe, it turns with the capstan, up to CLUTCH, and winds its hawser in.
    const drumHinges: JointRef[] = DOCKS.map(({ side, color, stop }) => {
      const y = DRUM_Y[stop - 1];
      const drum = r.body({
        name: `${side} drum`, at: [CX, y, CZ], mass: DRUM_MASS, color: TIMBER_DARK,
        parts: [
          part.cylinder(DRUM, DRUM_H - 0.03),
          ...[-1, 1].map((end) => part.cylinder(FLANGE_R, 0.015, { at: [0, (end * (DRUM_H - 0.015)) / 2, 0], color })),
          ...[-0.04, -0.013, 0.014, 0.041].map((dy) => part.cylinder(DRUM + 0.012, 0.024, { at: [0, dy, 0], color: ROPE, visualOnly: true })),
        ],
      });
      return r.hinge(capstan, drum, {
        at: [CX, y, CZ], axis: [0, 1, 0], friction: 0.05,
        ratchet: { dir: HAUL, pawl: clutch, engaged: stop }, stiffness: 20000, damping: 200, maxForce: CLUTCH,
      });
    });

    // The docks: three narrow timber docks in one block behind the capstan, each with water in it and a fender across
    // its front end; the painted berth's dock is painted across its front, and the other two, to be kept clear, have
    // red fenders and red and white stripes down the front of their docks where the painted one has its paint.
    const keepClearStripes = ({ x, z }: { x: number; z: number }): PartDef[] => {
      const stripeWidth = (LANE + WALL) / KEEP_CLEAR_STRIPES;
      return Array.from({ length: KEEP_CLEAR_STRIPES }, (_, stripe) => part.box([stripeWidth, DOCK_H - 0.08, 0.003], {
        at: [x - (LANE + WALL) / 2 + (stripe + 0.5) * stripeWidth, DOCK_H / 2 + 0.03, z],
        color: stripe % 2 ? KEEP_CLEAR_LIGHT : KEEP_CLEAR, visualOnly: true, unlined: true,
      }));
    };
    const length = DOCK_FRONT - DOCK_BACK, middleZ = (DOCK_FRONT + DOCK_BACK) / 2;
    const wallXs = [-1.5, -0.5, 0.5, 1.5].map((k) => k * (LANE + WALL));
    r.body({
      name: 'docks', at: [0, 0, middleZ], fixed: true, color: TIMBER,
      parts: [
        part.box([2 * DOCK_HALF, 0.06, length], { at: [0, 0.03, 0] }),
        ...wallXs.map((x) => part.box([WALL, DOCK_H, length], { at: [x, DOCK_H / 2, 0] })),
        ...[-1, 1].map((end) => part.box([2 * DOCK_HALF, DOCK_H, WALL], { at: [0, DOCK_H / 2, end * (length / 2 - WALL / 2)] })),
        ...LANE_X.flatMap((x, k) => [
          part.box([LANE - 0.002, WATER_Y - 0.06, length - 2 * WALL - 0.002], { at: [x, (WATER_Y + 0.06) / 2, 0], color: WATER, visualOnly: true }),
          part.box([LANE, 0.14, FENDER], { at: [x, (HULL_LOW + HULL_TOP) / 2, length / 2 - WALL - FENDER / 2], color: k === dock ? TIMBER_DARK : KEEP_CLEAR, visualOnly: true }),
          part.cylinder(0.022, 0.01, { at: [x, LINE_Y, length / 2 - WALL - 0.005], rot: [90, 0, 0], color: BRASS, visualOnly: true }),
          ...(k === dock
            ? [part.box([LANE + WALL, 0.003, WALL + 0.004], { at: [x, DOCK_H + 0.0015, length / 2 - WALL / 2], color: PAINT, visualOnly: true, unlined: true }),
              part.box([LANE + WALL, DOCK_H - 0.08, 0.003], { at: [x, DOCK_H / 2 + 0.03, length / 2 + 0.0015], color: PAINT, visualOnly: true, unlined: true })]
            : keepClearStripes({ x, z: length / 2 + 0.0015 })),
        ]),
      ],
    });

    // The boats, one in each dock, painted as their drums are: a hull with a raked bow toward the capstan, a cabin, a
    // funnel and a stem post with a ring the hawser is made fast to, on rails along the dock.
    const hullHalf = (HULL_TOP - HULL_LOW) / 2, boatY = (HULL_TOP + HULL_LOW) / 2;
    const hull: Vec3[] = [];
    for (const x of [-BOAT_B / 2, BOAT_B / 2]) {
      hull.push([x * 0.9, -hullHalf, -BOAT_L / 2], [x, hullHalf, -BOAT_L / 2], [x * 0.9, -hullHalf, BOAT_L / 2 - 0.22], [x, hullHalf, BOAT_L / 2 - 0.18]);
    }
    hull.push([0, -hullHalf, BOAT_L / 2 - 0.04], [0, hullHalf, BOAT_L / 2]);
    const boats: BodyRef[] = DOCKS.map(({ side, color }, k) => {
      const at: Vec3 = [LANE_X[k], boatY, BOAT_Z];
      const boat = r.body({
        name: `${side} boat`, at, mass: BOAT_MASS, color,
        parts: [
          part.hull(hull),
          part.box([0.2, 0.13, 0.3], { at: [0, hullHalf + 0.065, -0.1], color: CABIN }),
          part.box([0.22, 0.02, 0.32], { at: [0, hullHalf + 0.14, -0.1], color }),
          part.cylinder(0.045, 0.14, { at: [0, hullHalf + 0.22, -0.05], color }),
          part.cylinder(0.047, 0.025, { at: [0, hullHalf + 0.28, -0.05], color: IRON, visualOnly: true }),
          part.box([0.035, LINE_Y - HULL_TOP + 0.04, 0.035], { at: [0, hullHalf + (LINE_Y - HULL_TOP + 0.04) / 2, BOAT_L / 2 - 0.06], color: TIMBER_DARK }),
          part.cylinder(0.02, 0.012, { at: [0, LINE_Y - boatY, BOAT_L / 2 - 0.035], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        ],
      });
      r.slide(r.room, boat, { at, axis: [0, 0, 1], limits: [0, BERTH_Z - BOAT_Z], friction: 1e4, maxForce: BOAT_DRAG });

      // Its hawser: off its drum at the back of the spindle, out and down through the rim, under the quay to its
      // dock's front end, up through the front wall and out along the water to the boat's stem.
      const angle = hawserAngle(k), y = DRUM_Y[DOCKS[k].stop - 1];
      const front = DOCK_FRONT - WALL / 2;
      const points: Vec3[] = [
        round({ radius: DRUM + 0.005, angle, y }),
        round({ radius: HAWSER_R, angle, y: y - 0.02 }),
        round({ radius: HAWSER_R, angle, y: -0.05 }),
        [LANE_X[k], -0.05, front],
        [LANE_X[k], LINE_Y, front],
      ];
      const stem: Vec3 = [LANE_X[k], LINE_Y, BOAT_Z + BOAT_L / 2 - 0.035];
      const run = points.reduce((sum, p, i) => sum + (i ? distance(points[i - 1], p) : 0), 0) + distance(points[points.length - 1], stem);
      r.cable({
        name: `${side} hawser`, points: [...points.map((p): [BodyRef, Vec3] => [rim, p]), [boat, stem]], length: run + 0.005,
        drums: [{ joint: spindle, radius: HAUL * DRUM }, { joint: drumHinges[k], radius: HAUL * DRUM }],
      });
      return boat;
    });
    // Iron plates over the hawsers' way under the quay, from the rim to the docks.
    r.body({
      at: [CX, 0, (CZ - RIM_R + DOCK_FRONT) / 2], fixed: true, color: IRON_LIGHT,
      parts: [part.box([0.3, 0.004, CZ - RIM_R - DOCK_FRONT], { at: [0, 0.002, 0], visualOnly: true })],
    });

    // The painted berth's boat in it, and neither other boat in its own: a boat warped home stays home until the reset.
    const home = (boat: BodyRef): Check => (s) => Math.abs(s.position(boat.id)[2] - BERTH_Z) <= BERTH_WITHIN;
    r.goal(r.outline(boats[dock], { at: [LANE_X[dock], boatY, BERTH_Z], horizontal: BERTH_WITHIN }));
    r.goal(...boats.filter((_, k) => k !== dock).map((boat) => not(home(boat))));
  },
});
