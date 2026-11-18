//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Box search: eight wooden boxes stand round a tray in the middle of a room, all alike, their lids shut. Three hold a
// brass ball each. One cord over the ceiling joins every lid, so only one lid stands open at a time: opening a lid
// pulls the open one shut. The goal: "Get the three brass balls into the tray."
//
// The scene. A room 9 m by 8.4 m, 3 m high, the door in the south wall behind where the player starts, facing the tray.
// The tray is a shallow round dish of sixteen sides, 84 cm across, in the middle of the floor. The boxes stand at 1.7
// to 3.4 m from it, each turned to face it, and from the foot of each box's front a channel (a plank between two rails,
// under 15 cm high, so it is walked over) runs straight down to the tray, falling all the way. A box is 50 cm wide, 42
// deep and 42 high, of pine. Its lid is hinged on a pin 3 cm behind its back wall; the pin runs out past the box's
// right side (seen from in front) to a dark drum, 10 cm across, that turns with the lid. Inside, a shelf 25 cm up
// slopes gently toward the back, and across it near the back wall stands an iron plate in guides, its head a millimetre
// under the shut lid, a lift handle on its face. A box with a ball has it resting on the shelf against the plate.
// Behind the plate a slot in the shelf opens into a duct under it, which falls to a hatch at the foot of the front
// wall, where the channel begins. A click on a lid's grip opens it to 70 degrees; a click on the plate lifts it 8 cm,
// and the ball rolls back under it, drops through the slot, runs down the duct, out of the hatch and down its channel
// into the tray, in 3.5 to 6.5 s. The cord is tied under the ceiling over the first box; it comes down from a pulley to
// the back of each box's drum, passes twice round it, goes back up to a second pulley, and so on from box to box round
// the room, and last over a pulley in the north-east corner and down to an iron weight (1.5 kg) hanging between two
// rails. Opening a lid winds both strands onto its drum and lifts the weight; brass stops on the rails let it rise 12
// cm, as far as one lid opening to 70 degrees takes it. With one lid open the cord is taut, so opening a second winds
// cord off the first one's drum: the first is pulled shut, and the second opens. Shutting, a lid comes down on its
// plate, if that is up, and pushes it back down. Shut, the eight look the same whatever was done to them, the ball's
// box emptied included.
//
// The crux: spatial working memory, keeping track of places searched. Shut, the boxes look alike, and a
// lid falls shut as soon as the next is opened, so nothing in the room keeps the search: the player keeps track of
// which boxes they have opened, by where they stand, and opens each once. The box: that an opened box would look
// different from one not yet opened. The trap: opening boxes at random and coming back to ones already found empty, or
// to a ball's box already emptied. The distractors: in every variant two boxes stand side by
// side, about 80 cm apart, one of them holding a ball and the other not; and one box's lid (box 3 in every variant,
// wherever it stands) sits 3 degrees askew on its pin, shut, whether or not it has been opened.
//
// The measure is how many lids a player opens. At the least, by luck, 3: the three balls' boxes first (and three plate
// lifts, 6 actions, the solution). At the most, a player who remembers needs 8, each box once, the last ball in the
// last box (and 3 plate lifts, 11 actions). On average a player who
// remembers, opening boxes in any order but never twice, needs 6.75. A player who forgets, opening any box but the one
// standing open, needs 12.95 on average and more than 8 in 69 of 100 plays, without limit:
// the boxes emptied of their balls look as the others do, so the forgetful also reopen those. A player's count of lid
// clicks is the measure; its actions are those and its plate lifts.
//
// Variants: where the eight boxes stand and which three hold a ball. Box n (in bearing order, from north, clockwise
// seen from above; the weight's corner is north-east) at bearing / distance from the tray, * a ball:
//   v0  16/2.9, *58/1.75, 97/3.3, 139/2.4, *206/2.25, 249/3.15, *291/2.6, 308/2.6
//   v1  *8/1.8, 40/3.2, 74/2.6, *92/2.6, 131/3.0, *215/2.8, 262/1.9, 322/3.0
//   v2  30/2.2, 65/3.4, *115/1.7, 152/2.9, 232/1.8, *262/3.3, 335/2.7, *352/2.7
// The side-by-side pair: 291 and 308 in v0, 74 and 92 in v1, 335 and 352 in v2. The askew lid: 97 (empty), 74 (empty,
// one of the pair) and 115 (a ball). The goal, the tray, the cord, the weight, the boxes and the counts (eight boxes,
// three balls) are the same in all three. A variant is told apart only by trying, opening lids. No variant's solution
// opens another: by box number the ball sets are {2, 5, 7}, {1, 4, 6} and {3, 6, 8}, and one variant's six clicks on
// another let out one ball at most.
//
// Choices:
// 1) The balls are not carried; a plate inside each box lets its ball out, and it rolls down its channel to the tray. A
//    carried ball could be taken from a shut box: the core's take reaches through whatever is in the way (as Key and
//    lock's header says of glass). The
//    plate is the take done by the room's own parts: a shut lid sits 1 mm over its head, so it cannot rise (clicked
//    under a shut lid, the lid moves 0.006 degrees, the plate gives up, and the ball stays). It also keeps the measure
//    to lids opened: a take, a put and a walk to the door for each ball would add six actions and some walking that are
//    the same for every player and test nothing. So the goal says "Get", not "Put".
// 2) The tray is in the middle of the floor, not by the door, so that each box's channel runs straight to it. The door
//    is behind where the player starts.
// 3) What shuts a lid is the cord, a linkage between the lids, seen whole: from each drum up to the ceiling and along
//    it to the next, and the weight in its corner rising to its stops as a lid opens. The weight only keeps the cord
//    taut and its rise sets the slack: one lid's worth. The opening lid's own pull shuts the other.
// 4) A ball must be seen in an open box from where a player stands, in front of it: resting against a plate at the
//    front, on a floor near the bottom, it would be hidden by the front wall. So the shelf is high, and slopes to the
//    back, and the plate stands at the back.
//
// How it works. Each lid is a clicked hinge with stops at 0 and 100 degrees, past the 70 the cord
// allows, so an open lid always pulls on the cord (its motor, stiffness 20 N m a radian, 30 degrees short of its stop).
// The lid's hinge is the cord's drum (`drums` in r.cable, radius twice the drum's 5 cm, for the two strands), not a
// tail lever with a sheave pulled by the cord: the cable solve runs a drum's motor itself, but an ordinary clicked
// hinge's motor, fighting another through the cord, stretches it 19 cm, and two lids stand open at 72 degrees. With
// drums the cord holds its length to 2 mm. Two lids pulling on it share it out: they meet at 35 degrees each, and on
// the way the older one passes 50 degrees, half its stops' spacing, more than 0.4 of it short of its stop,
// where the core gives up on a clicked part held back and sends it to the nearer stop (src/core/sim.ts, step,
// `STALL_STEPS`): it goes shut, at about 41 degrees, and the newer lid opens to 70 within a second. The older one gives
// up first because it has stood longest without coming closer. Clicked at the same moment both give up and shut; 0.1 s
// apart or more, the later wins (and with three in quick succession, two within 0.2 s, all three shut: a click lost,
// nothing stuck). The plate is a clicked slide of 4 N on the box, so it lifts itself and nothing more. The ball's
// channel parts belong to its box's body. The cord's points are all on the room or the boxes, but for the weight; the
// lids pull on it only through their drums. The file checks its layouts as it loads (footprints with drum and lid clear
// of every other box and every other channel, of the walls, of the spawn and of the weight; channels 15 degrees apart
// at least).
//
// Known:
// - An agent that keeps every frame it was shown in its context can look back at what it saw in the boxes it opened:
//   that is a fact about the harness, not the room. A person, or an agent shown only the current frame, cannot.
// - Each variant has its own layout, so a player who has played all three knows the answer from
//   where the boxes stand.
// - How many frames an agent is sent after lifting a plate says whether something rolled: the lid was open already.
//
// A lid opens to 70.9 degrees in 0.6 s; opening a second, the first is shut within a second; the weight rises 12.2 cm.
// A ball let out reaches the tray in 3.5 to 6.5 s and rests within 8 cm of its middle. The reset shuts every lid, sets
// the balls back and lowers the weight.
//
// No crack is known. Nothing marks a shut box: after every lid opened and plate
// lifted, lids are within 0.013 degrees of shut, plates down, the weight back and the balls moved under 0.25 mm; the
// 1 mm gap under a lid's 1 cm overhang needs an eye over 40 m off, the askew lid uncovers 0.6 mm of wall top, and the
// hatch looks only into the duct under the shelf. A forgetter needs 12.97 opens on average and more than 8 in 69.1% of
// plays. Known, and left:
// - Frames: a lid opened from shut returns 2, opened over an open lid 3, and a plate lifted in an open box none if empty
//   and 8 with a ball, which can be seen anyway; none depends on where the balls are.
// - Timed clicks, a person's only: two lids clicked within 0.05 s both shut, and from 0.1 s apart the later wins, so two
//   never stand open at rest; but three clicks 0.05 then 0.3 s, or 0.1 and 0.1 s, apart leave the last open. A plate
//   clicked within 0.3 s of the next lid's click still lets its ball out; 0.35 to 0.6 s after, the ball jams under the
//   plate and props the lid (v0: lid 2, settle, lid 4, 0.4 s, plate 2 leaves lid 2 at 14 degrees and lid 4 at 62, still
//   moving after 30 s), and twice over three lids stand open at 78.5, 16 and 16 degrees, past the cord's 70. Clicking a
//   propped lid again frees it; it marks only boxes already found, and costs opens.
// - Across the variants the ball boxes are one pattern shifted a box (gaps of 3, 2 and 3 in bearing order), the box
//   nearest the tray always holds a ball and the farthest never does: opening nearest first takes 4 to 7 opens against a
//   rememberer's 6.75 on average, for one who has seen the variants; v2's ball places carried to v1 find two of its three.
// - The hint lights the first ball's lid from the start, as hints do; a ball let out ahead of the solution's order makes
//   it say "Hold R to start the room again", undoing a find that was right.

