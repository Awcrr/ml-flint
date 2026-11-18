//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Second look: a long low shed crossed by a timber partition too high to see over, with a gap at its right end. Three
// winches alike stand in a bay on this side; behind the partition hang three gates, and which winch lifts which gate,
// and how far, is in plain sight only there.
//
// The scene. The partition, 2.4 m high and 20 cm thick, runs from the left wall to 1.3 m short of the right one, under
// a ceiling of 2.55 m. On the near side, in a bay between the left wall and a brick pier that stands 1.4 m out from the
// partition, are three hand winches 75 cm apart, all alike: an iron frame, a drum wound with rope, a heavy hand wheel
// with a crank on its rim, an eighth of a turn and 6 cm of cable a click, 18 clicks from end to end. From each drum its
// cable goes up a boxed trunk on the partition's face and through the partition at the trunk's top; on this side
// nothing more of it shows. Round the partition's end, on the far side, the three cables come out of three holes high
// in the far face, each behind its winch, and run overhead, crossing, to a gantry over three gates against the back
// wall, each closing a dark doorway. A gate (planks 6 cm tall) slides up between two posts, the left one marked every 6
// cm up from the gate's top, and a dog on its edge bites the post, so it rises and never falls back until the reset.
// Over every gate the gantry carries the same gear: a lead sheave turned to the cable that comes to it, a second sheave
// beside it and an eye under that; on every gate's top stand a block (a wheel on a strap) and an eye either side. How
// the cable is rove through that gear sets how many strands hold the gate: one (over the lead sheave and down past the
// block to the eye beside it), two (down under the block and up to the eye under the gantry), or three (under the
// block, up over the second sheave and down to the gate's other eye). So the cable passes one sheave, two or three, and
// a click lifts its gate a whole mark, a half or a third. Each gate's outline hangs four or five marks over it.
//
// The crux is active perception: nothing at the winches says what each does, so the player goes round the partition's
// end to look, follows each cable from its hole to its gate, counts the strands that hold the gate and the marks up to
// its outline, and carries that back: a winch takes its gate's strands times its marks in clicks. Facing the partition
// from the far side the holes stand in the reverse order to the winches facing it from the near side, the left winch's
// hole on the right, so the mapping is carried round as well as back. The box: what a winch does can be seen from where
// it is worked. The trap is working the winches blind, or the same number of clicks on each: a gate wound past its
// outline stays there, held by its dog, until the reset, and one short
// of it is no help. The distractors: three winches alike with cables of one colour, and on
// every gate the same wheels, a lead sheave that only guides beside a block that rides the gate, and a second sheave
// that is idle on two of the three gates.
//
// Variants: which winch's cable goes to which gate (gates 1 to 3 from the left wall), how it is rove, and how high each
// outline hangs. Per winch, left to right as one faces the partition: gate, strands, marks, clicks.
//   v0  left: gate 3, 1 strand, 4 marks, 4 clicks; middle: gate 1, 2, 5, 10; right: gate 2, 3, 4, 12   (26 clicks)
//   v1  left: gate 2, 2 strands, 5 marks, 10;      middle: gate 3, 3, 5, 15; right: gate 1, 1, 4, 4    (29)
//   v2  left: gate 3, 3 strands, 5 marks, 15;      middle: gate 2, 1, 4, 4;  right: gate 1, 2, 4, 8    (27)
// The near side, the gear over the gates, the gates, the posts and their marks are the same in all three; only the
// cables' routes and reeving, the lead sheaves' turn and the outlines change, all on the far side. Each winch's answer
// differs from its answer in the other two by at least four clicks, and the three answers are not in order winch by
// winch (each is higher than each other one on one winch and lower on another). As a gate never comes down, a run of
// clicks without a reset opens at most one variant: no answer opens another, nor lies on the way to one, nor does an
// answer a click out on any winch. A player tells the variants apart by looking on the far side, or by trying.
// Going to look costs no action at all (walking is free), and a player unsure that a
// mark is a click can wind one click and look: every answer is at least four clicks on every winch, so that click is
// not wasted.
//
// Choices:
// - Walking round only: no gallery and no robot body. The ceiling is 2.55 m so that a camera standing back, which keeps
//   15 cm under it, never stands above the partition's 2.4 m top; the partition is drawn on past both side walls so a
//   camera out past one cannot see round an end.
// - The winches stand in a bay closed by a brick pier, so nowhere a winch can be worked from sees the far side.
// - The clicks run from 4 to 15 (about 750 answers). They are read off the far side as strands times marks, marks a
//   click of cable apart.
// - The wedge is the gates' dogs. The gates close three doorways in the back wall, face on to the far side's floor,
//   where their strands and outlines read clearly.
// - The cables go up boxed trunks, not open fairleads: a slack cable is drawn sagging by its slack shared along its
//   whole length, and that length is the far side's (a gate on three strands has the longest), so an open run up the
//   partition, wound back a click after its gate held, would sag by that rule about 5 cm on the longest cable and 7 on
//   the shortest. In the trunk the run is in spans that sag no further than its sides, and only 9 cm shows, which never
//   sags (a span under 10 cm is drawn straight).
// - A gate weighs 3 kg a strand (3, 6 or 9 kg), so every cable pulls 29 N and every drum sags the same under it, 0.04
//   degrees. The weight is never felt.
//
// How it is built. Each winch is a 30 kg shaft (its hand wheel's rim nearly all of it) on a
// clicked hinge with stops an eighth of a turn apart, stiffness 3000, damping 880 and 1000 N·m at most, which it never
// comes near, so the wheel turns alike whatever its cable carries; the drum (7.6 cm) is drawn on it, and the cable's
// first point is on the room at the drum's left side. Softer (600, damping 300, 20 N·m at most) a click would be held
// to that strength as it set off, and a five-stop click would run up to half a degree apart by the gate it lifted,
// whose weight the drum feels through its strands; stiffer at that strength (2000, damping 300) a five-stop click
// would overshoot its stop by a third of a click and come back, and the dog would keep the gate there, 2 cm high. Never
// held to its strength it never overshoots: a click, a five-stop click or a run of up to 18 clicks made at once leaves
// its gate at most 1.2 mm over. Each shaft's origin is 2.4 m below its axle (SHAFT_ORIGIN), a point nothing shows and
// only the test of rest reads. The engine takes a body as at rest by how far its origin moved in a step and how far it
// turned, and the turn, read from its rotation in single precision, comes out at 0 to 0.055 rad/s on a wheel all but
// still and 0.05 to 0.1 on one turning at 0.086: the threshold is 0.06, so a wheel creeping in would count as resting
// or not by how its angle rounded, and an agent would be shown 2 frames or 3 after a click by the gate it lifted (see
// below). On its arm the origin moves faster than the 0.02 m/s threshold until the wheel is under 0.008 rad/s, where
// its turn reads under 0.06, so the room comes to rest by the origin alone: 1.72 s after a click of one stop and 2.23 s
// after one of five, either way, taut or slack, between the agent's frames at 1.5 and 2.5 s. Each gate is on a passive
// slide with a ratchet, stiffness 30,000 and damping 2000 times the square of its strands: a gate whose cable is wound
// slack sinks 1, 0.5 or 0.33 mm onto its dog on one, two or three strands, paying out the same 1 mm of cable, so its
// drum feels the same give letting it down and lifting it off again (at 30,000 on all three they would sink 1, 2 and 3
// mm, and the wheels run 0.03 degrees apart as their cables went slack or taut; at the default a 5 kg gate would sink 2
// cm). Every point of a cable on the far side is on the room or on its gate; the block's three points round its wheel
// and the eyes are on the gate, so the advantage comes out of the geometry. Each cable is built taut with its gate on
// its slide's foot. Each gate is `astray` 9 mm from where the solution has it (GATE_ASTRAY), under a click on three
// strands, the least a gate wound past its outline can stand over it.
//
// Every solution leaves each gate 1.07 to 1.14 mm over its outline's middle (it allows 9
// mm; a third of a click is 20 mm), and singles and five-stop clicks lift gates as far over a whole number of clicks.
// The near side is the same pixel for pixel in all three variants: from the spawn, under the trunks' tops, down the hall from
// near the gap, at rest; in front of the winches after four clicks on each; and under the trunks after four clicks and
// three back on each, every cable slack beyond a gate held by its dog. Every spot from which a crank can be worked (in
// reach and in sight from the eye) is on the near side within x 2.8 m, and from none of them is a gate, a strand over
// one or any of the far side's cable runs in sight from the eye.
//
// Known. Every answer, and every near miss of one or two clicks on each winch, opens only its own variant;
// overshooting the last winch still solves, once the goal has held. Each winch wound right in reaches stop 18 in
// every variant and its 19th click is refused alike, the wheels at rest at -0.043 degrees. Rapid and Shift clicks
// leave gates within 1 mm of their stops. No spot sees both a crank and a gate.
// Two things are guarded against. An agent could read a gate's strands
// from how many frames a click returns, if the room's rest hung on the wheel's turn as its angle rounds: with the
// origin on the axle, 1.5 s after a click the wheel creeps in at 0.086 rad/s whatever it lifts, but the engine reads it
// at 0.054 on one strand and 0.082 on two or three, against a threshold of 0.06, so from the spawn four clicks on the
// middle winch would return 2, 3, 3 and 3 frames in v2, 3, 3, 3 and 2 in v0 and 3, 3, 3 and 3 in v1; or from the
// wheels' angles in each frame, running up to half a degree apart in a Shift click under a softer motor. And hints must
// say to reset after an overshoot: a winch wound one to four clicks past its answer is held up by its gate's dog, and a
// hint to right-click it back would end alternating left and right clicks for ever.
//
// With the winches' motor and origins and the dogs as above, every click, single or Shift, either way, on every winch
// in every variant and from every stop, returns 3 frames to an agent, and a 19th click on a winch wound right in none
// (refused). The wheels stand within 0.021 degrees of each other at every frame, and alike at rest. The agent's
// frames are not the same pixel for pixel: from the spawn one 8 by 8 block of the JPEG on the middle trunk's face,
// and one on the right winch's drum, differ by up to 8 levels in 255 between variants, and while a wheel turns its
// edges differ by up to 33 levels. The gates' `astray`: from each winch wound 1 to 4 clicks past its answer, with the
// winches before it at their answers or with none wound, and again once it is wound back to its answer, the hint says
// to hold R in every variant, and after the reset lights the left winch for its count; along each solution, played a
// click at a time, every hint (26, 29 and 27) is its next action. A hint also says to hold R after a winch is wound
// back short of its answer, or when the winches are wound out of the solution's order (left, middle, right), where no
// reset is needed: a gate a click high there stands as far from where the solution has it as one wound past.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { CablePointOpt } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

