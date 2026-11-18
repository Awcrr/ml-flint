//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Doll's eye: a round table in the middle of the room, and on a turntable at its middle a doll 40 cm tall with its arms
// held straight out to its sides. Round the table's rim stand eight posts at the points of the compass, alike and
// unmarked, each with a cup on its top that takes one bead. Three beads, red, green and blue, lie in the three cups of a
// tray on a stand to the right of where the player starts, south of the table and looking north at it. The doll and its
// turntable are fixed: it has been set to face one of the eight posts, and stays so. The goal: the red bead on the post
// at the doll's left hand, the green on the post at its right hand, the blue on the post behind it.
//
// Its front is plain from any side: a face (two eyes, a nose standing out, pink cheeks and a mouth) under brown hair
// that covers the back and crown of its head, two buttons down its front, shoes with their toes out in front, and on
// each hand a purple mitten with its thumb up and to the front; on its back, at the waist, a big pink bow with two
// tails. Its arms point straight at the two posts at its hands. All else about it is the same left and right, the two
// mittens too, so only which way it faces tells its left hand from its right.
//
// The crux is taking another body's point of view: left and right as the doll has them, whichever way it faces, not as
// the player sees them. The box is "the doll's left is my left"; the insight, to stand in the doll's place (or walk
// round behind it): its left hand is the one on its left as it faces. The trap is the player's own left, right and far
// side from where they start: red on the west post, green on the east, blue on the north, which is no variant's answer.
//
// Variants: which way the doll faces, three of the eight, and so how the player's start stands to it. The posts the
// goal names are worked out from the facing in coordinates (answerOf, below), not by eye.
//   v0  facing south, at the player, face to face: its left hand is on the player's right. Red east, green west, blue
//       north. The trap swaps red and green there and gets blue right.
//   v1  facing east, to the player's right; seen side on, its nose to the right, its bow to the left. Its left hand
//       points away, at the far post. Red north, green south (the post nearest the player), blue west (the player's
//       own left, where the trap puts red).
//   v2  facing west, to the player's left: v1 mirrored, seen side on, its nose to the left, its bow to the right. Its
//       left hand points at the player, at the near post. Red south, green north (the far post, where the trap puts
//       blue), blue east (the player's own right, where the trap puts green).
// Told apart by looking at the doll. No answer opens another, nor does a near miss of one: any two answers put every
// bead on a different post, two or four posts apart (red east, north, south; green west, south, north; blue north,
// west, east: v0 a quarter turn from each of the others, v1 and v2 every bead on the opposite post), so no bead moved
// one post, nor all three moved round one post together, makes another's. The table, the posts, the tray, the beads
// and the goal are the same in all three.
//
// How it is built:
// - The compass: post k stands 45k degrees round from north, clockwise seen from above; north is -z, east +x. With y up
//   the frame is right-handed as a map is (east crossed with north is up), so that facing north, east is on the right.
// - The doll is built facing its own +z with its left hand toward its own +x: the left of a figure facing `front` with
//   its head up is up crossed with front, and (0, 1, 0) x (0, 0, 1) = (1, 0, 0). It is turned about the upright by
//   atan2(front x, front z), so that its front points at its variant's compass point; answerOf names the posts at its
//   left hand (up x front), at its right hand and behind it from that, and throws as the room is built if the turn does
//   not take the doll's front and its left hand where those say. So v0's left hand is at +x, east; v1's at -z, north;
//   v2's at +z, south.
// - A seat on each post's cup and on each of the tray's three, attach 'rest', orient 'any'. A cup is a disc with a low
//   collar of eight blocks round it, so that a bead sits in it and cannot roll off: a minute in one moved a bead
//   nothing. The beads are seat-only, so they go down only in a cup or on the room's floor, where one lies still where
//   set; never loose on the table, where a ball would roll about. A put aimed at the table top near a post goes into
//   its cup (within 12 cm sideways), and one at the doll or the turntable is refused.
// - The goal is the three seats holding their beads (each seat's holds(), on seated()), held a second.
//
// Every put of each solution can be made by a player, and a bead set on the floor can be taken back.
//
// Decisions:
// 1) The start is the same in every variant. A room has one start (RoomFile.spawn, which describe() in
//    src/core/builder.ts hands on as it is), so how the player's start stands to the doll varies through the doll's
//    facing alone: face to face (v0), side on with its nose to the right (v1), side on with its nose to the left (v2).
//    None starts the player behind it, nor three quarters behind: seen from behind, the doll's left is the player's
//    left, and the box solves it with no turn into the doll's frame: facing north-west, from the start its left arm
//    would point at the post on the player's left, its right at the post on the right, and the bow show behind. Facing
//    west, its arms point at the player and away, and which is its left takes standing in its place. Of the eight
//    facings, those a quarter turn or more from both v0's and v1's (an eighth from either puts every bead on a post
//    next to that variant's answer) are north, north-west and west; the first two are seen from behind, so west is the
//    one left.
// 2) Three beads: no fourth bead and no more posts.
// 3) The two mittens are alike. A mitten on one hand only, or mittens of two colours, would mark the doll's left by a
//    sign, which a player who had seen it once would read without taking the doll's point of view at all.
// 4) The posts are on the rim at 60 cm out, on a table 70 cm round, their cups at the height of the doll's hands, and
//    the beads are 6 cm across, so that from the start the bead on each post shows over the table.
// 5) The tray has a cup for each bead, so that a bead taken can be put back; the beads are seat-only (above).
// 6) One distractor, a face plain on one side and a bow on the back, is in every variant. Another, the player's own
//    left post one off the doll's, is in none: the doll's left hand is one post from west only when it
//    faces north-west or north-east, both seen from behind, where the box solves it (decision 1). The player's own
//    left post is two posts from the doll's left in v1 and v2, and opposite it in v0.
//
// Of the 336 ways of putting the three beads on three of the posts, each
// variant is opened by one, its own answer. Known, and left:
// - Nothing on the doll tells its left from its right but its facing: it is mirrored left for right (decision 3).
// - A bead can go down on the floor under the table's rim, an odd state the reset recovers.
// - Hints followed from a start with each bead in a random cup or on the floor solve it in 2 to 12 actions in every
//   variant, sending each bead the solution does not have where it is back to its tray cup first (12 when all three
//   are out of place). The hint is src/play/solution.ts's, not the room's: a bead in a tray cup is in place only in its
//   own cup (the cups are 11 cm apart), and a hint never asks for a put into a cup another bead is in, but has that
//   bead moved first; from any start (each bead in a tray cup, on a post or on the floor) the hints open it, in 7.6
//   hints on average, and no put they ask for is refused.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal): which post each colour goes on, by the
// doll's own left and right, is the puzzle. A mark on each post would give the answer away, and without the words
// nothing says that the doll's hands are the rule.

