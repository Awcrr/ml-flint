//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Swing gate: a farm gate in a fence across a meadow, and a ball run through its gateway. A long coil spring from the
// latch post pulls the gate shut, and its hinge is stiff, so the leaf moves only while it is pushed; it has no latch
// and no handle. The run is a trough on a solid base, too high to step onto, down the middle of the room: from a lever
// that holds a ball at the top of a ramp on one side of the fence, down and along through the gateway under the gate,
// to a cup on the other side. The robot is a body the room feels here (`body: true`): it pushes what it walks into,
// and nothing moves it.
//
// The crux: nothing props a self-closing gate open but the robot. Walking into the leaf pushes it open (the robot
// pushes up to 150 N); it swings back onto the robot and stalls there, and where the robot stands sets how far open it
// stays. Pushed to its stop post (73 degrees), or held anywhere past about 65, its free end is clear of the trough, and
// the ball let go then rolls through the gateway into the cup. The trap: stopping a step through the gateway, where the
// leaf rests on the robot at 40 to 60 degrees with its end still across the trough; the ball meets its kick board and
// stops. The box: a gate is propped with something, and there is nothing loose here.
//
// Variants: which post the gate hangs on and which way it swings, and so which side of the run and of the fence the
// robot must stand on to hold it, and how it gets there. The gate always swings open toward the cup, so the run is
// turned round with it: the ramp stands on the side the gate is pushed from. The run splits the room left and right
// (round its end in front), the fence front and back (through the gateway, or a gap at either end of the fence).
//   v0  on the left post, opening away from the player, the ramp in front and the cup behind: round the front of the
//       run, through the gateway's left half, and stand against the leaf behind the fence.
//   v1  on the right post, opening toward the player, the ramp behind and the cup in front: through the gap at the
//       fence's right end, up to the gate from behind, through the gateway's right half, and stand in front.
//   v2  on the left post, opening toward the player, the ramp behind: round the front of the run, through the gap at
//       the left end, through the gateway's left half from behind, and stand in front.
// A player tells them apart by looking: which side of the fence the ramp and the cup are on, the pins and straps on the
// hinge post, the iron stop on the latch post on the side the gate shuts to, and the stop post standing behind the
// fence (v0) or in front (v1, v2); or by trying, since a gate pushed from the side it shuts to stays against its stop.
// Each answer stands in its own quarter of the room, so none opens another: played on another variant, its walk through
// the gateway either pushes that gate against its shut stop and is held back (v0's on v1 and v2, theirs on v0), or
// opens the other gate at its free end, which then rests on the robot at about 33 degrees, across the trough (v1's on
// v2, v2's on v1). The fourth quarter, the gate on the right post opening away, is no variant: it is the gate the
// player starts beside.
//
// Design choices. The variants change how the gate hangs, as Gate latch's do, not where the ball crosses the gateway:
// wherever the robot stands to hold the leaf clear of a lane, it holds it clear of every lane farther from the hinge
// (it can stand no more than its own width past the leaf's end), so a nearer lane's answer would always open a farther
// lane's room. And the ball runs in a raised trough the robot cannot reach, not on the floor, so the robot cannot stand
// in its way: on the floor the robot would shove the ball with its 150 N (through any gate opening toward the cup, or
// into the cup from wherever it rolled), and the closing gate would bat a ball resting behind it through the gateway.
//
// Built so.
// - The closer. The gate swings on a hinge that leans 2 degrees toward the leaf (and 0.4 toward the side it shuts to),
//   which alone pulls it shut only weakly: with light friction a push of a fifth of a second would carry the leaf on
//   from about 50 to 70 degrees, where it would stay two seconds, so a step on, or a tap of a key, from a trap or from
//   beside the run in the gateway's free half, would open the gate for a ball let go just before, with nobody holding
//   it. So a coil spring, 60 N/m, slack with the gate shut, runs over head height from the latch post to an arm on the
//   leaf a metre out from the pin: it pulls toward the latch post, so never over centre, with 44 N m at 63 degrees and
//   54 at the stop (more lean would lift the leaf off the ball). And the hinge's friction is 150 N m s, so the leaf
//   goes only as far as the robot walks it and stops within a degree of where the robot stops; let go at its stop, it
//   is back across the trough in 0.6 seconds.
// - The run. Its floor is 42 cm up, and the base below it solid: at 30 cm the robot would step up into the trough past
//   its thin wall. Its walls stand 11.5 cm over its floor, over the ball's middle, so the leaf crossing it presses the
//   ball down rather than out. Its floor rises 4 mm a metre toward the cup, so a ball stopped short of the gateway
//   rolls back to the ramp's foot, where the leaf never reaches; one stopped against the leaf where it crosses the
//   trough stays there, pinned against the trough's wall by the leaf.
// - The gate's foot hangs 12.5 cm over the trough's floor in the gateway, 1 cm over its walls. It rises as it opens,
//   with the hinge's lean, by up to 5.6 cm where it crosses the trough at the far end of its reach, so it hangs 4.7 cm
//   below the top of the ball there. Every part of the leaf hangs 55 cm up or more, clear of the robot's round foot.
// - Toward the cup. The leaf swinging back to shut moves against the ball, never with it. Opening away from the cup, a
//   gate flung open by the robot running into its free end would swing back slowly enough that a ball let go just
//   before stayed ahead of it and rolled in, and a gate swinging shut would bat a ball through.
// - The top rail. The open leaf leans a degree, top toward the robot, so only its top rail touches, its top edge at
//   1.59 m, on the robot's round head; the robot holds it from anywhere along the leaf, under the spring's press.
//
// Held from anywhere in reach of the leaf, 0.55 to 1.5 m out from the pin and 67 to 73 degrees open, the robot does not
// move and the gate settles by under a degree. Held at 62.8 degrees the ball stops against the leaf; at 66 or more it
// rolls into the cup, in every variant. From each trap in the gateway's free half, and from each variant's answer
// played on the other two, a step on after the ball is let go leaves the room shut. Timed plans open only the variant
// whose answer they are (the robot through the hinge's half holding the gate): neither a hold of W then a tap, nor a
// tap of 0.12 to 0.3 seconds from 14 cm off the free half, lets a ball through; nor does running into the free end
// (which opens the gate to 61 degrees at most) with the lever clicked anywhere from 0 to 4 seconds after setting off.
// A step on from a trap in the hinge's half, near the fence, carries the robot to the edge of the answer (the gate at
// 62.8 degrees), and lets the ball by only when the step comes just as it arrives, 2.5 to 3 seconds after the click:
// the robot holding the gate, timed. Walked into the run's side, the robot never leaves the floor.