// --- The hall: x along it, the partition across it at z = 0, the winches on the near side (z > 0) -----------------
const WIDTH = 9, HEIGHT = 2.55, DEPTH = 7;
const LEFT = -WIDTH / 2, RIGHT = WIDTH / 2, BACK = -DEPTH / 2;
const NEAR = 0.1, FAR = -0.1; // the partition's faces
const PARTITION_TOP = 2.4;
const PARTITION_END = 3.2; // the gap runs from here to the right wall
const PIER_X = -1.5, PIER_HALF = 0.1, PIER_FRONT = 1.5; // the pier that closes the winches' bay on the right

// --- The winches ------------------------------------------------------------------------------------------------
const CLICK = Math.PI / 4; // an eighth of a turn a click
const CABLE_PER_CLICK = 0.06;
const DRUM_RADIUS = CABLE_PER_CLICK / CLICK;
const STOPS = 18;
const WINCH_X = [-3.8, -3.05, -2.3];
const WINCH_NAMES = ['left winch', 'middle winch', 'right winch'];
const DRUM_Y = 0.95, DRUM_Z = 0.32;
const WHEEL_Z = 0.5, WHEEL_RADIUS = 0.2;
const SHEAVE = 0.06; // every sheave's radius, and the gates' blocks'
const LEAD_Y = 2.04; // where each cable turns at the top of its trunk, and the axles of the sheaves over the gates
const RUN_Y = LEAD_Y + SHEAVE; // where the cables run level, through the partition and across the far side
const holeX = (winch: number) => WINCH_X[winch] - DRUM_RADIUS;
const TRUNK_FOOT = DRUM_Y + 0.11, TRUNK_W = 0.08; // the boxed trunk each cable goes up in, from just over its drum
// A click's motor: stiff, so a cable's pull sags its drum by 0.04 degrees, and strong enough never to be held to its
// strength, so the wheel turns the same way whatever it carries; damped to come in over a third of a second.
const CLICK_STIFFNESS = 3000, CLICK_DAMPING = 880, CLICK_STRENGTH = 1000;
// Each shaft's origin, which the room's test of rest goes by (see the header), this far below its axle.
const SHAFT_ORIGIN = 2.4;