import { defineRoom, part } from '../core/builder.ts';
import { cross, dot, quatFromEuler, rotate, scale, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const SIZE: Vec3 = [6, 2.8, 6];
const UP: Vec3 = [0, 1, 0];

// --- The compass the posts stand at. Post k stands 45k degrees round from north, clockwise seen from above: north is
// -z (the far wall from where the player starts), east +x, south +z, west -x. With y up this is a right-handed frame, as
// a map is (east crossed with north is up), so facing north east is on the right.
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'] as const;
const compassDirection = ({ index }: { index: number }): Vec3 => {
  const radians = (index * Math.PI) / 4;
  return [trig.sin(radians), 0, -trig.cos(radians)];
};
/** The compass point nearest a level direction. */
const nearestCompassIndex = ({ direction }: { direction: Vec3 }): number => {
  const scores = COMPASS.map((_, index) => dot(compassDirection({ index }), direction));
  return scores.indexOf(Math.max(...scores));
};

// --- The round table at the middle of the room, and the posts on its rim.
const TABLE_X = 0, TABLE_Z = 0;
const TABLE_TOP = 0.75, TABLE_RADIUS = 0.7, TABLE_THICK = 0.05;
/** How far out from the table's middle the posts stand. */
const POST_OUT = 0.6;
const POST_RADIUS = 0.016, POST_HEIGHT = 0.22;
// Each post's cup: a disc on its top, and a low collar round it that keeps a bead from rolling off.
const CUP_RADIUS = 0.036, CUP_THICK = 0.01;
const COLLAR_RADIUS = 0.032, COLLAR_THICK = 0.007, COLLAR_HEIGHT = 0.012, COLLAR_BLOCKS = 8;
const BEAD_RADIUS = 0.03, BEAD_MASS = 0.05;

// --- The doll, on a turntable at the table's middle: 40 cm tall, built facing its own +z with its left hand toward
// its own +x (the left of a figure facing +z with its head up, up crossed with front), and turned to face its variant's
// way. Every part is mirrored left for right, so only its face, its toes, its thumbs and the bow on its back tell its
// front from its back.
const DOLL_FRONT: Vec3 = [0, 0, 1];
const DOLL_LEFT: Vec3 = [1, 0, 0];
const TURNTABLE_RADIUS = 0.15, TURNTABLE_THICK = 0.03;
const DOLL_FOOT = TABLE_TOP + TURNTABLE_THICK;
/** Where the arms reach out sideways, toward the posts at its hands. */
const SHOULDER_HEIGHT = 0.255;

// --- The tray the beads start on, on a stand to the right of where the player starts.
const STAND_X = 0.95, STAND_Z = 1.05, STAND_TOP = 0.7;
const TRAY_THICK = 0.02, TRAY_CUP_SPACING = 0.11;

const WOOD = '#c99a6a', WOOD_DARK = '#94694a', POST_COLOR = '#f6e8de', CUP_COLOR = '#d9c3b4';
const SKIN = '#f6d0b6', HAIR = '#7a4a2c', DRESS = '#f0b84a', SLEEVE = '#e9a93a', MITTEN = '#8a63b8', BOW = '#e0609a';
const SHOE = '#4a3a3e', STOCKING = '#fbf6f2', EYE = '#2b2024', MOUTH = '#b5404e', CHEEK = '#f2a0a0', NOSE = '#eaa48a';
const BEAD_COLORS = { red: '#d8312f', green: '#2f9a45', blue: '#2f62d0' } as const;

/** A variant: the compass point the doll faces. */
interface Setting { facing: number }
const VARIANTS: readonly Setting[] = [{ facing: 4 }, { facing: 2 }, { facing: 6 }];

/**
 * Where the doll faces and the posts the goal names, worked out in coordinates: the turn about the upright that takes
 * the doll's own front to its facing, and the posts at its left hand, at its right hand and behind it.
 */
function answerOf({ facing }: Setting): { yaw: number; left: number; right: number; behind: number } {
  const front = compassDirection({ index: facing });
  const yaw = (trig.atan2(front[0], front[2]) * 180) / Math.PI;
  const turn = quatFromEuler([0, yaw, 0]);
  // The left of a figure standing with its head up and facing `front`: up crossed with front.
  const left = cross(UP, front);
  if (dot(rotate(turn, DOLL_FRONT), front) < 0.999 || dot(rotate(turn, DOLL_LEFT), left) < 0.999) {
    throw new Error(`dolls-eye: the doll turned ${yaw} degrees does not face ${COMPASS[facing]} with its left hand to its left`);
  }
  return {
    yaw,
    left: nearestCompassIndex({ direction: left }),
    right: nearestCompassIndex({ direction: scale(left, -1) }),
    behind: nearestCompassIndex({ direction: scale(front, -1) }),
  };
}

/** Where post k's cup holds a bead: the bead's middle, and the cup's floor under it. */
const postCup = ({ index }: { index: number }): { bead: Vec3; floor: Vec3 } => {
  const direction = compassDirection({ index });
  const floorHeight = TABLE_TOP + POST_HEIGHT + CUP_THICK;
  const x = TABLE_X + direction[0] * POST_OUT, z = TABLE_Z + direction[2] * POST_OUT;
  return { bead: [x, floorHeight + BEAD_RADIUS, z], floor: [x, floorHeight, z] };
};
/** Where the tray's cup k holds a bead, and its floor. */
const trayCup = ({ index }: { index: number }): { bead: Vec3; floor: Vec3 } => {
  const floorHeight = STAND_TOP + TRAY_THICK + CUP_THICK;
  const x = STAND_X + (index - 1) * TRAY_CUP_SPACING;
  return { bead: [x, floorHeight + BEAD_RADIUS, STAND_Z], floor: [x, floorHeight, STAND_Z] };
};

/** A cup, its floor's middle at `at` (in the body's frame): a disc, and a collar of blocks round its rim. */
function cupParts({ at }: { at: Vec3 }): PartDef[] {
  const [x, y, z] = at;
  const blockLength = 2 * COLLAR_RADIUS * trig.tan(Math.PI / COLLAR_BLOCKS) + 0.002;
  return [
    part.cylinder(CUP_RADIUS, CUP_THICK, { at: [x, y - CUP_THICK / 2, z], color: CUP_COLOR }),
    ...Array.from({ length: COLLAR_BLOCKS }, (_, block) => {
      const angle = (block * 2 * Math.PI) / COLLAR_BLOCKS;
      return part.box([blockLength, COLLAR_HEIGHT, COLLAR_THICK], {
        at: [x + trig.sin(angle) * COLLAR_RADIUS, y + COLLAR_HEIGHT / 2, z + trig.cos(angle) * COLLAR_RADIUS],
        rot: [0, (angle * 180) / Math.PI, 0], color: CUP_COLOR,
      });
    }),
  ];
}

/** Both sides of a part that has a twin on the doll's other side: `side` 1 is its left (+x), -1 its right. */
const bothSides = (make: (side: 1 | -1) => PartDef[]): PartDef[] => [...make(1), ...make(-1)];

/** One wing of the bow, a flat wedge from the knot out to `side` (1 left, -1 right), in the doll's frame. */
function bowWing({ side, middle }: { side: 1 | -1; middle: Vec3 }): PartDef {
  const [x, y, z] = middle;
  const points: Vec3[] = [];
  for (const depth of [-0.008, 0.008]) {
    points.push([x + side * 0.008, y - 0.012, z + depth], [x + side * 0.008, y + 0.012, z + depth]);
    points.push([x + side * 0.06, y - 0.032, z + depth], [x + side * 0.06, y + 0.032, z + depth]);
  }
  return part.hull(points, { color: BOW });
}

/** The doll in its own frame: feet on y = 0, facing +z, its left hand toward +x. */
function dollParts(): PartDef[] {
  const headMiddle: Vec3 = [0, 0.335, 0];
  const headRadius = 0.06;
  const onHead = ({ x, y, z }: { x: number; y: number; z: number }): Vec3 => [headMiddle[0] + x, headMiddle[1] + y, headMiddle[2] + z];
  const bowMiddle: Vec3 = [0, 0.2, -0.048];
  return [
    // Shoes, their toes out in front; white stockings above them.
    ...bothSides((side) => [
      part.box([0.04, 0.026, 0.075], { at: [side * 0.026, 0.013, 0.016], color: SHOE }),
      part.cylinder(0.013, 0.09, { at: [side * 0.026, 0.026 + 0.045, 0], color: STOCKING }),
    ]),
    // A flared skirt and a bodice.
    part.hull([
      ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => [sideX * 0.075, 0.105, sideZ * 0.055] as Vec3)),
      ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => [sideX * 0.05, 0.205, sideZ * 0.038] as Vec3)),
    ], { color: DRESS }),
    part.box([0.09, 0.07, 0.066], { at: [0, 0.235, 0], color: DRESS }),
    // Two buttons down its front.
    part.ball(0.008, { at: [0, 0.248, 0.034], color: STOCKING }),
    part.ball(0.008, { at: [0, 0.222, 0.034], color: STOCKING }),
    // Arms held straight out to the sides, a mitten on each hand with its thumb up and to the front.
    ...bothSides((side) => [
      part.box([0.115, 0.028, 0.028], { at: [side * 0.1, SHOULDER_HEIGHT, 0], color: SLEEVE }),
      part.ball(0.024, { at: [side * 0.178, SHOULDER_HEIGHT, 0], color: MITTEN }),
      part.ball(0.011, { at: [side * 0.168, SHOULDER_HEIGHT + 0.012, 0.02], color: MITTEN }),
    ]),
    // The neck and the head, hair over its back and crown.
    part.cylinder(0.016, 0.03, { at: [0, 0.282, 0], color: SKIN }),
    part.ball(headRadius, { at: headMiddle, color: SKIN }),
    part.ball(0.061, { at: onHead({ x: 0, y: 0.009, z: -0.014 }), color: HAIR }),
    // The face: two eyes, a nose standing out, cheeks and a mouth.
    ...bothSides((side) => [
      part.ball(0.0095, { at: onHead({ x: side * 0.022, y: 0.008, z: 0.053 }), color: EYE, unlined: true }),
      part.ball(0.009, { at: onHead({ x: side * 0.036, y: -0.012, z: 0.045 }), color: CHEEK, unlined: true, visualOnly: true }),
    ]),
    part.ball(0.012, { at: onHead({ x: 0, y: -0.006, z: 0.062 }), color: NOSE }),
    part.box([0.026, 0.006, 0.008], { at: onHead({ x: 0, y: -0.026, z: 0.054 }), color: MOUTH, unlined: true, visualOnly: true }),
    // The bow on its back: two wings, a knot, and two tails hanging from it.
    bowWing({ side: 1, middle: bowMiddle }),
    bowWing({ side: -1, middle: bowMiddle }),
    part.ball(0.015, { at: [bowMiddle[0], bowMiddle[1], bowMiddle[2] - 0.002], color: BOW }),
    ...bothSides((side) => [
      part.box([0.016, 0.06, 0.006], { at: [side * 0.014, bowMiddle[1] - 0.04, bowMiddle[2] + 0.002], rot: [0, 0, side * 14], color: BOW }),
    ]),
  ];
}

