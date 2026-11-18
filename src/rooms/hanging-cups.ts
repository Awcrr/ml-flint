//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lift wheel: lift a steel ball to the top of a wheel and into a cup in a glass case.
//
// A lift wheel turns in a glass cabinet against the back wall, worked by a crank outside the glass on a shaft from its
// hub, an eighth of a turn a click. Four brackets stand across its rim. On two opposite ones a shallow dish hangs from
// a pin and swings free: on one the pin is near the hub (the inner dish, built at half past four), on the other
// farther out (the outer dish, at half past ten). The other two, at half past one and half past seven, each have a
// square socket with a deep cup fixed in it, its mouth to the hub. A trough runs in through the glass from the front
// and rolls a ball set on its head into whatever cup stands at six o'clock. At the top, a trip bar reaches back from a
// rod hung from the cabinet's roof into the path of one dish's bottom: it catches that dish, so it leans on the bar at
// twelve o'clock and tips right over as the wheel turns on, pouring the way it was going. To one side of the trip a
// tray runs the ball down a glazed chute into the cup in the glass case. A ball spilled anywhere else falls into the
// pit under the wheel and rolls out under the glass to a bowl at its front.
//
// The crux is the choice of carrier. A cup fixed to the wheel turns with it, so it lies on its side a quarter turn up
// and pours its ball out towards the hub, however deep it is: a deep cup, the safe-looking carrier, drops the ball into
// the pit, and never carries it above the axle either way round (1.59 m at most, the axle at 1.65). Only a cup hanging
// free stays upright all the way to the top. The deep cups never meet the trip, which stands well inside their mouths
// (15 cm at the least). The first click either way brings a cup to six o'clock: a right click the inner dish, a left
// click a deep cup.
//
// Which dish, and which way round, is what changes. Each variant sets the trip at one dish's height and the tray on
// one side of it, and only that dish, crossing the top towards the tray, brings the ball there:
//     v0  trip at the inner dish, tray on the right   one right click brings it down, five right carry it over
//     v1  trip at the outer dish, tray on the left    three left clicks bring it down, five left carry it over
//     v2  trip at the outer dish, tray on the right   three left clicks bring it down, five right carry it over
// (A right click turns the wheel clockwise, its top running to the right.) The other dish passes the trip without
// touching it, the outer one 7 cm over the inner one's trip and the inner one 10 cm under the outer one's, and
// carries the ball round and down again. The right dish crossing the top away from the tray pours beyond the trip
// on the far side, into the pit, the ball's edge 4.5 cm or more clear of the tray's inner wall and moving away. So
// no variant's answer opens another or lies on the way to one, and of the eight ways (each cup, each way round) the
// inner dish clockwise opens only v0, the outer dish anticlockwise only v1, the outer dish clockwise only v2, and the
// rest none. A player tells the variants apart by looking up at the trip (which dish's bottom it reaches) and the
// tray (which side of the rod it lies), or by trying: crank a dish over the top, even empty, and watch whether the
// trip catches it and which way it tips.
//
// The glass is there because the core's put (Player.drop) looks for a spot up to 10 cm round the crosshair, from 6 cm
// over it to 15 cm under, whatever stands between: with the tray, the chute and the case open to the room, the ball
// would go in through the case's glass onto its funnel floor, through the chute's front glass onto its floor, or onto
// the tray by aiming at its underside, its front glass or the rod beside it, two actions in any variant. In the cabinet
// the crosshair reaches nothing within 10 cm of them: the front stands almost 12 cm out from the tray and the chute,
// and 12 cm from the case in an alcove round it. Every cup is on the wheel from the start, since a dish that could be
// taken from its pin could be lifted off as it crossed over the tray, dropping the ball there from either pin and
// either way round; so the carrier is chosen by which cup is brought to six o'clock. What stays in reach is the crank,
// the trough's head, the bowl, and, through the hole the trough runs in by, the bottom of the wheel, where a ball put
// down goes into a cup as from the trough. A ball put down through the glass at the cabinet's foot lands on a wall's
// top, the pit's front wall or the deck under the case, all sloping into the pit, and rolls out to the bowl.
//
// The tray lies under the dishes' path at the top, above eye height, and the chute and the case are glazed, so the
// ball only gets there from a dish. The wheel is built turned an eighth, so no cup stands over the tray, and the
// dishes are opposite, so the one at six o'clock weighs on neither side while the other crosses the top (on
// neighbouring brackets, one hanging at nine o'clock would hurry the wheel one way and throw that pour half as fast
// again); the deep cups, opposite too, weigh on neither side either. The motor's torque and the wheel's damping cap its
// speed at about 25 degrees a second, so however the clicks come, singly, quickly or in bursts, a pour crosses the
// tray's height 9 to 11 cm past the trip from the inner dish and 10 to 15 cm from the outer, the ball's centre 7.7 cm
// or more inside the tray's walls (at 40 degrees a second the outer dish's pours range out to 22 cm). The tray runs
// from under the trip 24 cm out to its side, no farther, where the inner dish going on down clears its walls by 3.6 cm.
// The dishes are damped too, and the trough's end stands 8 cm over the inner dish's rim at six o'clock, clear of its
// swing, and far enough forward that the ball lands in the middle of either dish, 12 cm down into the inner and 26 cm
// into the outer, rather than on the outer one's low back wall.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const A = 1.65; // the axle's height
const ZW = -2.62; // the wheel's plane: rim, spokes, hub
const ZC = -2.3; // the cups' plane
const RIM = 0.8;
const PIN_IN = 0.5, PIN_OUT = 0.64; // the two pins' radii, near the hub and farther out
const FOOT = 0.84; // where a deep cup's foot sits in its socket, out from the axle
const R = 0.04; // the ball
const TURN0 = 45; // the wheel is built turned an eighth, its brackets on the diagonals
// The four brackets, as built, from six o'clock round to the right: half past four, half past one, half past ten
// and half past seven. A dish hangs from a pin near the hub on the first and from one farther out on the third,
// opposite, so one hangs at six o'clock while the other crosses the top and neither's weight hurries the wheel
// there. The other two, opposite each other too, each have a socket with a deep cup fixed in it.
const DISHES = [
  { name: 'inner dish', bracket: 0, pin: PIN_IN, toSix: -1 },
  { name: 'outer dish', bracket: 2, pin: PIN_OUT, toSix: 3 },
];
const DEEP_CUPS = [
  { name: 'deep cup', bracket: 1 },
  { name: 'second deep cup', bracket: 3 },
];
const bracketAngle = (k: number) => k * 90 + TURN0;
// The wheel weighs 12 kg with its deep cups, which weld onto it.
const DEEP_MASS = 0.5, WHEEL_MASS = 12 - DEEP_CUPS.length * DEEP_MASS;

