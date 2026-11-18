//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Corner drive: an orchard well's winding gear, its drive turned round a corner by a pair of bevel gears, one of them
// lying loose on a bench.
//
// A stone well, its curb 45 cm high round a shaft 1.16 m by 0.92 m, stands under an oak frame: a post either side
// carries a rail at 1.4 m and a beam across their tops. A crank on a short front post turns a level iron shaft running
// back over the well to the corner, a metre up over the middle of the shaft, where it ends in a brass mitre gear (a
// bevel gear of 45 degrees, 24 cm across, 24 teeth), its teeth facing back at the corner, its back toward the player.
// The drum's shaft meets it square at the corner and ends there in a bare steel stub with a collar; past the collar its
// drum, 7.6 cm across, winds a cord down to a 4 kg oak bucket standing on the floor of the well. The loose gear, the
// same as the crank's, lies flat on a peg on a bench right of the well, teeth up. It slides onto the stub only along
// it, up to the collar, either face first, and onto the peg the same way; it goes down nowhere else. Face first, its
// teeth meet the crank's gear at the corner and the crank, a sixth of a turn a click, round and round, winds the bucket
// up 4 cm a click: twelve clicks to its outline, standing just over the curb. Back first, it sits on the stub as
// plainly, its back 2 cm from the rim of the crank's gear and its teeth facing away down the stub, and the crank turns
// its own gear for nothing.
//
// The crux: a bevel gear is round about its axis but not end for end. Its teeth are cut on a cone whose point must meet
// its mate's where the shafts cross, so it meshes only with its axis along its shaft and its toothed face toward the
// corner: to put it on, it is turned in three dimensions, which way its face looks as well as which way its axis runs.
// As it lies, teeth up, it goes on neither level stub (its axis is square to both), and on the upright one it goes on
// back first.
//
// The trap: the gear put on the stub by its axis alone, back first, and cranked. The crank's gear turns, the loose one
// does not, and the bucket stays on the floor of the well. It costs a try and shows why at a glance: the two gears'
// teeth face away from each other.
//
// Variants: which way the drum's shaft runs from the corner; the crank, the gears, the drum and the haul are the same.
//   v0  off to the left, the drum 36 cm left of the corner and the bucket under it: the gear rolled a quarter turn, its
//       teeth to the right, toward the corner (rot [0, 0, -90])
//   v1  off to the right, the bucket under the drum right of the corner: rolled the other way, its teeth to the left
//       ([0, 0, 90])
//   v2  straight up, a capstan above the rail, its cord led level back over a pulley and down to the bucket at the back
//       of the well: the gear turned over, teeth down ([180, 0, 0])
// Each answer: the gear onto the stub face first, and twelve clicks of the crank (two Shift clicks and two). A player
// tells the variants apart by looking at which way the drum's shaft runs from the corner, its stub, collar and drum,
// and the cord down to the bucket; and by trying, cheaply: back first nothing turns, and the gear turned any other way
// does not go on. No answer opens another. Each variant has only its own stub, so the others' puts, 18 or 26 cm away,
// find no seat and are refused; and on its stub another's turn is back first (v0's on v1's, v1's on v0's) or square to
// it (v2's on either level stub, theirs on the capstan's), so nothing meshes. Nor does a near miss: the stub takes the
// gear only within 10 degrees of face first or back first, and a tilt of 15 degrees off is refused (a few compound
// turns of 15 degree steps come within 10 degrees, and are set exactly face first or back first). The goal, the notes
// and every count are the same in all three.
//
// Why it is built so:
// - The stub takes the gear either face first (`orient` with the symmetry of any turn about its axis in 15-degree steps
//   and a half turn end for end): back first costs a try rather than a refusal, and the stub takes the gear every way
//   it would fit on it, as a seat should. The gear's origin stands inside its hub, 1 cm behind its back face, so that
//   the gear reaches 6 cm from it either way (face first the cone toward the corner, back first the hub): turned end
//   for end it fills the same length of stub up to the same collar, its back 2 cm further from the corner. So back
//   first it clears the crank gear's rim (the put's overlap test passes it) and is plainly not meshed.
// - The drum stands close to the corner and its cord falls straight off it into the well, so in v0 and v1 the bucket
//   hangs under the drum, left or right of the corner; the capstan's cord leaves it level, runs back over a pulley on a
//   bracket behind the rail, and down to the bucket at the back of the well. The well is wide enough for all three.
//   Leading every cord to one place would run two of them across the corner.
// - The gear goes down only into seats (`seatsOnly`): the bench's peg, either face up, and the stub. It never lies
//   loose against the crank's gear, and never tumbles into a new turn by itself.
// - A sixth of a turn a click (4 cm of cord), twelve clicks to the outline.
// - Each gear's back is drawn darker than its teeth, inside a brass rim, so which face a gear shows reads from across
//   the room. Only drawn, it does not count toward which way round the gear fits.
//
// How it is built:
// - The core meshes bevel gears where they sit (gearing.ts): the loose gear, welded to the drum's shaft by the stub's
//   seat, finds the shaft's hinge through the weld, and meshes with the crank's gear when their cones' points meet at
//   the corner, as they do face first. Back first its point is 26 cm from the corner, and nothing meshes.
// - The crank gear's teeth are only drawn; its hub and shaft are solid, 8 cm or more from the loose gear either way
//   round, and the frame's hanger 3.5 cm or more. The loose gear's pitch cone is solid, so it fits its seats only face
//   first or back first by its own shape too. The crank's gear is turned half a tooth, so the two gears' teeth
//   interleave at the corner, and a click, four teeth, keeps them so.
// - The corner stands a metre up, 60 cm under the eye, so a player in front of the well looks down onto it and sees the
//   stub's way, left, right or up, beside the crank's gear, past the crank and its post.
// - The drum's shaft is a passive hinge (friction 0.3). Meshed, its motor follows the crank (stiffness 800, damping
//   80), from wherever the crank stood when the gear went on. Its limits keep it from winding more than three clicks
//   past the outline, the bail still under the drum, or paying out more than a turn of slack: wound on, the drum holds
//   and the crank turns on. Without them, the cord would draw the bucket up into the drum.
// - The cord is built a centimetre slack, so the bucket stands on the floor and the drum does not turn as the room
//   starts; built taut, it would turn 4 degrees, and the gear put on it have its teeth out of step with its mate's.