const BEADS = ['red', 'green', 'blue'] as const;
const beadName = ({ color }: { color: (typeof BEADS)[number] }): string => `${color} bead`;

export default defineRoom<Setting>({
  id: 'dolls-eye',
  number: 246,
  title: "Doll's eye",
  group: 'Maps and models',
  abilities: ['spatial-cognition'],
  goal: "Put the red bead on the post at the doll's left hand, the green on the post at its right hand, and the blue on the post behind it.",
  keepsGoal: 'Which post each colour goes on, by the doll\'s own left and right, is the puzzle: a mark on a post would give the answer away, and without the words nothing says the doll\'s hands are the rule.',
  notes: 'The doll and its turntable are fixed. A bead goes down only in a cup, on top of a post or on the tray, or on the floor.',
  palette: 'sherbet',
  size: SIZE,
  spawn: { at: [0, 2.0], look: [0.32, 0.85, 0] },
  variants: VARIANTS,
  solution: (setting): SolutionStep[] => {
    const answer = answerOf(setting);
    return ([['red', answer.left], ['green', answer.right], ['blue', answer.behind]] as const).flatMap(([color, post]) => [
      { take: beadName({ color }) },
      { put: beadName({ color }), at: postCup({ index: post }).floor },
    ]);
  },
  build(r, setting) {
    const answer = answerOf(setting);

    // The table: a round top on a pedestal and a foot, the eight posts standing on its rim, each with its cup.
    const table = r.body({
      name: 'table', at: [TABLE_X, 0, TABLE_Z], fixed: true, color: WOOD,
      parts: [
        part.cylinder(TABLE_RADIUS, TABLE_THICK, { at: [0, TABLE_TOP - TABLE_THICK / 2, 0] }),
        part.cylinder(0.07, TABLE_TOP - TABLE_THICK - 0.04, { at: [0, 0.04 + (TABLE_TOP - TABLE_THICK - 0.04) / 2, 0], color: WOOD_DARK }),
        part.cylinder(0.34, 0.04, { at: [0, 0.02, 0], color: WOOD_DARK }),
        ...COMPASS.flatMap((_, index) => {
          const direction = compassDirection({ index });
          const [x, , z] = [direction[0] * POST_OUT, 0, direction[2] * POST_OUT];
          return [
            part.cylinder(POST_RADIUS, POST_HEIGHT, { at: [x, TABLE_TOP + POST_HEIGHT / 2, z], color: POST_COLOR }),
            ...cupParts({ at: [x, TABLE_TOP + POST_HEIGHT + CUP_THICK, z] }),
          ];
        }),
      ],
    });

    // The turntable and the doll on it, both fixed: set to face the variant's way, and not to be turned.
    r.body({
      name: 'turntable', at: [TABLE_X, TABLE_TOP, TABLE_Z], fixed: true, color: WOOD_DARK,
      parts: [part.cylinder(TURNTABLE_RADIUS, TURNTABLE_THICK, { at: [0, TURNTABLE_THICK / 2, 0] })],
    });
    r.body({ name: 'doll', at: [TABLE_X, DOLL_FOOT, TABLE_Z], rot: [0, answer.yaw, 0], fixed: true, parts: dollParts() });

    // The stand and its tray, with a cup for each bead.
    const stand = r.body({
      name: 'stand', at: [STAND_X, 0, STAND_Z], fixed: true, color: WOOD,
      parts: [
        part.box([0.46, 0.04, 0.3], { at: [0, STAND_TOP - 0.02, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.04, STAND_TOP - 0.04, 0.04], {
          at: [sideX * 0.19, (STAND_TOP - 0.04) / 2, sideZ * 0.11], color: WOOD_DARK,
        }))),
        part.box([0.4, TRAY_THICK, 0.16], { at: [0, STAND_TOP + TRAY_THICK / 2, 0], color: CUP_COLOR }),
        ...[0, 1, 2].flatMap((index) => cupParts({ at: [(index - 1) * TRAY_CUP_SPACING, STAND_TOP + TRAY_THICK + CUP_THICK, 0] })),
      ],
    });

    const beads = BEADS.map((color, index) => r.ball({
      name: beadName({ color }), radius: BEAD_RADIUS, at: trayCup({ index }).bead, mass: BEAD_MASS, color: BEAD_COLORS[color],
      carry: true, seatsOnly: true, linearDamping: 0.4, angularDamping: 0.4,
    }));
    beads.forEach((bead, index) => r.seat({
      name: `tray cup ${index + 1}`, body: stand, at: trayCup({ index }).bead, accepts: beads, orient: 'any', holding: bead,
    }));
    const posts = COMPASS.map((compassPoint, index) => r.seat({
      name: `${compassPoint} post`, body: table, at: postCup({ index }).bead, accepts: beads, orient: 'any',
    }));

    const [red, green, blue] = beads;
    r.goal(posts[answer.left].holds(red), posts[answer.right].holds(green), posts[answer.behind].holds(blue));
  },
});
