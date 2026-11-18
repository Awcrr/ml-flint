//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Bent shaft: on a low workshop bench a hand wheel turns a small mirror through a shaft bent twice by universal
// joints, and a lamp's beam off the mirror sweeps the walls. Light the target on the far wall.
//
// The hand wheel, 44 cm across with four spokes, stands at the bench's left end on a level shaft along the bench, and
// clicks round a sixteenth of a turn at a time, round and round either way. Its shaft runs to the first universal
// joint, where the middle shaft rises to the right at 45 degrees; at the second joint, 52 cm on, the mirror's shaft
// stands upright. So each joint bends its shafts 45 degrees, all three in one plane facing the player, the middle
// shaft and both its yokes in brass. On the upright's top a small mirror, silvered on one face and black behind,
// turns about the vertical, and a lamp beside it shines level along the bench at it, 1.33 m up, so the beam it throws
// sweeps level round the walls, twice as far as the mirror turns, and ends on the mirror's black back for half of each
// turn. The target, 20 cm round, stands on the far wall at the beam's height. The middle shaft is in two halves,
// splined where they meet, and a sleeve over the join locks them together; on the upper half, above the sleeve, a
// knurled collar with a small crank on it. A bent lever pivoted on a post behind the shaft has a fork on the sleeve, a
// finger over the top of the hand wheel's rim, and a grip past the wheel. Pressed, it slides the sleeve up off the
// lower half, so that the collar turns the upper half by itself, an eighth of a turn a click, and its finger drops
// into the one notch in the wheel's rim and holds the wheel. It goes over only with the notch under the finger, which
// takes the wheel a quarter turn back from where it starts (the notch faces the player at first): anywhere else the
// finger meets the rim a quarter of the way and the lever springs back, the sleeve still home. Let back, the sleeve
// slides home and the halves turn as one; the collar then does nothing.
//
// The crux is the Hooke's joint. Bent at an angle, a universal joint turns its far shaft unevenly, ahead of the near
// one and behind it twice a turn (10 degrees either way at 45), true only at the quarter turns. A second joint at the
// same angle undoes the first, as on a motor car's drive shaft, but only when the middle shaft's two yokes lie in one
// plane; crossed, the two add. As built the upper yoke stands out of line with the lower, so the mirror runs ahead of
// the wheel and falls back, up to 19.5 degrees crossed and 14 at 45 out, and the beam lurches round the walls in
// steps of 23 to 79 degrees, passing the target without ever stopping on it: no stop of the wheel brings it within
// 10.6 degrees of the target (30 cm at the wall), however far it is turned. Turn the wheel back a quarter turn, press
// the lever, turn the collar until the upper yoke lies in line with the lower, let the lever back, and the mirror keeps
// step with the wheel: the beam moves 45 degrees a click, evenly, and one stop puts it on the target, within a tenth
// of a degree.
//
// The box: the beam overshoots because the wheel's stops are coarse, so the answer is the stop that lands it. The
// trap: cranking round and round, a stop or five at a time, looking for it; at best the beam stops 10.6 degrees off.
// The distractors: the collar turned with the sleeve home, which does nothing, and a collar a click short of in line,
// the yokes 45 degrees apart, which leaves the beam 10.6 degrees or more off at every stop.
//
// Variants. How far the upper yoke stands from in line with the lower, plain to see at the shaft: crossed, 45 degrees
// one way, 45 the other. Each answer starts the same, the wheel four clicks back to the notch and the lever over, and
// then (the wheel's stops counted in clicks from where it starts, a turn being sixteen):
//     v0  the yokes crossed: the collar two clicks either way; two on, the lever back, and the wheel two clicks on,
//         to -2 (or the collar two back, and the wheel six back, to -10). The target 62 degrees round from the lamp's
//         side, right of the mirror.
//     v1  the upper yoke 45 degrees round one way: the collar one click back, the lever back, and the wheel two clicks
//         on, to -2 (or the collar three on, and the wheel six back, to -10). The target at 118 degrees, left of the
//         mirror.
//     v2  45 degrees the other way: the collar one click on, the lever back, and the wheel two more clicks back, to -6
//         (or the collar three back, and the wheel six on, to +2). The target at 90 degrees, straight behind the
//         mirror.
// A player tells them apart by looking at the two brass yokes (from the front, the lower one's pins point at the
// player; crossed, the upper one's lie across the shaft; at 45, slanting one way or the other), or by trying: in line,
// the beam steps 45 degrees a click, every click alike, and the target's place on the wall says which stop. Two
// clicks of the collar either way line up v0's yokes, and the upper yoke lines up with the lower a half turn round as
// well as straight, so each variant's yokes come in line two ways (each landing the beam at its own stop). No answer
// opens another: each variant's collar turn leaves the other two variants' yokes 45 or 90 degrees out of line (v0's
// leaves v1's and v2's 45 out, v1's leaves v0's 45 out and v2's crossed, v2's the reverse), and out of line no stop
// of the wheel, nor any collar setting at the notch, comes within 10.6 degrees of the target in any variant. Nor do
// two answers sit on neighbouring stops: v0's and v1's share the wheel's stops, -2 and -10, but with the collar three
// clicks apart (two on against one back, two back against three on), and v2's stand four wheel stops from both, so a
// click too many or too few in one variant's answer is never another's. The collar is set only at the notch, where
// the lower half stands on the collar's grid, so every reachable state is one of eight collar settings and sixteen
// wheel stops: 128, of which two light the target. The goal, the notes, the lamp, the mirror, the shafts, the wheel,
// the lever and the collar are the same in each; only the upper yoke, the mirror's turn on its shaft as built and the
// target's place differ.
//
// Why it is built so:
// 1. The mirror's shaft stands upright, at right angles to the crank's, rather than parallel to it. The core's lamp
//    shines only level, so a mirror turning on a level shaft throws the beam round a vertical circle, floor, far wall,
//    ceiling and the wall behind, and only one or two of its stops ever reach the far wall; upright, the beam sweeps
//    level round the walls. Two joints at equal angles in one plane cancel either way, with the middle shaft's yokes
//    in line.
// 2. The collar has eight splines, 45 degrees a click, rather than sixteen. With sixteen, some wrong collar setting at
//    some wheel stop would always bring the mirror within 1.97 to 2.23 degrees of each answer; with eight, within 5.36
//    (10.7 of beam, the beam turning twice as far as the mirror), at the stops two from a quarter turn, where the
//    targets stand.
// 3. One notch in the wheel's rim, a quarter turn from where it starts, rather than four at the quarter turns, which
//    would leave the sleeve free from the start. Any quarter turn keeps the halves on the collar's grid.
// 4. The lever holds the wheel through the core, not by the finger's contact: over, a clutched coupling of ratio 0
//    holds the wheel where it stands. Held by contact, the wheel would rattle between the notch's walls, the light
//    lever twisting on its pivot, and within half a second the finger would be squeezed out and the wheel turn on, the
//    halves apart. The finger still meets the rim by contact, which is what keeps the lever from going over off the
//    notch.
// 5. The mirror is silvered on one face, not two, so each way of lining up the yokes lands the beam at one wheel stop a
//    turn, not two.
// 6. The sleeve slides up onto the upper half, not back down the shaft: the lever's fork and finger must move along
//    the shaft and straight down onto the rim's top, and only a lever pivoted above the first joint does both.
// 7. Nothing stands in the shaft's way: it is bent to turn from level to upright.
//
// Engine notes.
// - r.cardan takes only a room's own hinges, its axes fixed when built, so the middle shaft is two hinges on the room
//   along the 45 degree line, joined by a coupling of ratio 1 whose clutch is the lever at stop 0. The upper half is
//   the collar's own clicked hinge (eight stops, wrap): while the coupling holds it, the coupling overrides its clicks;
//   let go, its first click steps from its own grid. Its grid meets the lower half only where each joint is true, at
//   the wheel's quarter turns, which is why the notch is at one: let go anywhere else, the collar's first click would
//   snap the upper half onto its grid and leave the yokes up to 16 degrees out. Let back, the coupling picks up from
//   where the two halves stand, a whole number of splines apart, within 0.05 degrees.
// - The second joint's `yoke` is the upper yoke as built: in line is square to the shafts' plane, as the core draws
//   the lower half's yoke (across the middle shaft from the crank's yoke, which lies in the plane). The core counts a
//   joint's far shaft from where it is built, so with the yoke skewed, lined up as the answer lines it up, the mirror
//   stands at the wheel's angle plus 90, -35.26 or 35.26 degrees (v0, v1, v2), and a half turn more lined up the other
//   way; each variant's mirror is built turned on its shaft (`facing`) so that its answer's beam leaves at its target's
//   angle (`aim`).
// - The shafts' followers are stiff and lightly damped (1000 N m a radian, 10), the wheel's motor damped at 30: a click
//   settles in about a second. At the engine's defaults (300, 80) each takes 2.2 to 2.7 s, and the room is called at
//   rest with the mirror still half a degree behind. The wheel pushes with at most 8 N m.
// - The lever is stiff (1000) but sits 0.2 degrees over at stop 0 (the finger 0.9 mm lower, 7 mm over the rim): the
//   motor holds a light body softer than its stiffness says. Off the notch the finger meets the rim at a quarter of
//   the lever's 8 degree throw, short of halfway, so the clutch never lets go: the halves part under 0.05 degrees.
// - The mirror's silvered face is on its shaft's axis, where the lamp's beam meets it, so the beam leaves from one
//   point however the mirror turns; the target faces the mirror.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const HALF_ROOT = Math.SQRT1_2;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