import { defineRoom, part, type BodyRef, type Builder } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

// --- The room: an orchard shed, the well in its middle, the frame over it.
const ROOM_W = 6, ROOM_H = 3.2, ROOM_D = 6;

// --- The corner where the crank's shaft and the drum's shaft meet, over the middle of the well.
const CORNER: Vec3 = [0, 1.0, -1.2];

// --- The two bevel gears: the same size, mitre gears (cones of 45 degrees), 24 teeth.
const GEAR_RADIUS = 0.12, GEAR_FACE = 0.05, GEAR_TEETH = 24;
// The loose gear's hub, on its back. Its origin stands inside the hub, so far behind its back face that the gear
// reaches as far either way from it: turned end for end about its origin, it fills the same length of the stub.
const HUB_LENGTH = 0.07, HUB_RADIUS = 0.035;
const ORIGIN_BEHIND_BACK = (HUB_LENGTH - GEAR_FACE) / 2;
/** Each gear's back face is darker than its teeth, inside a rim of brass. */
const BACK_RADIUS = GEAR_RADIUS - 0.015;
const GEAR_HALF_LENGTH = GEAR_FACE + ORIGIN_BEHIND_BACK;
/** From the corner to the loose gear's origin on its stub: face first, its back face its mate's radius from the corner. */
const SEAT_DISTANCE = GEAR_RADIUS + ORIGIN_BEHIND_BACK;
/** From the corner to the collar the gear slides up to. */
const COLLAR_DISTANCE = SEAT_DISTANCE + GEAR_HALF_LENGTH;

// --- The crank: a sixth of a turn a click, round and round, on the front post.
const CLICK = Math.PI / 3;
const FRONT_POST_Z = CORNER[2] + 0.62;
const CRANK_END_Z = FRONT_POST_Z + 0.09; // the crank shaft's front end, where its handle is

// --- The drum: on the drum's shaft past the collar, its cord down to the bucket.
const DRUM_RADIUS = 0.038, DRUM_NEAR = 0.27, DRUM_FAR = 0.45;
const DRUM_MIDDLE = (DRUM_NEAR + DRUM_FAR) / 2;
const SHAFT_RADIUS = 0.022;