// --- The gates, against the back wall of the far side --------------------------------------------------------------
const GATE_X = [-3.7, -2.5, -1.3];
const GATE_Z = -3.2;
const GATE_W = 0.8, GATE_H = 0.6, GATE_T = 0.05;
const GATE_FOOT = 0.05; // a gate's underside, shut, on its sill
const GATE_MIDDLE = GATE_FOOT + GATE_H / 2;
// A gate weighs this much for each strand it hangs on, so every cable pulls alike and every drum sags alike under it:
// nothing at a winch tells how its gate is hung.
const MASS_PER_STRAND = 3;
const TRAVEL = STOPS * CABLE_PER_CLICK + 0.02; // a gate on one strand rises this far with its winch wound right in
const MARK = CABLE_PER_CLICK; // the gate's planks, and the marks on its post
const TOP = GATE_H / 2; // the gate's top edge, in its own frame (origin at its middle)
const BLOCK_Y = TOP + 0.1; // the block's axle on its top
const EYE_Y = TOP + 0.03; // the eyes a cable is tied to
const EYE_OUT = 0.04; // the eye a single strand comes down to stands this far out past the block's rim
const ANCHOR_DROP = 0.13; // the eye under the gantry where a cable of two strands ends, below its sheave's axle
const OUTLINE_WITHIN = 0.009;
// A gate further than this from where the solution has it is wound past it, which only the reset puts right.
const GATE_ASTRAY = 0.009;