const PLANE_Z = -0.85; // the plane the shafts lie in
const BENCH_TOP = 0.45;
const CRANK_Y = 0.72; // the crank's shaft
const JOINT1_X = -0.45; // the first universal joint
const MIDDLE_LENGTH = 0.52; // joint to joint along the middle shaft
const YOKE_SIZE = 0.055, YOKE_REACH = 2.5 * YOKE_SIZE; // the joints, and how far each yoke reaches back along its shaft
const SHAFT_RADIUS = 0.015;
const UP_THE_SHAFT: Vec3 = [HALF_ROOT, HALF_ROOT, 0];
const JOINT1: Vec3 = [JOINT1_X, CRANK_Y, PLANE_Z];
const JOINT2: Vec3 = [JOINT1_X + MIDDLE_LENGTH * HALF_ROOT, CRANK_Y + MIDDLE_LENGTH * HALF_ROOT, PLANE_Z];
/** A point on the middle shaft's line, `distance` up from the first joint. */
const onMiddle = (distance: number): Vec3 => [JOINT1[0] + distance * HALF_ROOT, JOINT1[1] + distance * HALF_ROOT, PLANE_Z];
const BEAM_Y = 1.33; // the mirror's middle, and the beam's height

// The hand wheel, its notch, and the lever's finger over it.
const WHEEL_X = JOINT1_X - 0.23, WHEEL_RADIUS = 0.22, WHEEL_THICK = 0.035, RIM_WIDTH = 0.045;
const NOTCH_HALF = 0.013, NOTCH_DEPTH = 0.035;
const NOTCH_STOP = -4; // the wheel's stop that brings the notch under the finger: a quarter turn back, from the front
const FINGER_HALF = 0.012; // a millimetre clear of the notch's walls either side
const FINGER_GAP = 0.008; // the finger over the rim's top
// The sleeve, home, and how far it slides; the lever's pivot stands square to the shaft from it, as high as the finger.
const SLEEVE_AT = 0.18, SLEEVE_LENGTH = 0.04, SLEEVE_RADIUS = 0.03, SLEEVE_TRAVEL = 0.02;
const FORK_ARM = (WHEEL_RADIUS + FINGER_GAP) / HALF_ROOT - SLEEVE_AT;
const PIVOT: Vec3 = [onMiddle(SLEEVE_AT)[0] - FORK_ARM * HALF_ROOT, onMiddle(SLEEVE_AT)[1] + FORK_ARM * HALF_ROOT, PLANE_Z];
const LEVER_THROW = SLEEVE_TRAVEL / FORK_ARM; // radians
const FINGER_ARM = WHEEL_X - PIVOT[0]; // the finger stands this far along x from the pivot (to the left)
const COLLAR_AT = 0.255;
const LAMP_X = 0.75;
const FAR_WALL = -2.5;
/** The shafts' motors: stiff and lightly damped, so each keeps up with the one that drives it and stands where it should. */
const FOLLOW = { stiffness: 1000, damping: 10 };