// --- The well: a stone curb round an oblong shaft, under the corner.
const WELL_Z = CORNER[2];
const SHAFT_HALF_X = 0.58, SHAFT_HALF_Z = 0.46, CURB_WALL = 0.15, CURB_HEIGHT = 0.45;
// --- The frame: two posts either side of the well, a rail between them and a beam across their tops.
const POST_X = SHAFT_HALF_X + CURB_WALL + 0.12;
const RAIL_Y = 1.4, BEAM_Y = 2.2;

// --- The bucket: on the floor of the well, wound up to stand just over the curb.
const BUCKET_RADIUS = 0.12, BUCKET_HEIGHT = 0.24, BUCKET_MASS = 4;
const BAIL_RISE = 0.1; // the bail's eye over the rim
const HAUL_CLICKS = 12;
const HAUL = HAUL_CLICKS * CLICK * DRUM_RADIUS;
const BUCKET_LOW = BUCKET_HEIGHT / 2 + 0.0005;
// The cord is built a centimetre slack, so that the bucket stands on the floor of the well and the drum stays put.
const CORD_SLACK = 0.01;
const BUCKET_EYE = BUCKET_LOW + BUCKET_HEIGHT / 2 + BAIL_RISE;
// The capstan's cord runs level from it back over a pulley, behind the rail, and down.
const CAPSTAN_Y = RAIL_Y + 0.12 + (DRUM_FAR - DRUM_NEAR) / 2;
const PULLEY_RADIUS = 0.06, PULLEY_BACK = 0.22;

// --- The bench, right of the well, the loose gear lying on it teeth up on a peg.
const BENCH_AT: Vec3 = [1.3, 0.8, CORNER[2] + 0.55];
const PEG_AT: Vec3 = [BENCH_AT[0], BENCH_AT[1] + GEAR_HALF_LENGTH, BENCH_AT[2]];

const OAK = '#9b7247', OAK_DARK = '#6f4f30', STONE = '#a39d92', STONE_DARK = '#7d776d';
const IRON = '#55585f', STEEL = '#9aa0a8';
const BRASS = '#c9a24a', GEAR_BACK = '#5b4a2c', BUCKET_OAK = '#8a5a32';

/**
 * Which way the drum's shaft runs from the corner: `direction`, and the turn that stands the loose gear on its stub
 * face first, its teeth towards the corner (as a body's rot).
 */
interface Variant { direction: Vec3; turn: Vec3 }
const VARIANTS: Variant[] = [
  { direction: [-1, 0, 0], turn: [0, 0, -90] }, // off to the left
  { direction: [1, 0, 0], turn: [0, 0, 90] }, // off to the right
  { direction: [0, 1, 0], turn: [180, 0, 0] }, // straight up, a capstan
];

/** A point `distance` out from the corner along `direction`. */
const fromCorner = ({ distance, direction }: { distance: number; direction: Vec3 }): Vec3 =>
  [CORNER[0] + direction[0] * distance, CORNER[1] + direction[1] * distance, CORNER[2] + direction[2] * distance];

/** The body rot that turns a body's local y onto `direction`. */
const rotAlong = ({ direction }: { direction: Vec3 }): Vec3 =>
  direction[1] > 0.5 ? [0, 0, 0] : direction[0] < -0.5 ? [0, 0, 90] : [0, 0, -90];

const box = ({ size, at, color, visualOnly, rot }: { size: Vec3; at: Vec3; color?: string; visualOnly?: boolean; rot?: Vec3 }): PartDef =>
  part.box(size, { at, color, visualOnly, rot });

/** A box between two corners, in the frame's coordinates. */
const span = ({ from, to, color, visualOnly }: { from: Vec3; to: Vec3; color?: string; visualOnly?: boolean }): PartDef =>
  box({ size: [to[0] - from[0], to[1] - from[1], to[2] - from[2]], at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], color, visualOnly });

const stubSeatOf = (variant: Variant): Vec3 => fromCorner({ distance: SEAT_DISTANCE, direction: variant.direction });

/**
 * Where the bucket hangs and the cord's way to it, in room coordinates, the last point at the bucket's eye: straight
 * down off the drum, from the side that rises as the crank winds (the front, for the drum on the left); or level off
 * the capstan's left side back over the pulley and down.
 */
