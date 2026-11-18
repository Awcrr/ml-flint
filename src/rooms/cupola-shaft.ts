//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cupola shaft: a barn's drive turned round a corner by a pair of bevel gears.
//
// On a boarded panel on the barn's back wall a sloping iron shaft runs from a crank to a corner at eye height, where an
// upright shaft rises to a drum and on up through a hatch in the ceiling into the cupola. Each shaft stops 19.8 cm
// short of the corner in a bare square end, and a timber hanger behind them, an arm along each, draws their two lines
// meeting there. The drum (5 cm) winds a cord over a pulley at the head of a mast to a 1.5 kg lantern standing on a
// bracket at the mast's foot; its outline is 1.5 m up, at the top. On a bench to the left six brass bevel gears stand
// point up on pegs, in two rows of three: two pointed ones (cones of 30 degrees), two mitre gears (45) and two flat
// ones (60). All six are cut to meet at one point, 22 cm along the cone from the point to the back of the teeth, and
// each stands on a hub as long as it needs (7 mm under a pointed gear, 4.2 cm under a mitre, 8.8 cm under a flat one)
// so that, on either square end, its point is at the corner. A gear goes onto a square end only turned point first at
// the corner: over, point down, onto the upright shaft, and tipped to the slope onto the sloping one.
//
// The crux: a bevel gear's teeth are cut on a cone whose point lies where the
// shafts cross, and a pair meshes only when its two cone angles add up to the angle between the shafts, the two cones
// rolling on each other along one line and filling the corner between them. So at 60 degrees the pointed pair, at 105 a
// mitre and a flat gear, at 120 the flat pair. The mitres, equal and at 45, serve only a right angle, which no variant
// has.
//
// The trap is the mitre pair, the gears everyone pictures turning a drive round a corner, and cranking. At 60 degrees
// the second mitre will not go on: its cone would run 30 degrees into the first's, and its copy shows red. At 105 and
// 120 both go on and stand apart, a wedge of 15 or 30 degrees between them (about 4 cm clear between their teeth's
// backs at 15), and the crank turns the sloping shaft alone. Every wrong pair shows one of those two: too much cone for
// the corner and the second gear will not go on (a flat gear will not go on at all at 60, its cone alone filling the
// corner up to the other shaft's end), too little and the two stand apart. That is where the insight lands: the corner
// wants cones that fill it. No wrong pair turns anything, since the nearest wrong sum is 15 degrees off, five times the
// core's slack of 3. The distractor is the flat pair, the biggest gears, which serves only the widest corner.
//
// Variants: the corner, set by the sloping shaft's pitch; its crank stands where it ends, 85 cm from the corner.
//   v0  60 degrees, the shaft rising 30 degrees from the corner to its crank (at 1.93 m): the pointed pair, 38 clicks
//   v1  105 degrees, the shaft falling 15 degrees to its crank (1.28 m): a mitre and a flat gear, either on either
//       shaft; with the flat gear on the sloping shaft a click hoists 4.8 cm (31 clicks), with the mitre there 3.2 (46)
//   v2  120 degrees, the shaft falling 30 degrees (1.08 m): the flat pair, 38 clicks
// Each answer: the two gears onto the two square ends, and the crank wound, an eighth of a turn and 3.9 cm of cord a
// click at one to one (eight Shift clicks or so); five actions in the solution. A player tells the variants apart by
// looking, the shaft and the hanger's arm rising to the crank in v0 and falling to it, half as steeply in v1 as in v2,
// and by trying, cheaply: a pair that goes on and stands apart has too little cone for the corner, one whose second
// gear will not go on too much. No answer opens another, as each pair's cones add up to its own corner only: v0's
// pointed pair stands 45 and 60 degrees apart in v1 and v2; v1's mitre and flat gear will not both go on at 60 and
// stand 15 apart at 120; v2's second flat gear will not go on at 105, and the first not at all at 60. None lies on
// another's way: nothing turns until a right pair is on, and a gear taken off lets the lantern back down.
//
// Why it is built so:
// - The corner is set by the sloping shaft alone; the upright shaft and the hoist are the same in every variant. With
//   the upright shaft rising from the corner, a corner of 60 degrees needs the sloping shaft to rise away from it, so
//   v0's crank is high and v1's and v2's low; a roof setting all three would run v0's shaft down to the corner. The
//   timber hanger draws the corner instead of a roof. The corner stands at 1.5 m, near eye height, so the gears on it
//   are seen side on and the wedge between a pair that stands apart shows.
// - The goal is the lantern at the top of its mast rather than the cupola's: the cupola is up through the hatch, out of
//   the room.
// - The gears go down only into seats (`seatsOnly`): six pegs on the bench, and the two square ends. Nothing lies
//   loose, so nothing loose can wedge between the shafts or be nudged, and a put the cones refuse is refused, not set
//   down by the corner.
// - Inside each gear's teeth, which are only drawn, a solid frustum stands 2 degrees inside its pitch cone. Two gears
//   that mesh never touch (4 degrees apart: 8 mm at the teeth's inner ends, 15 at their backs); two whose cones would
//   overlap by 15 degrees or more cross by 11, and the second put is refused. The square ends stand 7 mm behind a
//   pointed gear's back, so at 60 degrees a flat gear's solid, reaching 58 degrees round from its own shaft, runs a
//   centimetre into the other shaft's end.
// - The crank wraps, round and round either way, so however long the wrong pairs are cranked it never reaches the end
//   of its travel; cranked back, it pays the cord out slack.
// - The haul is 1.5 m at 3.9 cm a click.
//
// How it is built:
// - The core meshes bevel gears where they sit (gearing.ts): a gear welded onto a shaft by its seat finds the shaft's
//   hinge through the weld, and two mesh when their points are within 6% of the slant of each other and their cone
//   angles add up to the angle between their axes within 3 degrees. The room judges no pair itself.
// - Both hinges' axes point at the corner, so in every variant the upright shaft turns the other way to the crank, at
//   the inverse ratio of the gears' radii, and a left click hoists.
// - The upright shaft is a passive hinge. Meshed, its motor follows the crank (stiffness 800, damping 80); unmeshed, it
//   runs free with a friction of 0.05, so a gear taken off lets the lantern down at once: no lift is kept without a
//   right pair on.
// - The lantern runs on a slide up the mast to 2 cm above its outline, so wound on past the top it stays in it.
// - The upright shaft's motor turns the drum with at most 4 N m (DRUM_TORQUE), about five times what the lantern
//   needs, so wound on past the top the cord holds the lantern up against the end of its slide with at most 80 N. A
//   hinge's usual 200 N m would pull 4,000 N there, 270 times the lantern's weight, and the engine does not hold so
//   light a body still against its stop under so hard a pull: two clicks or more past the top, the lantern jumps off
//   the end of its slide and back, 4 to 5 cm at up to 2.9 m/s, the room never comes to rest, and the lantern is in its
//   outline only 50 to 82% of the time. Wound at paces from a click every five frames to settled clicks, up to twelve
//   past the top, some windings in each variant then never hold the goal for the second it needs within 20 s.
//   Capped, every one of them registers and the lantern comes to rest.