const STEEL = '#9aa5ab', IRON = '#4b4a5c', BRASS = '#d4a83c', OAK = '#a87b45', DARK = '#2c2a33';

interface Variant {
  /** How far round the upper yoke stands from in line with the lower, degrees about the middle shaft. */
  skew: number;
  /** The mirror's turn on its shaft as built, degrees about the vertical from facing the lamp. */
  facing: number;
  /** Which way the answer's beam leaves the mirror for the target, degrees about the vertical from the lamp's side. */
  aim: number;
  /** The answer: clicks of the collar at the notch, and the wheel's stop, in clicks from where it starts. */
  collar: number;
  wheel: number;
}
// Each mirror's facing puts its answer's beam on its aim. Lined up as the answer lines it up, the mirror stands at the
// wheel's angle plus 90 (v0), -35.2644 (v1) or 35.2644 (v2) degrees, so at the answer's stop at 45, -80.2644 and
// -99.7356; the beam leaves at twice the mirror's turn from facing the lamp, so facing = aim / 2 - that. v0's and v1's
// answers share the wheel's stops, three collar clicks apart; v2's stand four wheel stops from either.
const VARIANTS: readonly Variant[] = [
  { skew: 90, facing: -14, aim: 62, collar: 2, wheel: -2 },
  { skew: 45, facing: 139.2644, aim: 118, collar: -1, wheel: -2 },
  { skew: -45, facing: 144.7356, aim: 90, collar: 1, wheel: -6 },
];