function cordRouteOf({ variant }: { variant: Variant }): { bucketX: number; bucketZ: number; points: Vec3[]; pulley?: Vec3 } {
  const [directionX, directionY] = variant.direction;
  if (directionY > 0.5) {
    const pulley: Vec3 = [CORNER[0] - DRUM_RADIUS, CAPSTAN_Y - PULLEY_RADIUS, CORNER[2] - PULLEY_BACK];
    const bucketX = pulley[0], bucketZ = pulley[2] - PULLEY_RADIUS;
    return {
      bucketX, bucketZ, pulley,
      points: [[bucketX, CAPSTAN_Y, CORNER[2]], [bucketX, CAPSTAN_Y, pulley[2]], [bucketX, pulley[1], bucketZ], [bucketX, BUCKET_EYE, bucketZ]],
    };
  }
  const bucketX = CORNER[0] + directionX * DRUM_MIDDLE;
  const bucketZ = CORNER[2] + (directionX < 0 ? DRUM_RADIUS : -DRUM_RADIUS);
  return { bucketX, bucketZ, points: [[bucketX, CORNER[1], bucketZ], [bucketX, BUCKET_EYE, bucketZ]] };
}

export default defineRoom<Variant>({
  id: 'corner-drive',
  number: 232,
  title: 'Corner drive',
  group: 'Gears and cranks',
  abilities: ['spatial-cognition'],
  goal: 'Wind the bucket up out of the well into its outline.',
  notes: "The crank turns the level shaft and the bevel gear at its end. The loose bevel gear slides onto the bare stub at the end of the drum's shaft, either way round, and turns with it; the drum winds the bucket's cord. A gear turns another only where their teeth meet.",
  palette: 'orchard',
  size: [ROOM_W, ROOM_H, ROOM_D],
  spawn: { at: [1.1, 0.5], look: [0, 0.95, CORNER[2]] },
  dressing: { rug: false, plants: true },
  variants: VARIANTS,
  solution: (variant) => [
    { take: 'loose gear' },
    { put: 'loose gear', at: stubSeatOf(variant), rot: variant.turn },
    { click: 'crank', times: HAUL_CLICKS },
  ] as SolutionStep[],
  build(r, variant) {
    const { direction } = variant;
    const upright = direction[1] > 0.5;
    const cord = cordRouteOf({ variant });

    // --- The frame and the well: one fixed body.
    const frameParts: PartDef[] = [];
    // The curb: front and back walls the curb's width, side walls between them.
    const outerX = SHAFT_HALF_X + CURB_WALL, outerZ = SHAFT_HALF_Z + CURB_WALL;
    frameParts.push(
      span({ from: [-outerX, 0, WELL_Z + SHAFT_HALF_Z], to: [outerX, CURB_HEIGHT, WELL_Z + outerZ], color: STONE }),
      span({ from: [-outerX, 0, WELL_Z - outerZ], to: [outerX, CURB_HEIGHT, WELL_Z - SHAFT_HALF_Z], color: STONE }),
      span({ from: [-outerX, 0, WELL_Z - SHAFT_HALF_Z], to: [-SHAFT_HALF_X, CURB_HEIGHT, WELL_Z + SHAFT_HALF_Z], color: STONE }),
      span({ from: [SHAFT_HALF_X, 0, WELL_Z - SHAFT_HALF_Z], to: [outerX, CURB_HEIGHT, WELL_Z + SHAFT_HALF_Z], color: STONE }),
      // The coping, darker, drawn over the walls' tops.
      span({ from: [-outerX - 0.01, CURB_HEIGHT - 0.05, WELL_Z + SHAFT_HALF_Z - 0.01], to: [outerX + 0.01, CURB_HEIGHT + 0.005, WELL_Z + outerZ + 0.01], color: STONE_DARK, visualOnly: true }),
      span({ from: [-outerX - 0.01, CURB_HEIGHT - 0.05, WELL_Z - outerZ - 0.01], to: [outerX + 0.01, CURB_HEIGHT + 0.005, WELL_Z - SHAFT_HALF_Z + 0.01], color: STONE_DARK, visualOnly: true }),
      span({ from: [-outerX - 0.01, CURB_HEIGHT - 0.05, WELL_Z - SHAFT_HALF_Z], to: [-SHAFT_HALF_X + 0.01, CURB_HEIGHT + 0.005, WELL_Z + SHAFT_HALF_Z], color: STONE_DARK, visualOnly: true }),
      span({ from: [SHAFT_HALF_X - 0.01, CURB_HEIGHT - 0.05, WELL_Z - SHAFT_HALF_Z], to: [outerX + 0.01, CURB_HEIGHT + 0.005, WELL_Z + SHAFT_HALF_Z], color: STONE_DARK, visualOnly: true }),
      // The dark water at the bottom of the shaft.
      span({ from: [-SHAFT_HALF_X, 0, WELL_Z - SHAFT_HALF_Z], to: [SHAFT_HALF_X, 0.004, WELL_Z + SHAFT_HALF_Z], color: '#2e3a3c', visualOnly: true }),
    );
    // Two posts either side of the well, the rail between them and the beam across their tops.
    for (const side of [-1, 1]) frameParts.push(span({ from: [side * POST_X - 0.06, 0, WELL_Z - 0.06], to: [side * POST_X + 0.06, BEAM_Y + 0.06, WELL_Z + 0.06], color: OAK }));
    frameParts.push(span({ from: [-POST_X - 0.1, BEAM_Y - 0.06, WELL_Z - 0.07], to: [POST_X + 0.1, BEAM_Y + 0.06, WELL_Z + 0.07], color: OAK }));
    frameParts.push(span({ from: [-POST_X, RAIL_Y - 0.05, WELL_Z - 0.05], to: [POST_X, RAIL_Y + 0.05, WELL_Z + 0.05], color: OAK_DARK }));
    // The front post, with the crank shaft's bearing.
    frameParts.push(span({ from: [-0.06, 0, FRONT_POST_Z - 0.05], to: [0.06, CORNER[1] + 0.06, FRONT_POST_Z + 0.05], color: OAK }));
    frameParts.push(part.cylinder(0.045, 0.12, { at: [0, CORNER[1], FRONT_POST_Z], rot: [90, 0, 0], color: IRON, visualOnly: true }));

    // The drum shaft's bearings: a hanger off the rail by the collar and the post at its far end; or, for the capstan,
    // a block on the rail and one in the beam.
    if (upright) {
      frameParts.push(part.cylinder(0.05, 0.12, { at: [CORNER[0], RAIL_Y, CORNER[2]], color: IRON, visualOnly: true }));
      frameParts.push(part.cylinder(0.05, 0.13, { at: [CORNER[0], BEAM_Y, CORNER[2]], color: IRON, visualOnly: true }));
      // The pulley the capstan's cord runs back over, on an iron bracket off the back of the rail.
      const pulley = cord.pulley!;
      const bracketX = pulley[0] - 0.03;
      frameParts.push(part.cylinder(PULLEY_RADIUS, 0.025, { at: pulley, rot: [0, 0, 90], color: IRON, visualOnly: true }));
      frameParts.push(span({ from: [bracketX, RAIL_Y + 0.02, pulley[2] - 0.015], to: [bracketX + 0.014, pulley[1] + 0.012, pulley[2] + 0.015], color: IRON, visualOnly: true }));
      frameParts.push(span({ from: [bracketX, RAIL_Y + 0.02, pulley[2] - 0.015], to: [bracketX + 0.014, RAIL_Y + 0.05, WELL_Z - 0.05], color: IRON, visualOnly: true }));
    } else {
      const hangerX = CORNER[0] + direction[0] * (DRUM_NEAR - 0.025);
      frameParts.push(span({ from: [hangerX - 0.02, CORNER[1] + 0.03, WELL_Z - 0.035], to: [hangerX + 0.02, RAIL_Y - 0.05, WELL_Z + 0.035], color: OAK_DARK }));
      frameParts.push(part.cylinder(0.042, 0.04, { at: [hangerX, CORNER[1], CORNER[2]], rot: [0, 0, 90], color: IRON, visualOnly: true }));
      frameParts.push(part.cylinder(0.05, 0.14, { at: [direction[0] * POST_X, CORNER[1], CORNER[2]], rot: [0, 0, 90], color: IRON, visualOnly: true }));
    }
    const frame = r.body({ name: 'frame', at: [0, 0, 0], fixed: true, color: OAK, parts: frameParts });

    // --- The crank shaft: from its handle at the front post back to the corner, where its bevel gear faces back.
    const crankAt: Vec3 = [CORNER[0], CORNER[1], CRANK_END_Z];
    const mateBack = CORNER[2] + GEAR_RADIUS; // the crank's gear's back face
    const crankShaft = r.body({
      name: 'crank shaft', at: crankAt, mass: 3, color: IRON,
      parts: [
        part.cylinder(SHAFT_RADIUS, CRANK_END_Z - mateBack - 0.03, { at: [0, 0, -(CRANK_END_Z - mateBack + 0.03) / 2], rot: [90, 0, 0] }),
        // The gear's hub behind its back face, and the gear, its teeth only drawn.
        part.cylinder(0.04, 0.03, { at: [0, 0, mateBack + 0.015 - CRANK_END_Z], rot: [90, 0, 0] }),
        part.cylinder(BACK_RADIUS, 0.003, { at: [0, 0, mateBack + 0.0015 - CRANK_END_Z], rot: [90, 0, 0], color: GEAR_BACK, visualOnly: true }),
        part.bevel(GEAR_RADIUS, GEAR_FACE, GEAR_TEETH, { at: [0, 0, mateBack - GEAR_FACE / 2 - CRANK_END_Z], rot: [-90, 180 / GEAR_TEETH, 0], color: BRASS, visualOnly: true }),
      ],
    });
    r.hinge(frame, crankShaft, {
      at: crankAt, axis: [0, 0, -1], stops: Array.from({ length: 6 }, (_, index) => index * CLICK), wrap: true, stiffness: 600, damping: 60,
      handle: { name: 'crank', at: [0, 0, 0], normal: [0, 0, 1] },
    });

    // --- The drum's shaft: from its stub by the corner out to the post, or up through the rail and the beam.
    const stubSeat = stubSeatOf(variant);
    const shaftRot = rotAlong({ direction });
    const shaftEnd = upright ? BEAM_Y + 0.08 - stubSeat[1] : POST_X + 0.08 - SEAT_DISTANCE;
    const collar = COLLAR_DISTANCE - SEAT_DISTANCE;
    const drumAt = (upright ? CAPSTAN_Y - CORNER[1] : DRUM_MIDDLE) - SEAT_DISTANCE;
    const drumLength = DRUM_FAR - DRUM_NEAR;
    const drumShaft = r.body({
      name: 'drum shaft', at: stubSeat, rot: shaftRot, mass: 4, color: IRON,
      parts: [
        // The bare stub the gear slides onto, and the collar it slides up to.
        part.cylinder(0.018, collar + GEAR_HALF_LENGTH - 0.005, { at: [0, (collar - GEAR_HALF_LENGTH + 0.005) / 2, 0], color: STEEL }),
        part.cylinder(0.042, 0.02, { at: [0, collar + 0.01, 0] }),
        part.cylinder(SHAFT_RADIUS, shaftEnd - collar - 0.02, { at: [0, (shaftEnd + collar + 0.02) / 2, 0] }),
        // The drum, with its cheeks.
        part.cylinder(DRUM_RADIUS, drumLength, { at: [0, drumAt, 0], color: OAK }),
        part.cylinder(DRUM_RADIUS + 0.035, 0.015, { at: [0, drumAt - drumLength / 2 - 0.0075, 0], color: OAK_DARK }),
        part.cylinder(DRUM_RADIUS + 0.035, 0.015, { at: [0, drumAt + drumLength / 2 + 0.0075, 0], color: OAK_DARK }),
      ],
    });
    // It winds no further than three clicks past the outline, the bucket's bail still clear of the drum, and pays out
    // no more than a turn of slack.
    const drumHinge = r.hinge(frame, drumShaft, {
      at: stubSeat, axis: direction, friction: 0.3, stiffness: 800, damping: 80, limits: [-2 * Math.PI, (HAUL_CLICKS + 3) * CLICK],
    });

    // --- The loose gear, lying teeth up on a peg on the bench.
    const bench = r.body({
      name: 'bench', at: BENCH_AT, fixed: true, color: OAK,
      parts: [
        box({ size: [0.7, 0.05, 0.42], at: [0, -0.025, 0] }),
        ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sideX, sideZ]) => box({
          size: [0.05, BENCH_AT[1] - 0.05, 0.05], at: [sideX * 0.3, -(BENCH_AT[1] + 0.05) / 2, sideZ * 0.17], color: OAK_DARK,
        })),
        part.cylinder(0.014, 0.12, { at: [0, 0.06, 0], color: IRON, visualOnly: true }),
      ],
    });
    const gear = looseGear({ r, at: PEG_AT });
    // The gear goes on the peg, or on the stub, either face first; on the stub only face first do its teeth meet its
    // mate's.
    const eitherWay = { symmetry: [[0, 15, 0], [180, 0, 0]] as Vec3[] };
    r.seat({ name: 'peg', body: bench, at: PEG_AT, attach: 'weld', accepts: [gear], holding: gear, orient: eitherWay });
    r.seat({ name: 'stub', body: drumShaft, at: stubSeat, rot: variant.turn, attach: 'weld', accepts: [gear], orient: eitherWay });

    // --- The bucket, on the floor of the well, and its cord off the drum.
    const { bucketX, bucketZ } = cord;
    const bucket = r.body({
      name: 'bucket', at: [bucketX, BUCKET_LOW, bucketZ], mass: BUCKET_MASS, color: BUCKET_OAK,
      parts: [
        part.cylinder(BUCKET_RADIUS, BUCKET_HEIGHT),
        ...[-0.08, 0.08].map((y) => part.cylinder(BUCKET_RADIUS + 0.006, 0.02, { at: [0, y, 0], color: IRON, visualOnly: true })),
        // The bail, over the rim.
        ...[-1, 1].map((side) => box({ size: [0.012, BAIL_RISE + 0.03, 0.012], at: [side * (BUCKET_RADIUS - 0.01), BUCKET_HEIGHT / 2 + (BAIL_RISE - 0.03) / 2, 0], rot: [0, 0, -side * 28], color: IRON, visualOnly: true })),
        box({ size: [0.12, 0.012, 0.012], at: [0, BUCKET_HEIGHT / 2 + BAIL_RISE, 0], color: IRON, visualOnly: true }),
      ],
    });
    const run = cord.points;
    const points = run.map((at, index): [BodyRef | typeof r.room, Vec3] => [index === run.length - 1 ? bucket : r.room, at]);
    const length = run.slice(1).reduce((total, point, index) => total + trig.hypot(point[0] - run[index][0], point[1] - run[index][1], point[2] - run[index][2]), 0);
    r.cable({ name: 'cord', points, length: length + CORD_SLACK, drum: { joint: drumHinge, radius: DRUM_RADIUS } });

    r.goal(r.outline(bucket, { at: [bucketX, BUCKET_LOW + HAUL - CORD_SLACK, bucketZ], vertical: 0.03 }));
  },
});

