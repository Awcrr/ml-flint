//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Treadwheel: a medieval treadwheel crane. A great wheel of treads turns on a level axle, open at the front; a rope winds
// onto a drum on its axle and runs up over a pulley under the roof, across to a pulley over a timber shaft, and down to a
// stone. Three landings stand up the shaft's side, one painted, each with a pair of keps to set the stone down on. A pawl
// on the wheel's rim holds it from turning back. There is no crank.
//
// The wheel is 2.44 m across inside its treads and 1 m wide, its lowest tread 15 cm off the floor behind a 6 cm lip
// round its mouth. It is spoked and boarded at the back, where its axle runs back through the drum, 36 cm in radius, to
// a bearing in an A-frame. Two walker's rails reach into it at chest height from posts before its mouth, and a paled
// fence runs from the posts to the walls, close before the wheel. The stone, 33 kg, stands on the shaft's floor on a
// guide; its rope takes 36 cm a radian onto the drum, 116 N·m on the axle. The shaft stands before the wheel's mouth and
// to its left, so that from inside the wheel, facing out, the robot sees it. The landings are ledges on its left side,
// their tops 0.66, 1.22 and 1.78 m up; the painted one is red on its top and along the shaft's front, and the stone's
// outline hangs at it. At each landing a pair of keps, iron flaps hinged on the shaft's two sides, stand up out of the
// stone's way; one click turns both down level into the shaft, their tops level with the ledge, each reaching 5 cm under
// the stone's edge, and another turns them up again. The goal asks for the stone on the painted landing: its foot within
// 2 cm of the ledge's level, and that landing's keps turned in under it.
//
// The crux, the treadwheel: the walker's weight, carried off the axle on the treads, is the force, and the wheel against
// the drum is the advantage. The robot (60 kg) steps in over the lip and walks right. Its weight, where its round foot
// touches the tread, bears the wheel down on that side and winds the rope in, carrying the robot back down as it goes;
// it balances the stone standing 15 cm right of the lowest tread. Walking right as hard as it goes, it comes up against
// the right rail, its feet 46 cm out, and walks there in place: the wheel turns 0.31 rad/s and the stone rises 10.9 cm a
// second, coming on 9 cm more once it stops. Then the landing: wind the stone up clear above the painted landing, turn
// its keps in, lift the pawl and step out (or step left in the wheel), and the stone sinks onto them.
//
// The box: a winch is turned by a crank, and there is none. The traps: walking left (the pawl holds the wheel; the robot
// climbs to the left rail and nothing turns); turning the keps in first, or too soon (their far edges sweep through
// where the stone's edge hangs from about 12 cm over them down, so they are held back with its foot 11 cm over the
// ledge and go in at 15; and the stone wound up from below shoves keps that are in back up, where they stay, or stalls
// under them, held, until they are turned up); stepping out with the pawl up before the keps are in (the stone sinks to
// the floor, 6 cm a second); another landing's keps. The pawl is needed to let the stone down, and lifted it lets the
// wheel turn back: with the robot in the wheel its weight holds the stone, balanced, and stepping left lets it down;
// with nobody in the wheel it sinks, and the pawl dropped again stops it. With the pawl up and the stone on the floor,
// walking left pays out slack rope, which walking right takes up again, without a jerk.
//
// Variants: which landing is painted, low, middle or high, and so which keps the stone is set down on. Told apart by
// looking, at the paint and the stone's outline. A stone let down comes to rest on the highest keps that are in below
// it, and each answer turns in only its own landing's, so it sets the stone down there and nowhere else: v0's on v1 or
// v2 leaves it on the low landing, v2's on v0 or v1 on the high. No answer lies on the way to another's: the stone
// wound up past a landing hangs there with its keps up, which is not set down on it, and keps turned in under a stone
// hanging there stand 11 cm or more below it. Each solution walks
// to the wheel's mouth and into it, walks to a point 42 cm right of the axle 11, 19 or 26 times (each walk winds the
// stone up 7.0 to 8.4 cm, 7.7 on average, the same from walk to walk but for where the treads' joints fall, a little
// more with a pause before each, as the hint player plays it), walks out, turns the painted landing's keps in and lifts
// the pawl: the stone, 15 to 30 cm over its keps, sinks onto them.
//
// Engine notes, and why it is built so.
// - The robot rides a turning floor by following the point its feet stood on, in the same move as its walking. Walking
//   up against treads too steep to climb, it is held back and so not carried: the treads slide under it, and the ground
//   under it is still taken to drop as the tread there moves down, so each step it is set that much into the tread.
//   Past the controller's 1 cm gap it overlaps the wheel, and then walks straight through it, as through a part that has
//   come into it (body.ts). With a light axle (friction 250) the robot walking right as hard as it goes would climb to
//   the steep treads in a quarter second and pass out through the rim a second later; with 600, walking left with the
//   pawl up and the stone hanging would do the same, and fling the stone up 30 cm; with 800, walking left so with Shift,
//   the wheel at 0.6 rad/s, the robot would fall through the rim and out of the room. And it does not stand on a moving
//   part met more than 40 degrees from straight under its feet, while its round foot meets the treads 43 degrees up
//   where it can climb no further: there, walking right with nothing to stop it, it would stand on nothing, fall into
//   the treads and walk out through the rim at once. So the two rails hold it short of the steep treads either way: at
//   46 cm right of the axle, its foot touching the treads 29 degrees up, and 36 cm left, 21 degrees up. And the axle's
//   friction, 700 N·m s, keeps the wheel slow: 0.31 rad/s at most walking right, and 0.53 walking left with the pawl up
//   (the stone's weight and the robot's together, the fastest it turns), which sink the robot 4 mm a step at most.
//   Walked either way, straight or aslant, at a walk or with Shift, the robot never leaves the wheel but by its mouth.
// - Looking past moving parts met sidelong for what it stands on, the robot looks past four at most, and then stands on
//   nothing, though the floor is under it, and falls through the floor (its fall is not stopped by anything). Beside the
//   wheel's lip and rim, among their many segments, it would do so: walked from the room into the lip at its side it
//   would step onto the lip where it leans 40 degrees, stand on nothing and fall below the floor; wedged between a
//   rail's post and the lip, it would be let walk through the post, and fall. So the fence runs from the rails' posts
//   to the walls, 12 cm before the lip, too close for the robot to stand between: it meets the wheel only at its mouth,
//   between the posts, where the rails keep it on treads less steep than that. Stepping in aslant from the room, it
//   can still fall.
// - So the wheel is slow, and the stone light: the robot turns the axle with about 345 N·m against the right rail, and
//   every N·m of stone is taken from that while the friction that keeps the wheel safe stays. The drum is large for the
//   same reason, so that a walk winds a stone up far enough to see: 3.4 times smaller than the wheel.
// - Keps, not a bar slid under the stone: a bearer bar slid in above the stone would stop it from below, and after a
//   minute of the robot stepping in and walking against it the stone would burst up through a 2 kg bar (the rope's pull,
//   near a kilonewton with the robot walking, against a light part's contact), and could come to rest on the next
//   landing. Keps are shoved aside instead, held by only 25 N·m: the robot walking hard against its rail knocks them up
//   as the stone comes, after it has stalled under them a while, or stalls under them steadily for as long as it walks.
// - The answer is which keps, not how far: with the stone to stop at the painted landing, nobody in the wheel, a stone
//   wound up past a landing rests there between walks.
// - A solution's walk goes 42 cm right of the axle, not as far up as the robot climbs: a hint lights the ring where the
//   solution last walked the robot until the robot stands within 30 cm of it, and the robot rides back from each walk to
//   15 to 18 cm, so after a walk further up it would stand too far from its ring for the next action, and a hint would
//   light the ring.
// - The ratchet holds the axle stiffly (30000 N·m a radian, up to 1500 N·m: the stone and the robot standing high on the
//   left side together). The pawl turns on its own post, only its boss solid and its nose and tail drawn: solid, its nose
//   would ride on the wheel's lip and its tail in its post, knocking it off its stop and letting the ratchet go.
// - The back is boarded behind the spokes so that a camera standing back from the robot in the wheel stops there;
//   between bare spokes it would stand out behind the wheel, looking at the drum.
//
// Played with its goal hidden. The stone's outline at the painted landing shows where, but only the goal's words ("set
// down") ask for that landing's keps turned in under it: a stone wound into its outline and left hanging there never
// opens the room, and alone nothing would show why. So the painted landing's two keps each have a ghost, turned down
// level into the shaft under the stone's outline, judged within 0.15 radians as their hinge's check is. That check
// stands too, as a ghost cannot tell a kep turned in from one turned out flat the other way. The ghosts mark only the
// landing the paint already marks, and say nothing of when to turn the keps in or how to let the stone down onto them.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const deg = (radians: number) => (radians * 180) / Math.PI;