/** A cylinder along the middle shaft from `from` to `to` (distances up from the first joint), on a body at `origin`. */
function onShaft({ origin, from, to, radius, color, visualOnly }: {
  origin: number; from: number; to: number; radius: number; color?: string; visualOnly?: boolean;
}): PartDef {
  const middle = (from + to) / 2 - origin;
  return part.cylinder(radius, to - from, { at: [middle * HALF_ROOT, middle * HALF_ROOT, 0], rot: [0, 0, -45], color, visualOnly });
}

/**
 * The hand wheel's rim in its own frame (the wheel stands in its y-z plane): a ring with one notch, where the wheel's
 * stop NOTCH_STOP brings it to the top, in twelve pieces, each a hull through points on its arcs 5 degrees apart.
 * Angles run from +z toward +y, so the top is a quarter turn and a stop of the wheel turns the rim back by a sixteenth.
 */
function rim(): PartDef[] {
  const pieces: PartDef[] = [];
  const inner = WHEEL_RADIUS - RIM_WIDTH, outer = WHEEL_RADIUS;
  const notchAngle = Math.PI / 2 + (NOTCH_STOP * Math.PI) / 8;
  const outward = (angle: number): [number, number] => [trig.sin(angle), trig.cos(angle)];
  const [outY, outZ] = outward(notchAngle), [sideY, sideZ] = [outZ, -outY];
  const halfAngle = trig.asin(NOTCH_HALF / outer);
  const start = notchAngle + halfAngle, end = notchAngle + 2 * Math.PI - halfAngle;
  const count = Math.ceil((end - start) / radians(30)), points = 6;
  for (let piece = 0; piece < count; piece++) {
    const from = start + ((end - start) * piece) / count, to = start + ((end - start) * (piece + 1)) / count;
    const hull: Vec3[] = [];
    for (let point = 0; point <= points; point++) {
      const angle = from + ((to - from) * point) / points;
      // The notch's walls run straight out, along the finger's path, so it goes in square.
      const wall = piece === 0 && point === 0 ? 1 : piece === count - 1 && point === points ? -1 : 0;
      for (const radius of [inner, outer]) {
        const out = Math.sqrt(radius * radius - NOTCH_HALF * NOTCH_HALF);
        const [y, z] = wall
          ? [out * outY + wall * NOTCH_HALF * sideY, out * outZ + wall * NOTCH_HALF * sideZ]
          : outward(angle).map((v) => radius * v);
        for (const x of [-WHEEL_THICK / 2, WHEEL_THICK / 2]) hull.push([x, y, z]);
      }
    }
    pieces.push(part.hull(hull, { color: IRON }));
  }
  // The notch's floor, the rim left under it, in brass so the notch shows.
  const floor = RIM_WIDTH - NOTCH_DEPTH, floorAt = inner + floor / 2;
  pieces.push(part.box([WHEEL_THICK, floor, 2 * NOTCH_HALF], {
    at: [0, floorAt * outY, floorAt * outZ], rot: [(trig.atan2(outZ, outY) * 180) / Math.PI, 0, 0], color: BRASS,
  }));
  return pieces;
}