/**
 * The loose bevel gear, built from its origin inside its hub (see ORIGIN_BEHIND_BACK), its teeth facing up its local y.
 * Its pitch cone is solid; behind its back face, its hub.
 */
function looseGear({ r, at }: { r: Builder; at: Vec3 }): BodyRef {
  return r.body({
    name: 'loose gear', at, mass: 1.2, carry: true, seatsOnly: true, color: BRASS,
    parts: [
      part.bevel(GEAR_RADIUS, GEAR_FACE, GEAR_TEETH, { at: [0, ORIGIN_BEHIND_BACK + GEAR_FACE / 2, 0] }),
      part.cylinder(HUB_RADIUS, HUB_LENGTH, { at: [0, ORIGIN_BEHIND_BACK - HUB_LENGTH / 2, 0] }),
      part.cylinder(BACK_RADIUS, 0.003, { at: [0, ORIGIN_BEHIND_BACK - 0.0015, 0], color: GEAR_BACK, visualOnly: true }),
      // The bore, dark at both ends.
      part.cylinder(0.019, 0.004, { at: [0, GEAR_HALF_LENGTH + 0.001, 0], color: '#2b2a28', visualOnly: true, unlined: true }),
      part.cylinder(0.019, 0.004, { at: [0, -GEAR_HALF_LENGTH - 0.001, 0], color: '#2b2a28', visualOnly: true, unlined: true }),
    ],
  });
}
