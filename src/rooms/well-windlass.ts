//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Well head and windlass: a rope that holds the bucket's weight with little to spare, and a lid that a spring snatches
// from under the bucket. Wound in taut first, the rope lets the bucket down; with its slack left in, the fall snaps it.
//
// A square stone well head stands against the back wall of a farmyard shed: a curb 1.5 m high round a shaft 0.7 m
// across that goes down to the floor, two stone piers on its side walls carrying twin beams, and a windlass on the
// right (a 5 cm drum and a heavy iron handwheel, a twelfth of a turn a click: 2.6 cm of rope). The rope runs from the
// drum up over an end sheave at the beams' end, down round a pulley block that hangs in an iron cage beside the
// windlass, up over a middle sheave, along between the beams to the head pulley over the shaft, and down to the bail of
// an 8 kg oak bucket. It parts at 110 N; the bucket weighs 78 N. The bucket stands in an iron guide (a ring round its
// foot, a ring just under its rim, bars between) on the lid, a plank in a rebate 10 cm below the curb's top, on a slide
// out through a slot in the left wall into a box, where a spring pulls it with 180 N. A lug on the plank bears on the
// nose of the latch, a lever on an axle along the front edge of the curb's top, its arms under an iron hood, its yellow
// paddle hanging over the curb's front face. A pole lies on two pegs on the curb's front. Pushed back by the pole, the
// paddle lifts the nose and the lid is gone: it clears the bucket's foot in about a twentieth of a second. The rope's
// slack, which the variant sets, hangs in the loop round the pulley block, which hangs half the slack below the top of
// its cage (35, 47 or 58 cm), rises 1.3 cm a click as the windlass winds in, and reaches the top at the click that
// takes the last of the slack and lifts the bucket. The curb stands nearly at eye height and the shaft is narrow, so
// only its top few centimetres can be seen into. A mirror hung between the piers over the back of the shaft, tilted 36
// degrees, shows the shaft from above: its dark lining, the white water mark painted round it where the bucket's foot
// must come, and the bucket's outline hanging with its foot at the mark; the bucket shrinks into the white band as it
// goes down. Until the lid goes it shows the guide and the bucket.
//
// Crux: a rope that holds a hanging bucket snaps when the bucket falls onto it from a hand's breadth. It stops the fall
// in a step or two, so it pulls many times the bucket's weight: from 12 cm of fall it held (up to about 740 N for a
// step), from 15 cm it held now and then, from 17 cm it snapped. So wind the slack in until the bucket just lifts (or
// the block nearly reaches the top of its cage), then trip the latch: the lid leaves, the bucket hangs where it was,
// and the windlass lets it down the shaft to the mark, read in the mirror.
//
// Trap: the latch first. The lid flies, the bucket drops the rope's slack (70 cm at the least), the rope snaps and the
// bucket lies at the bottom of the shaft until the reset. The near miss: winding in part of the slack and leaving 17 cm
// or more snaps it the same way. False insight: paying out first, to give it room, only lengthens the fall. Decoys: a
// sack of straw by the curb, to drop down the shaft as a cushion (the shaft opens only when the lid goes, and the rope
// takes the bucket far above the floor anyway); a coil of stout rope on a peg on the right pier, with no drum, sheave
// or eye to go on. Each weighs 2 kg; the coil set in the guide on the bucket rides down with it, and the answer still
// opens; the sack does not fit in the guide.
//
// Variants: how much slack the rope has, and how deep the mark is (the bucket's foot below the lid's top).
//   v0  0.70 m of slack, the mark 0.51 m down: 27 clicks in (the last lifts the bucket 1 cm), the latch, 20 out
//   v1  0.93 m of slack, the mark 0.83 m down: 36 in (the same), the latch, 32 out
//   v2  1.17 m of slack, the mark 1.12 m down: 45 in (the same), the latch, 43 out
// The bucket ends the slack plus (out - in) clicks of rope below where it stood, so each answer is a take-up, the
// latch, and the clicks that then bring the bucket to its own mark. The take-ups that hold the bucket at the latch are
// v0's 22 to 27 clicks, v1's 31 to 36 and v2's 40 to 45 (each leaving 12 cm of slack or less), and now and then the
// click below (15 cm); one click past the answer lifts the bucket into the cheeks of the head pulley's stirrup, 3 cm
// over its rim, where the windlass, pulling up to 600 N, snaps the rope. A player tells the variants apart by looking,
// at the pulley block's height and, once the lid has gone, the mark in the mirror; or by trying, cheaply and undoably:
// wound in, the block reaches the top of its cage and the bucket lifts at the 27th, 36th or 45th click. No answer opens
// another, and no take-up suits two variants: between the windows lie three clicks that hold in neither (28 to 30 and
// 37 to 39), and each answer leaves the next variant 22.6 cm of slack, which snaps its rope at the latch, and winds the
// one before into the stirrup. And the more slack, the deeper the mark and the nearer the windlass ends to where it
// starts (7, 4 and 2 clicks in). No answer ends at or next to an end stop.
//
// The windlass pays out only 4 clicks from where it starts. With the most slack and all of them (1.27 m in v2) the rope
// still takes the falling bucket 13 cm above the shaft's floor, and snaps; given more, a player could pay out, let the
// bucket fall to the floor whole and wind it up to the mark without ever taking up the slack.
//
// Engine notes. The cord parts at a jerk: a load caught in a step or two counts its pull past the strength, so the
// break follows the height of the fall (here between 12 and 17 cm). A click starts with the windlass pulling all it can
// (30 N m, 600 N on the rope); the handwheel's weight (40 kg on the drum) takes most of that, so the rope feels at most
// about 85 N while the windlass winds the hanging bucket, single clicks or five at once, and five-stop clicks that take
// up the last of the slack at speed hold. With stiffness 600 and damping 300 a click comes to rest in 2.2 to 2.6 s, a
// five-stop click in up to 3.3 s, and the bucket bobs for up to 3.9 s after a fall the rope holds.
// The pulley block (1.5 kg) runs on a slide in its cage; while the rope is slack it keeps it taut with about 7 N,
// so the rope is drawn straight and the slack shows only as the loop, and when the bucket falls the block is snatched
// up to the top of its cage, so the fall is the bucket's own. The cage keeps anything from being set on it. The lid
// lies on slick stone ledges at its front and back: carried by its slide alone it would shiver under the bucket. The
// slot in the left wall stands 2 cm clear of the lid: a lid that brushed its sill would bounce, dawdle under the
// bucket and tip it off its edge so slowly that the rope often held after 17 cm of fall; clean, the lid clears the
// foot in three steps and the bucket drops square, tilting 6 or 7 degrees. The guide keeps the bucket within 2 cm of
// the middle, wherever the pole pushes it: without it, jabbed against a wall and left to fall off the ledges under
// the lid's edges, the bucket would tip off slowly and the rope hold after 31 cm of slack. Its bars stand closer than
// the coil of rope is thick, the only piece that fits in the shaft's mouth: leaning on the bucket as it fell, the
// coil would now and then hold the rope after 20 to 23 cm. The lid presses the latch's nose along the latch's axle,
// so the push turns nothing; the latch's own weight, its nose arm the heavier, holds it down, with a notch. The
// paddle hangs 12 to 36 cm below the axle and 12 cm in front of it: on a paddle far in front of its axle a jab's
// upward slant (the pole comes from the hand, 32 cm under the eye) would cancel its push and the latch only lean.
// Every stroke at the paddle's plate opens the lid (push and pull, stood 1 to 2.2 m back and 30 cm to either side),
// and so does a pull dropped onto its arm from over the hood; strokes at the curb, the bucket, the lid's box and the
// pier open nothing. The hood keeps anything set down off the latch's arms, where its weight would turn it. The
// bucket is one solid cylinder, the bail only drawn, so the outline takes it turned any way about its axis. The
// sheaves turn with the windlass, not with a falling rope (and with the loop as it is taken up). A camera standing
// back can look down into the shaft from high in front of the well head, which would show the
// bucket and its outline without the mirror. A glazed porch roof in front of the well, which the player sees through
// and the camera stops at, keeps it below 1.9 m there, and the shed's ceiling (2.6 m) keeps it below 2.45 m outside
// the porch; from either it sees no more than the top 35 cm or so of the shaft, the bucket going out of sight well
// before any mark, and the band lies deeper than either can see.
import { defineRoom, intact, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

// --- The well. Its shaft is a square of stone 0.7 m across, down to the floor; the curb round it stands CURB high.
// The room's z runs from the back wall (−) to the player (+); the shaft's middle is at WELL_Z, and the rope hangs in
// the plane z = WELL_Z.
const ROOM_WIDTH = 6, ROOM_HEIGHT = 2.6, ROOM_DEPTH = 5.5;
const WELL_Z = -1.9;
const SHAFT_HALF = 0.35; // half the shaft's width
const WALL = 0.3; // the curb's walls
const CURB_HALF = SHAFT_HALF + WALL; // half the curb's width outside
const CURB = 1.5; // the curb's top
const LID_TOP = 1.4; // the lid lies in a rebate 10 cm below the curb's top
const LID_THICK = 0.04;
const SLOT_LOW = LID_TOP - LID_THICK - 0.02, SLOT_HIGH = LID_TOP + 0.055; // the slot the lid slides out through
const PIER_TOP = 2.25; // two stone piers on the side walls carry the beams
const BEAM_LOW = PIER_TOP, BEAM_HIGH = 2.43;
const BEAM_GAP = 0.04; // each of the twin beams stands this far from the rope's plane, the sheaves between them

// --- The rope: from the windlass drum up over the end sheave over the windlass, down round the pulley block and up
// over the middle sheave, along between the beams to the head pulley over the shaft, and down to the bucket's bail.
const SHEAVE_RADIUS = 0.05;
const SHEAVE_Y = 2.32; // the sheaves' axles
const HEAD_X = 0.05; // the head pulley: the rope comes down off its left side, over the shaft's middle
const DRUM_RADIUS = 0.05;
const DRUM_X = 1.3, DRUM_Y = 1.0; // the drum's axle; the rope leaves its left side
const END_X = DRUM_X - DRUM_RADIUS - SHEAVE_RADIUS; // the end sheave, over the drum's left side
// The slack hangs in a loop between the end sheave and a middle sheave, a pulley block riding in it (see the header).
const BLOCK_RADIUS = 0.05;
const BLOCK_X = END_X - SHEAVE_RADIUS - BLOCK_RADIUS, MIDDLE_X = BLOCK_X - BLOCK_RADIUS - SHEAVE_RADIUS;
const BLOCK_TOP = 2.18; // the block's axle at the top of its cage, where the loop is gone and the rope runs straight
const BLOCK_TRAVEL = 0.66, BLOCK_MASS = 1.5;
const CLICK = Math.PI / 6; // a twelfth of a turn a click
const ROPE_PER_CLICK = DRUM_RADIUS * CLICK; // 2.6 cm
const ROPE_STRENGTH = 110; // newtons: the rope holds the 8 kg bucket (78 N) with a little to spare
// The windlass starts with this many clicks to go each way. It pays out only so far that no slack it leaves can let the
// bucket fall to the shaft's floor before the rope takes it.
const CLICKS_OUT = 4, CLICKS_IN = 55;

// --- The bucket: an oak bucket 30 cm across and as tall, standing on the lid in the middle of the shaft, its bail
// across the shaft, front to back. Its origin is its middle.
const BUCKET_RADIUS = 0.15, BUCKET_HEIGHT = 0.3, BUCKET_MASS = 8;
const BUCKET_REST_Y = LID_TOP + BUCKET_HEIGHT / 2;
const BAIL_RISE = 0.09; // the bail's crown over the rim, where the rope is tied
const TIE: Vec3 = [0, BUCKET_HEIGHT / 2 + BAIL_RISE, 0]; // in the bucket's frame
/** How far the bucket can be wound up off the lid before its rim meets the cheeks of the head pulley's stirrup. */
const HEADROOM = 0.03;
const STOP_Y = LID_TOP + BUCKET_HEIGHT + HEADROOM; // the stirrup's cheeks end here
/**
 * The guide round the bucket on the lid: its inside, 2 cm clear of the bucket all round; its top, just under the
 * bucket's rim; and its bars, closer than a coil of rope is thick.
 */
const GUIDE_INSIDE = BUCKET_RADIUS + 0.02, GUIDE_TOP = LID_TOP + BUCKET_HEIGHT - 0.01, GUIDE_BARS = 12;

// --- The lid: a plank across the shaft in the rebate, on a slide out through a slot in the left wall into a box,
// pulled that way by a spring. A lug on its top near the front left bears on the nose of the latch.
const LID_LEFT = -0.4, LID_RIGHT = SHAFT_HALF - 0.005;
const LID_DEPTH = 2 * SHAFT_HALF - 0.02;
const LID_TRAVEL = 0.85;
const LUG_LEFT = -0.31, LUG_WIDTH = 0.04, LUG_HEIGHT = 0.04, LUG_Z0 = 0.22, LUG_Z1 = 0.3; // z from the shaft's middle
const BOX_END = -1.65; // the box the lid slides into
const SPRING_STIFFNESS = 200, SPRING_REST = 0.25; // pulls the closed lid with about 180 N

// --- The latch: a lever on an axle along the curb's top at the front left. Its nose reaches back over the wall and
// stands in front of the lug; its paddle hangs over the curb's front face. Pushed back, the paddle lifts the nose.
const LATCH_X = LUG_LEFT - 0.0165; // the lever's middle: its nose spans 3.3 cm to the lug's left face
const LATCH_Y = CURB + 0.035, LATCH_Z = WELL_Z + CURB_HALF - 0.03; // its axle, along the front edge of the curb's top
const LATCH_TURN = 0.25; // how far back the paddle swings: the nose rises 10 cm
const PADDLE_OUT = 0.1; // the paddle's face, out from the curb's front face
const PADDLE_LOW = 1.18, PADDLE_HIGH = 1.42; // the paddle's plate hangs well below the axle, so any jab at it turns it
const PADDLE_AIM_Y = 1.3; // where a jab meets it

// --- A glazed porch roofs the ground in front of the well head (see the header).
const PORCH_Y = 2.0, PORCH_FRONT = WELL_Z + CURB_HALF + 1.05;

interface Variant {
  /**
   * How much slack the rope has as the room starts, beyond what reaches the bucket on the lid with the pulley block at
   * the top of its cage (metres): the block hangs half of it lower.
   */
  slack: number;
  /** Clicks in that take it up (the last lifting the bucket a centimetre off the lid). */
  takeUp: number;
  /** Clicks out, after the latch, that lower the bucket to the water mark. */
  payOut: number;
}
const VARIANTS: Variant[] = [
  { slack: 0.697, takeUp: 27, payOut: 20 },
  { slack: 0.9325, takeUp: 36, payOut: 32 },
  { slack: 1.168, takeUp: 45, payOut: 43 },
];
/** How far the bucket's middle stands below where it rests on the lid once a variant's answer is played. */
const depthOf = (variant: Variant) => variant.slack + (variant.payOut - variant.takeUp) * ROPE_PER_CLICK;

const STONE = '#b8ad9b', DARK_STONE = '#6f675c', OAK = '#9c6f45', TIMBER = '#b98a58', IRON = '#4d4a48', STEEL = '#a7b2b8';

const box = (size: Vec3, at: Vec3, extra: { color?: string | number; visualOnly?: boolean; rot?: Vec3; unlined?: boolean } = {}) => part.box(size, { at, ...extra });
/** A box between two corners (world or body coordinates alike). */
const span = (from: Vec3, to: Vec3, extra: { color?: string | number; visualOnly?: boolean; unlined?: boolean; clear?: boolean } = {}) =>
  part.box([Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]), Math.abs(to[2] - from[2])],
    { at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], ...extra });