export default defineRoom<Variant>({
  id: 'bent-shaft',
  number: 216,
  title: 'Bent shaft',
  group: 'Gears and cranks',
  abilities: ['combined-mechanisms'],
  goal: 'Light the target on the far wall.',
  notes: 'The hand wheel turns the mirror through the bent shaft, a sixteenth of a turn a click, round and round either way; each universal joint bends its shafts 45 degrees. The middle shaft is in two halves, and the sleeve over their join locks them together. The lever slides the sleeve up off the lower half, but goes over only while the notch in the hand wheel\'s rim stands under its finger, and over, the finger holds the wheel. With the sleeve up, the collar turns the upper half by itself, an eighth of a turn a click; with it home, the halves turn as one and the collar does nothing. The mirror is silvered on one face.',
  palette: 'workshop',
  size: [6, 3, 5],
  spawn: { at: [-1.25, 0.55], look: [-0.35, 0.95, PLANE_Z] },
  variants: VARIANTS,
  solution: ({ collar, wheel }) => [
    { click: 'hand wheel', times: NOTCH_STOP },
    { click: 'lever', times: 1 },
    { click: 'collar', times: collar },
    { click: 'lever', times: -1 },
    { click: 'hand wheel', times: wheel - NOTCH_STOP },
  ],
  build(r, variant) {
    // The bench, and the stands that carry the bearings (drawn: each shaft turns on its own pivot).
    r.body({
      name: 'bench', at: [-0.25, 0, PLANE_Z], fixed: true, color: OAK,
      parts: [
        part.box([1.2, 0.05, 0.6], { at: [0, BENCH_TOP - 0.025, 0] }),
        ...[-0.55, 0.55].flatMap((x) => [-0.25, 0.25].map((z) => part.box([0.06, BENCH_TOP - 0.05, 0.06], { at: [x, (BENCH_TOP - 0.05) / 2, z] }))),
      ],
    });
    const bearingY = JOINT2[1] + YOKE_REACH + 0.025, postZ = PLANE_Z - 0.1;
    r.body({
      name: 'stands', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        // The hand wheel's pedestal and bearing.
        part.box([0.04, CRANK_Y - 0.03 - BENCH_TOP, 0.07], { at: [WHEEL_X + 0.06, (BENCH_TOP + CRANK_Y - 0.03) / 2, PLANE_Z] }),
        part.box([0.04, 0.07, 0.07], { at: [WHEEL_X + 0.06, CRANK_Y, PLANE_Z], visualOnly: true }),
        // The lever's post, behind the shafts, and its pin.
        part.box([0.035, PIVOT[1] - BENCH_TOP, 0.035], { at: [PIVOT[0], (BENCH_TOP + PIVOT[1]) / 2, postZ] }),
        part.cylinder(0.009, PLANE_Z - postZ, { at: [PIVOT[0], PIVOT[1], (PLANE_Z + postZ) / 2], rot: [90, 0, 0], visualOnly: true, color: STEEL }),
        // The mirror's post and its bearing, under the mirror.
        part.box([0.035, bearingY - BENCH_TOP, 0.035], { at: [JOINT2[0], (BENCH_TOP + bearingY) / 2, postZ - 0.02] }),
        part.box([0.03, 0.025, PLANE_Z - postZ + 0.02], { at: [JOINT2[0], bearingY, (PLANE_Z + postZ - 0.02) / 2], visualOnly: true }),
        part.cylinder(0.032, 0.035, { at: [JOINT2[0], bearingY, PLANE_Z], visualOnly: true }),
      ],
    });

    // The hand wheel on the crank's shaft, clicked round a sixteenth of a turn at a time, without end.
    const spokeLength = WHEEL_RADIUS - RIM_WIDTH;
    const wheel = r.body({
      name: 'hand wheel', at: [WHEEL_X, CRANK_Y, PLANE_Z], mass: 3, color: IRON,
      parts: [
        // The shaft first: the joint's yoke is drawn in its body's first part's colour.
        part.cylinder(SHAFT_RADIUS, JOINT1_X - YOKE_REACH - WHEEL_X, { at: [(JOINT1_X - YOKE_REACH - WHEEL_X) / 2, 0, 0], rot: [0, 0, 90], color: STEEL }),
        part.cylinder(0.035, 0.05, { rot: [0, 0, 90] }),
        ...rim(),
        ...[45, 135, 225, 315].map((angle) => part.box([0.016, spokeLength, 0.022], {
          at: [0, (spokeLength / 2) * trig.cos(radians(angle)), (spokeLength / 2) * trig.sin(radians(angle))], rot: [angle, 0, 0], visualOnly: true,
        })),
      ],
    });
    const wheelHinge = r.hinge(r.room, wheel, {
      at: [WHEEL_X, CRANK_Y, PLANE_Z], axis: [1, 0, 0], stops: Array.from({ length: 16 }, (_, k) => (k * Math.PI) / 8), wrap: true,
      stiffness: 300, damping: 30, maxForce: 8, handle: { name: 'hand wheel', at: [-WHEEL_THICK / 2, 0, 0], normal: [-1, 0, 0], look: 'crank' },
    });

    // The middle shaft's two halves, each on its own pivot along the 45 degree line, splined where they meet: four
    // ridges round each end, which turn with it.
    const splines = (from: number, to: number, origin: number): PartDef[] => {
      const middle = (from + to) / 2 - origin, across = 2 * SHAFT_RADIUS + 0.005;
      return ([[0.005, across], [across, 0.005]] as const).map(([x, z]) => part.box([x, to - from, z], {
        at: [middle * HALF_ROOT, middle * HALF_ROOT, 0], rot: [0, 0, -45], color: BRASS, visualOnly: true,
      }));
    };
    const lower = r.body({
      name: 'lower half', at: JOINT1, mass: 0.8, color: BRASS,
      parts: [onShaft({ origin: 0, from: YOKE_REACH, to: SLEEVE_AT - 0.003, radius: SHAFT_RADIUS }), ...splines(SLEEVE_AT - 0.03, SLEEVE_AT - 0.003, 0)],
    });
    const lowerHinge = r.hinge(r.room, lower, { at: JOINT1, axis: UP_THE_SHAFT, friction: 0.2, ...FOLLOW });
    const upper = r.body({
      name: 'upper half', at: onMiddle(COLLAR_AT), mass: 0.8, color: BRASS,
      parts: [
        onShaft({ origin: COLLAR_AT, from: SLEEVE_AT + 0.003, to: MIDDLE_LENGTH - YOKE_REACH, radius: SHAFT_RADIUS }),
        onShaft({ origin: COLLAR_AT, from: COLLAR_AT - 0.016, to: COLLAR_AT + 0.016, radius: 0.034, color: IRON }),
        ...splines(SLEEVE_AT + 0.003, SLEEVE_AT + 0.04, COLLAR_AT),
      ],
    });
    const upperHinge = r.hinge(r.room, upper, {
      at: onMiddle(COLLAR_AT), axis: UP_THE_SHAFT, stops: Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4), wrap: true, ...FOLLOW, maxForce: 20,
      handle: { name: 'collar', at: [0.016 * HALF_ROOT, 0.016 * HALF_ROOT, 0], normal: UP_THE_SHAFT, look: 'crank' },
    });

    // The sleeve, slid up the shaft by the lever's fork, a groove round it for the fork.
    const sleeve = r.body({
      name: 'sleeve', at: onMiddle(SLEEVE_AT), mass: 0.3, color: STEEL,
      parts: [
        part.box([0.008, 0.03, 0.02], { at: [-0.024 * HALF_ROOT, 0.024 * HALF_ROOT, 0], rot: [0, 0, -45] }),
        ...[-1, 1].map((end) => onShaft({
          origin: SLEEVE_AT, from: SLEEVE_AT + end * SLEEVE_LENGTH / 2 - (end > 0 ? 0.012 : 0), to: SLEEVE_AT + end * SLEEVE_LENGTH / 2 + (end > 0 ? 0 : 0.012),
          radius: SLEEVE_RADIUS, visualOnly: true,
        })),
        onShaft({ origin: SLEEVE_AT, from: SLEEVE_AT - SLEEVE_LENGTH / 2, to: SLEEVE_AT + SLEEVE_LENGTH / 2, radius: SLEEVE_RADIUS - 0.006, visualOnly: true }),
      ],
    });
    const sleeveSlide = r.slide(r.room, sleeve, { at: onMiddle(SLEEVE_AT), axis: UP_THE_SHAFT, limits: [0, SLEEVE_TRAVEL], damping: 150 });

    // The lever: a fork on the sleeve, square to the shaft below the pivot; a finger over the hand wheel's rim; and a
    // grip past the wheel. Its solid parts are its hub and the finger.
    const forkDown: Vec3 = [HALF_ROOT, -HALF_ROOT, 0];
    const lever = r.body({
      name: 'lever', at: PIVOT, mass: 1.2, color: 0,
      parts: [
        part.cylinder(0.022, 0.04, { rot: [90, 0, 0], color: IRON }),
        part.box([0.012, 0.05, 2 * FINGER_HALF], { at: [FINGER_ARM, 0.025, 0], color: STEEL }),
        part.box([-FINGER_ARM + 0.34, 0.018, 0.016], { at: [(FINGER_ARM - 0.34) / 2, 0.058, 0], visualOnly: true }),
        part.box([0.018, 0.07, 0.016], { at: [0, 0.03, 0], visualOnly: true }),
        part.box([0.016, FORK_ARM - SLEEVE_RADIUS - 0.012, 0.016], {
          at: [((FORK_ARM - SLEEVE_RADIUS - 0.012) / 2) * forkDown[0], ((FORK_ARM - SLEEVE_RADIUS - 0.012) / 2) * forkDown[1], 0], rot: [0, 0, 45], visualOnly: true,
        }),
        // The fork's two prongs, either side of the sleeve's groove.
        ...[-1, 1].map((side) => part.box([0.012, 2 * SLEEVE_RADIUS + 0.02, 0.008], {
          at: [(FORK_ARM - 0.006) * forkDown[0], (FORK_ARM - 0.006) * forkDown[1], side * (SLEEVE_RADIUS + 0.004)], rot: [0, 0, 45], visualOnly: true,
        })),
      ],
    });
    const leverHinge = r.hinge(r.room, lever, {
      at: PIVOT, axis: [0, 0, 1], stops: [0, LEVER_THROW], stiffness: 1000, damping: 40, maxForce: 6,
      handle: { name: 'lever', at: [FINGER_ARM - 0.2, 0.067, 0], normal: [0, 1, 0], look: 'grip' },
    });
    r.couple(leverHinge, sleeveSlide, FORK_ARM);
    // Over, the finger stands in the notch and holds the wheel where it is (see the engine notes).
    r.couple(leverHinge, wheelHinge, 0, 0, { clutch: { joint: leverHinge, engaged: 1 } });
    // Home, the sleeve locks the halves together.
    r.couple(lowerHinge, upperHinge, 1, 0, { clutch: { joint: leverHinge, engaged: 0 } });

    // The mirror's shaft, upright, and the mirror on its top, silvered on one face: its front face is on the shaft's
    // axis, where the lamp's beam meets it.
    const mirrorUp = BEAM_Y - JOINT2[1];
    const mirror = r.body({
      name: 'mirror', at: JOINT2, rot: [0, variant.facing, 0], mass: 0.5, color: STEEL,
      parts: [
        part.cylinder(SHAFT_RADIUS, mirrorUp - 0.06 - YOKE_REACH, { at: [0, (YOKE_REACH + mirrorUp - 0.06) / 2, 0] }),
        part.box([0.004, 0.12, 0.14], { at: [-0.002, mirrorUp, 0], mirror: true }),
        part.box([0.006, 0.126, 0.146], { at: [-0.007, mirrorUp, 0], color: DARK }),
      ],
    });
    const mirrorHinge = r.hinge(r.room, mirror, { at: JOINT2, axis: [0, 1, 0], friction: 0.2, ...FOLLOW });

    // The two joints. In line, the upper yoke's pins lie square to the shafts' plane, as the lower half's do.
    const skewSin = trig.sin(radians(variant.skew)), skewCos = trig.cos(radians(variant.skew));
    r.cardan(wheelHinge, lowerHinge, { at: JOINT1, size: YOKE_SIZE });
    r.cardan(upperHinge, mirrorHinge, { at: JOINT2, size: YOKE_SIZE, yoke: [skewSin * HALF_ROOT, -skewSin * HALF_ROOT, skewCos] });

    r.emitter({ name: 'lamp', at: [LAMP_X, BEAM_Y, PLANE_Z], dir: [-1, 0, 0], color: DARK });
    const targetZ = FAR_WALL + 0.05, aim = radians(variant.aim);
    const target = r.receiver({
      name: 'target', at: [JOINT2[0] + (PLANE_Z - targetZ) / trig.tan(aim), BEAM_Y, targetZ], facing: [-trig.cos(aim), 0, trig.sin(aim)], radius: 0.1,
    });
    r.goal(target.lit);
  },
});