// A dish hung from a hook. Its origin is the hook, on the pin; the dish hangs below and in front.
const DY = -0.2; // the dish's underside, below the hook
const DZ = 0.11; // the dish's centre, in front of the hook
const DW = 0.15, DD = 0.18; // the dish across (x) and front to back (z)
const SIDE = 0.035; // the side walls' height over the underside
// The deep cup: a flared octagonal cup on a square foot. Its origin is the foot's centre.
const DEEP_H = 0.19; // foot centre to rim

// The trip, the tray under it and the chute to the case.
/** The trip bar's top, for the pin it catches: 6 cm over the bottom of a dish hanging there at the top, 5 cm deep. */
const tripTop = (pin: number) => A + pin + DY + 0.06;
const TRAY_OUT = 0.24; // the tray runs from under the trip to this far out on its side
const CASE_X = 1.4, CASE_Z = ZC + 0.2, CASE_FLOOR = 1.25, CASE_IN = 0.36, CASE_H = 0.33;

// The feed trough, from its head at the front down to its end over the cups' plane.
const T_END = ZC + 0.08, T_HEAD = ZC + 0.65, T_SLOPE = 0.025;
const T_LOW = A - PIN_IN + DY + SIDE + 0.1; // its floor's top at the end, 10 cm over the inner dish's rim at six o'clock
const troughY = (z: number) => T_LOW + (z - T_END) * T_SLOPE;