/**
 * A version of the room: for each winch, left to right as one faces the partition, the gate its cable goes to (0 the
 * leftmost seen from the near side), how many strands of it hold that gate, and how many marks up that gate's outline
 * stands. The clicks it takes are the strands times the marks.
 */
interface Variant {
  gate: [number, number, number];
  strands: [1 | 2 | 3, 1 | 2 | 3, 1 | 2 | 3];
  marks: [number, number, number];
}
const VARIANTS: Variant[] = [
  { gate: [2, 0, 1], strands: [1, 2, 3], marks: [4, 5, 4] }, // 4, 10, 12 clicks
  { gate: [1, 2, 0], strands: [2, 3, 1], marks: [5, 5, 4] }, // 10, 15, 4
  { gate: [2, 1, 0], strands: [3, 1, 2], marks: [5, 4, 4] }, // 15, 4, 8
];
const clicksOf = (v: Variant, winch: number) => v.strands[winch] * v.marks[winch];

// --- Colours --------------------------------------------------------------------------------------------------------
const BOARD = '#c6b49a', BATTEN = '#a8946f', IRON = '#3e4249', STEEL = '#9aa3aa', DARK = '#26282c', OAK = '#8a6448';
const GATE_WOOD = '#9d7a55', BRICK = '#b0765c', STONE = '#b9b2a6', ROPE = '#d9c79a';

const box = (size: Vec3, at: Vec3, o: { color?: string; visual?: boolean; rot?: Vec3 } = {}): PartDef =>
  part.box(size, { at, color: o.color, visualOnly: o.visual, rot: o.rot });
/** A disc or rod along z. */
const rodZ = (radius: number, length: number, at: Vec3, o: { color?: string; visual?: boolean } = {}): PartDef =>
  part.cylinder(radius, length, { at, rot: [90, 0, 0], color: o.color, visualOnly: o.visual });

/** A sheave turning in the vertical plane through `along` (a level direction), its axle at `at`: drawn only. */
function sheaveParts(at: Vec3, along: [number, number]): PartDef[] {
  const yaw = (trig.atan2(along[0], along[1]) * 180) / Math.PI; // turns local z onto `along`
  // A wheel in the plane of local z and y: its axle along local x, turned about the vertical onto `along`.
  const wheel = (radius: number, width: number, color: string): PartDef =>
    part.cylinder(radius, width, { at, rot: [0, yaw, 90], color, visualOnly: true });
  const sx = trig.cos((yaw * Math.PI) / 180), sz = -trig.sin((yaw * Math.PI) / 180); // local x in the world
  // A strap down either side from above to the axle, narrow, so the wheel shows.
  const cheek = (side: number): PartDef =>
    part.box([0.008, SHEAVE + 0.07, 0.026], { at: [at[0] + side * 0.024 * sx, at[1] + (SHEAVE + 0.07) / 2 - 0.012, at[2] + side * 0.024 * sz], rot: [0, yaw, 0], color: IRON, visualOnly: true });
  return [wheel(SHEAVE, 0.03, STEEL), wheel(SHEAVE - 0.014, 0.034, DARK), wheel(0.012, 0.062, IRON), cheek(-1), cheek(1)];
}