// --- The room: x across, z from the back wall (−) to the player (+). The wheel stands left of the middle, its mouth to the
// player.
const ROOM_WIDTH = 7.0, ROOM_HEIGHT = 4.4, ROOM_DEPTH = 6.4;

// --- The wheel. Its treads line the inside of its rim at TREAD_RADIUS from the axle, which stands AXLE_Y up, so the
// lowest tread is 15 cm off the floor. It is open at the front, a low lip round its mouth, and spoked and boarded at the
// back, where its axle runs back through the drum to a bearing in an A-frame.
const WHEEL_X = -1.4;
const TREAD_RADIUS = 1.22, TREAD = 0.05, TREADS = 36;
const AXLE_Y = TREAD_RADIUS + TREAD + 0.1;
const WHEEL_FRONT = -0.5, WHEEL_BACK = -1.5;
const WHEEL_WIDTH = WHEEL_FRONT - WHEEL_BACK, WHEEL_Z = (WHEEL_FRONT + WHEEL_BACK) / 2;
/** How far the lip round the wheel's mouth stands inside the treads, and how deep it is. */
const LIP = 0.06, LIP_DEPTH = 0.08;
const RIM = TREAD_RADIUS + TREAD + 0.02; // the rings' outer edge
const WHEEL_MASS = 40;
/**
 * The axle's friction (N·m per rad/s). It sets how fast the wheel turns under the robot's weight. See the header on why
 * no faster.
 */