// The cabinet: glass from the back wall out to the pit's front wall, from the floor up to a glass roof, across from
// the left of the pit to the right of the case, with an alcove out in front of the case. Only the trough's head and
// the crank stand outside it.
const KX0 = -1.16, KX1 = 1.76, KZ = -1.92, KTOP = 2.81, PANE = 0.01;
const KXA = 1.1, KZA = -1.8; // the alcove: from here to the right, the front stands out here

const BENCH: Vec3 = [-1.75, 0.76, -1.75];

const deg = (d: number) => (d * Math.PI) / 180;

type Side = -1 | 1; // left, right
interface Variant {
  /** The pin whose dish the trip catches at the top: the trip stands at that dish's height. */
  pin: typeof PIN_IN | typeof PIN_OUT;
  /** The side of the trip the tray lies on. */
  tray: Side;
}
const VARIANTS: Variant[] = [
  { pin: PIN_IN, tray: 1 },
  { pin: PIN_OUT, tray: -1 },
  { pin: PIN_OUT, tray: 1 },
];

const radial = (a: number, r: number): [number, number] => [r * trig.sin(deg(a)), -r * trig.cos(deg(a))];

/** A box between two corners. */
function slab(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { color?: string; visualOnly?: boolean; clear?: boolean } = {}): PartDef {
  return part.box([x1 - x0, y1 - y0, z1 - z0], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });
}

/** A slab whose top is the plane y(x, z), `t` thick, over the rectangle [x0, x1] x [z0, z1]. */
function plane(x0: number, x1: number, z0: number, z1: number, y: (x: number, z: number) => number, t: number, o: { color?: string; clear?: boolean } = {}): PartDef {
  const pts: Vec3[] = [];
  for (const x of [x0, x1]) for (const z of [z0, z1]) pts.push([x, y(x, z), z], [x, y(x, z) - t, z]);
  return part.hull(pts, o);
}