/** A disc in the rope's plane (its axis along z). */
const disc = (radius: number, thickness: number, extra: { at?: Vec3; color?: string | number; visualOnly?: boolean } = {}) =>
  part.cylinder(radius, thickness, { rot: [90, 0, 0], ...extra });

export default defineRoom<Variant>({
  id: 'well-windlass',
  number: 205,
  title: 'Well head and windlass',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'planning'],
  goal: 'Let the bucket down the well to the water mark.',
  notes: 'The windlass winds the rope in, about 2.6 cm a click, or pays it out. The rope runs up over the sheaves, down round the pulley block, which hangs in its slack, and over to the bucket\'s bail. The bucket weighs 8 kg, and the rope parts under a pull of about 11 kg. The lid is held shut by a latch whose paddle hangs over the curb\'s front; pushed back, the paddle lets a spring snatch the lid away into its box. A push thrusts the pole from the hand towards the crosshair and back. The mirror over the shaft shows inside it.',
  palette: 'meadow',
  size: [ROOM_WIDTH, ROOM_HEIGHT, ROOM_DEPTH],
  spawn: { at: [0.7, WELL_Z + 3.3], look: [0.1, 1.6, WELL_Z] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => [
    { click: 'windlass', times: variant.takeUp },
    { take: 'pole' },
    { jab: 'pole', stand: [LATCH_X, WELL_Z + CURB_HALF + 1.3], at: [LATCH_X, PADDLE_AIM_Y, WELL_Z + CURB_HALF + PADDLE_OUT - 0.006] },
    { click: 'windlass', times: -variant.payOut },
  ],
  build(r, variant) {
    const front = WELL_Z + SHAFT_HALF, back = WELL_Z - SHAFT_HALF; // the shaft's inner faces
    const outerFront = WELL_Z + CURB_HALF, outerBack = WELL_Z - CURB_HALF;
    const markY = LID_TOP - depthOf(variant); // where the bucket's foot comes to

    // --- The curb: front and back walls the curb's width, side walls between them (the left one with the slot the lid
    // slides out through), and the piers over the side walls. The box the lid slides into stands against the left wall.
    const sideWall = (x0: number, x1: number, through: boolean): PartDef[] => [
      span([x0, 0, back], [x1, SLOT_LOW, front], { color: STONE }),
      span([x0, SLOT_HIGH, back], [x1, CURB, front], { color: STONE }),
      ...(through ? [] : [span([x0, SLOT_LOW, back], [x1, SLOT_HIGH, front], { color: STONE })]),
    ];
    const coping = (x0: number, z0: number, x1: number, z1: number) => span([x0, CURB - 0.06, z0], [x1, CURB, z1], { color: DARK_STONE, visualOnly: true });
    // A dark lining inside the shaft, so it reads as deep, and the water mark: a white band round the inside where the
    // bucket's foot should come to.
    const lining = (offset: number, y0: number, y1: number, color: string): PartDef[] => [
      span([-SHAFT_HALF, y0, front - offset - 0.002], [SHAFT_HALF, y1, front - offset], { color, visualOnly: true, unlined: true }),
      span([-SHAFT_HALF, y0, back + offset], [SHAFT_HALF, y1, back + offset + 0.002], { color, visualOnly: true, unlined: true }),
      ...[-1, 1].map((side) => span([side * (SHAFT_HALF - offset - 0.002), y0, back + offset], [side * (SHAFT_HALF - offset), y1, front - offset], { color, visualOnly: true, unlined: true })),
    ];
    const band = 0.05;
    const mark = [...lining(0.001, 0, SLOT_LOW - 0.04, '#5d564c'), ...lining(0.004, markY - band / 2, markY + band / 2, '#f4f1e8')];
    const joint = '#857b6c';
    // The bucket's guide: a ring round its foot just over the lid, a ring just under its rim, and bars between them,
    // on brackets from the back and right walls.
    const guide = (): PartDef[] => {
      const around = GUIDE_INSIDE + 0.01;
      const ring = (y0: number, y1: number) => Array.from({ length: 16 }, (_, k): PartDef => {
        const angle = (k / 16) * 2 * Math.PI;
        return box([2 * GUIDE_INSIDE * trig.tan(Math.PI / 16) + 0.006, y1 - y0, 0.02], [around * trig.sin(angle), (y0 + y1) / 2, WELL_Z + around * trig.cos(angle)],
          { color: IRON, rot: [0, (angle * 180) / Math.PI, 0] });
      });
      const foot = LID_TOP + 0.012, low = LID_TOP + 0.05, high = GUIDE_TOP - 0.025;
      const bars = Array.from({ length: GUIDE_BARS }, (_, k): PartDef => {
        const angle = ((k + 0.5) / GUIDE_BARS) * 2 * Math.PI;
        return box([0.025, high - low, 0.02], [around * trig.sin(angle), (low + high) / 2, WELL_Z + around * trig.cos(angle)], { color: IRON, rot: [0, (angle * 180) / Math.PI, 0] });
      });
      return [
        ...ring(foot, low), ...bars, ...ring(high, GUIDE_TOP),
        span([-0.015, low - 0.02, back], [0.015, low, WELL_Z - GUIDE_INSIDE - 0.01], { color: IRON }),
        span([GUIDE_INSIDE + 0.01, low - 0.02, WELL_Z - 0.015], [SHAFT_HALF, low, WELL_Z + 0.015], { color: IRON }),
      ];
    };
    const masonry = (): PartDef[] => {
      const joints: PartDef[] = [];
      for (let course = 1; course * 0.3 < CURB - 0.05; course++) {
        const y = course * 0.3;
        joints.push(span([-CURB_HALF, y - 0.006, outerFront], [CURB_HALF, y + 0.006, outerFront + 0.003], { color: joint, visualOnly: true, unlined: true }));
        for (const side of [-1, 1]) joints.push(span([side * CURB_HALF, y - 0.006, outerBack], [side * (CURB_HALF + 0.003), y + 0.006, outerFront], { color: joint, visualOnly: true, unlined: true }));
        for (let k = 0; k < 3; k++) {
          const x = -CURB_HALF + (k + (course % 2 ? 0.5 : 1)) * (2 * CURB_HALF / 3);
          if (Math.abs(x) < CURB_HALF - 0.05) joints.push(span([x - 0.006, y, outerFront], [x + 0.006, Math.min(y + 0.3, CURB), outerFront + 0.003], { color: joint, visualOnly: true, unlined: true }));
        }
      }
      for (const side of [-1, 1]) {
        for (let y = CURB + 0.25; y < PIER_TOP - 0.05; y += 0.25) {
          joints.push(span([side * SHAFT_HALF, y - 0.006, outerFront], [side * CURB_HALF, y + 0.006, outerFront + 0.003], { color: joint, visualOnly: true, unlined: true }));
          joints.push(span([side * CURB_HALF, y - 0.006, outerBack], [side * (CURB_HALF + 0.003), y + 0.006, outerFront], { color: joint, visualOnly: true, unlined: true }));
        }
      }
      return joints;
    };
    const curb = r.body({
      name: 'curb', at: [0, 0, 0], fixed: true, color: STONE, parts: [
        span([-CURB_HALF, 0, front], [CURB_HALF, CURB, outerFront]),
        span([-CURB_HALF, 0, outerBack], [CURB_HALF, CURB, back]),
        ...sideWall(-CURB_HALF, -SHAFT_HALF, true),
        ...sideWall(SHAFT_HALF, CURB_HALF, false),
        // The piers.
        span([-CURB_HALF, CURB, outerBack], [-SHAFT_HALF, PIER_TOP, outerFront]),
        span([SHAFT_HALF, CURB, outerBack], [CURB_HALF, PIER_TOP, outerFront]),
        // The lid's box against the left wall: floor, roof, front, back and end.
        span([BOX_END, SLOT_LOW - 0.03, back - 0.03], [-CURB_HALF, SLOT_LOW, front + 0.03], { color: TIMBER }),
        span([BOX_END, SLOT_HIGH, back - 0.03], [-CURB_HALF, SLOT_HIGH + 0.03, front + 0.03], { color: TIMBER }),
        span([BOX_END, SLOT_LOW, front], [-CURB_HALF, SLOT_HIGH, front + 0.03], { color: TIMBER }),
        span([BOX_END, SLOT_LOW, back - 0.03], [-CURB_HALF, SLOT_HIGH, back], { color: TIMBER }),
        span([BOX_END, SLOT_LOW, back], [BOX_END + 0.03, SLOT_HIGH, front], { color: TIMBER }),
        // Mortar joints, so the curb and piers read as coursed stone.
        ...masonry(),
        // Coping on the curb's top.
        coping(-CURB_HALF, front, CURB_HALF, outerFront), coping(-CURB_HALF, outerBack, CURB_HALF, back),
        ...mark,
        // An iron guide round the bucket: it keeps the bucket over the middle of the shaft wherever it is pushed, and
        // anything set down beside it off it, so that it drops square when the lid goes.
        ...guide(),
        // An iron hood over the latch's axle and arms on the curb's top, so nothing set down there weighs on them; the
        // paddle hangs out of its front.
        span([LATCH_X - 0.05, CURB, front - 0.02], [LATCH_X + 0.05, LATCH_Y + 0.085, outerFront + PADDLE_OUT - 0.04], { color: IRON }),
      ],
    });

    // --- The twin beams across the piers' tops, out over the windlass, and the sheaves' stirrups between them; the
    // head pulley's stirrup has two cheeks reaching down, which a bucket wound up too far meets.
    const beamParts: PartDef[] = [];
    for (const side of [-1, 1]) {
      const z0 = WELL_Z + side * BEAM_GAP, z1 = WELL_Z + side * (BEAM_GAP + 0.08);
      beamParts.push(span([-CURB_HALF - 0.1, BEAM_LOW, z0], [DRUM_X + 0.12, BEAM_HIGH, z1], { color: OAK }));
    }
    for (const side of [-1, 1]) {
      beamParts.push(span([side * 0.08 - 0.012, STOP_Y, WELL_Z - 0.018], [side * 0.08 + 0.012, BEAM_LOW, WELL_Z + 0.018], { color: IRON }));
    }
    // An iron cage of four rods hangs from the beams round the pulley block, so nothing can be set on it.
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const x = BLOCK_X + sx * 0.085, z = WELL_Z + sz * 0.055;
        beamParts.push(span([x - 0.0075, BLOCK_TOP - BLOCK_TRAVEL - 0.25, z - 0.0075], [x + 0.0075, BEAM_LOW, z + 0.0075], { color: IRON }));
      }
    }
    r.body({ name: 'beams', at: [0, 0, 0], fixed: true, color: OAK, parts: beamParts });

    // --- The windlass: two uprights either side of the rope's plane, the drum between them, a handwheel on the front.
    const stand = r.body({
      name: 'windlass stand', at: [DRUM_X, 0, WELL_Z], fixed: true, color: TIMBER, parts: [
        // The back upright carries the beams' end; the front one only the drum's bearing, so the rope rising from the
        // drum stands in plain view.
        box([0.12, DRUM_Y + 0.06, 0.07], [0, (DRUM_Y + 0.06) / 2, 0.155]),
        box([0.12, BEAM_LOW, 0.07], [0, BEAM_LOW / 2, -0.155]),
        box([0.4, 0.06, 0.45], [0, 0.03, 0], { color: OAK }),
      ],
    });
    // A heavy iron handwheel on the drum's front, a grip near its rim: its weight takes most of a click's first pull, so
    // the rope feels no more than about 100 N while the windlass winds the hanging bucket (see the header).
    const wheelRadius = 0.2, wheelZ = 0.22, gripRadius = 0.16;
    const drum = r.body({
      name: 'drum', at: [DRUM_X, DRUM_Y, WELL_Z], mass: 40, role: 'worked', parts: [
        disc(DRUM_RADIUS, 0.22, { color: TIMBER }),
        disc(DRUM_RADIUS + 0.04, 0.02, { at: [0, 0, 0.1], color: OAK }),
        disc(DRUM_RADIUS + 0.04, 0.02, { at: [0, 0, -0.1], color: OAK }),
        disc(wheelRadius, 0.03, { at: [0, 0, wheelZ], color: IRON }),
        disc(wheelRadius + 0.008, 0.045, { at: [0, 0, wheelZ + 0.004], color: '#3a3532', visualOnly: true }),
        disc(wheelRadius - 0.035, 0.047, { at: [0, 0, wheelZ + 0.004], color: IRON, visualOnly: true }),
        disc(0.045, 0.07, { at: [0, 0, wheelZ + 0.01], color: '#3a3532', visualOnly: true }),
        part.cylinder(0.018, 0.11, { at: [0, gripRadius, wheelZ + 0.07], rot: [90, 0, 0], color: OAK, visualOnly: true }),
      ],
    });
    const windlass = r.hinge(stand, drum, {
      at: [DRUM_X, DRUM_Y, WELL_Z], axis: [0, 0, 1],
      stops: Array.from({ length: CLICKS_OUT + CLICKS_IN + 1 }, (_, i) => (i - CLICKS_OUT) * CLICK), start: CLICKS_OUT,
      stiffness: 600, damping: 300, maxForce: 30,
      handle: { name: 'windlass', at: [0, gripRadius, wheelZ + 0.12], normal: [0, 0, 1], look: 'crank' },
    });

    // The three sheaves, turning with the rope as the windlass winds it.
    for (const sheaveX of [END_X, MIDDLE_X, HEAD_X]) {
      const sheave = r.body({ at: [sheaveX, SHEAVE_Y, WELL_Z], mass: 0.5, color: STEEL, parts: [disc(SHEAVE_RADIUS - 0.005, 0.03), disc(SHEAVE_RADIUS + 0.012, 0.006, { at: [0, 0, 0.016], visualOnly: true }), disc(SHEAVE_RADIUS + 0.012, 0.006, { at: [0, 0, -0.016], visualOnly: true })] });
      r.couple(windlass, r.hinge(r.room, sheave, { at: [sheaveX, SHEAVE_Y, WELL_Z], axis: [0, 0, 1], friction: 0.05 }), DRUM_RADIUS / SHEAVE_RADIUS);
    }

    // --- The lid, with its lug, on its slide; the spring in its box.
    const lidMiddle = (LID_LEFT + LID_RIGHT) / 2;
    const lid = r.body({
      name: 'lid', at: [lidMiddle, LID_TOP - LID_THICK / 2, WELL_Z], mass: 1.5, color: TIMBER, friction: 0, parts: [
        box([LID_RIGHT - LID_LEFT, LID_THICK, LID_DEPTH], [0, 0, 0]),
        box([LUG_WIDTH, LUG_HEIGHT, LUG_Z1 - LUG_Z0], [LUG_LEFT + LUG_WIDTH / 2 - lidMiddle, LID_THICK / 2 + LUG_HEIGHT / 2, (LUG_Z0 + LUG_Z1) / 2], { color: IRON }),
        ...[-0.22, 0, 0.22].map((z) => box([LID_RIGHT - LID_LEFT - 0.02, 0.004, 0.006], [0, LID_THICK / 2 + 0.001, z + 0.113], { color: OAK, visualOnly: true, unlined: true })),
      ],
    });
    r.slide(r.room, lid, { at: [lidMiddle, LID_TOP - LID_THICK / 2, WELL_Z], axis: [-1, 0, 0], limits: [0, LID_TRAVEL], friction: 0.3 });
    // Slick stone ledges under its front and back edges carry it and the bucket; on its slide alone it would shiver
    // under the bucket's weight, and the bucket walk across it.
    r.body({
      name: 'ledges', at: [0, 0, 0], fixed: true, color: DARK_STONE, friction: 0, parts: [-1, 1].map((side) =>
        span([-SHAFT_HALF, LID_TOP - LID_THICK - 0.04, WELL_Z + side * (SHAFT_HALF - 0.05)], [SHAFT_HALF, LID_TOP - LID_THICK, WELL_Z + side * SHAFT_HALF])),
    });
    r.spring(r.room, lid, { anchorA: [BOX_END + 0.1, LID_TOP - LID_THICK / 2, WELL_Z], anchorB: [LID_LEFT, LID_TOP - LID_THICK / 2, WELL_Z], stiffness: SPRING_STIFFNESS, rest: SPRING_REST });

    // --- The latch: its origin is its axle. Nose arm back over the front wall and down to the nose; paddle arm
    // forward and the paddle hanging over the curb's face.
    const noseBack = front - LATCH_Z - 0.05; // the nose's back, from the axle (negative: towards the shaft)
    const noseFoot = LID_TOP + 0.005 - LATCH_Y;
    const paddleZ = outerFront + PADDLE_OUT - 0.008 - LATCH_Z; // the paddle's back face
    const latch = r.body({
      name: 'latch', at: [LATCH_X, LATCH_Y, LATCH_Z], mass: 1.2, color: IRON, friction: 0, parts: [
        part.cylinder(0.018, 0.05, { rot: [0, 0, 90] }),
        span([-0.012, -0.012, noseBack + 0.03], [0.012, 0.012, 0]),
        span([-0.0165, noseFoot, WELL_Z + LUG_Z0 - 0.02 - LATCH_Z], [0.0165, noseFoot + 0.06, WELL_Z + LUG_Z1 + 0.01 - LATCH_Z]),
        span([-0.012, noseFoot + 0.05, noseBack], [0.012, 0.012, noseBack + 0.03]),
        span([-0.012, -0.012, 0], [0.012, 0.012, paddleZ + 0.008]),
        span([-0.012, PADDLE_HIGH - LATCH_Y, paddleZ], [0.012, 0.012, paddleZ + 0.008]),
        span([-0.05, PADDLE_LOW - LATCH_Y, paddleZ], [0.05, PADDLE_HIGH - LATCH_Y, paddleZ + 0.008], { color: 2 }),
      ],
    });
    r.hinge(curb, latch, { at: [LATCH_X, LATCH_Y, LATCH_Z], axis: [1, 0, 0], limits: [0, LATCH_TURN], notches: { at: [0], hold: 0.5 }, friction: 0.1 });

    // --- The bucket: one solid cylinder (so any turn about its axis looks the same to the outline), hoops and the
    // bail only drawn. The bail's legs are at its front and back, its crown along the rope's plane.
    const bucket = r.body({
      name: 'bucket', at: [0, BUCKET_REST_Y, WELL_Z], mass: BUCKET_MASS, color: OAK, friction: 0.1, linearDamping: 0.6, angularDamping: 2,
      parts: [
        part.cylinder(BUCKET_RADIUS, BUCKET_HEIGHT),
        ...[-0.1, 0.1].map((y) => part.cylinder(BUCKET_RADIUS + 0.006, 0.025, { at: [0, y, 0], color: IRON, visualOnly: true })),
        ...[-1, 1].map((side) => box([0.016, BAIL_RISE + 0.03, 0.016], [0, BUCKET_HEIGHT / 2 + (BAIL_RISE - 0.03) / 2, side * (BUCKET_RADIUS + 0.008)], { color: IRON, visualOnly: true })),
        box([0.016, 0.016, 2 * BUCKET_RADIUS + 0.03], [0, BUCKET_HEIGHT / 2 + BAIL_RISE, 0], { color: IRON, visualOnly: true }),
      ],
    });

    // --- The pulley block in the loop of slack, on a slide down its cage: it hangs half the slack below the top.
    const blockY = BLOCK_TOP - variant.slack / 2;
    const block = r.body({
      name: 'pulley block', at: [BLOCK_X, blockY, WELL_Z], mass: BLOCK_MASS, color: IRON, friction: 0.1, parts: [
        disc(BLOCK_RADIUS - 0.005, 0.03, { color: STEEL }),
        disc(BLOCK_RADIUS + 0.012, 0.006, { at: [0, 0, 0.016], color: STEEL, visualOnly: true }),
        disc(BLOCK_RADIUS + 0.012, 0.006, { at: [0, 0, -0.016], color: STEEL, visualOnly: true }),
        ...[-1, 1].map((side) => box([0.03, 0.1, 0.008], [0, -0.04, side * 0.024], { visualOnly: true })),
        box([0.13, 0.09, 0.08], [0, -0.115, 0]),
      ],
    });
    r.slide(r.room, block, { at: [BLOCK_X, blockY, WELL_Z], axis: [0, -1, 0], limits: [blockY - BLOCK_TOP, blockY - BLOCK_TOP + BLOCK_TRAVEL], friction: 0.05 });

    // --- The rope.
    const ropePoints: [BodyRef | null, Vec3][] = [
      [stand, [DRUM_X - DRUM_RADIUS, DRUM_Y, WELL_Z]],
      [r.room, [END_X + SHEAVE_RADIUS, SHEAVE_Y, WELL_Z]],
      [r.room, [END_X, SHEAVE_Y + SHEAVE_RADIUS, WELL_Z]],
      [r.room, [END_X - SHEAVE_RADIUS, SHEAVE_Y, WELL_Z]],
      [block, [BLOCK_X + BLOCK_RADIUS, blockY, WELL_Z]],
      [block, [BLOCK_X - BLOCK_RADIUS, blockY, WELL_Z]],
      [r.room, [MIDDLE_X + SHEAVE_RADIUS, SHEAVE_Y, WELL_Z]],
      [r.room, [MIDDLE_X, SHEAVE_Y + SHEAVE_RADIUS, WELL_Z]],
      [r.room, [HEAD_X, SHEAVE_Y + SHEAVE_RADIUS, WELL_Z]],
      [r.room, [HEAD_X - SHEAVE_RADIUS, SHEAVE_Y, WELL_Z]],
      [bucket, [TIE[0], BUCKET_REST_Y + TIE[1], WELL_Z + TIE[2]]],
    ];
    const pathLength = ropePoints.slice(1).reduce((total, [, at], index) => {
      const previous = ropePoints[index][1];
      return total + trig.hypot(at[0] - previous[0], at[1] - previous[1], at[2] - previous[2]);
    }, 0);
    const rope = r.cable({ name: 'rope', points: ropePoints, length: pathLength, drum: { joint: windlass, radius: DRUM_RADIUS }, breaks: ROPE_STRENGTH });

    // --- The mirror, hung from a bar between the piers over the back of the shaft, tilted to look down into it.
    const mirrorTilt = 36, mirrorY = 1.95, mirrorZ = WELL_Z - 0.4;
    const mirrorTop: Vec3 = [0, mirrorY + 0.21 * trig.cos(mirrorTilt * Math.PI / 180), mirrorZ + 0.21 * trig.sin(mirrorTilt * Math.PI / 180)];
    r.body({
      name: 'mirror', at: [0, mirrorY, mirrorZ], fixed: true, color: OAK, parts: [
        part.box([0.55, 0.42, 0.02], { mirror: true, rot: [mirrorTilt, 0, 0] }),
        span([-SHAFT_HALF, PIER_TOP - 0.06, mirrorTop[2] - mirrorZ - 0.02], [SHAFT_HALF, PIER_TOP - 0.03, mirrorTop[2] - mirrorZ + 0.01], { color: IRON, visualOnly: true }),
        ...[-1, 1].map((side) => span([side * 0.2 - 0.01, mirrorTop[1] - mirrorY - 0.02, mirrorTop[2] - mirrorZ - 0.01], [side * 0.2 + 0.01, PIER_TOP - 0.05, mirrorTop[2] - mirrorZ + 0.005], { color: IRON, visualOnly: true })),
      ],
    });

    // --- The pole, on two pegs on the curb's front face.
    const poleAt: Vec3 = [-0.55, 0.83 + 0.0175 + 0.001, outerFront + 0.05];
    r.body({ name: 'pegs', at: [0, 0, 0], fixed: true, color: IRON, parts: [-0.4, 0.4].map((x) => span([x - 0.02, 0.8, outerFront], [x + 0.02, 0.83, outerFront + 0.09])) });
    const pole = r.body({
      name: 'pole', at: poleAt, mass: 0.6, tool: true, color: '#b98a4e', friction: 0.3, parts: [
        box([1.8, 0.035, 0.035], [0.6, 0, 0]),
        box([0.05, 0.04, 0.04], [1.48, 0, 0], { color: IRON, visualOnly: true }),
      ],
    });
    r.seat({ name: 'pole pegs', at: poleAt, accepts: [pole] });

    // --- A sack of straw by the curb, and a coil of stout rope hanging on a peg on the right pier's outer side.
    r.body({
      name: 'sack', at: [-1.05, 0.15, WELL_Z + 1.0], rot: [0, 20, 0], mass: 2, carry: true, color: '#d8c48a', friction: 0.8, parts: [
        box([0.5, 0.3, 0.34], [0, 0, 0]),
        box([0.52, 0.22, 0.3], [0, 0.01, 0], { color: '#cdb67a', visualOnly: true }),
        box([0.08, 0.06, 0.08], [0.27, 0.06, 0], { color: '#b89d5c', visualOnly: true }),
        ...[-0.08, 0, 0.08].map((z) => box([0.06, 0.04, 0.012], [0.33, 0.07, z], { color: '#e3d29a', visualOnly: true })),
      ],
    });
    // The coil: three turns of thick rope, the middle one solid, hung by its top on the peg, facing the windlass. The
    // smaller turns hang from the peg too, their tops level with the middle one's.
    const coilRadius = 0.13, coilAt: Vec3 = [CURB_HALF + 0.03, 1.85, WELL_Z + 0.42];
    const coilTurns: PartDef[] = [];
    for (const [turn, radius] of [[0, coilRadius - 0.012], [1, coilRadius], [2, coilRadius - 0.028]] as const) {
      for (let k = 0; k < 16; k++) {
        const angle = (k / 16) * 2 * Math.PI;
        coilTurns.push(box([2 * radius * trig.sin(Math.PI / 16) + 0.008, 0.034, 0.034], [radius * trig.sin(angle), radius * trig.cos(angle) + coilRadius - radius, (turn - 1) * 0.022],
          { rot: [0, 0, -(angle * 180) / Math.PI], color: turn === 2 ? '#b0915a' : '#c4a466', visualOnly: turn !== 1 }));
        // Turned a quarter about the vertical, so the coil lies flat against the pier's side.
        const last = coilTurns[coilTurns.length - 1];
        coilTurns[coilTurns.length - 1] = { ...last, at: [last.at[2], last.at[1], -last.at[0]], rot: [-(angle * 180) / Math.PI, 90, 0] };
      }
    }
    const coil = r.body({ name: 'stout rope', at: coilAt, mass: 2, carry: true, color: '#c4a466', friction: 0.8, parts: coilTurns });
    r.seat({ name: 'coil peg', body: curb, at: coilAt, accepts: [coil], attach: 'weld', holding: coil });
    r.body({ name: 'peg', at: [0, 0, 0], fixed: true, color: IRON, parts: [span([CURB_HALF, coilAt[1] + coilRadius - 0.055, coilAt[2] - 0.015], [CURB_HALF + 0.08, coilAt[1] + coilRadius - 0.025, coilAt[2] + 0.015])] });

    // --- A glazed roof over the ground in front of the well head, on two posts. The player sees through it; a camera
    // standing back stops at it, so it never rises high enough in front of the well to look down the
    // shaft (see the header).
    r.body({
      name: 'porch', at: [0, 0, 0], fixed: true, color: OAK, parts: [
        ...[-2.0, 2.0].map((x) => span([x - 0.06, 0, PORCH_FRONT - 0.12], [x + 0.06, PORCH_Y, PORCH_FRONT])),
        span([-2.1, PORCH_Y, PORCH_FRONT - 0.12], [2.1, PORCH_Y + 0.08, PORCH_FRONT], { visualOnly: true }),
        span([-2.1, PORCH_Y, outerFront], [2.1, PORCH_Y + 0.08, outerFront + 0.08], { visualOnly: true }),
        ...[-2.04, -0.7, 0.7, 2.04].map((x) => span([x - 0.03, PORCH_Y + 0.02, outerFront], [x + 0.03, PORCH_Y + 0.08, PORCH_FRONT], { visualOnly: true })),
      ],
    });
    r.body({ name: 'porch glass', at: [0, 0, 0], fixed: true, role: 'glass', parts: [span([-2.1, PORCH_Y + 0.04, outerFront], [2.1, PORCH_Y + 0.052, PORCH_FRONT], { visualOnly: true, clear: true })] });

    r.goal(r.outline(bucket, { at: [0, BUCKET_REST_Y - depthOf(variant), WELL_Z] }), intact(rope));
  },
});