const AXLE_FRICTION = 700;
const DRUM_RADIUS = 0.36, DRUM_LENGTH = 0.4, DRUM_Z = -2.0;
const BEARING_Z = -2.45;
/**
 * The walker's rails: two fixed bars along the wheel at chest height, on posts before its mouth, which hold the robot
 * short of the steep treads walking either way (its feet 46 cm right of the axle, or 36 cm left; see the header). Their
 * middles, from the axle, how high, and where their posts stand.
 */
const RAIL_RIGHT = 0.75, RAIL_LEFT = -0.65, RAIL_Y = 1.15, RAIL = 0.06, RAIL_POST_Z = WHEEL_FRONT + LIP_DEPTH + 0.14;
/**
 * The fence across the room either side of the mouth, from wall to wall, on the rails' posts' line, too close before the
 * lip for the robot to stand between: how high.
 */
const FENCE = 0.9;

// --- The stone, in its shaft before the wheel's mouth and to its left, where the robot sees it from inside the wheel; and
// the rope from the drum's right side straight up to a pulley under the roof, across to a pulley over the shaft, and down
// to the stone's eye.
const SHAFT_X = WHEEL_X - 0.5, SHAFT_Z = 0.8;
const STONE: Vec3 = [0.3, 0.25, 0.3];
const STONE_MASS = 33;
const STONE_REST_Y = STONE[1] / 2;
const PULLEY_Y = 3.95, PULLEY_RADIUS = 0.12;
/** How high the stone's foot can be wound before it meets the stops under the head pulley. */
const STONE_TOP = 2.9;
const SHAFT_HALF = 0.29, POST = 0.08, SHAFT_HEIGHT = 3.6;

// --- The landings: three ledges up the shaft's left side, their tops this high. At each, a pair of keps: iron flaps
// hinged on the shaft's two sides, standing up against them (out) or turned down level into the shaft (in), their tops
// level with the ledge, each reaching 5 cm under the stone's edge, one handle working both. The stone is set down on a
// landing by letting it down onto its keps.
const LANDINGS = [0.66, 1.22, 1.78];
/** A kep's reach from its hinge, its thickness and depth, its mass, and how hard its hinge holds it where it is put. */
const KEP = 0.15, KEP_THICK = 0.04, KEP_DEPTH = 0.2, KEP_MASS = 5, KEP_HOLD = 25;
/** How near its landing's top the stone's foot must stand, resting on the keps (metres either way). */
const BAND = 0.02;

// --- Where the robot walks: in before the wheel's mouth and into the wheel, to a point STRIDE right of the axle (ahead of
// the lowest tread, short of the rail, and within 30 cm of where it rides back to, where a hint looks for it), and out.
const BEFORE_WHEEL: [number, number] = [WHEEL_X + 0.2, 0.3];
const IN_WHEEL: [number, number] = [WHEEL_X, WHEEL_Z];
const STRIDE = 0.42;
const OUT_OF_WHEEL: [number, number] = [WHEEL_X + 0.3, 0.3];