import { defineRoom, part, type BodyRef, type JointRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const ROOM_WIDTH = 9, ROOM_DEPTH = 8.4, CEILING = 3;

// A box, in its own frame: its floor's middle at the origin, its front (+z) toward the tray.
const BOX_WIDTH = 0.5, BOX_DEPTH = 0.42, RIM = 0.42, WALL = 0.02;
const INSIDE_BACK = -BOX_DEPTH / 2 + WALL, INSIDE_FRONT = BOX_DEPTH / 2 - WALL;
/**
 * The shelf inside, high enough to be seen from in front over the front wall, slopes down toward the back, so a ball
 * on it rests against the gate. Behind the gate a slot in it drops a ball into the duct beneath.
 */
const SHELF_FRONT = 0.26, SHELF_BACK = 0.245, SHELF_THICK = 0.012;
/** The gate: a plate standing across the shelf near the back wall, its head just under the lid. */
const GATE_WIDTH = 0.16, GATE_THICK = 0.01, GATE_LIFT = 0.08, GATE_MASS = 0.15;
const GATE_Z = INSIDE_BACK + 0.09;
/** The slot in the shelf behind the gate, from the back wall to the gate's back face, as wide as the duct. */
const SLOT_FRONT = GATE_Z - GATE_THICK / 2, DUCT_WIDTH = 0.1;
/** The duct under the shelf: a ramp falling from under the slot to the hatch in the front wall, walled either side. */
const DUCT_BACK = 0.16, DUCT_FRONT = 0.123;
/** The hatch in the front wall at the duct's foot, and its sill, where the channel to the tray begins. */
const HATCH_WIDTH = 0.1, HATCH_TOP = 0.2, FLOOR_FRONT = 0.12;
// The lid: a plank hinged on a pin behind the back wall; the pin runs out past the box's right side (seen from the
// front) to a drum that turns with the lid.
const LID_THICK = 0.02, LID_GAP = 0.001, LID_OVERHANG = 0.01, LID_MASS = 1.2;
const HINGE_BACK = 0.03;
const HINGE_Y = RIM + LID_GAP + LID_THICK / 2;
const HINGE_Z = -BOX_DEPTH / 2 - HINGE_BACK;
const DRUM_RADIUS = 0.05, DRUM_WIDTH = 0.06, DRUM_X = BOX_WIDTH / 2 + 0.05;
/** The pin's ends, along the hinge line in the box's frame. */
const PIN_FROM = -0.2, PIN_TO = DRUM_X + DRUM_WIDTH / 2 + 0.03;
const PIN_COLOUR = '#6f6a62', DRUM_COLOUR = '#8a5a34';
/** Where the lid's stop is: past where the cord lets it go, so that an open lid pulls on the cord. */
const OPEN_STOP = (100 * Math.PI) / 180;
/** How far the cord lets one lid open, the weight at the top of its rise. */
const REACH = (70 * Math.PI) / 180;
const LID_STIFFNESS = 20, LID_DAMPING = 8;
// The cord: from a pulley under the ceiling down to the back of each lid's drum, twice round it, and up to a second
// pulley; so opening a lid winds both strands onto its drum.
const CORD_Y = CEILING - 0.15;
const STRAND_APART = 0.036;
/** The cord wound in for each radian a lid opens: both strands, on a drum of DRUM_RADIUS. */
const WIND = 2 * DRUM_RADIUS;
/** The weight on the cord's end rises this far at most: as far as one lid opening to REACH winds in. */
const WEIGHT_RISE = WIND * REACH;
const WEIGHT_MASS = 1.5, WEIGHT_RADIUS = 0.09, WEIGHT_HEIGHT = 0.24;
/** The weight's lugs reach out to its rails, this far either side of its axis; the stops on the rails are clear of the weight itself. */
const LUG_X = WEIGHT_RADIUS + 0.04;
const WEIGHT_AT: Vec3 = [ROOM_WIDTH / 2 - 0.25, 1.1, -ROOM_DEPTH / 2 + 0.25];
const PULLEY_RADIUS = 0.03;

const BALL_RADIUS = 0.028, BALL_MASS = 0.35;
// The channel from each box's hatch to the tray: a plank between two rails, falling all the way.
const CHANNEL_WIDTH = 0.07, CHANNEL_THICK = 0.012, RAIL_HEIGHT = 0.022, RAIL_THICK = 0.01;
// The tray in the middle of the floor: a shallow round dish, its floor falling to the middle.
const TRAY_RADIUS = 0.42, TRAY_RIM = 0.05, TRAY_MIDDLE_Y = 0.012, TRAY_EDGE_Y = 0.035, TRAY_SIDES = 16;
const CHANNEL_END_RADIUS = 0.34, CHANNEL_END_Y = 0.062;

/** A place for a box: its bearing from the tray (degrees clockwise from north, -z) and its distance from it. */
interface Place { bearing: number; distance: number }
interface Variant {
  /** The eight places, in bearing order; box n stands at the nth. */
  places: readonly Place[];
  /** Which boxes (by index) hold a ball. */
  balls: readonly number[];
}

const VARIANTS: readonly Variant[] = [
  {
    places: [
      { bearing: 16, distance: 2.9 }, { bearing: 58, distance: 1.75 }, { bearing: 97, distance: 3.3 }, { bearing: 139, distance: 2.4 },
      { bearing: 206, distance: 2.25 }, { bearing: 249, distance: 3.15 }, { bearing: 291, distance: 2.6 }, { bearing: 308, distance: 2.6 },
    ],
    balls: [1, 4, 6],
  },
  {
    places: [
      { bearing: 8, distance: 1.8 }, { bearing: 40, distance: 3.2 }, { bearing: 74, distance: 2.6 }, { bearing: 92, distance: 2.6 },
      { bearing: 131, distance: 3.0 }, { bearing: 215, distance: 2.8 }, { bearing: 262, distance: 1.9 }, { bearing: 322, distance: 3.0 },
    ],
    balls: [0, 3, 5],
  },
  {
    places: [
      { bearing: 30, distance: 2.2 }, { bearing: 65, distance: 3.4 }, { bearing: 115, distance: 1.7 }, { bearing: 152, distance: 2.9 },
      { bearing: 232, distance: 1.8 }, { bearing: 262, distance: 3.3 }, { bearing: 335, distance: 2.7 }, { bearing: 352, distance: 2.7 },
    ],
    balls: [2, 5, 7],
  },
];
/** The box whose lid is set a little askew on its pin, in every variant. */
const CROOKED = 2;

const radians = ({ degrees }: { degrees: number }): number => (degrees * Math.PI) / 180;
/** Where a place is on the floor, and the box's turn about the vertical (degrees) so that its front faces the tray. */
const placeOf = ({ place }: { place: Place }): { middle: [number, number]; yaw: number } => {
  const bearing = radians({ degrees: place.bearing });
  const middle: [number, number] = [place.distance * trig.sin(bearing), -place.distance * trig.cos(bearing)];
  return { middle, yaw: (trig.atan2(-middle[0], -middle[1]) * 180) / Math.PI };
};
/** A point in a box's own frame, in the room. */
const inRoom = ({ place, local }: { place: Place; local: Vec3 }): Vec3 => {
  const { middle, yaw } = placeOf({ place });
  const turn = radians({ degrees: yaw });
  return [middle[0] + local[0] * trig.cos(turn) + local[2] * trig.sin(turn), local[1], middle[1] - local[0] * trig.sin(turn) + local[2] * trig.cos(turn)];
};
/** A direction in a box's own frame, in the room. */
const directionInRoom = ({ place, local }: { place: Place; local: Vec3 }): Vec3 => {
  const turn = radians({ degrees: placeOf({ place }).yaw });
  return [local[0] * trig.cos(turn) + local[2] * trig.sin(turn), local[1], -local[0] * trig.sin(turn) + local[2] * trig.cos(turn)];
};
/** How high the shelf's top is at `z` in the box's frame. */
const shelfAt = ({ z }: { z: number }): number => SHELF_BACK + ((z - SLOT_FRONT) / (INSIDE_FRONT - SLOT_FRONT)) * (SHELF_FRONT - SHELF_BACK);
/** How high the duct's ramp is at `z` in the box's frame. */
const ductAt = ({ z }: { z: number }): number => DUCT_BACK + ((z - INSIDE_BACK) / (INSIDE_FRONT - INSIDE_BACK)) * (DUCT_FRONT - DUCT_BACK);
/** A solid of the box's frame between `x` and `z` limits, from `bottom(z)` up to `top(z)`, both straight along z. */
const slab = ({ x, z, bottom, top }: { x: [number, number]; z: [number, number]; bottom: (z: number) => number; top: (z: number) => number }): PartDef =>
  part.hull(x.flatMap((across) => z.flatMap((along): Vec3[] => [[across, bottom(along), along], [across, top(along), along]])));

// The layout's checks, run as the file loads, on every variant: each box with its drum and the lid's swing (its
// footprint) clear of every other box and of every other box's channel, inside the walls, and clear of where the
// player starts and of the weight; and the channels far enough apart round the tray not to touch before it.
const FOOTPRINT = { left: -BOX_WIDTH / 2 - 0.012, right: PIN_TO + 0.01, back: HINGE_Z - DRUM_RADIUS - 0.012, front: BOX_DEPTH / 2 + 0.01 };
const SPAWN: [number, number] = [0, ROOM_DEPTH / 2 - 0.6];
type FloorPoint = [number, number];
/** Points 1 cm apart round a box's footprint, on the floor. */
const footprintEdge = ({ place }: { place: Place }): FloorPoint[] => {
  const { left, right, back, front } = FOOTPRINT;
  const corners: FloorPoint[] = [[left, back], [right, back], [right, front], [left, front]];
  return corners.flatMap((corner, index) => {
    const next = corners[(index + 1) % corners.length];
    const steps = Math.ceil(trig.hypot(next[0] - corner[0], next[1] - corner[1]) / 0.01);
    return Array.from({ length: steps }, (_, step): FloorPoint => {
      const local = inRoom({ place, local: [corner[0] + ((next[0] - corner[0]) * step) / steps, 0, corner[1] + ((next[1] - corner[1]) * step) / steps] });
      return [local[0], local[2]];
    });
  });
};
const distanceToSegment = ({ point, from, to }: { point: FloorPoint; from: FloorPoint; to: FloorPoint }): number => {
  const along = [to[0] - from[0], to[1] - from[1]], lengthSquared = along[0] ** 2 + along[1] ** 2;
  const share = Math.max(0, Math.min(1, ((point[0] - from[0]) * along[0] + (point[1] - from[1]) * along[1]) / lengthSquared));
  return trig.hypot(point[0] - from[0] - share * along[0], point[1] - from[1] - share * along[1]);
};
const channelLine = ({ place }: { place: Place }): { from: FloorPoint; to: FloorPoint } => {
  const from = inRoom({ place, local: [0, 0, BOX_DEPTH / 2] }), to = inRoom({ place, local: [0, 0, place.distance - CHANNEL_END_RADIUS] });
  return { from: [from[0], from[2]], to: [to[0], to[2]] };
};
for (const [variantIndex, variant] of VARIANTS.entries()) {
  const fail = (why: string): never => { throw new Error(`box-search v${variantIndex}: ${why}`); };
  const edges = variant.places.map((place) => footprintEdge({ place }));
  variant.places.forEach((place, index) => {
    for (const point of edges[index]) {
      if (Math.abs(point[0]) > ROOM_WIDTH / 2 - 0.15 || Math.abs(point[1]) > ROOM_DEPTH / 2 - 0.15) fail(`box ${index + 1} stands too near a wall`);
      if (trig.hypot(point[0] - SPAWN[0], point[1] - SPAWN[1]) < 0.7) fail(`box ${index + 1} stands where the player starts`);
      if (trig.hypot(point[0] - WEIGHT_AT[0], point[1] - WEIGHT_AT[2]) < 0.4) fail(`box ${index + 1} stands by the weight`);
    }
    variant.places.forEach((other, otherIndex) => {
      if (otherIndex === index) return;
      const channel = channelLine({ place: other });
      for (const point of edges[index]) {
        if (distanceToSegment({ point, ...channel }) < CHANNEL_WIDTH / 2 + RAIL_THICK + 0.04) fail(`box ${index + 1} stands on box ${otherIndex + 1}'s channel`);
      }
      if (otherIndex > index) {
        for (const point of edges[index]) {
          if (edges[otherIndex].some((otherPoint) => trig.hypot(point[0] - otherPoint[0], point[1] - otherPoint[1]) < 0.08)) fail(`boxes ${index + 1} and ${otherIndex + 1} stand too close`);
        }
        const apart = Math.abs(((place.bearing - other.bearing + 540) % 360) - 180);
        if (apart < 15) fail(`the channels of boxes ${index + 1} and ${otherIndex + 1} are only ${apart} degrees apart`);
      }
    });
  });
  if (variant.places.some((place, index) => index > 0 && !(place.bearing > variant.places[index - 1].bearing))) fail('the places are not in bearing order');
  if (new Set(variant.balls).size !== 3 || variant.balls.some((index) => !(index >= 0 && index < variant.places.length))) fail('three boxes hold a ball');
}

const lidName = ({ index }: { index: number }): string => `lid ${index + 1}`;
const gateName = ({ index }: { index: number }): string => `gate ${index + 1}`;

/** The box's own fixed parts: walls round a hatch in the front, the shelf, its slot and the duct under it, the gate's guides, the hinge pin and its brackets. */
const boxParts = (): PartDef[] => {
  const insideX = BOX_WIDTH / 2 - WALL, insideZ = BOX_DEPTH / 2 - WALL, frontZ = BOX_DEPTH / 2 - WALL / 2;
  const besideHatch = (BOX_WIDTH - HATCH_WIDTH) / 2;
  return [
    part.box([BOX_WIDTH, RIM, WALL], { at: [0, RIM / 2, -BOX_DEPTH / 2 + WALL / 2] }),
    ...[-1, 1].map((side) => part.box([WALL, RIM, BOX_DEPTH - 2 * WALL], { at: [side * (BOX_WIDTH / 2 - WALL / 2), RIM / 2, 0] })),
    part.box([BOX_WIDTH, FLOOR_FRONT, WALL], { at: [0, FLOOR_FRONT / 2, frontZ] }),
    part.box([BOX_WIDTH, RIM - HATCH_TOP, WALL], { at: [0, (RIM + HATCH_TOP) / 2, frontZ] }),
    ...[-1, 1].map((side) => part.box([besideHatch, HATCH_TOP - FLOOR_FRONT, WALL], { at: [side * (HATCH_WIDTH / 2 + besideHatch / 2), (FLOOR_FRONT + HATCH_TOP) / 2, frontZ] })),
    // The shelf, cut by the slot behind the gate; under it, the duct's ramp and walls, and solid wood either side.
    slab({ x: [-insideX, insideX], z: [SLOT_FRONT, insideZ], bottom: (z) => shelfAt({ z }) - SHELF_THICK, top: (z) => shelfAt({ z }) }),
    ...[-1, 1].map((side) => slab({ x: side < 0 ? [-insideX, -DUCT_WIDTH / 2] : [DUCT_WIDTH / 2, insideX], z: [-insideZ, SLOT_FRONT], bottom: () => 0, top: () => SHELF_BACK })),
    ...[-1, 1].map((side) => slab({ x: side < 0 ? [-insideX, -DUCT_WIDTH / 2] : [DUCT_WIDTH / 2, insideX], z: [SLOT_FRONT, insideZ], bottom: () => 0, top: (z) => shelfAt({ z }) - SHELF_THICK })),
    slab({ x: [-DUCT_WIDTH / 2, DUCT_WIDTH / 2], z: [-insideZ, insideZ], bottom: () => 0, top: (z) => ductAt({ z }) }),
    // The gate's guides, either side of it.
    ...[-1, 1].map((side) => part.box([0.012, RIM - SHELF_BACK, 0.02], { at: [side * (GATE_WIDTH / 2 + 0.008), (RIM + SHELF_BACK) / 2, GATE_Z] })),
    // The hinge pin, on two brackets out from the back wall, and on out past the right side to the drum and a third
    // bracket beyond it, on an arm from the side wall.
    ...[-1, 1].map((side) => part.box([0.03, 0.03, HINGE_BACK + 0.012], { at: [side * 0.17, HINGE_Y - 0.004, -BOX_DEPTH / 2 - (HINGE_BACK + 0.012) / 2 + 0.006] })),
    part.cylinder(0.006, PIN_TO - PIN_FROM, { at: [(PIN_FROM + PIN_TO) / 2, HINGE_Y, HINGE_Z], rot: [0, 0, 90], color: PIN_COLOUR }),
    part.box([0.02, 0.03, HINGE_BACK + 0.03], { at: [DRUM_X + DRUM_WIDTH / 2 + 0.018, HINGE_Y - 0.004, HINGE_Z + (HINGE_BACK + 0.03) / 2 - 0.012] }),
    part.box([DRUM_X + DRUM_WIDTH / 2 + 0.028 - BOX_WIDTH / 2, 0.03, 0.02], { at: [(BOX_WIDTH / 2 + DRUM_X + DRUM_WIDTH / 2 + 0.028) / 2, HINGE_Y - 0.004, -BOX_DEPTH / 2 + 0.01] }),
  ];
};

/** The lid's parts, about its hinge: the plank, its knuckle on the pin, and the drum at the pin's end. */
const lidParts = ({ crooked }: { crooked: boolean }): PartDef[] => {
  const plankLength = BOX_DEPTH + 2 * LID_OVERHANG, plankMiddle = HINGE_BACK + BOX_DEPTH / 2;
  const knuckleTo = DRUM_X - DRUM_WIDTH / 2, knuckleFrom = -0.15;
  return [
    part.box([BOX_WIDTH + 2 * LID_OVERHANG, LID_THICK, plankLength], { at: [0, 0, plankMiddle], rot: [0, crooked ? 3 : 0, 0] }),
    part.cylinder(0.012, knuckleTo - knuckleFrom, { at: [(knuckleFrom + knuckleTo) / 2, 0, 0], rot: [0, 0, 90] }),
    part.box([0.3, 0.01, HINGE_BACK], { at: [0, 0.004, HINGE_BACK / 2] }),
    part.pulley(DRUM_RADIUS, DRUM_WIDTH, { at: [DRUM_X, 0, 0], rot: [0, 0, 90], color: DRUM_COLOUR }),
  ];
};

/**
 * A pulley under the ceiling where the cord turns from running level (toward `toward`) to hanging straight down at
 * `corner`, on a hanger from the ceiling; or, with nothing to run toward, the eye the cord is tied to.
 */
const ceilingPulley = ({ corner, toward }: { corner: Vec3; toward?: Vec3 }): PartDef[] => {
  if (!toward) {
    return [
      part.box([0.014, CEILING - corner[1], 0.014], { at: [corner[0], (CEILING + corner[1]) / 2, corner[2]] }),
      part.cylinder(0.014, 0.008, { at: corner, rot: [90, 0, 0], visualOnly: true }),
    ];
  }
  const run = [toward[0] - corner[0], toward[2] - corner[2]], runLength = trig.hypot(run[0], run[1]);
  const along = [run[0] / runLength, run[1] / runLength], square = [-along[1], along[0]];
  const middle: Vec3 = [corner[0] + PULLEY_RADIUS * along[0], corner[1] - PULLEY_RADIUS, corner[2] + PULLEY_RADIUS * along[1]];
  const turn = (trig.atan2(square[1], -square[0]) * 180) / Math.PI;
  return [
    part.pulley(PULLEY_RADIUS, 0.016, { at: middle, rot: [0, turn, 90], visualOnly: true }),
    part.box([0.012, CEILING - middle[1], 0.012], { at: [middle[0] + square[0] * 0.014, (CEILING + middle[1]) / 2, middle[2] + square[1] * 0.014] }),
  ];
};

export default defineRoom<Variant>({
  id: 'box-search',
  number: 266,
  title: 'Box search',
  group: 'Finding the way',
  abilities: ['spatial-cognition', 'memory'],
  goal: 'Get the three brass balls into the tray.',
  notes: 'Opening a lid winds a cord onto the drum at the end of its pin. The one cord runs from drum to drum over the ceiling and down to a weight in the corner, which rises only as far as one lid opening takes it: so opening a lid winds the cord off the open one\'s drum and pulls that lid shut. The iron plate inside a box lifts to let whatever is on the shelf in front of it drop through the shelf and roll out down the channel to the tray; a shut lid holds the plate down, and a lid falling shut pushes it back down.',
  palette: 'orchard',
  size: [ROOM_WIDTH, CEILING, ROOM_DEPTH],
  spawn: { at: [0, ROOM_DEPTH / 2 - 0.6], look: [0, 0.3, 0] },
  variants: VARIANTS,
  solution: (variant = VARIANTS[0]): SolutionStep[] => variant.balls.flatMap((index): SolutionStep[] => [
    { click: lidName({ index }), times: 1 },
    { click: gateName({ index }), times: 1 },
  ]),
  build(r, variant = VARIANTS[0]) {
    const pine = '#c99a62', pineDark = '#a87a46', iron = '#4b4f55', brass = '#c9a03c';

    // The tray in the middle of the floor: a dish of sixteen sides, its floor falling to the middle, its rim low.
    const sector = (2 * Math.PI) / TRAY_SIDES;
    r.body({
      name: 'tray', at: [0, 0, 0], fixed: true, color: pineDark, parts: [
        ...Array.from({ length: TRAY_SIDES }, (_, side): PartDef => {
          const from = side * sector, to = from + sector, reach = TRAY_RADIUS + 0.02;
          return part.hull([
            [0, 0, 0], [0, TRAY_MIDDLE_Y, 0],
            [reach * trig.cos(from), 0, reach * trig.sin(from)], [reach * trig.cos(from), TRAY_EDGE_Y, reach * trig.sin(from)],
            [reach * trig.cos(to), 0, reach * trig.sin(to)], [reach * trig.cos(to), TRAY_EDGE_Y, reach * trig.sin(to)],
          ]);
        }),
        ...Array.from({ length: TRAY_SIDES }, (_, side): PartDef => {
          const middle = (side + 0.5) * sector, along = 2 * (TRAY_RADIUS + 0.03) * trig.sin(sector / 2) + 0.01;
          return part.box([0.02, TRAY_RIM, along], {
            at: [(TRAY_RADIUS + 0.01) * trig.cos(middle), TRAY_RIM / 2, (TRAY_RADIUS + 0.01) * trig.sin(middle)],
            rot: [0, (-middle * 180) / Math.PI, 0], color: pine,
          });
        }),
      ],
    });
    const tray = r.zone({ name: 'tray middle', at: [0, 0.07, 0], size: [0.4, 0.14, 0.4], look: 'none' });

    const lids: JointRef[] = [];
    const boxBodies: BodyRef[] = [];
    const balls: BodyRef[] = [];
    variant.places.forEach((place, index) => {
      const { middle, yaw } = placeOf({ place });
      // The channel from the hatch to the tray, in the box's frame: straight on along +z, falling all the way.
      const channelStart = BOX_DEPTH / 2, channelEnd = place.distance - CHANNEL_END_RADIUS;
      const run = channelEnd - channelStart, drop = FLOOR_FRONT - CHANNEL_END_Y, pitch = trig.atan2(drop, run);
      const along = trig.hypot(run, drop), midZ = (channelStart + channelEnd) / 2, midY = (FLOOR_FRONT + CHANNEL_END_Y) / 2;
      const offsetDown = (height: number): [number, number] => [-height * trig.cos(pitch), -height * trig.sin(pitch)];
      const plankShift = offsetDown(CHANNEL_THICK / 2), railShift = offsetDown(-RAIL_HEIGHT / 2);
      const channel: PartDef[] = [
        part.box([CHANNEL_WIDTH, CHANNEL_THICK, along], { at: [0, midY + plankShift[0], midZ + plankShift[1]], rot: [(pitch * 180) / Math.PI, 0, 0], color: pineDark }),
        ...[-1, 1].map((side) => part.box([RAIL_THICK, RAIL_HEIGHT, along], {
          at: [side * (CHANNEL_WIDTH / 2 + RAIL_THICK / 2), midY + railShift[0], midZ + railShift[1]], rot: [(pitch * 180) / Math.PI, 0, 0], color: pine,
        })),
      ];
      const box = r.body({ name: `box ${index + 1}`, at: [middle[0], 0, middle[1]], rot: [0, yaw, 0], fixed: true, color: pine, parts: [...boxParts(), ...channel] });
      boxBodies.push(box);

      // The lid, shut, on its pin.
      const hingeAt = inRoom({ place, local: [0, HINGE_Y, HINGE_Z] });
      const lid = r.body({ name: `lid of box ${index + 1}`, at: hingeAt, rot: [0, yaw, 0], mass: LID_MASS, color: pine, parts: lidParts({ crooked: index === CROOKED }) });
      lids.push(r.hinge(box, lid, {
        at: hingeAt, axis: directionInRoom({ place, local: [-1, 0, 0] }), stops: [0, OPEN_STOP], stiffness: LID_STIFFNESS, damping: LID_DAMPING, maxForce: 200,
        handle: { name: lidName({ index }), at: [0, 0, HINGE_BACK + BOX_DEPTH + LID_OVERHANG], normal: [0, 0, 1], look: 'grip' },
      }));

      // The gate across the shelf near the back wall, on a slide; a shut lid sits a millimetre over its head.
      const gateFoot = shelfAt({ z: GATE_Z }) + 0.0015, gateHead = RIM - 0.001;
      const gateAt = inRoom({ place, local: [0, (gateFoot + gateHead) / 2, GATE_Z] });
      const gate = r.body({ name: `gate of box ${index + 1}`, at: gateAt, rot: [0, yaw, 0], mass: GATE_MASS, friction: 0.2, color: iron, metal: 'iron', parts: [
        part.box([GATE_WIDTH, gateHead - gateFoot, GATE_THICK]),
      ] });
      r.slide(box, gate, {
        at: gateAt, axis: [0, 1, 0], stops: [0, GATE_LIFT], stiffness: 600, damping: 40, maxForce: 4,
        handle: { name: gateName({ index }), at: [0, 0.06, GATE_THICK / 2], normal: [0, 0, 1], look: 'lift' },
      });

      if (variant.balls.includes(index)) {
        const ballZ = GATE_Z + GATE_THICK / 2 + BALL_RADIUS + 0.003;
        balls.push(r.ball({
          name: `ball ${balls.length + 1}`, at: inRoom({ place, local: [0, shelfAt({ z: ballZ }) + BALL_RADIUS + 0.002, ballZ] }),
          radius: BALL_RADIUS, mass: BALL_MASS, metal: true, friction: 0.5, restitution: 0, angularDamping: 0.3,
        }));
      }
    });

    // The cord: tied under the ceiling over the first box, then down to each box's drum and up again in bearing order,
    // and on to the weight in the corner. Each strand leaves its drum at the drum's back, where the drum turns down as
    // the lid opens; both strands wind on.
    const drumPoint = ({ index, side }: { index: number; side: -1 | 1 }): Vec3 =>
      inRoom({ place: variant.places[index], local: [DRUM_X + (side * STRAND_APART) / 2, HINGE_Y, HINGE_Z - DRUM_RADIUS] });
    const pulleyPoint = ({ index, side }: { index: number; side: -1 | 1 }): Vec3 => {
      const below = drumPoint({ index, side });
      return [below[0], CORD_Y, below[2]];
    };
    const points: [BodyRef | null, Vec3][] = [];
    let last: Vec3 | null = null;
    for (const [index] of variant.places.entries()) {
      const across = ({ side }: { side: -1 | 1 }): number => (last === null ? 0 : trig.hypot(pulleyPoint({ index, side })[0] - last[0], pulleyPoint({ index, side })[2] - last[2]));
      const enter: -1 | 1 = across({ side: -1 }) <= across({ side: 1 }) ? -1 : 1, leave = -enter as -1 | 1;
      points.push([null, pulleyPoint({ index, side: enter })], [boxBodies[index], drumPoint({ index, side: enter })],
        [boxBodies[index], drumPoint({ index, side: leave })], [null, pulleyPoint({ index, side: leave })]);
      last = pulleyPoint({ index, side: leave });
    }
    const weight = r.body({ name: 'weight', at: WEIGHT_AT, mass: WEIGHT_MASS, color: iron, metal: 'iron', parts: [
      part.cylinder(WEIGHT_RADIUS, WEIGHT_HEIGHT, { at: [0, 0, 0] }),
      part.cylinder(0.012, 0.04, { at: [0, WEIGHT_HEIGHT / 2 + 0.02, 0] }),
      // Its lugs, which run between the rails and meet the stops.
      ...[-1, 1].map((side) => part.box([LUG_X + 0.015 - (WEIGHT_RADIUS - 0.01), 0.03, 0.03], { at: [(side * (WEIGHT_RADIUS - 0.01 + LUG_X + 0.015)) / 2, WEIGHT_HEIGHT / 2 - 0.015, 0] })),
    ] });
    r.slide(r.room, weight, { at: WEIGHT_AT, axis: [0, 1, 0], limits: [-0.02, WEIGHT_RISE], friction: 0.5 });
    points.push([null, [WEIGHT_AT[0], CORD_Y, WEIGHT_AT[2]]], [weight, [WEIGHT_AT[0], WEIGHT_AT[1] + WEIGHT_HEIGHT / 2 + 0.04, WEIGHT_AT[2]]]);
    r.cable({ name: 'cord', points, drums: lids.map((joint) => ({ joint, radius: WIND })) });

    // The weight's rails in the corner, and the stops on them: the top ones where its lugs meet them once it has risen
    // WEIGHT_RISE, the bottom ones just under where it hangs with every lid shut.
    const lugTop = WEIGHT_AT[1] + WEIGHT_HEIGHT / 2, lugBottom = lugTop - 0.03;
    r.body({
      name: 'weight rails', at: [0, 0, 0], fixed: true, color: iron, parts: [-1, 1].flatMap((side): PartDef[] => {
        const railX = WEIGHT_AT[0] + side * LUG_X;
        return [
          part.box([0.012, 1.0, 0.012], { at: [railX, WEIGHT_AT[1] + 0.2, WEIGHT_AT[2] - 0.03], visualOnly: true }),
          part.box([0.024, 0.02, 0.05], { at: [railX, lugTop + WEIGHT_RISE + 0.01, WEIGHT_AT[2] - 0.01], color: brass }),
          part.box([0.024, 0.02, 0.05], { at: [railX, lugBottom - 0.02 - 0.01, WEIGHT_AT[2] - 0.01], color: brass }),
        ];
      }),
    });

    // A pulley under the ceiling at every corner of the cord, and an eye where it is tied.
    const ceilingParts: PartDef[] = [];
    points.forEach(([body, corner], pointIndex) => {
      if (body !== null || corner[1] !== CORD_Y) return;
      const level = [points[pointIndex - 1], points[pointIndex + 1]].find((point) => point && point[0] === null && point[1][1] === CORD_Y);
      ceilingParts.push(...ceilingPulley({ corner, toward: level?.[1] }));
    });
    r.body({ name: 'ceiling pulleys', at: [0, 0, 0], fixed: true, color: iron, parts: ceilingParts });

    // The door the player comes in by, in the wall behind where they start.
    r.body({
      name: 'door', at: [0, 0, ROOM_DEPTH / 2], fixed: true, color: pineDark, parts: [
        part.box([0.9, 2.05, 0.02], { at: [0, 1.025, -0.012], visualOnly: true }),
        ...[-1, 1].map((side) => part.box([0.08, 2.13, 0.04], { at: [side * 0.49, 1.065, -0.02], color: pine, visualOnly: true })),
        part.box([1.06, 0.08, 0.04], { at: [0, 2.09, -0.02], color: pine, visualOnly: true }),
        part.cylinder(0.025, 0.04, { at: [0.33, 1.0, -0.04], rot: [90, 0, 0], color: brass, visualOnly: true }),
      ],
    });

    r.goal(...balls.map((ball) => tray.holds(ball)));
  },
});