import { defineRoom, part, type Builder, type BodyRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const radians = (degrees: number) => (degrees * Math.PI) / 180;

// --- The room: a barn, the machine along the back wall on a boarded panel.
const ROOM_W = 5, ROOM_H = 3.4, ROOM_D = 5;
const BACK_Z = -ROOM_D / 2;

// --- The corner where the two shafts' lines meet, near eye height.
const CORNER: Vec3 = [0.15, 1.5, -1.9];
const SLOPING_LENGTH = 0.85; // the sloping shaft, from the corner to its crank
const SHAFT_RADIUS = 0.024, SQUARE_END = 0.05; // the shafts' radius, and the side of their square ends

// --- The six gears: all cut to meet at one point, the same slant from the point to their back pitch circle.
const SLANT = 0.22, FACE = 0.1; // along the cone: from the point to the back of the teeth, and the teeth's length
const SOLID_INSIDE = 2; // degrees: the solid inside each gear's teeth stands this far inside its pitch cone
const TOOTH_SPACING = 0.036; // round the back pitch circle
interface GearKind { name: string; cone: number }
const KINDS: GearKind[] = [
  { name: 'pointed gear', cone: 30 },
  { name: 'mitre gear', cone: 45 },
  { name: 'flat gear', cone: 60 },
];
const pitchRadiusOf = (cone: number) => SLANT * trig.sin(radians(cone));
/** From a gear's back face to its point, along its axis. */
const apexDistanceOf = (cone: number) => SLANT * trig.cos(radians(cone));
const faceHeightOf = (cone: number) => FACE * trig.cos(radians(cone));
/** Each shaft's square end, the seat a gear goes on, from the corner: just behind a pointed gear's back face. */
const SEAT_BACK = apexDistanceOf(30) + 0.007;

// --- The hoist: a drum near the top of the upright shaft, its cord over a pulley at the head of the mast.
const DRUM_Y = 2.65, DRUM_RADIUS = 0.05;
const TOP_BEARING_Y = 2.85;
const PULLEY_X = CORNER[0] + 0.8, PULLEY_RADIUS = 0.06;
const LANTERN_X = PULLEY_X + PULLEY_RADIUS, LANTERN_Z = CORNER[2] - DRUM_RADIUS;
const LANTERN_Y = 0.75, LANTERN_H = 0.28, LANTERN_MASS = 1.5;
const HAUL = 1.5;
// The most the upright shaft's motor turns the drum with, N m: about five times what the lantern hanging on the drum
// needs (0.74), so wound on past the top of its slide the cord pulls it up against the slide's end with at most 80 N
// rather than the 4,000 N of a hinge's usual 200 (see How it is built).
const DRUM_TORQUE = 4;

// --- The crank: an eighth of a turn a click, round and round.
const CLICK = Math.PI / 4;

// --- The bench the gears stand on, front left.
const BENCH_X = -1.45, BENCH_Z = -0.9, BENCH_Y = 1.05, BENCH_W = 1.35, BENCH_D = 0.85;
// Two rows of three, each row a pointed, a mitre and a flat gear from left to right.
const BENCH_PEGS: [number, number][] = [
  [-1.9, -1.12], [-1.9, -0.68],
  [-1.47, -1.12], [-1.47, -0.68],
  [-1.0, -1.12], [-1.0, -0.68],
];

const IRON = '#55585f', TIMBER = '#a87c55', TIMBER_DARK = '#7e5a3a', BRASS = '#d2a64a', LANTERN_TIN = '#3e4147';

/** The angle between the two shafts at the corner, in degrees: the sloping shaft's pitch sets it. */
interface Variant { corner: number }
const VARIANTS: Variant[] = [{ corner: 60 }, { corner: 105 }, { corner: 120 }];

/** The way from the corner out along the sloping shaft to its crank: `corner` degrees round from straight up. */
const slopingArm = (corner: number): Vec3 => [-trig.sin(radians(corner)), trig.cos(radians(corner)), 0];
const UP: Vec3 = [0, 1, 0];
/** A point `distance` out from the corner along `direction`. */
const fromCorner = ({ distance, direction }: { distance: number; direction: Vec3 }): Vec3 =>
  [CORNER[0] + direction[0] * distance, CORNER[1] + direction[1] * distance, CORNER[2] + direction[2] * distance];

/** The pair that fills a variant's corner: the gear for the sloping shaft, and the one for the upright. */
function answerOf(variant: Variant): [string, string] {
  if (variant.corner === 60) return ['pointed gear 1', 'pointed gear 2'];
  if (variant.corner === 105) return ['flat gear 1', 'mitre gear 1'];
  return ['flat gear 1', 'flat gear 2'];
}
const coneOf = (gearName: string) => KINDS.find((kind) => gearName.startsWith(kind.name))!.cone;

const box = ({ size, at, color, visualOnly, rot }: { size: Vec3; at: Vec3; color?: string; visualOnly?: boolean; rot?: Vec3 }) =>
  part.box(size, { at, color, visualOnly, rot });

export default defineRoom<Variant>({
  id: 'cupola-shaft',
  number: 227,
  title: 'Cupola shaft',
  group: 'Gears and cranks',
  abilities: ['quantitative-reasoning'],
  goal: 'Hoist the lantern to the top of its mast.',
  notes: "The crank turns the sloping shaft, and the drum on the upright shaft winds the lantern's cord. Each of the six bevel gears fits the square end of either shaft, and sits there with its point at the corner where the two shafts' lines meet. A gear turns another only where their teeth meet.",
  palette: 'sherbet',
  size: [ROOM_W, ROOM_H, ROOM_D],
  spawn: { at: [0.05, 0.9], look: [-0.25, 1.35, -1.9] },
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  solution: (variant) => {
    const [slopingGear, uprightGear] = answerOf(variant);
    const ratio = pitchRadiusOf(coneOf(slopingGear)) / pitchRadiusOf(coneOf(uprightGear));
    const clicks = Math.ceil((HAUL - 0.03) / (DRUM_RADIUS * ratio * CLICK));
    return [
      // Each gear turned point first at the corner, as the square end takes it.
      { take: slopingGear }, { put: slopingGear, at: fromCorner({ distance: SEAT_BACK, direction: slopingArm(variant.corner) }), rot: [0, 0, variant.corner - 180] },
      { take: uprightGear }, { put: uprightGear, at: fromCorner({ distance: SEAT_BACK, direction: UP }), rot: [180, 0, 0] },
      { click: 'crank', times: clicks },
    ] as SolutionStep[];
  },
  build(r, variant) {
    const arm = slopingArm(variant.corner);

    // --- The frame: a boarded panel on the back wall, timber brackets off it carrying iron bearings, the mast and its
    // pulley. One fixed body, so the shafts turn in their bearings without touching them.
    const frameParts: PartDef[] = [box({ size: [2.9, 2.75, 0.03], at: [0.1, 0.25 + 2.75 / 2, BACK_Z + 0.015], color: TIMBER })];
    const bearing = (at: Vec3) => {
      frameParts.push(box({ size: [0.09, 0.09, 0.09], at, color: IRON }));
      const strutFront = at[2] - 0.045, strutBack = BACK_Z + 0.03;
      frameParts.push(box({ size: [0.06, 0.06, strutFront - strutBack], at: [at[0], at[1], (strutFront + strutBack) / 2], color: TIMBER_DARK }));
    };
    // A timber hanger behind the corner, an arm along each shaft out past its first bearing: the corner drawn in wood.
    const HANGER_Z = CORNER[2] - 0.27;
    for (const [direction, turn] of [[arm, variant.corner], [UP, 0]] as const) {
      const middle = fromCorner({ distance: 0.26, direction });
      frameParts.push(box({ size: [0.12, 0.52, 0.03], at: [middle[0], middle[1], HANGER_Z], rot: [0, 0, turn], color: TIMBER_DARK }));
    }
    frameParts.push(part.cylinder(0.08, 0.035, { at: [CORNER[0], CORNER[1], HANGER_Z], rot: [90, 0, 0], color: TIMBER_DARK }));
    bearing(fromCorner({ distance: 0.4, direction: arm }));
    bearing(fromCorner({ distance: SLOPING_LENGTH - 0.12, direction: arm }));
    bearing(fromCorner({ distance: 0.42, direction: UP }));
    bearing([CORNER[0], TOP_BEARING_Y, CORNER[2]]);
    // The mast, behind the lantern; the pulley's bracket at its head, and the bracket the lantern stands on at its foot.
    const mastZ = LANTERN_Z - 0.12;
    frameParts.push(box({ size: [0.08, DRUM_Y + 0.12, 0.08], at: [LANTERN_X, (DRUM_Y + 0.12) / 2, mastZ], color: TIMBER_DARK }));
    const stayFront = mastZ - 0.04, stayBack = BACK_Z + 0.03;
    frameParts.push(box({ size: [0.06, 0.06, stayFront - stayBack], at: [LANTERN_X, DRUM_Y + 0.05, (stayFront + stayBack) / 2], color: TIMBER_DARK }));
    frameParts.push(box({ size: [0.03, 0.12, 0.1], at: [PULLEY_X, DRUM_Y - PULLEY_RADIUS, mastZ + 0.06], color: IRON }));
    frameParts.push(part.cylinder(PULLEY_RADIUS, 0.025, { at: [PULLEY_X, DRUM_Y - PULLEY_RADIUS, LANTERN_Z], rot: [90, 0, 0], color: IRON, visualOnly: true }));
    frameParts.push(box({ size: [0.2, 0.03, 0.2], at: [LANTERN_X, LANTERN_Y - LANTERN_H / 2 - 0.016, LANTERN_Z - 0.02], color: TIMBER_DARK, visualOnly: true }));
    // The hatch in the ceiling that the upright shaft runs up through into the cupola.
    const hatchZ = CORNER[2] + 0.1;
    frameParts.push(box({ size: [0.62, 0.02, 0.62], at: [CORNER[0], ROOM_H - 0.012, hatchZ], color: '#2e2a27', visualOnly: true }));
    for (const [acrossX, acrossZ] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      frameParts.push(box({
        size: [acrossZ ? 0.74 : 0.06, 0.04, acrossX ? 0.74 : 0.06], at: [CORNER[0] + acrossX * 0.34, ROOM_H - 0.02, hatchZ + acrossZ * 0.34],
        color: TIMBER_DARK, visualOnly: true,
      }));
    }
    const frame = r.body({ name: 'frame', at: [0, 0, 0], fixed: true, parts: frameParts });

    // --- The sloping shaft: built from its square end by the corner (its local y pointing at the corner), the crank at
    // its other end.
    const slopingSeat = fromCorner({ distance: SEAT_BACK, direction: arm });
    const slopingRun = SLOPING_LENGTH - SEAT_BACK;
    const sloping = r.body({
      name: 'sloping shaft', at: slopingSeat, rot: [0, 0, variant.corner - 180], mass: 6, color: IRON,
      parts: [
        part.cylinder(SHAFT_RADIUS, slopingRun - 0.04, { at: [0, -(slopingRun + 0.04) / 2, 0] }),
        box({ size: [SQUARE_END, 0.04, SQUARE_END], at: [0, -0.02, 0] }),
        part.cylinder(0.075, 0.03, { at: [0, -slopingRun + 0.04, 0] }),
      ],
    });
    r.hinge(frame, sloping, {
      at: slopingSeat, axis: [-arm[0], -arm[1], -arm[2]],
      stops: Array.from({ length: 8 }, (_, index) => index * CLICK), wrap: true, stiffness: 800, damping: 120,
      handle: { name: 'crank', at: [0, -slopingRun + 0.025, 0], normal: [0, -1, 0] },
    });

    // --- The upright shaft: from its square end over the corner, the drum near its top.
    const uprightSeat = fromCorner({ distance: SEAT_BACK, direction: UP });
    const uprightRun = TOP_BEARING_Y + 0.07 - uprightSeat[1];
    const throughHatch = ROOM_H - 0.02 - uprightSeat[1] - uprightRun;
    const drumAt = DRUM_Y - uprightSeat[1];
    const upright = r.body({
      name: 'upright shaft', at: uprightSeat, mass: 4, color: IRON,
      parts: [
        part.cylinder(SHAFT_RADIUS, uprightRun - 0.04, { at: [0, (uprightRun + 0.04) / 2, 0] }),
        // On up through the hatch into the cupola.
        part.cylinder(SHAFT_RADIUS, throughHatch, { at: [0, uprightRun + throughHatch / 2, 0], visualOnly: true }),
        box({ size: [SQUARE_END, 0.04, SQUARE_END], at: [0, 0.02, 0] }),
        part.cylinder(DRUM_RADIUS, 0.1, { at: [0, drumAt, 0], color: TIMBER }),
        part.cylinder(DRUM_RADIUS + 0.03, 0.012, { at: [0, drumAt + 0.056, 0], visualOnly: true }),
        part.cylinder(DRUM_RADIUS + 0.03, 0.012, { at: [0, drumAt - 0.056, 0], visualOnly: true }),
      ],
    });
    const uprightHinge = r.hinge(frame, upright, { at: uprightSeat, axis: [0, -1, 0], friction: 0.05, stiffness: 800, damping: 80, maxForce: DRUM_TORQUE });

    // --- The gears, two of each kind, standing point up on pegs on the bench.
    const bench = r.body({
      name: 'bench', at: [BENCH_X, BENCH_Y, BENCH_Z], fixed: true, color: TIMBER,
      parts: [
        box({ size: [BENCH_W, 0.05, BENCH_D], at: [0, -0.025, 0] }),
        ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sideX, sideZ]) => box({
          size: [0.06, BENCH_Y - 0.05, 0.06], at: [sideX * (BENCH_W / 2 - 0.06), -(BENCH_Y + 0.05) / 2, sideZ * (BENCH_D / 2 - 0.06)], color: TIMBER_DARK,
        })),
      ],
    });
    const gears = KINDS.flatMap((kind, kindIndex) => [1, 2].map((number, pairIndex) => {
      const [x, z] = BENCH_PEGS[2 * kindIndex + pairIndex];
      return gearBody({ r, name: `${kind.name} ${number}`, cone: kind.cone, at: [x, BENCH_Y, z] });
    }));
    // A peg takes a gear point up, and a square end any gear point first at the corner, each at any turn about its
    // axis: a gear's bore is not drawn, so how it lines up with a square end that has turned with its shaft is not to
    // be seen.
    gears.forEach((gear, index) => {
      const [x, z] = BENCH_PEGS[index];
      r.seat({ name: `bench peg ${index + 1}`, body: bench, at: [x, BENCH_Y, z], attach: 'weld', accepts: gears, holding: gear, orient: { spin: UP } });
    });
    r.seat({ name: 'sloping seat', body: sloping, at: slopingSeat, rot: [0, 0, variant.corner - 180], attach: 'weld', accepts: gears, orient: { spin: arm } });
    r.seat({ name: 'upright seat', body: upright, at: uprightSeat, rot: [180, 0, 0], attach: 'weld', accepts: gears, orient: { spin: UP } });

    // --- The lantern, on a slide up the mast, and its cord off the drum's back over the pulley.
    const lantern = r.body({
      name: 'lantern', at: [LANTERN_X, LANTERN_Y, LANTERN_Z], mass: LANTERN_MASS, color: LANTERN_TIN,
      parts: [
        box({ size: [0.16, 0.03, 0.16], at: [0, -LANTERN_H / 2 + 0.015, 0] }),
        box({ size: [0.13, LANTERN_H - 0.08, 0.13], at: [0, 0, 0], color: '#fff1b8' }),
        box({ size: [0.17, 0.05, 0.17], at: [0, LANTERN_H / 2 - 0.025, 0] }),
        part.cylinder(0.012, 0.04, { at: [0, LANTERN_H / 2 + 0.02, 0] }),
        box({ size: [0.03, 0.03, 0.09], at: [0, 0.05, -0.08], visualOnly: true }),
        box({ size: [0.03, 0.03, 0.09], at: [0, -0.07, -0.08], visualOnly: true }),
      ],
    });
    r.slide(frame, lantern, { at: [LANTERN_X, LANTERN_Y, LANTERN_Z], axis: [0, 1, 0], limits: [0, HAUL + 0.02], friction: 0.5 });
    const eye: Vec3 = [LANTERN_X, LANTERN_Y + LANTERN_H / 2 + 0.04, LANTERN_Z];
    const run: Vec3[] = [[CORNER[0], DRUM_Y, LANTERN_Z], [PULLEY_X, DRUM_Y, LANTERN_Z], [LANTERN_X, DRUM_Y - PULLEY_RADIUS, LANTERN_Z], eye];
    const span = run.slice(1).reduce((total, point, index) => total + trig.hypot(point[0] - run[index][0], point[1] - run[index][1], point[2] - run[index][2]), 0);
    r.cable({
      name: 'cord', points: [[r.room, run[0]], [r.room, run[1]], [r.room, run[2]], [lantern, run[3]]], length: span + 0.003,
      drum: { joint: uprightHinge, radius: -DRUM_RADIUS },
    });

    r.goal(r.outline(lantern, { at: [LANTERN_X, LANTERN_Y + HAUL, LANTERN_Z], vertical: 0.05 }));
  },
});