interface Variant {
  /** Which landing is painted: 0 the lowest. */
  landing: number;
  /** The walks ahead of the lowest tread that wind the stone up clear of its keps. */
  walks: number;
}
const VARIANTS: Variant[] = [
  { landing: 0, walks: 11 },
  { landing: 1, walks: 19 },
  { landing: 2, walks: 26 },
];
const KEPS_NAMES = ['low keps', 'middle keps', 'high keps'];

const OAK = '#9c6f45', TIMBER = '#b98a58', DARK_OAK = '#7a5232', IRON = '#4d4a48', STONE_GREY = '#a9a49a', PAINT = '#d9542b';

/** A box between two corners. */
const span = ({ from, to, color, visualOnly, unlined }: { from: Vec3; to: Vec3; color?: string | number; visualOnly?: boolean; unlined?: boolean }): PartDef =>
  part.box([Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]), Math.abs(to[2] - from[2])],
    { at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], color, visualOnly, unlined });

/**
 * A ring of `count` flat segments about the wheel's axle, in the wheel's frame: from `inner` to `outer` out from the axle,
 * `depth` deep along it, centred `z` along it.
 */
const ring = ({ inner, outer, depth, z, count, color }: { inner: number; outer: number; depth: number; z: number; count: number; color: string }): PartDef[] =>
  Array.from({ length: count }, (_, k) => {
    const angle = (k * 2 * Math.PI) / count, middle = (inner + outer) / 2;
    return part.box([2 * outer * trig.tan(Math.PI / count) + 0.002, outer - inner, depth], { at: [middle * trig.sin(angle), -middle * trig.cos(angle), z], rot: [0, 0, deg(angle)], color });
  });