import { defineRoom, part } from '../core/builder.ts';
import { add, deg, normalize, quatAxisAngle, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

interface Variant {
  /** The post the gate hangs on: -1 the left, 1 the right. Its leaf runs from there across the gateway. */
  hinge: -1 | 1;
  /**
   * Which way it swings open: -1 away from the player (to -z), 1 toward them. The cup is on that side of the fence and
   * the ramp on the other, so the leaf swinging back to shut never helps the ball toward the cup.
   */
  opens: -1 | 1;
}

const VARIANTS: readonly Variant[] = [
  // On the left post, opening away from the player, toward the cup behind the fence (the ramp is in front): pushed
  // open from in front, left of the run, and held from behind.
  { hinge: -1, opens: -1 },
  // On the right post, opening toward the player and the cup in front (the ramp is behind): pushed open from behind,
  // right of the run, through the gap at the fence's right end, and held from in front.
  { hinge: 1, opens: 1 },
  // On the left post, opening toward the player and the cup in front: pushed open from behind, left of the run,
  // through the gap at the fence's left end, and held from in front.
  { hinge: -1, opens: 1 },
];

const ROOM_HALF_WIDTH = 3.5, ROOM_HALF_DEPTH = 3.5;
const FENCE_Z = 0; // the fence's middle line, and the gate's when shut
// The fence: posts and three rails from the gate posts toward the walls, short of them by a gap a person walks through.
const FENCE_POST = 0.12, FENCE_HEIGHT = 1.3, RAIL_HEIGHTS = [0.35, 0.75, 1.15], RAIL: [number, number] = [0.1, 0.05];
const FENCE_END = 2.7; // the fence ends here either side; from here to the wall is a gap
// The gateway between the gate posts' faces, and the posts.
const GATEWAY_HALF = 1.2, GATE_POST = 0.16;
// The gate: hung on pins PIN_INSET inside the hinge post's face, its leaf LEAF long to LEAF_GAP short of the latch post.
const PIN_INSET = 0.03, LEAF_GAP = 0.01, LEAF = 2 * GATEWAY_HALF - PIN_INSET - LEAF_GAP;
const GATE_MASS = 30, STILE = 0.08, BAR = 0.04;
// How far along the run, from the fence, the leaf reaches across it, swinging toward the cup: the cup stands beyond.
const PIN_TO_RUN = GATEWAY_HALF - PIN_INSET, REACH = Math.sqrt(LEAF ** 2 - PIN_TO_RUN ** 2);
// The run: a trough on a solid base along x = 0, too high for the robot to step onto, from the foot of a ramp on one
// side of the fence, through the gateway, to a cup on the other, beyond the leaf's reach. Distances along it are
// measured from the fence toward the cup (see runZ). Its floor rises FALL a metre toward the cup, so a ball stopped
// against the leaf rolls back through the gateway to the ramp's foot. Its walls stand just higher than the ball's
// middle, so nothing knocks the ball out.
const BALL_RADIUS = 0.11, BALL_MASS = 3;
const TROUGH_HALF = BALL_RADIUS + 0.015, TROUGH_WALL = 0.03, TROUGH_LIP = 0.115;
const RUN_HALF = TROUGH_HALF + TROUGH_WALL;
const RAMP_FOOT = -1.15, TROUGH_HEIGHT = 0.42, FALL = 0.004;
const troughHeight = (along: number) => TROUGH_HEIGHT + (along - RAMP_FOOT) * FALL;
const CUP: [number, number] = [REACH + 0.16, REACH + 0.56]; // the pocket, from the trough's end to its back wall
const CUP_DROP = 0.06, CUP_WALL = 0.04;
// The ramp, rising from its foot away from the gate; the ball rests BALL_ON_SLOPE down from its top, on the lever.
const RAMP_LENGTH = 0.85, RAMP_RISE = 0.15, RAMP_TOP = RAMP_FOOT - RAMP_LENGTH;
const SLOPE = trig.atan2(RAMP_RISE, RAMP_LENGTH);
const BALL_ON_SLOPE = 0.2;
// The lever's arm, square, and how far its lower edge stands over the ball's middle, clear above the trough's walls.
const ARM = 0.04, ARM_OVER = 0.05;
// The gate's kick board, along its foot, hangs GATE_OVER over the trough's floor in the gateway: clear of its walls
// wherever the leaf swings over them, and lower than the top of the ball wherever it crosses the trough (the leaf rises
// as it opens, by up to 5.6 cm where it crosses at the far end of its reach, and the trough's floor by 0.8 cm there).
const GATE_OVER = 0.125;
const GATE_FOOT = troughHeight(0) + GATE_OVER;
const KICK: [number, number] = [GATE_FOOT, GATE_FOOT + 0.16];
// The top rail, its top edge level with the robot's round head (see the notes above).
const TOP_RAIL: [number, number] = [1.5, 1.59];
const BARS: [number, number][] = [1, 2].map((k) => {
  const y = KICK[1] + ((TOP_RAIL[0] - KICK[1]) * k) / 3;
  return [y - 0.035, y + 0.035];
});
// The gate posts stand tall enough to carry the closing spring over the robot's head.
const GATE_POST_HEIGHT = 2.0;
// Its hinge leans LEAN toward the leaf, and PRELOAD toward the side it shuts to, so it rests on its stop shut rather
// than balancing there. It opens OPEN at most, to a stop post.
const LEAN = deg(2), PRELOAD = deg(0.4), OPEN = deg(73);
// The closer: a long coil spring over head height, from the latch post to an arm on the leaf SPRING_REACH out from the
// pin, slack with the gate shut and pulling it shut harder the further it opens (never over centre, since it pulls
// toward the latch post); and the hinge's friction, heavy, so the leaf moves only while it is pushed and never coasts.
const SPRING_REACH = 1.0, SPRING_HEIGHT = 1.92, SPRING_STIFFNESS = 60;
const HINGE_FRICTION = 150;
// The stop post it opens onto, STOP_REACH out along the leaf.
const STOP_REACH = 1.85, STOP_POST = 0.14, STOP_HEIGHT = GATE_FOOT + 0.6;
// Where the solution stands against the leaf: STAND_REACH from the pin, the leaf resting on it HELD open.
const STAND_REACH = 1.0, HELD = deg(70);
const ROBOT_RADIUS = 0.26;

const OAK = '#a07850', WOOD = '#c9a36d', IRON = '#4a4d52', STONE = '#cfc6b4', PAINT = '#c8412e', RUN = '#9b7b55';

/** Where a point `along` the run from the fence (toward the cup) stands in z: the cup is on the side the gate opens to. */
const runZ = ({ variant, along }: { variant: Variant; along: number }) => FENCE_Z + variant.opens * along;

/**
 * The gate in a variant: which way along x its leaf runs from the pin (leafSign), the side it opens to (opens), the
 * sign of its opening turn about its hinge's axis (openSign), the pin, and where a point given along the leaf, up it and
 * across it (in z, as it hangs shut) stands with the gate open by `turn` radians, turned about the upright through the pin.
 */
function gateFrame(variant: Variant) {
  const leafSign = -variant.hinge as 1 | -1, opens = variant.opens;
  // A turn about +y takes +x toward -z: so a leaf toward +x opens to -z by a positive turn.
  const openSign = -leafSign * opens as 1 | -1;
  const pin: Vec3 = [variant.hinge * (GATEWAY_HALF - PIN_INSET), 0, FENCE_Z];
  const axis = normalize([leafSign * trig.sin(LEAN), trig.cos(LEAN), -opens * trig.sin(PRELOAD)]);
  const onLeaf = ({ along, up, across, turn }: { along: number; up: number; across: number; turn: number }): Vec3 =>
    add(pin, rotate(quatAxisAngle([0, 1, 0], openSign * turn), [leafSign * along, up, across]));
  return { leafSign, opens, openSign, pin, axis, onLeaf };
}

/** Where the solution stands: STAND_REACH from the pin, so that the leaf, resting on the robot, stands HELD open. */
function standingPlace(variant: Variant): [number, number] {
  const frame = gateFrame(variant);
  const turn = HELD - trig.asin((ROBOT_RADIUS + BAR / 2) / STAND_REACH);
  const at = frame.onLeaf({ along: STAND_REACH, up: 0, across: 0, turn });
  return [Math.round(at[0] * 100) / 100, Math.round(at[2] * 100) / 100];
}

/** A box between two points along the leaf, up it and across it, as a part of the gate, whose origin is its free end. */
function leafBox({ along, up, across, leafSign, options = {} }: {
  along: [number, number]; up: [number, number]; across: [number, number]; leafSign: number; options?: Partial<PartDef>;
}): PartDef {
  const size: Vec3 = [along[1] - along[0], up[1] - up[0], across[1] - across[0]];
  const at: Vec3 = [leafSign * ((along[0] + along[1]) / 2 - LEAF), (up[0] + up[1]) / 2, (across[0] + across[1]) / 2];
  return { ...part.box(size, { at }), ...options };
}

/**
 * A solid block of the run from `from` to `to` along it (see runZ), `half` wide either side of x = 0, from the floor up
 * to `top(along)`.
 */
function block({ variant, from, to, half, top }: { variant: Variant; from: number; to: number; half: number; top: (along: number) => number }): PartDef {
  const points: Vec3[] = [];
  for (const along of [from, to]) {
    const z = runZ({ variant, along });
    for (const side of [-1, 1]) points.push([side * half, 0, z], [side * half, top(along), z]);
  }
  return part.hull(points);
}

/**
 * A board of the run standing on a sloped top from `from` to `to` along it, at x, `height` above the top and `width`
 * thick.
 */
function sideBoard({ variant, from, to, x, top, height, width }: {
  variant: Variant; from: number; to: number; x: number; top: (along: number) => number; height: number; width: number;
}): PartDef {
  const [near, far] = variant.opens > 0 ? [from, to] : [to, from]; // in order of z
  const z0 = runZ({ variant, along: near }), z1 = runZ({ variant, along: far });
  const rise = top(far) - top(near), run = z1 - z0;
  return part.box([width, height, trig.hypot(run, rise)], {
    at: [x, (top(near) + top(far)) / 2 + height / 2, (z0 + z1) / 2], rot: [(-trig.atan2(rise, run) * 180) / Math.PI, 0, 0],
  });
}

export default defineRoom<Variant>({
  id: 'swing-gate',
  number: 244,
  title: 'Swing gate',
  group: 'Locks and linkages',
  abilities: ['embodiment'],
  goal: 'Roll the ball through the gateway into the cup.',
  notes: 'Your robot is solid here: it pushes what it walks into, and nothing moves it. A spring pulls the gate shut, and its hinge is stiff, so it moves only while it is pushed. The lever lets the ball go.',
  palette: 'meadow',
  size: [2 * ROOM_HALF_WIDTH, 3, 2 * ROOM_HALF_DEPTH],
  spawn: { at: [1.0, 3.0], look: [-0.3, 0.8, FENCE_Z] },
  body: true,
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => {
    const stand = standingPlace(variant);
    const release: SolutionStep = { click: 'lever', times: 1 };
    const side = variant.hinge;
    const walk = (x: number, z: number): SolutionStep => ({ walk: [Math.round(x * 100) / 100, Math.round(z * 100) / 100] });
    // To the hinge's side of the run, round the end of the run in front, if it is the far side from where the player
    // starts.
    const round: SolutionStep[] = side < 0 ? [walk(-0.8, 3.05)] : [];
    // Opening away: up to the gate and on through it.
    if (variant.opens < 0) return [...round, walk(side * 0.55, FENCE_Z + 0.8), { walk: stand }, release];
    // Opening toward: through the gap at that end of the fence, up to the gate from behind, and through it.
    const gap = (side * (FENCE_END + ROOM_HALF_WIDTH)) / 2;
    return [...round, walk(gap, FENCE_Z + 0.7), walk(gap, FENCE_Z - 0.8), walk(side * 0.55, FENCE_Z - 1.0), { walk: stand }, release];
  },
  build(r, variant) {
    const frame = gateFrame(variant);
    const { leafSign, opens } = frame;
    // The fence either side of the gateway: posts at each end and between, the gate posts at its inner end, three rails.
    const fenceParts: PartDef[] = [];
    for (const side of [-1, 1]) {
      const inner = side * (GATEWAY_HALF + GATE_POST), outer = side * (FENCE_END - FENCE_POST / 2);
      const count = Math.max(1, Math.round(Math.abs(inner - outer) / 1.2));
      for (let i = 0; i < count; i++) {
        fenceParts.push(part.box([FENCE_POST, FENCE_HEIGHT, FENCE_POST], { at: [outer + ((inner - outer) * i) / count, FENCE_HEIGHT / 2, 0] }));
      }
      for (const y of RAIL_HEIGHTS) fenceParts.push(part.box([FENCE_END - GATEWAY_HALF - GATE_POST, RAIL[0], RAIL[1]], { at: [(inner + side * FENCE_END) / 2, y, FENCE_POST / 2 + RAIL[1] / 2] }));
    }
    r.body({ name: 'fence', at: [0, 0, FENCE_Z], fixed: true, color: WOOD, parts: fenceParts });
    // The gate posts; the hinge post carries the pins, on the hinge's leaning axis, the latch post a stop on the side
    // the gate shuts to.
    const postX = GATEWAY_HALF + GATE_POST / 2;
    const pinHeights = [GATE_FOOT + 0.1, TOP_RAIL[0] - 0.05];
    const pinMiddle = (pinHeights[0] + pinHeights[1]) / 2;
    const capital = part.box([GATE_POST + 0.02, 0.04, GATE_POST + 0.02], { at: [0, GATE_POST_HEIGHT + 0.02, 0] });
    const post = part.box([GATE_POST, GATE_POST_HEIGHT, GATE_POST], { at: [0, GATE_POST_HEIGHT / 2, 0] });
    const hingePost = r.body({
      name: 'hinge post', at: [variant.hinge * postX, 0, FENCE_Z], fixed: true, color: OAK, parts: [
        post, capital,
        ...pinHeights.flatMap((y) => {
          const reach = PIN_INSET + (y - pinMiddle) * trig.tan(LEAN);
          return [
            part.box([reach + 0.02, 0.03, 0.03], { at: [leafSign * (GATE_POST / 2 - 0.02 + (reach + 0.02) / 2), y, 0], color: IRON, visualOnly: true }),
            part.cylinder(0.012, 0.08, { at: [leafSign * (GATE_POST / 2 + reach), y + 0.04, 0], rot: [0, 0, (-leafSign * LEAN * 180) / Math.PI], color: IRON, visualOnly: true }),
          ];
        }),
      ],
    });
    const latchPost = r.body({
      name: 'latch post', at: [-variant.hinge * postX, 0, FENCE_Z], fixed: true, color: OAK, parts: [
        post, capital,
        // The stop the gate shuts against, on the side it shuts to.
        part.box([0.1, TOP_RAIL[1] - GATE_FOOT, 0.03], { at: [variant.hinge * (GATE_POST / 2 - 0.02), (GATE_FOOT + TOP_RAIL[1]) / 2, -opens * (STILE / 2 + 0.002 + 0.015)], color: IRON }),
        // The closing spring's eye, on the post's face toward the gate.
        part.box([0.05, 0.04, 0.04], { at: [variant.hinge * (GATE_POST / 2 + 0.02), SPRING_HEIGHT, 0], color: IRON, visualOnly: true }),
      ],
    });
    // The gate: a hanging stile on the pins, a shutting stile, a kick board along its foot, two bars, a top rail and a
    // brace, all high enough to lean on the robot's straight side, never its round foot.
    const across: [number, number] = [-STILE / 2, STILE / 2], barAcross: [number, number] = [-BAR / 2, BAR / 2];
    const kickAcross: [number, number] = [-BAR / 2 + 0.005, BAR / 2 - 0.005];
    const gateParts: PartDef[] = [
      leafBox({ along: [0, 0.09], up: [GATE_FOOT, TOP_RAIL[1] + 0.04], across, leafSign }),
      leafBox({ along: [LEAF - 0.08, LEAF], up: [GATE_FOOT, TOP_RAIL[1]], across, leafSign }),
      leafBox({ along: [0.09, LEAF - 0.08], up: KICK, across: kickAcross, leafSign }),
      ...[...BARS, TOP_RAIL].map((up) => leafBox({ along: [0.09, LEAF - 0.08], up, across: barAcross, leafSign })),
    ];
    // The brace, from the foot of the hanging stile up to the top of the shutting stile.
    const brace = { from: [0.09, KICK[1]], to: [LEAF - 0.08, TOP_RAIL[0]] };
    const braceRun = brace.to[0] - brace.from[0], braceRise = brace.to[1] - brace.from[1];
    gateParts.push(part.box([trig.hypot(braceRun, braceRise), 0.06, BAR - 0.006], {
      at: [leafSign * ((brace.from[0] + brace.to[0]) / 2 - LEAF), (brace.from[1] + brace.to[1]) / 2, 0],
      rot: [0, 0, (leafSign * trig.atan2(braceRise, braceRun) * 180) / Math.PI],
    }));
    // The iron straps from the pins, and the iron arm up from the top rail that the closing spring pulls on, drawn only.
    for (const y of pinHeights) gateParts.push(leafBox({ along: [-0.01, 0.5], up: [y - 0.015, y + 0.015], across: [-STILE / 2 - 0.004, STILE / 2 + 0.004], leafSign, options: { color: IRON, visualOnly: true } }));
    gateParts.push(leafBox({ along: [SPRING_REACH - 0.015, SPRING_REACH + 0.015], up: [TOP_RAIL[1], SPRING_HEIGHT + 0.03], across: [-0.015, 0.015], leafSign, options: { color: IRON, visualOnly: true } }));
    const gate = r.body({ name: 'gate', at: frame.onLeaf({ along: LEAF, up: 0, across: 0, turn: 0 }), mass: GATE_MASS, color: WOOD, parts: gateParts });
    r.hinge(hingePost, gate, {
      at: [frame.pin[0], pinMiddle, FENCE_Z], axis: frame.axis, friction: HINGE_FRICTION,
      limits: frame.openSign > 0 ? [0, OPEN] : [-OPEN, 0],
    });
    // The closing spring, slack with the gate shut. The gate and the latch post still meet (contacts), at its stop.
    const springFrom: Vec3 = [-variant.hinge * (GATEWAY_HALF + 0.02), SPRING_HEIGHT, FENCE_Z];
    const springTo = frame.onLeaf({ along: SPRING_REACH, up: SPRING_HEIGHT, across: 0, turn: 0 });
    r.spring(latchPost, gate, { anchorA: springFrom, anchorB: springTo, stiffness: SPRING_STIFFNESS, contacts: true });
    // The stop post it opens onto.
    const stopAt = frame.onLeaf({ along: STOP_REACH, up: STOP_HEIGHT / 2, across: opens * (STILE / 2 + STOP_POST / 2 + 0.012), turn: OPEN });
    r.body({
      name: 'gate stop', at: stopAt, rot: [0, (frame.openSign * OPEN * 180) / Math.PI, 0], fixed: true, color: STONE,
      parts: [part.box([STOP_POST, STOP_HEIGHT, STOP_POST]), part.box([STOP_POST + 0.02, 0.03, STOP_POST + 0.02], { at: [0, STOP_HEIGHT / 2 + 0.015, 0], color: OAK })],
    });
    // The run: the ramp down from a back board to its foot, and the trough on through the gateway to the cup; along it,
    // from the fence toward the cup (see runZ).
    const z = (along: number) => runZ({ variant, along });
    const slope = (along: number) => TROUGH_HEIGHT + ((RAMP_FOOT - along) / RAMP_LENGTH) * RAMP_RISE;
    const wall = (side: number, from: number, to: number, top: (along: number) => number) =>
      sideBoard({ variant, from, to, x: side * (TROUGH_HALF + TROUGH_WALL / 2), top, height: TROUGH_LIP, width: TROUGH_WALL });
    r.body({
      name: 'run', at: [0, 0, 0], fixed: true, color: RUN, parts: [
        block({ variant, from: RAMP_TOP, to: RAMP_FOOT, half: RUN_HALF, top: slope }),
        block({ variant, from: RAMP_FOOT, to: CUP[0], half: RUN_HALF, top: troughHeight }),
        ...[-1, 1].flatMap((side) => [wall(side, RAMP_TOP, RAMP_FOOT, slope), wall(side, RAMP_FOOT, CUP[0], troughHeight)]),
        part.box([2 * RUN_HALF, TROUGH_LIP + 0.1, 0.04], { at: [0, slope(RAMP_TOP) + (TROUGH_LIP + 0.1) / 2 - 0.02, z(RAMP_TOP - 0.02)], color: OAK }),
      ],
    });
    // The ball, resting on the slope near its top against the lever's arm.
    const ballAlong = RAMP_TOP + BALL_ON_SLOPE * trig.cos(SLOPE) + BALL_RADIUS * trig.sin(SLOPE);
    const ballAt: Vec3 = [0, slope(RAMP_TOP) - BALL_ON_SLOPE * trig.sin(SLOPE) + BALL_RADIUS * trig.cos(SLOPE), z(ballAlong)];
    const ball = r.ball({ name: 'ball', at: ballAt, radius: BALL_RADIUS, mass: BALL_MASS, color: PAINT });
    // The lever: an arm across the trough over its walls, on a post beside the ramp, its lower edge ARM_OVER above the
    // ball's middle and just in front of it; clicked, it swings up.
    const armY = ballAt[1] + ARM_OVER + ARM / 2;
    const armZ = z(ballAlong + Math.sqrt(BALL_RADIUS ** 2 - ARM_OVER ** 2) + 0.004 + ARM / 2);
    const pivotX = RUN_HALF + 0.1, armLength = pivotX + RUN_HALF + 0.08;
    const leverPost = r.body({
      name: 'lever post', at: [pivotX + 0.04, 0, armZ], fixed: true, color: OAK,
      parts: [part.box([0.06, armY + 0.06, 0.06], { at: [0, (armY + 0.06) / 2, 0] })],
    });
    const arm = r.body({
      name: 'lever', at: [pivotX - armLength / 2, armY, armZ], mass: 0.5, color: IRON,
      parts: [part.box([armLength, ARM, ARM]), part.box([0.06, 0.06, 0.06], { at: [armLength / 2 - 0.03, 0, 0] })],
    });
    r.hinge(leverPost, arm, {
      at: [pivotX, armY, armZ], axis: [0, 0, -1], stops: [0, deg(80)],
      handle: { name: 'lever', at: [-armLength / 2 + 0.04, 0.02, 0], normal: [0, 1, 0] },
    });
    // The cup: a pocket at the trough's end, its floor below the trough's, walled at the back and sides.
    const cupFloor = troughHeight(CUP[0]) - CUP_DROP, cupTop = troughHeight(CUP[0]) + TROUGH_LIP + 0.03;
    const cupMiddle = z((CUP[0] + CUP[1] + CUP_WALL) / 2), cupLength = CUP[1] + CUP_WALL - CUP[0];
    r.body({
      name: 'cup', at: [0, 0, 0], fixed: true, color: PAINT, restitution: 0, parts: [
        block({ variant, from: CUP[0], to: CUP[1], half: RUN_HALF, top: () => cupFloor }),
        part.box([2 * RUN_HALF + 2 * CUP_WALL, cupTop, CUP_WALL], { at: [0, cupTop / 2, z(CUP[1] + CUP_WALL / 2)] }),
        ...[-1, 1].map((side) => part.box([CUP_WALL, cupTop, cupLength], { at: [side * (RUN_HALF + CUP_WALL / 2), cupTop / 2, cupMiddle] })),
      ],
    });
    const pocket = r.zone({ at: [0, cupFloor + BALL_RADIUS, z((CUP[0] + CUP[1]) / 2)], size: [2 * RUN_HALF, 2 * BALL_RADIUS + 0.06, CUP[1] - CUP[0]] });
    r.goal(pocket.holds(ball));
  },
});