export default defineRoom<Variant>({
  id: 'hanging-cups',
  number: 85,
  title: 'Lift wheel',
  group: 'Rolling balls',
  abilities: [],
  goal: 'Get the steel ball into the cup in the glass case.',
  notes: 'The crank turns the lift wheel. The dishes hang from pins and swing free; the deep cups stand in sockets and are fixed to the wheel. The trough rolls a ball into the cup at the bottom of the wheel.',
  palette: 'sherbet',
  size: [7, 3, 6],
  spawn: { at: [0.85, 0.05], look: [-0.05, 1.3, -2.4] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    // Clicks bring the trip's dish down to six o'clock (one right for the one at half past four, three left for the
    // one at half past ten), the trough rolls the ball into it, and five clicks carry it up the side away from the
    // tray and over the top towards it. A right click turns the wheel clockwise, its top running to the right.
    const dish = DISHES.find((d) => d.pin === v.pin)!;
    return [
      { click: 'crank', times: dish.toSix },
      { take: 'steel ball' },
      { put: 'steel ball', at: [0, troughY(ZC + 0.5), ZC + 0.5] },
      { click: 'crank', times: -5 * v.tray },
    ];
  },
  build(r, v) {
    const IRON = '#6b6470', WOOD = '#c99e78', DARK = '#5a4a48';

    // The axle: a bearing on the back wall and a shaft out to the hub.
    const axle = r.body({
      name: 'axle', at: [0, A, -2.9], fixed: true, color: IRON,
      parts: [
        part.box([0.3, 0.3, 0.2]),
        part.cylinder(0.045, 0.27, { at: [0, 0, 0.235], rot: [90, 0, 0] }),
      ],
    });

    // The wheel: rim, spokes, hub, and four brackets across the rim, two with a pin and two with a socket.
    const wheelParts: PartDef[] = [];
    for (let k = 0; k < 20; k++) {
      const a = k * 18;
      const [x, y] = radial(a, RIM);
      wheelParts.push(part.box([0.262, 0.05, 0.06], { at: [x, y, 0], rot: [0, 0, a] }));
    }
    for (let k = 0; k < 8; k++) {
      const a = k * 45;
      const [x, y] = radial(a, 0.45);
      wheelParts.push(part.box([0.03, 0.7, 0.035], { at: [x, y, 0], rot: [0, 0, a] }));
    }
    wheelParts.push(part.cylinder(0.11, 0.14, { at: [0, 0, 0.02], rot: [90, 0, 0] }));
    const zc = ZC - ZW; // the cups' plane, in the wheel's frame
    for (let k = 0; k < 4; k++) {
      const a = k * 90;
      const [bx, by] = radial(a, 0.665);
      wheelParts.push(part.box([0.085, 0.47, 0.035], { at: [bx, by, 0.05], rot: [0, 0, a] }));
      const dish = DISHES.find((d) => d.bracket === k);
      if (dish) {
        // The pin, out of the bracket into the cups' plane, with a head.
        const [px, py] = radial(a, dish.pin);
        wheelParts.push(part.cylinder(0.014, zc - 0.09 - 0.065, { at: [px, py, (zc - 0.09 + 0.065) / 2], rot: [90, 0, 0], color: DARK, visualOnly: true }));
        wheelParts.push(part.cylinder(0.026, 0.012, { at: [px, py, zc - 0.09], rot: [90, 0, 0], color: DARK, visualOnly: true }));
        continue;
      }
      // The socket: an arm out of the bracket's outer end, and a square collar round the foot.
      const [ax, ay] = radial(a, FOOT + 0.045);
      wheelParts.push(part.box([0.06, 0.02, zc + 0.04 - 0.065], { at: [ax, ay, (zc + 0.04 + 0.065) / 2], rot: [0, 0, a], color: DARK, visualOnly: true }));
      const [cx, cy] = radial(a, FOOT + 0.005);
      for (const s of [-1, 1]) {
        const off = s * 0.043;
        wheelParts.push(part.box([0.012, 0.035, 0.098], { at: [cx + off * trig.cos(deg(a)), cy + off * trig.sin(deg(a)), zc], rot: [0, 0, a], color: DARK, visualOnly: true }));
        wheelParts.push(part.box([0.098, 0.035, 0.012], { at: [cx, cy, zc + s * 0.043], rot: [0, 0, a], color: DARK, visualOnly: true }));
      }
    }
    // The crank stands outside the cabinet, on a shaft out from the hub through a gland in the glass.
    const crankZ = KZ + PANE + 0.012 - ZW;
    wheelParts.push(part.cylinder(0.012, crankZ - 0.09, { at: [0, 0, (crankZ + 0.09) / 2], rot: [90, 0, 0], color: DARK, visualOnly: true }));
    // The motor's torque cap against the wheel's damping sets its top speed: about 25 degrees a second, however
    // fast the clicks come.
    const wheel = r.body({ name: 'wheel', at: [0, A, ZW], rot: [0, 0, TURN0], mass: WHEEL_MASS, role: 'worked', angularDamping: 20, parts: wheelParts });
    r.hinge(axle, wheel, {
      at: [0, A, ZW], axis: [0, 0, 1], stops: Array.from({ length: 81 }, (_, i) => (i - 40) * deg(45)), start: 40,
      stiffness: 800, damping: 500, maxForce: 40,
      handle: { name: 'crank', at: [0, 0, crankZ], normal: [0, 0, 1] },
    });

    // The dishes, each hanging from its pin: a dish whose floor falls a little to the back, so the ball rides against
    // its tall back wall, clear of the trip, and a hanger up the back to a hook. Low side walls, so it pours once
    // tipped past 60 degrees; damped, so it hardly swings.
    const tilt = trig.tan(deg(4)) * DD / 2;
    const bz = DZ - DD / 2 + 0.006; // the back wall
    for (const d of DISHES) {
      const [px, py] = radial(bracketAngle(d.bracket), d.pin);
      const hook: Vec3 = [px, A + py, ZC - 0.11];
      const dish = r.body({
        name: d.name, at: hook, mass: 0.6, color: 1, friction: 0.5, linearDamping: 4, angularDamping: 6,
        parts: [
          part.hull([
            ...[-1, 1].flatMap((s): Vec3[] => [[s * DW / 2, DY, DZ - DD / 2], [s * DW / 2, DY, DZ + DD / 2], [s * DW / 2, DY + 0.02 - tilt, DZ - DD / 2], [s * DW / 2, DY + 0.02 + tilt, DZ + DD / 2]]),
          ]),
          ...[-1, 1].map((s) => part.box([0.012, SIDE, DD], { at: [s * (DW / 2 - 0.006), DY + SIDE / 2, DZ] })),
          part.box([DW, SIDE, 0.012], { at: [0, DY + SIDE / 2, DZ + DD / 2 - 0.006] }),
          part.box([DW, 0.075, 0.012], { at: [0, DY + 0.0375, bz] }),
          part.box([0.028, -DY - 0.075 + 0.02, 0.012], { at: [0, (DY + 0.075 + 0.02) / 2, bz] }),
          part.box([0.028, 0.012, bz + 0.03], { at: [0, 0.02, (bz - 0.03) / 2], color: DARK, visualOnly: true }),
          part.box([0.028, 0.03, 0.01], { at: [0, 0.005, -0.03], color: DARK, visualOnly: true }),
        ],
      });
      // Free on its pin, as a dish hung on a pin by hand would be.
      r.hinge(wheel, dish, { at: hook, axis: [0, 0, 1], friction: 0.05 });
    }

    // The deep cups, each fixed in its socket, its mouth to the hub: a square foot, a round base and eight staves
    // flaring out.
    const staves: PartDef[] = [];
    for (let k = 0; k < 8; k++) {
      const b = k * 45;
      const rho = 0.066, y = 0.04 + (DEEP_H - 0.04) / 2;
      staves.push(part.box([0.012, DEEP_H - 0.04, 0.058], { at: [rho * trig.cos(deg(b)), y, -rho * trig.sin(deg(b))], rot: [0, b, -8] }));
    }
    for (const c of DEEP_CUPS) {
      const [fx, fy] = radial(bracketAngle(c.bracket), FOOT);
      const deep = r.body({
        name: c.name, at: [fx, A + fy, ZC], rot: [0, 0, bracketAngle(c.bracket)], mass: DEEP_MASS, color: 2, friction: 0.5,
        parts: [
          part.box([0.07, 0.04, 0.07], { color: DARK }),
          part.cylinder(0.062, 0.02, { at: [0, 0.03, 0] }),
          ...staves,
        ],
      });
      r.weld(wheel, deep);
    }

    // The ball, in a little frame on the bench.
    const ball = r.ball({ name: 'steel ball', at: [BENCH[0] + 0.42, BENCH[1] + R + 0.004, BENCH[2]], radius: R, mass: 0.6, carry: true, color: '#8a8f99', linearDamping: 0.3, angularDamping: 0.3, restitution: 0.05 });

    // The bench.
    r.body({
      name: 'bench', at: BENCH, fixed: true, color: WOOD,
      parts: [
        part.box([1.1, 0.04, 0.5], { at: [0, -0.02, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => part.box([0.05, BENCH[1] - 0.04, 0.05], { at: [sx * 0.5, -(BENCH[1] - 0.04) / 2 - 0.04, sz * 0.2] })),
        // A little square frame the ball sits in.
        ...[-1, 1].map((s) => part.box([0.084, 0.012, 0.012], { at: [0.42, 0.006, s * 0.036], color: DARK })),
        ...[-1, 1].map((s) => part.box([0.012, 0.012, 0.06], { at: [0.42 + s * 0.036, 0.006, 0], color: DARK })),
      ],
    });

    // The feed trough: from the front down to just over the cup at six o'clock.
    r.body({
      name: 'trough', at: [0, 0, 0], fixed: true, color: WOOD, friction: 0.4,
      parts: [
        plane(-0.05, 0.05, T_END, T_HEAD, (_x, z) => troughY(z), 0.02),
        ...[-1, 1].map((s) => plane(s > 0 ? 0.05 : -0.064, s > 0 ? 0.064 : -0.05, T_END, T_HEAD, (_x, z) => troughY(z) + 0.035, 0.055)),
        slab(-0.064, 0.064, troughY(T_HEAD) - 0.02, troughY(T_HEAD) + 0.04, T_HEAD, T_HEAD + 0.014),
        slab(-0.03, 0.03, 0, troughY(T_HEAD) - 0.02, T_HEAD - 0.08, T_HEAD - 0.02),
      ],
    });

    // The pit under the wheel: a basin whose floor falls to its front left corner, out through a gap to a bowl. Its
    // walls' tops slope down into it, its front wall reaches out to the glass, and a deck under the case slopes down
    // to it, so a ball set down anywhere in the cabinet's foot rolls into the pit and out to the bowl.
    const px0 = -1.05, px1 = 1.05, pz0 = -2.95, pz1 = -2.0, pTop = 0.42;
    const py = (x: number, z: number) => 0.2 + (x - px0) * 0.04 + (pz1 - z) * 0.06;
    r.body({
      name: 'pit', at: [0, 0, 0], fixed: true, color: '#d9b3a8', friction: 0.4,
      parts: [
        plane(px0, px1, pz0, pz1, py, 0.04, { color: '#c99c91' }),
        plane(px0 - 0.04, px0, pz0, pz1 + 0.04, (x) => pTop + (px0 - x) * 0.75, pTop + 0.03),
        plane(px1, px1 + 0.04, pz0, pz1 + 0.04, (x) => pTop + (x - px1) * 0.5, pTop + 0.02),
        plane(px0, px1, pz0 - 0.04, pz0, (_x, z) => pTop + (pz0 - z) * 0.75, pTop + 0.03),
        plane(px0 + 0.14, px1 + 0.04, pz1, KZ, (_x, z) => pTop + (z - pz1) * 0.5, pTop + 0.04),
        plane(KXA, KX1 - PANE, pz0 - 0.04, KZA, (x, z) => pTop + 0.02 + (x - KXA) * 0.1 + (z - pz0) * 0.05, pTop + 0.15),
        // The bowl the ball rolls out to.
        plane(px0, px0 + 0.14, pz1, pz1 + 0.2, (_x, z) => py(px0, pz1) - (z - pz1) * 0.06, 0.03),
        plane(px0 - 0.04, px0, pz1, pz1 + 0.24, (x) => 0.3 + (px0 - x) * 0.75, 0.33),
        plane(px0 + 0.14, px0 + 0.18, pz1, pz1 + 0.24, (x) => 0.3 + (x - px0 - 0.14) * 0.75, 0.33),
        slab(px0 - 0.04, px0 + 0.18, 0, 0.3, pz1 + 0.2, pz1 + 0.24),
      ],
    });

    // The trip, the tray and the chute: all hung from the cabinet's roof in front of the wheel.
    // The tray lies under the dishes' path where it crosses the top, from under the trip out to the variant's side
    // (its walls 3.6 cm at least under the inner dish going by), its floor falling to the front right and out into
    // the chute, which runs in front of the dishes' path to the case.
    const tx0 = v.tray > 0 ? 0.012 : -TRAY_OUT + 0.012, tx1 = v.tray > 0 ? TRAY_OUT - 0.012 : -0.012, tz0 = ZC - 0.1, tz1 = ZC + 0.26, cz0 = ZC + 0.14, WALL = 0.03;
    const trayY = (x: number, z: number) => A + 0.09 - (x - tx0) * 0.06 - (z - tz0) * 0.1;
    const chuteX1 = CASE_X - CASE_IN / 2;
    const CH = 0.1; // the chute's walls, and the glass over them
    const y0 = trayY(tx1, tz1), y1 = CASE_FLOOR + CASE_H - CH - 0.008;
    const chuteY = (x: number) => y0 - ((x - tx1) / (chuteX1 - tx1)) * (y0 - y1);
    const glass = { clear: true };
    r.body({
      name: 'chute', at: [0, 0, 0], fixed: true, color: '#e8b0a0', friction: 0.3,
      parts: [
        // The tray: a floor falling to its front right corner, walled on three sides.
        plane(tx0, tx1, tz0, tz1, trayY, 0.02),
        plane(tx0 - 0.012, tx0, tz0 - 0.012, tz1 + 0.012, (_x, z) => trayY(tx0, z) + WALL, WALL + 0.02),
        plane(tx0, tx1 + 0.012, tz0 - 0.012, tz0, (x) => trayY(x, tz0) + WALL, WALL + 0.02),
        plane(tx0, tx1, tz1, tz1 + 0.012, (x) => trayY(x, tz1) + CH, CH + 0.02, glass),
        plane(tx1, tx1 + 0.012, tz0, cz0, (_x, z) => trayY(tx1, z) + WALL, WALL + 0.02),
        // The chute along to the case, glazed over.
        plane(tx1, chuteX1 + 0.02, cz0, tz1, (x) => chuteY(x), 0.02),
        plane(tx1, chuteX1, cz0 - 0.012, cz0, (x) => chuteY(x) + CH, CH + 0.02, { color: '#c98f80' }),
        plane(tx1, chuteX1, tz1, tz1 + 0.012, (x) => chuteY(x) + CH, CH + 0.02, glass),
        plane(tx1, chuteX1, cz0 - 0.012, tz1 + 0.012, (x) => chuteY(x) + CH + 0.008, 0.008, glass),
        // A rod from the roof, holding the tray at its inner corner, and the trip: a bar reaching back from the rod
        // into the path of a hanging dish's bottom.
        slab(-0.012, 0.012, trayY(v.tray > 0 ? tx0 : tx1, tz1) + CH - 0.01, KTOP - PANE, tz1 + 0.012, tz1 + 0.036, { color: IRON }),
        slab(-0.012, 0.012, tripTop(v.pin) - 0.05, tripTop(v.pin), ZC + 0.035, tz1 + 0.036, { color: IRON }),
      ],
    });

    // The glass case on its stand, the chute coming in through its left side, and the cup in it.
    const cx0 = CASE_X - CASE_IN / 2, cx1 = CASE_X + CASE_IN / 2, cz = CASE_Z, ch = CASE_IN / 2;
    r.body({
      name: 'case', at: [0, 0, 0], fixed: true, color: '#e9c7bc', friction: 0.4,
      parts: [
        slab(cx0 - 0.03, cx1 + 0.03, CASE_FLOOR - 0.04, CASE_FLOOR, cz - ch - 0.03, cz + ch + 0.03),
        slab(CASE_X - 0.05, CASE_X + 0.05, 0, CASE_FLOOR - 0.04, cz - 0.05, cz + 0.05),
        slab(CASE_X - 0.2, CASE_X + 0.2, 0, 0.03, cz - 0.2, cz + 0.2),
        // A funnel floor, falling from the glass to the cup's rim.
        ...[[-1, 0], [1, 0], [0, -1], [0, 1]].map(([sx, sz]) => {
          const pts: Vec3[] = [];
          const ring = (h: number, y: number): [number, number, number][] =>
            sx ? [[sx * h, y, -h], [sx * h, y, h]] : [[-h, y, sz * h], [h, y, sz * h]];
          for (const [x, y, z] of [...ring(ch, CASE_FLOOR + 0.065), ...ring(0.075, CASE_FLOOR + 0.04)]) {
            pts.push([CASE_X + x, y, cz + z], [CASE_X + x, CASE_FLOOR, cz + z]);
          }
          return part.hull(pts);
        }),
        // The cup, sunk in the funnel.
        ...[-1, 1].flatMap((s) => [
          slab(CASE_X - 0.075, CASE_X + 0.075, CASE_FLOOR, CASE_FLOOR + 0.042, cz + s * 0.0675 - 0.0075, cz + s * 0.0675 + 0.0075, { color: '#4fa8b8' }),
          slab(CASE_X + s * 0.0675 - 0.0075, CASE_X + s * 0.0675 + 0.0075, CASE_FLOOR, CASE_FLOOR + 0.042, cz - 0.06, cz + 0.06, { color: '#4fa8b8' }),
        ]),
        slab(CASE_X - 0.06, CASE_X + 0.06, CASE_FLOOR, CASE_FLOOR + 0.004, cz - 0.06, cz + 0.06, { color: '#3d8a98' }),
        // Glass: three sides, the left side round the chute, and a lid.
        slab(cx1, cx1 + 0.01, CASE_FLOOR, CASE_FLOOR + CASE_H, cz - ch, cz + ch, glass),
        slab(cx0, cx1, CASE_FLOOR, CASE_FLOOR + CASE_H, cz - ch - 0.01, cz - ch, glass),
        slab(cx0, cx1, CASE_FLOOR, CASE_FLOOR + CASE_H, cz + ch, cz + ch + 0.01, glass),
        slab(cx0 - 0.01, cx0, CASE_FLOOR, chuteY(cx0) - 0.02, cz - ch, cz + ch, glass),
        slab(cx0 - 0.01, cx0, CASE_FLOOR, CASE_FLOOR + CASE_H, cz - ch, cz0 - 0.012, glass),
        slab(cx0 - 0.01, cx0, CASE_FLOOR, CASE_FLOOR + CASE_H, tz1 + 0.012, cz + ch, glass),
        slab(cx0 - 0.01, cx1 + 0.01, CASE_FLOOR + CASE_H, CASE_FLOOR + CASE_H + 0.01, cz - ch - 0.01, cz + ch + 0.01, glass),
      ],
    });

    const cup = r.zone({ name: 'case cup', at: [CASE_X, CASE_FLOOR + 0.07, cz], size: [0.12, 0.1, 0.12], look: 'none' });
    r.goal(cup.holds(ball));

    // The cabinet: a glass front against the pit's front wall, standing out in an alcove round the case, glass sides
    // and a glass roof, back to the wall. The front has a hole the trough runs in through, just big enough for the
    // ball, and stands clear of the bowl so the ball rolls out under it; a gland round the crank's shaft.
    const holeX = 0.064, holeY0 = troughY(KZ) - 0.02, holeY1 = troughY(KZ + PANE) + 2 * R + 0.01;
    const bowlX0 = px0 - 0.04, bowlX1 = px0 + 0.18, bowlTop = 0.33;
    r.body({
      name: 'cabinet', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [
        slab(KX0, bowlX0, 0, KTOP, KZ, KZ + PANE, glass),
        slab(bowlX0, bowlX1, bowlTop, KTOP, KZ, KZ + PANE, glass),
        slab(bowlX1, -holeX, 0, KTOP, KZ, KZ + PANE, glass),
        slab(-holeX, holeX, 0, holeY0, KZ, KZ + PANE, glass),
        slab(-holeX, holeX, holeY1, KTOP, KZ, KZ + PANE, glass),
        slab(holeX, KXA, 0, KTOP, KZ, KZ + PANE, glass),
        slab(KXA - PANE, KXA, 0, KTOP, KZ + PANE, KZA, glass),
        slab(KXA - PANE, KX1, 0, KTOP, KZA, KZA + PANE, glass),
        slab(KX0, KX0 + PANE, 0, KTOP, -3, KZ, glass),
        slab(KX1 - PANE, KX1, 0, KTOP, -3, KZA, glass),
        slab(KX0, KXA - PANE, KTOP - PANE, KTOP, -3, KZ + PANE, glass),
        slab(KXA - PANE, KX1, KTOP - PANE, KTOP, -3, KZA + PANE, glass),
        part.cylinder(0.03, PANE + 0.006, { at: [0, A, KZ + PANE / 2], rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ],
    });
  },
});