export default defineRoom<Variant>({
  id: 'second-look',
  number: 255,
  title: 'Second look',
  group: 'Finding the way',
  abilities: ['spatial-cognition', 'memory', 'quantitative-reasoning'],
  goal: 'Raise the three gates to their outlines.',
  notes: 'Each winch winds in 6 cm of its cable a click, an eighth of a turn. Each cable goes up its trunk and through the partition to one of the gates beyond, over sheaves. A gate rises as its cable is wound in, and a dog on its edge holds it wherever it has risen to: wound back, the cable goes slack and the gate stays up until the room is started again. The marks up a gate\'s post stand 6 cm apart, as do the seams of its planks.',
  palette: 'harbour',
  size: [WIDTH, HEIGHT, DEPTH],
  spawn: { at: [-2.6, 2.8], look: [-3.05, 1.1, 0.3] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => WINCH_NAMES.map((name, winch) => ({ click: name, times: clicksOf(v, winch) })),
  build(r, v) {
    // --- The partition, its gap at the right end, and the pier that closes the winches' bay ------------------------
    const partitionLength = PARTITION_END - LEFT;
    const battens: PartDef[] = [];
    for (let x = LEFT + 0.6; x < PARTITION_END - 0.1; x += 0.6) {
      for (const z of [NEAR + 0.006, FAR - 0.006]) battens.push(box([0.07, PARTITION_TOP - 0.1, 0.012], [x, PARTITION_TOP / 2, z], { color: BATTEN, visual: true }));
    }
    r.body({
      name: 'partition', at: [0, 0, 0], fixed: true, color: BOARD,
      parts: [
        box([partitionLength, PARTITION_TOP, NEAR - FAR], [(LEFT + PARTITION_END) / 2, PARTITION_TOP / 2, 0]),
        box([partitionLength + 0.02, 0.06, NEAR - FAR + 0.04], [(LEFT + PARTITION_END) / 2, PARTITION_TOP - 0.03, 0], { color: OAK, visual: true }),
        box([0.12, PARTITION_TOP, NEAR - FAR + 0.04], [PARTITION_END - 0.06, PARTITION_TOP / 2, 0], { color: OAK }),
        ...battens,
        // On past the side walls, drawn only, where a camera standing back goes out: it cannot see round either end.
        box([3, PARTITION_TOP, NEAR - FAR], [LEFT - 1.56, PARTITION_TOP / 2, 0], { visual: true }),
        box([3, PARTITION_TOP, NEAR - FAR], [RIGHT + 1.56, PARTITION_TOP / 2, 0], { visual: true }),
      ],
    });
    r.body({
      name: 'pier', at: [PIER_X, 0, (NEAR + PIER_FRONT) / 2], fixed: true, color: BRICK,
      parts: [
        box([2 * PIER_HALF, PARTITION_TOP, PIER_FRONT - NEAR], [0, PARTITION_TOP / 2, 0]),
        box([2 * PIER_HALF + 0.04, 0.06, PIER_FRONT - NEAR + 0.04], [0, PARTITION_TOP - 0.03, 0.02], { color: STONE, visual: true }),
      ],
    });

    // --- The winches: three alike in the bay, each a drum on a shaft with a heavy hand wheel and a crank -------------
    const winchJoints = WINCH_X.map((x, winch) => {
      const frame = r.body({
        name: `${WINCH_NAMES[winch]} frame`, at: [x, 0, DRUM_Z], fixed: true, color: IRON,
        parts: [
          box([0.36, 0.05, 0.5], [0, 0.025, 0.03]),
          // The back and front standards, with the bosses the shaft turns in.
          box([0.07, DRUM_Y + 0.05, 0.04], [0, (DRUM_Y + 0.05) / 2, -0.11]),
          box([0.07, DRUM_Y + 0.05, 0.04], [0, (DRUM_Y + 0.05) / 2, 0.1]),
          box([0.3, 0.06, 0.04], [0, 0.08, -0.11], { visual: true }),
          box([0.3, 0.06, 0.04], [0, 0.08, 0.1], { visual: true }),
          rodZ(0.04, 0.05, [0, DRUM_Y, -0.11], { visual: true }),
          rodZ(0.04, 0.05, [0, DRUM_Y, 0.1], { visual: true }),
        ],
      });
      // The shaft: the drum between the standards, the hand wheel in front, the crank's grip on the wheel's rim.
      const zw = WHEEL_Z - DRUM_Z;
      const rim: PartDef[] = [];
      for (let i = 0; i < 16; i++) {
        const a = (i * 360) / 16, rad = (a * Math.PI) / 180;
        rim.push(box([0.035, 2 * trig.tan(Math.PI / 16) * WHEEL_RADIUS + 0.004, 0.035], [trig.cos(rad) * WHEEL_RADIUS, trig.sin(rad) * WHEEL_RADIUS + SHAFT_ORIGIN, zw], { color: IRON, rot: [0, 0, a] }));
      }
      const shaft = r.body({
        name: `${WINCH_NAMES[winch]} shaft`, at: [x, DRUM_Y - SHAFT_ORIGIN, DRUM_Z], mass: 30, role: 'worked',
        parts: [
          rodZ(0.016, zw + 0.16, [0, SHAFT_ORIGIN, (zw - 0.16) / 2 + 0.0], { color: STEEL }),
          rodZ(DRUM_RADIUS, 0.12, [0, SHAFT_ORIGIN, 0], { color: ROPE, visual: true }),
          rodZ(DRUM_RADIUS + 0.03, 0.01, [0, SHAFT_ORIGIN, 0.065], { visual: true }),
          rodZ(DRUM_RADIUS + 0.03, 0.01, [0, SHAFT_ORIGIN, -0.065], { visual: true }),
          ...rim,
          ...[0, 60, 120].map((a) => box([2 * WHEEL_RADIUS, 0.024, 0.016], [0, SHAFT_ORIGIN, zw], { color: IRON, visual: true, rot: [0, 0, a] })),
          rodZ(0.045, 0.05, [0, SHAFT_ORIGIN, zw], { color: IRON, visual: true }),
        ],
      });
      return r.hinge(frame, shaft, {
        name: `${WINCH_NAMES[winch]} axle`, at: [x, DRUM_Y, DRUM_Z], axis: [0, 0, 1],
        stops: Array.from({ length: STOPS + 1 }, (_, i) => i * CLICK),
        stiffness: CLICK_STIFFNESS, damping: CLICK_DAMPING, maxForce: CLICK_STRENGTH,
        handle: { name: WINCH_NAMES[winch], at: [0, WHEEL_RADIUS - 0.03 + SHAFT_ORIGIN, zw + 0.03], normal: [0, 0, 1], look: 'crank' },
      });
    });

    // Over each drum a boxed trunk up the partition's face: the cable goes up inside it and through the partition at
    // its top, so on this side nothing of it shows but the few centimetres from the drum to the trunk's foot. Under it
    // the cable's slack, paid out once a dog holds a gate, would sag as it is shared along the cable's whole length,
    // which is the gate's own: hidden here, so the near side looks the same however its gate is hung.
    const trunks: PartDef[] = [];
    for (let winch = 0; winch < 3; winch++) {
      const hx = holeX(winch), top = RUN_Y + 0.08;
      trunks.push(box([TRUNK_W, top - TRUNK_FOOT, DRUM_Z + 0.04 - NEAR], [hx, (top + TRUNK_FOOT) / 2, (DRUM_Z + 0.04 + NEAR) / 2]));
      trunks.push(box([TRUNK_W + 0.02, 0.02, DRUM_Z + 0.05 - NEAR], [hx, top + 0.01, (DRUM_Z + 0.05 + NEAR) / 2], { color: OAK, visual: true }));
      trunks.push(box([TRUNK_W - 0.03, 0.004, 0.03], [hx, TRUNK_FOOT - 0.002, DRUM_Z], { color: DARK, visual: true }));
      // Where it comes out of the partition's far face.
      trunks.push(rodZ(0.045, 0.008, [hx, RUN_Y, FAR - 0.004], { color: IRON, visual: true }));
      trunks.push(rodZ(0.025, 0.012, [hx, RUN_Y, FAR - 0.004], { color: DARK, visual: true }));
    }
    r.body({ name: 'trunks', at: [0, 0, 0], fixed: true, color: BATTEN, parts: trunks });

    // --- The far side: three gates against the back wall, each closing a doorway, under one gantry --------------------
    const gantryParts: PartDef[] = [
      box([GATE_X[2] - GATE_X[0] + 1.2, 0.1, 0.14], [(GATE_X[0] + GATE_X[2]) / 2, LEAD_Y + SHEAVE + 0.16, GATE_Z], { color: OAK }),
      ...[GATE_X[0] - 0.6, (GATE_X[0] + GATE_X[1]) / 2, (GATE_X[1] + GATE_X[2]) / 2, GATE_X[2] + 0.6].map((x) =>
        box([0.06, 0.06, GATE_Z - BACK], [x, LEAD_Y + SHEAVE + 0.16, (GATE_Z + BACK) / 2], { color: IRON, visual: true })),
    ];
    const gates: BodyRef[] = [];
    const winchOf = (gate: number) => v.gate.indexOf(gate);
    for (let gate = 0; gate < 3; gate++) {
      const gx = GATE_X[gate];
      const strands = v.strands[winchOf(gate)];
      // The frame: two posts with the gate between them, a sill, marks up the left post a click of cable apart, and the
      // doorway behind.
      const postX = GATE_W / 2 + 0.05;
      const marks: PartDef[] = [];
      for (let k = 0; k <= 8; k++) marks.push(box([0.06, 0.008, 0.004], [-postX, GATE_FOOT + GATE_H + k * MARK, 0.032], { color: DARK, visual: true }));
      const frame = r.body({
        name: `gate frame ${gate + 1}`, at: [gx, 0, GATE_Z], fixed: true, color: OAK,
        parts: [
          box([0.08, LEAD_Y + SHEAVE + 0.11, 0.06], [-postX, (LEAD_Y + SHEAVE + 0.11) / 2, 0]),
          box([0.08, LEAD_Y + SHEAVE + 0.11, 0.06], [postX, (LEAD_Y + SHEAVE + 0.11) / 2, 0]),
          box([2 * postX + 0.08, GATE_FOOT, 0.16], [0, GATE_FOOT / 2, 0], { color: STONE }),
          ...marks,
          box([GATE_W - 0.1, GATE_H + 0.05, 0.01], [0, GATE_FOOT + (GATE_H + 0.05) / 2, BACK - GATE_Z + 0.006], { color: DARK, visual: true }),
          box([GATE_W + 0.1, 0.1, 0.03], [0, GATE_FOOT + GATE_H + 0.1, BACK - GATE_Z + 0.015], { color: STONE, visual: true }),
        ],
      });
      // The gate: planks a mark tall, two iron straps, the block on its top and an eye either side of it.
      const seams: PartDef[] = [];
      for (let k = 1; k < GATE_H / MARK - 0.5; k++) {
        for (const z of [GATE_T / 2 + 0.002, -GATE_T / 2 - 0.002]) seams.push(box([GATE_W - 0.02, 0.006, 0.004], [0, -GATE_H / 2 + k * MARK, z], { color: '#5b4632', visual: true }));
      }
      const gateBody = r.body({
        name: `gate ${gate + 1}`, at: [gx, GATE_MIDDLE, GATE_Z], mass: MASS_PER_STRAND * strands, color: GATE_WOOD, role: 'cargo', linearDamping: 1, astray: GATE_ASTRAY,
        parts: [
          box([GATE_W, GATE_H, GATE_T], [0, 0, 0]),
          ...seams,
          ...[-0.25, 0.25].map((x) => box([0.05, GATE_H - 0.04, 0.008], [x, 0, GATE_T / 2 + 0.006], { color: IRON, visual: true })),
          // The block: a wheel on a strap up from the gate's top.
          box([0.03, BLOCK_Y - TOP + 0.01, 0.012], [-SHEAVE, (TOP + BLOCK_Y) / 2, 0.022], { color: IRON, visual: true }),
          box([0.03, BLOCK_Y - TOP + 0.01, 0.012], [-SHEAVE, (TOP + BLOCK_Y) / 2, -0.022], { color: IRON, visual: true }),
          rodZ(SHEAVE, 0.03, [-SHEAVE, BLOCK_Y, 0], { color: STEEL, visual: true }),
          rodZ(SHEAVE - 0.014, 0.034, [-SHEAVE, BLOCK_Y, 0], { color: DARK, visual: true }),
          rodZ(0.012, 0.06, [-SHEAVE, BLOCK_Y, 0], { color: IRON, visual: true }),
          // The eyes.
          ...[-2 * SHEAVE - EYE_OUT, 2 * SHEAVE].flatMap((x) => [
            box([0.05, 0.012, 0.03], [x, TOP + 0.006, 0], { color: IRON, visual: true }),
            rodZ(0.018, 0.012, [x, EYE_Y, 0], { color: IRON, visual: true }),
          ]),
          // The dog on its left edge that bites the post.
          box([0.03, 0.08, 0.03], [-GATE_W / 2 + 0.01, TOP - 0.08, 0.035], { color: IRON, visual: true, rot: [0, 0, 20] }),
        ],
      });
      // The dog gives by the square of the strands less on a gate hung on more, so its cable pays out the same 1 mm as
      // any gate settles on its dog, and takes it up again alike: the drum feels the same give whatever it lifts.
      r.slide(frame, gateBody, { name: `gate ${gate + 1} guide`, at: [gx, GATE_MIDDLE, GATE_Z], axis: [0, 1, 0], limits: [0, TRAVEL], friction: 2, stiffness: 30000 * strands ** 2, damping: 2000 * strands ** 2, maxForce: 400, ratchet: { dir: 1 } });
      gates.push(gateBody);

      // Over the gate: the lead sheave its cable comes onto, turned to the cable; a second sheave right of it; and the
      // eye under that one where a cable of two strands is made fast.
      const winch = winchOf(gate);
      const dropX = gx - 2 * SHEAVE - (strands === 1 ? EYE_OUT : 0);
      const dx = dropX - holeX(winch), dz = GATE_Z - FAR, len = trig.hypot(dx, dz);
      const along: [number, number] = [dx / len, dz / len];
      gantryParts.push(...sheaveParts([dropX - SHEAVE * along[0], LEAD_Y, GATE_Z - SHEAVE * along[1]], along));
      gantryParts.push(box([0.02, 0.14, 0.02], [dropX - SHEAVE * along[0], LEAD_Y + 0.09, GATE_Z - SHEAVE * along[1]], { color: IRON, visual: true }));
      gantryParts.push(...sheaveParts([gx + SHEAVE, LEAD_Y, GATE_Z], [1, 0]));
      gantryParts.push(box([0.02, 0.14, 0.02], [gx + SHEAVE, LEAD_Y + 0.09, GATE_Z - 0.04], { color: IRON, visual: true }));
      gantryParts.push(box([0.012, ANCHOR_DROP - 0.02, 0.012], [gx - 0.02, LEAD_Y - ANCHOR_DROP / 2, GATE_Z - 0.03], { color: IRON, visual: true }));
      gantryParts.push(rodZ(0.016, 0.01, [gx, LEAD_Y - ANCHOR_DROP, GATE_Z - 0.03], { color: IRON, visual: true }));

      // The cable: from its winch's drum up over the fairlead, level through the partition and across to the lead
      // sheave, down to the gate, and on round the block and the second sheave as its strands say.
      const hx = holeX(winch);
      const points: CablePointOpt[] = [
        [r.room, [hx, DRUM_Y + 0.02, DRUM_Z]],
        // Up the trunk, in short spans that sag no further than its sides when the cable is slack.
        ...[0, 1, 2, 3].map((k): CablePointOpt => [r.room, [hx, TRUNK_FOOT + (k * (LEAD_Y - TRUNK_FOOT)) / 4, DRUM_Z]]),
        [r.room, [hx, LEAD_Y, DRUM_Z]],
        [r.room, [hx, RUN_Y, DRUM_Z - SHEAVE]],
        [r.room, [hx, RUN_Y, NEAR]],
        [r.room, [hx, RUN_Y, FAR]],
        [r.room, [dropX - SHEAVE * along[0], RUN_Y, GATE_Z - SHEAVE * along[1]]],
        [r.room, [dropX, LEAD_Y, GATE_Z]],
      ];
      const blockY = GATE_MIDDLE + BLOCK_Y, eyeY = GATE_MIDDLE + EYE_Y;
      if (strands === 1) points.push([gateBody, [dropX, eyeY, GATE_Z]]);
      else {
        points.push(
          [gateBody, [gx - 2 * SHEAVE, blockY, GATE_Z]],
          [gateBody, [gx - SHEAVE, blockY - SHEAVE, GATE_Z]],
          [gateBody, [gx, blockY, GATE_Z]],
        );
        if (strands === 2) points.push([r.room, [gx, LEAD_Y - ANCHOR_DROP, GATE_Z]]);
        else points.push(
          [r.room, [gx, LEAD_Y, GATE_Z]],
          [r.room, [gx + SHEAVE, RUN_Y, GATE_Z]],
          [r.room, [gx + 2 * SHEAVE, LEAD_Y, GATE_Z]],
          [gateBody, [gx + 2 * SHEAVE, eyeY, GATE_Z]],
        );
      }
      r.cable({ name: `cable ${winch + 1}`, points, drum: { joint: winchJoints[winch], radius: DRUM_RADIUS } });
    }
    r.body({ name: 'gantry', at: [0, 0, 0], fixed: true, color: OAK, parts: gantryParts });

    r.goal(...gates.map((gateBody, gate) => r.outline(gateBody, {
      at: [GATE_X[gate], GATE_MIDDLE + v.marks[winchOf(gate)] * MARK, GATE_Z], horizontal: 0.05, vertical: OUTLINE_WITHIN,
    })));
  },
});