/**
 * A bevel gear on its hub, built from the hub's foot (where it sits on a square end), its teeth facing up its local y,
 * its back face so far along that its point is at the corner. Its toothed cone is drawn only; what is solid is the hub
 * and a frustum standing SOLID_INSIDE degrees inside the pitch cone.
 */
function gearBody({ r, name, cone, at }: { r: Builder; name: string; cone: number; at: Vec3 }): BodyRef {
  const pitchRadius = pitchRadiusOf(cone), apexDistance = apexDistanceOf(cone), faceHeight = faceHeightOf(cone);
  const backFace = SEAT_BACK - apexDistance; // up the hub from its foot
  const teeth = Math.round((2 * Math.PI * pitchRadius) / TOOTH_SPACING);
  const slope = trig.tan(radians(cone - SOLID_INSIDE));
  const solid: Vec3[] = [];
  for (let index = 0; index < 24; index++) {
    const angle = (index / 24) * 2 * Math.PI, c = trig.cos(angle), s = trig.sin(angle);
    const backRadius = apexDistance * slope, frontRadius = (apexDistance - faceHeight) * slope;
    solid.push([backRadius * c, backFace, backRadius * s], [frontRadius * c, backFace + faceHeight, frontRadius * s]);
  }
  const hub = backFace + 0.012;
  return r.body({
    name, at, mass: 1, carry: true, seatsOnly: true, color: BRASS,
    parts: [
      part.cylinder(0.034, hub, { at: [0, hub / 2, 0] }),
      part.hull(solid),
      part.bevel(pitchRadius, faceHeight, teeth, { cone, at: [0, backFace + faceHeight / 2, 0], visualOnly: true }),
    ],
  });
}