export default defineRoom<Variant>({
  id: 'treadwheel',
  number: 245,
  title: 'Treadwheel',
  group: 'Gears and cranks',
  abilities: ['combined-mechanisms', 'embodiment', 'planning'],
  goal: 'Set the stone down on the painted landing.',
  notes: 'Your robot is solid here and weighs 60 kg. The rope winds onto the drum on the wheel\'s axle as the wheel turns. The pawl on the wheel\'s rim lets it turn only the way that winds the rope in; lifted, it lets the wheel turn back. Each landing\'s keps turn down into the shaft under the stone, but only with the stone well clear above them; the stone rising knocks them back up.',
  palette: 'meadow',
  size: [ROOM_WIDTH, ROOM_HEIGHT, ROOM_DEPTH],
  spawn: { at: [0.5, 2.9], look: [-1.2, 1.2, -0.2] },
  body: true,
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => [
    { walk: BEFORE_WHEEL },
    { walk: IN_WHEEL },
    ...Array.from({ length: variant.walks }, (): SolutionStep => ({ walk: [WHEEL_X + STRIDE, WHEEL_Z] })),
    { walk: OUT_OF_WHEEL },
    { click: KEPS_NAMES[variant.landing], times: 1 },
    { click: 'pawl', times: 1 },
  ],
  build(r, variant) {
    // --- The wheel: treads, the lip round its mouth, the back ring, spokes, hub, axle and drum, all one body.
    const halfWidth = WHEEL_WIDTH / 2;
    const seams: PartDef[] = Array.from({ length: TREADS }, (_, k) => {
      const angle = ((k + 0.5) * 2 * Math.PI) / TREADS, out = TREAD_RADIUS - 0.0005;
      return part.box([0.012, 0.002, WHEEL_WIDTH - 0.01], { at: [out * trig.sin(angle), -out * trig.cos(angle), 0], rot: [0, 0, deg(angle)], color: DARK_OAK, visualOnly: true, unlined: true });
    });
    const spokes: PartDef[] = Array.from({ length: 8 }, (_, k) => {
      const angle = (k * Math.PI) / 4, inner = 0.18, outer = TREAD_RADIUS - 0.02, middle = (inner + outer) / 2;
      return part.box([0.09, outer - inner, 0.07], { at: [middle * trig.sin(angle), -middle * trig.cos(angle), -halfWidth - 0.04], rot: [0, 0, deg(angle)], color: OAK });
    });
    const axleBack = BEARING_Z - WHEEL_Z, axleFront = -halfWidth - 0.16;
    const wheel = r.body({
      name: 'wheel', at: [WHEEL_X, AXLE_Y, WHEEL_Z], mass: WHEEL_MASS, color: TIMBER, friction: 0.8, parts: [
        ...ring({ inner: TREAD_RADIUS, outer: TREAD_RADIUS + TREAD, depth: WHEEL_WIDTH, z: 0, count: TREADS, color: TIMBER }),
        ...seams,
        ...ring({ inner: TREAD_RADIUS - LIP, outer: RIM, depth: LIP_DEPTH, z: halfWidth + LIP_DEPTH / 2, count: TREADS, color: DARK_OAK }),
        ...ring({ inner: TREAD_RADIUS - 0.04, outer: RIM, depth: 0.08, z: -halfWidth - 0.04, count: TREADS, color: DARK_OAK }),
        ...spokes,
        // Boards across the back behind the spokes, so a camera standing back from the robot in the wheel stops at them
        // rather than standing out behind the wheel among the spokes, looking at the drum.
        part.cylinder(RIM, 0.03, { at: [0, 0, -halfWidth - 0.095], rot: [90, 0, 0], color: OAK }),
        ...Array.from({ length: 12 }, (_, k): PartDef => {
          const angle = ((k + 0.5) * Math.PI) / 6, middle = (0.2 + RIM) / 2;
          return part.box([0.012, RIM - 0.2, 0.002], { at: [middle * trig.sin(angle), -middle * trig.cos(angle), -halfWidth - 0.079], rot: [0, 0, deg(angle)], color: DARK_OAK, visualOnly: true, unlined: true });
        }),
        part.cylinder(0.2, 0.16, { at: [0, 0, -halfWidth - 0.08], rot: [90, 0, 0], color: DARK_OAK }),
        part.cylinder(0.08, axleFront - axleBack, { at: [0, 0, (axleFront + axleBack) / 2], rot: [90, 0, 0], color: IRON }),
        part.cylinder(DRUM_RADIUS, DRUM_LENGTH, { at: [0, 0, DRUM_Z - WHEEL_Z], rot: [90, 0, 0], color: OAK }),
        ...[-1, 1].map((side) => part.cylinder(DRUM_RADIUS + 0.06, 0.03, { at: [0, 0, DRUM_Z - WHEEL_Z + side * (DRUM_LENGTH / 2 + 0.015)], rot: [90, 0, 0], color: DARK_OAK, visualOnly: true })),
        // The ratchet's teeth round the outside of the lip.
        ...Array.from({ length: TREADS }, (_, k): PartDef => {
          const angle = (k * 2 * Math.PI) / TREADS, out = RIM + 0.015;
          return part.wedge([0.17, 0.03, 0.05], { at: [out * trig.sin(angle), -out * trig.cos(angle), halfWidth + LIP_DEPTH - 0.025], rot: [0, 0, deg(angle)], color: IRON, visualOnly: true });
        }),
      ],
    });

    // --- The A-frame behind the wheel, carrying the axle's bearing; the axle turns in it, held by the pawl.
    const frame = r.body({
      name: 'frame', at: [WHEEL_X, 0, BEARING_Z], fixed: true, color: OAK, parts: [
        ...[-1, 1].map((side) => part.box([0.14, AXLE_Y + 0.35, 0.14], { at: [side * 0.42, (AXLE_Y + 0.35) / 2 - 0.05, 0], rot: [0, 0, -side * 14], color: OAK })),
        span({ from: [-0.62, 0.5, -0.07], to: [0.62, 0.62, 0.07], color: OAK }),
        span({ from: [-0.3, AXLE_Y - 0.14, -0.1], to: [0.3, AXLE_Y + 0.14, 0.1], color: IRON }),
      ],
    });

    // --- The pawl: an iron lever on a post by the wheel's front right, its nose dropping onto the teeth round the lip.
    // Down, the wheel turns only the way that winds the rope in; lifted, it turns either way.
    const pawlPivot: Vec3 = [WHEEL_X + 1.42, 0.86, WHEEL_FRONT + LIP_DEPTH + 0.05];
    const noseAngle = (50 * Math.PI) / 180;
    const nose: Vec3 = [WHEEL_X + (RIM + 0.04) * trig.sin(noseAngle) - pawlPivot[0], AXLE_Y - (RIM + 0.04) * trig.cos(noseAngle) - pawlPivot[1], 0];
    const noseLength = trig.hypot(nose[0], nose[1]);
    const pawlPost = r.body({
      name: 'pawl post', at: [pawlPivot[0] + 0.1, 0, pawlPivot[2]], fixed: true, color: OAK, parts: [
        part.box([0.12, pawlPivot[1] + 0.1, 0.12], { at: [0, (pawlPivot[1] + 0.1) / 2, 0] }),
      ],
    });
    const pawlBody = r.body({
      name: 'pawl', at: pawlPivot, mass: 1.5, color: IRON, parts: [
        part.cylinder(0.03, 0.06, { rot: [90, 0, 0] }),
        part.box([noseLength, 0.04, 0.03], { at: [nose[0] / 2, nose[1] / 2, 0], rot: [0, 0, deg(trig.atan2(nose[1], nose[0]))], visualOnly: true }),
        part.box([0.3, 0.035, 0.03], { at: [0.12, 0.05, 0], rot: [0, 0, 20], visualOnly: true }),
      ],
    });
    const pawl = r.hinge(pawlPost, pawlBody, {
      name: 'pawl pivot', at: pawlPivot, axis: [0, 0, 1], stops: [0, -0.35], start: 0, stiffness: 200, damping: 30, maxForce: 40,
      handle: { name: 'pawl', at: [0.25, 0.1, 0.02], normal: [0, 0, 1], look: 'lift' },
    });

    // The axle, its turning taken from the back (axis toward the back wall), so it is positive the way that winds the
    // rope in: the wheel's lowest tread moving left, as it does under the robot walking right.
    const axle = r.hinge(frame, wheel, {
      name: 'axle', at: [WHEEL_X, AXLE_Y, BEARING_Z], axis: [0, 0, -1], friction: AXLE_FRICTION,
      ratchet: { dir: 1, pawl, engaged: 0 }, stiffness: 30000, damping: 3000, maxForce: 1500,
    });

    // --- The walker's rails, on posts before the mouth and reaching back along the wheel, clear of it; and from each post
    // a paled fence to the wall, so the wheel is met only between the posts, at its mouth (see the header).
    const fence = (from: number, to: number): PartDef[] => [
      span({ from: [Math.min(from, to), 0, RAIL_POST_Z - 0.02], to: [Math.max(from, to), FENCE, RAIL_POST_Z + 0.02], color: TIMBER }),
      ...Array.from({ length: Math.round(Math.abs(to - from) / 0.12) }, (_, k): PartDef => {
        const x = from + Math.sign(to - from) * (0.06 + k * 0.12);
        return span({ from: [x - 0.015, 0.02, RAIL_POST_Z + 0.02], to: [x + 0.015, FENCE - 0.02, RAIL_POST_Z + 0.023], color: OAK, visualOnly: true, unlined: true });
      }),
    ];
    r.body({
      name: 'rails', at: [0, 0, 0], fixed: true, color: OAK, parts: [
        ...[RAIL_LEFT, RAIL_RIGHT].flatMap((out) => [
          span({ from: [WHEEL_X + out - RAIL / 2, RAIL_Y - RAIL / 2, WHEEL_BACK + 0.04], to: [WHEEL_X + out + RAIL / 2, RAIL_Y + RAIL / 2, RAIL_POST_Z + 0.04] }),
          span({ from: [WHEEL_X + out - 0.04, 0, RAIL_POST_Z - 0.04], to: [WHEEL_X + out + 0.04, RAIL_Y + RAIL / 2, RAIL_POST_Z + 0.04] }),
        ]),
        ...fence(WHEEL_X + RAIL_LEFT - 0.04, -ROOM_WIDTH / 2),
        ...fence(WHEEL_X + RAIL_RIGHT + 0.04, ROOM_WIDTH / 2),
      ],
    });

    // --- The shaft: four timber posts, closer than the robot is broad, a frame at the top, and guides for the stone.
    const shaftParts: PartDef[] = [];
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const x = SHAFT_X + sx * SHAFT_HALF, z = SHAFT_Z + sz * SHAFT_HALF;
        shaftParts.push(span({ from: [x - POST / 2, 0, z - POST / 2], to: [x + POST / 2, SHAFT_HEIGHT, z + POST / 2], color: OAK }));
      }
    }
    for (const y of [0.45, SHAFT_HEIGHT - 0.06]) {
      for (const sz of [-1, 1]) shaftParts.push(span({ from: [SHAFT_X - SHAFT_HALF, y, SHAFT_Z + sz * SHAFT_HALF - 0.03], to: [SHAFT_X + SHAFT_HALF, y + 0.06, SHAFT_Z + sz * SHAFT_HALF + 0.03], color: OAK }));
      for (const sx of [-1, 1]) shaftParts.push(span({ from: [SHAFT_X + sx * SHAFT_HALF - 0.03, y, SHAFT_Z - SHAFT_HALF], to: [SHAFT_X + sx * SHAFT_HALF + 0.03, y + 0.06, SHAFT_Z + SHAFT_HALF], color: OAK }));
    }
    // Iron stops under the top frame, which the stone's top meets wound as high as it goes.
    shaftParts.push(span({ from: [SHAFT_X - SHAFT_HALF, STONE_TOP + STONE[1], SHAFT_Z - 0.03], to: [SHAFT_X + SHAFT_HALF, STONE_TOP + STONE[1] + 0.05, SHAFT_Z + 0.03], color: IRON }));
    // The landings on the left side, away from the wheel's mouth: a ledge at each on a bracket, the painted one's top and
    // its edge along the shaft's front in red; and at each, along both sides of the shaft, a rail the keps hang on and an
    // iron bracket under each kep (drawn: the hinge's stop holds the kep level).
    LANDINGS.forEach((height, index) => {
      const ledgeIn = SHAFT_X - SHAFT_HALF - POST / 2, ledgeOut = ledgeIn - 0.5;
      shaftParts.push(span({ from: [ledgeOut, height - 0.07, SHAFT_Z - 0.32], to: [ledgeIn, height, SHAFT_Z + 0.32], color: TIMBER }));
      shaftParts.push(span({ from: [ledgeOut + 0.02, height - 0.4, SHAFT_Z - 0.04], to: [ledgeOut + 0.06, height - 0.07, SHAFT_Z + 0.04], color: OAK }));
      if (index === variant.landing) {
        shaftParts.push(span({ from: [ledgeOut, height - 0.005, SHAFT_Z - 0.32], to: [ledgeIn, height + 0.003, SHAFT_Z + 0.32], color: PAINT, visualOnly: true, unlined: true }));
        shaftParts.push(span({ from: [ledgeOut, height - 0.01, SHAFT_Z + SHAFT_HALF + POST / 2], to: [SHAFT_X + SHAFT_HALF + POST / 2, height + 0.01, SHAFT_Z + SHAFT_HALF + POST / 2 + 0.002], color: PAINT, visualOnly: true, unlined: true }));
      }
      for (const side of [-1, 1]) {
        const wall = SHAFT_X + side * (SHAFT_HALF - POST / 2);
        shaftParts.push(span({ from: [wall, height - 0.09, SHAFT_Z - SHAFT_HALF], to: [wall + side * 0.05, height - 0.01, SHAFT_Z + SHAFT_HALF], color: OAK, visualOnly: true }));
        shaftParts.push(span({ from: [wall - side * 0.06, height - KEP_THICK - 0.03, SHAFT_Z - KEP_DEPTH / 2], to: [wall, height - KEP_THICK, SHAFT_Z + KEP_DEPTH / 2], color: IRON, visualOnly: true }));
      }
    });
    const shaft = r.body({ name: 'shaft', at: [0, 0, 0], fixed: true, color: OAK, parts: shaftParts });

    // The keps: each pair an iron flap on each side of the shaft, hinged along the side at its outer edge, its top there
    // (the body's origin) level with the ledge, built standing up out of the stone's way. Turned down level, each reaches
    // KEP into the shaft, 5 cm under the stone's edge, and its hinge's stop holds it there under the stone's weight.
    // Turning down, its far edge sweeps through where the stone's edge hangs from 12 cm over the ledge down, so a pair goes
    // in only with the stone higher than that; and the stone wound up from below shoves a pair that is in back up against
    // the sides, where it stays (held there, its hinge gives up and keeps the stop nearest).
    const keps = LANDINGS.map((height, index) => {
      const [left, right] = [-1, 1].map((side) => {
        const hinge: Vec3 = [SHAFT_X + side * (SHAFT_HALF - POST / 2), height, SHAFT_Z];
        const body = r.body({
          name: `${KEPS_NAMES[index]} ${side < 0 ? 'left' : 'right'}`, at: hinge, mass: KEP_MASS, color: IRON, friction: 0.5, parts: [
            part.box([KEP_THICK, KEP, KEP_DEPTH], { at: [-side * KEP_THICK / 2, KEP / 2, 0] }),
          ],
        });
        return { hinge, body, side };
      });
      const leftJoint = r.hinge(shaft, left.body, {
        name: `${KEPS_NAMES[index]} left hinge`, at: left.hinge, axis: [0, 0, 1], stops: [0, -Math.PI / 2], start: 0,
        stiffness: 300, damping: 40, maxForce: KEP_HOLD,
        handle: { name: KEPS_NAMES[index], at: [KEP_THICK / 2, KEP - 0.02, KEP_DEPTH / 2], normal: [0, 0, 1], look: 'lift' },
      });
      r.hinge(shaft, right.body, {
        name: `${KEPS_NAMES[index]} right hinge`, at: right.hinge, axis: [0, 0, 1], stops: [0, Math.PI / 2], start: 0,
        stiffness: 300, damping: 40, maxForce: KEP_HOLD, with: leftJoint,
      });
      return { joint: leftJoint, bodies: [left, right] };
    });

    // --- The stone: a dressed block with an iron eye, on a guide up the shaft.
    const stone = r.body({
      name: 'stone', at: [SHAFT_X, STONE_REST_Y, SHAFT_Z], mass: STONE_MASS, color: STONE_GREY, friction: 0.6, parts: [
        part.box(STONE),
        part.box([0.05, 0.05, 0.02], { at: [0, STONE[1] / 2 + 0.025, 0], color: IRON, visualOnly: true }),
      ],
    });
    r.slide(r.room, stone, { at: [SHAFT_X, STONE_REST_Y, SHAFT_Z], axis: [0, 1, 0], limits: [-0.005, STONE_TOP], friction: 0.5 });

    // --- The rope: from the drum's right side up to the first pulley, across to the head pulley, and down.
    const across = [SHAFT_X - (WHEEL_X + DRUM_RADIUS), SHAFT_Z - DRUM_Z];
    const acrossLength = trig.hypot(across[0], across[1]);
    const way: Vec3 = [across[0] / acrossLength, 0, across[1] / acrossLength];
    const firstCentre: Vec3 = [WHEEL_X + DRUM_RADIUS + PULLEY_RADIUS * way[0], PULLEY_Y, DRUM_Z + PULLEY_RADIUS * way[2]];
    const headCentre: Vec3 = [SHAFT_X - PULLEY_RADIUS * way[0], PULLEY_Y, SHAFT_Z - PULLEY_RADIUS * way[2]];
    const pulleyParts = (centre: Vec3): PartDef[] => [
      part.cylinder(PULLEY_RADIUS, 0.05, { at: centre, rot: [0, deg(trig.atan2(way[0], way[2])), 90], color: IRON }),
      span({ from: [centre[0] - 0.02, centre[1], centre[2] - 0.02], to: [centre[0] + 0.02, ROOM_HEIGHT, centre[2] + 0.02], color: IRON }),
    ];
    r.body({ name: 'pulleys', at: [0, 0, 0], fixed: true, color: IRON, parts: [...pulleyParts(firstCentre), ...pulleyParts(headCentre)] });
    const tie: Vec3 = [SHAFT_X, STONE[1] + 0.05, SHAFT_Z];
    const points: [BodyRef | null, Vec3][] = [
      [frame, [WHEEL_X + DRUM_RADIUS, AXLE_Y, DRUM_Z]],
      [r.room, [WHEEL_X + DRUM_RADIUS, PULLEY_Y, DRUM_Z]],
      [r.room, [firstCentre[0], PULLEY_Y + PULLEY_RADIUS, firstCentre[2]]],
      [r.room, [headCentre[0], PULLEY_Y + PULLEY_RADIUS, headCentre[2]]],
      [r.room, [SHAFT_X, PULLEY_Y, SHAFT_Z]],
      [stone, tie],
    ];
    const ropeLength = points.slice(1).reduce((total, [, at], index) => total + trig.hypot(...(at.map((v, i) => v - points[index][1][i]) as Vec3)), 0);
    r.cable({ name: 'rope', points, length: ropeLength + 0.003, drum: { joint: axle, radius: DRUM_RADIUS } });

    // The goal: the stone down on the painted landing, its foot on the ledge's level, and that landing's keps turned in
    // under it. A stone wound up past the landing, or hanging there with the keps up, is not set down on it. The keps
    // turned in are drawn, each a ghost a quarter turn into the shaft, as far off as their check allows.
    const height = LANDINGS[variant.landing], kepsIn = keps[variant.landing];
    const setDown = r.outline(stone, { at: [SHAFT_X, height + STONE_REST_Y, SHAFT_Z], vertical: BAND });
    const kepGhosts = kepsIn.bodies.map(({ hinge, body, side }) =>
      r.outline(body, { at: hinge, rot: [0, 0, side * 90], angle: (0.15 * 180) / Math.PI }));
    r.goal(setDown, (s) => s.jointPosition(kepsIn.joint.id) < -Math.PI / 2 + 0.15, ...kepGhosts);
  },
});
