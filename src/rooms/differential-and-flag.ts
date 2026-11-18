//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Differential and flag: a bevel-gear differential on a low iron table, its pointer arm swinging over a flag and a
// tall post that stands just beyond it.
//
// The differential's axle stands upright in the middle of the table, its works open: a blue side gear below, a green
// one above, and between them the spider, whose two purple pinions mesh both. The spider's shaft rises through the
// green gear to a hub, and from the hub a purple pointer arm a metre long sweeps a level circle 0.75 m up, over
// everything on the table. Each side gear is turned from below by a bevel pinion on a crank, whose shaft runs in from
// a hand wheel at one of the table's front corners, the wheel the colour of its gear: the blue gear's crank turns it
// 54 degrees a click and the green gear's 42, each a quarter turn a click, five either way. The spider turns by half
// the sum of its side gears, so a click of the blue gear's crank swings the arm 27 degrees and a click of the green's
// 21, left clicks toward the back wall and right clicks toward the front, and the two turned against each other swing
// it by half their difference.
//
// A red flag stands on a pin under the arm's circle, round toward the back on the right: leaned a little past upright
// it falls over by its own weight and lies there, and nudged less it springs back. Just beyond it, as the arm comes,
// a tall slim post (1 m, 8 cm square, 2 kg) stands in its outline in the arm's path; touched, it topples, and only the
// reset stands it up again. The arm knocks the flag over if it comes to rest less than about 1.7 degrees short of
// the stop the flag is set for, and touches the post 0.65 past it, so it has to stop on that one; and the clicks
// reach only multiples of 3, those toward the flag alone 21, 27, 42, 48, 54 and on. The stop is 9 degrees round from
// where the arm starts, 63 less 54: three clicks of the green gear's crank toward the flag and two of the blue's away,
// which only the two cranks turned against each other reach. The clicks away from the flag have to come first, since
// any click toward it before them swings the arm 21 or 27 degrees, past the post. Within five clicks either way that
// is the only way the cranks can stand to bring the arm there: the next, the blue gear's crank five clicks toward the
// flag and the green's six away, is past the green crank's end.
//
// Variants: which way round the arm comes to the flag, and which crank turns which gear. The flag stands in the same
// place in all three, the arm starts 10.6 degrees round from it, 9 short of the stop, on one side or the other, and
// the post stands just beyond the flag on the far side from the arm.
//   v0  The arm starts short of the flag toward the front and swings toward the back wall, and the left crank turns
//       the blue gear and the right the green: the left crank two clicks back, then the right three forward.
//   v1  The arm starts beyond the flag toward the back wall and swings toward the front, the cranks as in v0: the left
//       crank two clicks forward, then the right three back.
//   v2  The arm starts as in v0, but the cranks are swapped, the left one turning the green gear and the right the
//       blue, each shaft running in under its gear at that gear's height: the right crank two clicks back, then the
//       left three forward.
// No sequence of clicks opens two of them (but for clicks timed to a frame or two, below, which no hand can time), so
// no version's answer lies on the way to another's and neither a sweep nor a near miss carries one over, for one of
// two reasons. v1's arm stands on the other side of the flag from v0's and v2's, so every click, either crank either
// way, swings the arm toward the flag in v1 or in the other, by 21 or 27 degrees, past that one's post: the first
// click spoils one of the two. v0 and v2 have the flag on the same side and the cranks swapped: the one way the
// cranks stand that brings v0's arm to its stop (the left two back, the right three forward) swings v2's 39 degrees
// toward its flag, past its post, and v2's (the left three forward, the right two back) does the same to v0's; so
// whichever opens first, the other's post is already down. A player tells the versions apart by looking: which side
// of the flag the arm stands, so which way it has to swing, and which gear each crank's shaft runs to, its hand wheel
// that gear's colour. Or by trying: a click that swings the arm away from the flag costs nothing and shows which way
// it goes and how far, 27 or 21.
//
// How it is built. Couplings carry the cranks' turns to the side gears, a mix drives the arm's joint to half their
// sum, and the spider's pinions follow half their difference; the arm follows stiffly. Each crank's hand wheel turns
// against a heavy drag that caps its speed, and its motor drives it up to that speed at once and brakes it at full
// force: a quarter turn takes about a tenth of a second, and quick clicks, which add up, or a Shift-click (five
// quarter turns) run on at that speed and stop on their stop without overshooting, so the arm never swings past the
// stop it was sent to. A click back while the arm is still swinging cannot stop it soon enough to leave it between
// the flag and the post, except on a frame or two, one to five frames (17 to 83 ms) after the click, which no hand
// can time; scripted play acts only once the room is still. Nor can a click toward the flag on one crank be headed
// off by a click away on the other: only within two frames (33 ms) does the pair swing the arm by their difference
// alone, short of the post, and no hand gets from one hand wheel to the other that fast. The arm has continuous
// collision, so that a long swing cannot carry it through the flag's thin stalk. The flag is top-heavy, held upright
// by a weak sprung notch that gives way about 8 degrees over, so it falls within a degree of the arm first touching
// it; the post stands on a narrow foot so that it topples within about a degree of being touched. Of the arm's stops,
// 3 degrees apart, only the one the flag is set for falls between the two. The post stands outside the flag, near the
// arm's end, where a degree of swing pushes it furthest. In every version the flag and post stand round the stop as
// they do round 28 degrees when the arm comes toward the back wall, mirrored when it comes toward the front, and the
// flag's pin is turned so that a flag knocked down lies at the same end of its travel, so the margins are alike in
// all three; the arm is built pointing where it starts, and each crank's shaft at the height of the gear it turns.
//
// Played with its goal hidden. The post's outline, round it where it stands, says to leave it so, but alone it would
// leave only the goal's words to ask for the flag to fall: with the post in its outline from the start, the room would
// show nothing left to do. So the flag has an outline too, lying knocked down the way the arm comes: within 0.25
// radians (14 degrees) of a quarter turn on the pin, where a knocked-down flag rests 3 degrees past. An outline cannot
// tell a flag lying the other way, but the arm cannot come round to the flag's far side (it
// swings 240 degrees either way at most), so nothing knocks it so. The outline shows which side of the flag the arm
// stands, which is plain anyway, and nothing of the clicks.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { eulerOf, quatAxisAngle, quatFromEuler, quatMul, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

// --- Where things stand. Bearings are measured round the upright axle from +x (straight across to the right),
// positive toward the back wall, as the arm turns when its joint's angle grows.
const AX = 0, AZ = -0.4; // the axle
const dir = (b: number): Vec3 => [trig.cos(deg(b)), 0, -trig.sin(deg(b))];
const at = (r: number, b: number, y: number): Vec3 => [AX + r * trig.cos(deg(b)), y, AZ - r * trig.sin(deg(b))];

// The table.
const TOP = 0.28; // its top
const TW = 1.0, TD = 0.9; // its width (x) and depth (z)

// The cranks: quarter turns, five either way. One drives the lower side gear from below, the other the upper side
// gear from below, outside the lower gear's rim; which is which is the version's. Their shafts run in toward the
// axle, from the table's front corners.
const PITCH = Math.PI / 2;
const EXTENT = 5;
const STOPS = Array.from({ length: 2 * EXTENT + 1 }, (_, i) => (i - EXTENT) * PITCH);
const LB = -125, RB = -55; // the crank shafts' bearings
const SHAFT_END = (TD / 2) / trig.cos(deg(35)) + 0.04; // the crank end, just past the table's front edge
const WHEEL_R = 0.075, WHEEL_T = 0.025; // the hand wheel at the crank end
// Each crank's hand wheel turns against a heavy drag (CRANK_DRAG, its angular damping) that caps it at about 35
// rad/s; its motor drives it to that speed at once and brakes it at full push, so it stops dead on its stop however
// far it was sent, and a click back cannot catch the arm between the flag and the post. The arm follows stiffly.
const CRANK_MASS = 2, CRANK_K = 300, CRANK_C = 1.3, CRANK_T = 6, CRANK_DRAG = 80;
const ARM_K = 60000, ARM_C = 800, ARM_T = 600;
// The lower side gear turns 54 degrees a click, the upper 42: its crank's pinion has 15 teeth to the lower gear's
// 25, and 21 to the upper gear's 45.
const LOWER_STEP = 54, UPPER_STEP = 42;
const LOWER_TEETH = 25, LOWER_PINION_TEETH = 15, UPPER_TEETH = 45, UPPER_PINION_TEETH = 21;
const RL = 0.15, rL = RL * (LOWER_STEP / 90); // the lower gear's ring and its crank's pinion
const RU = 0.24, rU = RU * (UPPER_STEP / 90); // the upper gear's ring and its crank's pinion
const Y_LOW = TOP + rL + 0.016; // the shaft of the crank on the lower gear
const LG0 = Y_LOW + rL, LG1 = LG0 + 0.04; // the lower gear's underside and top
const RS = 0.09, rS = 0.045; // the side gears' inner bevel rings and the spider's pinions
const Y_SP = LG1 + rS; // the spider's cross-shaft
const UG0 = Y_SP + rS; // the upper gear's underside
const Y_UP = UG0 - rU; // the shaft of the crank on the upper gear

// The arm: on the spider's shaft, which rises through the upper gear to a hub above it. It swings 27 degrees a click
// of the crank on the lower gear and 21 of the crank on the upper.
const ARM_Y = 0.75, ARM_LEN = 1.0, ARM_W = 0.04, ARM_H = 0.04;

// The flag: a top-heavy stalk on a level pin pointing at the axle, below the arm, rising through the arm's sweep. A
// weak sprung notch holds it upright, and lying down either way it rests in a notch by its own weight; the arm
// passes over a flag lying down.
const FLAG_R = 0.62; // its radius
// The stalk's bearing, the same in every version. An arm coming toward the back wall (v0, v2) first touches it at
// 26.3 degrees and, pushing slowly, leans it over by 27.1: it stands FLAG_AHEAD beyond the stop the arm has to rest
// on (28 there, 31.2 for an arm coming toward the front), so the arm touches it 1.7 degrees short of that stop,
// whichever way the arm comes, and a click that brings the arm to rest past that knocks it over.
const FLAG_B = 29.6, FLAG_AHEAD = 1.6;
const FLAG_D = 0.06; // the pin stands this far under the arm's underside
const PIN_Y = ARM_Y - ARM_H / 2 - FLAG_D;
const STALK = 0.33, STALK_T = 0.03;
const FLAG_HOLD = 0.1; // N·m: gives way to the flag's own weight about 8 degrees over

// The post: tall and slim, on the floor in the arm's path, on a narrow foot so the arm's push topples it.
const POST_R = 0.92;
// Its bearing when the arm comes toward the back wall, 2.9 degrees beyond the flag, set so the arm first touches it
// at 28.65 degrees; it topples by 29.9. When the arm comes toward the front it stands as far beyond the flag that
// way, so in every version it is touched 0.65 past the stop.
const POST_B = 32.5;
const POST_H = 1.0, POST_W = 0.08, POST_MASS = 2;
const FOOT_W = 0.03, FOOT_H = 0.02;

// The stop the arm has to rest on, in degrees round from where it starts, the same in every version: 63 less 54,
// three clicks of the crank on the upper gear toward the flag and two of the crank on the lower gear away.
const STOP = 9;

/**
 * A version of the room: which way the arm swings to the flag, +1 toward the back wall (as its joint's angle grows)
 * and -1 toward the front; whether the cranks are swapped, the left one turning the upper gear and the right one the
 * lower; and the clicks that bring the arm to its stop, the ones that swing it away from the flag first. The flag
 * stands in the same place in every version: the arm starts STOP and a little more round from it, and the post stands
 * just beyond it as the arm comes.
 */
interface Variant { way: 1 | -1; swapped: boolean; answer: SolutionStep[] }
const VARIANTS: Variant[] = [
  // The arm coming toward the back wall, the left crank on the lower gear: the left crank two back, the right three
  // forward.
  { way: 1, swapped: false, answer: [{ click: 'left crank', times: -2 }, { click: 'right crank', times: 3 }] },
  // The arm coming toward the front, the cranks as in v0: the left crank two forward, the right three back.
  { way: -1, swapped: false, answer: [{ click: 'left crank', times: 2 }, { click: 'right crank', times: -3 }] },
  // The arm coming toward the back wall, the cranks swapped: the right crank two back, the left three forward.
  { way: 1, swapped: true, answer: [{ click: 'right crank', times: -2 }, { click: 'left crank', times: 3 }] },
];

const BLUE = 0, GREEN = 2, YELLOW = 3, PURPLE = 4, RED = 5;
const IRON = '#5b5867';
const DARK = '#45434f';

/** Teeth standing out of a level face: n radial boxes round radius r, from height y up (h > 0) or down (h < 0). */
function crown(r: number, n: number, y: number, h: number, len: number, phase = 0): PartDef[] {
  return Array.from({ length: n }, (_, i) => {
    const a = phase + (360 * i) / n;
    const w = ((2 * Math.PI * r) / n) * 0.5;
    return part.box([len, Math.abs(h), w], { at: [r * trig.cos(deg(a)), y + h / 2, -r * trig.sin(deg(a))], rot: [0, a, 0], visualOnly: true });
  });
}

/** A flat ring round the axle, of middle radius r, band width w and thickness t, at height y: n boxes. */
function ring(r: number, w: number, t: number, y: number, n: number): PartDef[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (360 * (i + 0.5)) / n;
    return part.box([w, t, 2 * r * trig.tan(Math.PI / n) + 0.003], { at: [r * trig.cos(deg(a)), y, -r * trig.sin(deg(a))], rot: [0, a, 0], visualOnly: true });
  });
}

export default defineRoom<Variant>({
  id: 'differential-and-flag',
  number: 145,
  title: 'Differential and flag',
  group: 'Gears and cranks',
  abilities: ['quantitative-reasoning'],
  goal: 'Knock the flag down with the arm, and leave the tall post standing in its outline.',
  notes: 'Each crank turns one of the side gears from below; the spider between them, and the arm on it, turns by half the sum of the two. The flag falls over once the arm leans it a little, and stays down; nudged less it springs back. The post topples if the arm touches it.',
  palette: 'workshop',
  size: [7, 3, 6],
  spawn: { at: [0.3, 1.25], look: [0.25, 0.45, -0.5] },
  variants: VARIANTS,
  solution: (v) => v.answer,
  build(r, v) {
    // Where the arm starts, and where the post stands: as far round from the flag as the arm has to come, and just
    // beyond it.
    const armB = FLAG_B - v.way * (STOP + FLAG_AHEAD);
    const postB = FLAG_B + v.way * (POST_B - FLAG_B);
    // Which gear each crank turns: its shaft's height, the ring its pinion runs under, the pinion, and its colour.
    const lowerDrive = { y: Y_LOW, ring: RL, pinion: rL, teeth: LOWER_PINION_TEETH, color: BLUE };
    const upperDrive = { y: Y_UP, ring: RU, pinion: rU, teeth: UPPER_PINION_TEETH, color: GREEN };
    const leftDrive = v.swapped ? upperDrive : lowerDrive;
    const rightDrive = v.swapped ? lowerDrive : upperDrive;
    // --- The table, with the axle's boss, and a bearing for each crank shaft at the front edge and near the gear.
    const tableParts: PartDef[] = [
      part.box([TW, 0.04, TD], { at: [AX, TOP - 0.02, AZ] }),
      part.cylinder(0.05, LG0 - 0.004 - TOP, { at: [AX, (TOP + LG0 - 0.004) / 2, AZ], color: DARK }),
    ];
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      tableParts.push(part.box([0.05, TOP - 0.04, 0.05], { at: [AX + sx * (TW / 2 - 0.05), (TOP - 0.04) / 2, AZ + sz * (TD / 2 - 0.05)] }));
    }
    for (const [b, drive] of [[LB, leftDrive], [RB, rightDrive]] as const) {
      for (const d of [SHAFT_END - 0.06, drive.ring + 0.09]) {
        const p = at(d, b, 0);
        tableParts.push(part.box([0.05, drive.y - TOP + 0.03, 0.07], { at: [p[0], (TOP + drive.y + 0.03) / 2, p[2]], rot: [0, b, 0], color: DARK }));
      }
    }
    const table = r.body({ name: 'table', at: [0, 0, 0], fixed: true, color: IRON, parts: tableParts });

    // --- The cranks: a shaft from the front edge in to a bevel pinion under its side gear, the hand wheel the colour
    // of that gear.
    const crank = (name: string, b: number, { y, ring, pinion, teeth, color }: typeof lowerDrive) => {
      const len = SHAFT_END - ring - 0.02;
      const wheel = SHAFT_END - ring - WHEEL_T / 2; // the hand wheel's middle, along the shaft from the pinion
      const body = r.body({
        name, at: at(ring, b, y), rot: [0, b, 0], mass: CRANK_MASS, role: 'worked', color, angularDamping: CRANK_DRAG,
        parts: [
          part.cylinder(WHEEL_R, WHEEL_T, { at: [wheel, 0, 0], rot: [0, 0, 90] }),
          part.cylinder(0.018, len, { at: [0.02 + len / 2, 0, 0], rot: [0, 0, 90], color: IRON }),
          part.gear(pinion, 0.035, teeth, { rot: [0, 0, 90], visualOnly: true }),
          part.cylinder(pinion * 0.45, 0.06, { at: [0.03, 0, 0], rot: [0, 0, 90], visualOnly: true }),
          ...[0, 60, 120].map((a) => part.box([0.012, 2 * WHEEL_R - 0.01, 0.014], { at: [wheel + WHEEL_T / 2, 0, 0], rot: [a, 0, 0], visualOnly: true, color: IRON })),
        ],
      });
      const joint = r.hinge(table, body, {
        at: at(ring, b, y), axis: [-dir(b)[0], 0, -dir(b)[2]], stops: STOPS, start: EXTENT,
        stiffness: CRANK_K, damping: CRANK_C, maxForce: CRANK_T,
        handle: { name, at: [SHAFT_END - ring + 0.003, 0, 0], normal: [1, 0, 0], look: 'crank' },
      });
      return { body, joint };
    };
    const left = crank('left crank', LB, leftDrive);
    const right = crank('right crank', RB, rightDrive);
    const lowerCrank = v.swapped ? right : left;
    const upperCrank = v.swapped ? left : right;

    // --- The side gears, turning on the axle: open wheels, each with a ring of teeth under its rim for its crank's
    // pinion and a small ring of bevel teeth facing the spider. Only the hubs are solid.
    const wheel = (rim: number, rimW: number, spokes: number, bevelUp: boolean): PartDef[] => [
      part.cylinder(0.045, 0.04, { at: [0, 0.02, 0] }),
      ...ring(rim, rimW, 0.035, 0.0175, 36),
      ...Array.from({ length: spokes }, (_, i) => part.box([rim - 0.06, 0.02, 0.022], { at: [((rim + 0.03) / 2) * trig.cos((2 * Math.PI * i) / spokes), 0.0175, -((rim + 0.03) / 2) * trig.sin((2 * Math.PI * i) / spokes)], rot: [0, (360 * i) / spokes, 0], visualOnly: true })),
      ...ring(RS, 0.045, 0.02, bevelUp ? 0.03 : 0.01, 20),
      ...crown(RS, 16, bevelUp ? 0.04 : 0, bevelUp ? 0.018 : -0.018, 0.04, bevelUp ? 0 : 11.25),
      part.cylinder(0.035, 0.03, { at: [0, bevelUp ? 0.055 : -0.015, 0], visualOnly: true, color: DARK }),
    ];
    const lower = r.body({
      name: 'lower side gear', at: [AX, LG0, AZ], mass: 3, color: BLUE,
      parts: [...wheel(RL + 0.005, 0.04, 4, true), ...crown(RL, LOWER_TEETH, 0, -0.016, 0.04)],
    });
    const lowerJoint = r.hinge(table, lower, { at: [AX, LG0, AZ], axis: [0, 1, 0], stiffness: 20000, damping: 400, maxForce: 200, friction: 1 });
    const upper = r.body({
      name: 'upper side gear', at: [AX, UG0, AZ], mass: 3, color: GREEN,
      parts: [...wheel(RU + 0.005, 0.045, 6, false), ...crown(RU, UPPER_TEETH, 0, -0.016, 0.035)],
    });
    const upperJoint = r.hinge(table, upper, { at: [AX, UG0, AZ], axis: [0, 1, 0], stiffness: 20000, damping: 400, maxForce: 200, friction: 1 });
    r.couple(lowerCrank.joint, lowerJoint, LOWER_STEP / 90);
    r.couple(upperCrank.joint, upperJoint, UPPER_STEP / 90);

    // --- The spider and the arm: one body turning on the axle, from the cross-shaft between the side gears up
    // through the upper gear to the hub, and the arm out from the hub with a short weighted tail, built pointing
    // where it starts.
    const arm = r.body({
      name: 'arm', at: [AX, ARM_Y, AZ], rot: [0, armB, 0], mass: 5, color: PURPLE, ccd: true,
      parts: [
        part.cylinder(0.05, 0.07, { color: DARK }),
        part.box([ARM_LEN - 0.04, ARM_H, ARM_W], { at: [0.04 + (ARM_LEN - 0.04) / 2, 0, 0] }),
        part.box([0.2, ARM_H, ARM_W], { at: [-0.13, 0, 0], color: DARK }),
        part.box([0.1, 0.08, 0.1], { at: [-0.24, 0, 0], color: DARK }),
        part.cylinder(0.02, ARM_Y - Y_SP + 0.03, { at: [0, -(ARM_Y - Y_SP + 0.03) / 2, 0], visualOnly: true, color: IRON }),
        part.cylinder(0.016, 2 * RS + 0.05, { at: [0, Y_SP - ARM_Y, 0], rot: [90, 0, 0], visualOnly: true, color: IRON }),
        part.cylinder(0.03, 0.04, { at: [0, Y_SP - ARM_Y, 0], visualOnly: true, color: IRON }),
      ],
    });
    const armJoint = r.hinge(table, arm, { at: [AX, ARM_Y, AZ], axis: [0, 1, 0], stiffness: ARM_K, damping: ARM_C, maxForce: ARM_T, friction: 1 });
    r.mix(armJoint, [[lowerCrank.joint, (LOWER_STEP / 90) / 2], [upperCrank.joint, (UPPER_STEP / 90) / 2]]);

    // The spider's two pinions, on the cross-shaft square to the arm: each turns as the side gears turn apart.
    for (const side of [90, -90]) {
      const b = armB + side;
      const p = r.body({
        name: `spider pinion ${side > 0 ? 'back' : 'front'}`, at: at(RS, b, Y_SP), rot: [0, b, 0], mass: 0.3, color: PURPLE,
        parts: [part.cylinder(0.015, 0.03, { rot: [0, 0, 90] }), part.gear(rS, 0.03, 8, { rot: [0, 0, 90], visualOnly: true })],
      });
      const j = r.hinge(arm, p, { at: at(RS, b, Y_SP), axis: dir(b), stiffness: 2000, damping: 40, maxForce: 20, friction: 0.05 });
      r.mix(j, [[lowerCrank.joint, (RS / rS) * (LOWER_STEP / 90) / 2], [upperCrank.joint, -(RS / rS) * (UPPER_STEP / 90) / 2]]);
    }

    // --- The flag: a stalk with a red plate on top, on a level pin from a stand just outside it.
    const flagAt = at(FLAG_R, FLAG_B, PIN_Y);
    const standAt = at(FLAG_R + 0.06, FLAG_B, 0);
    const stand = r.body({
      name: 'flag stand', at: [standAt[0], 0, standAt[2]], rot: [0, FLAG_B, 0], fixed: true, color: IRON,
      parts: [
        part.box([0.05, PIN_Y + 0.025, 0.05], { at: [0, (PIN_Y + 0.025) / 2, 0] }),
        part.box([0.18, 0.02, 0.18], { at: [0, 0.01, 0] }),
        part.cylinder(0.012, 0.06, { at: [-0.045, PIN_Y, 0], rot: [0, 0, 90], color: DARK }),
      ],
    });
    const flag = r.body({
      name: 'flag', at: flagAt, rot: [0, FLAG_B, 0], mass: 0.4, color: RED, angularDamping: 1,
      parts: [
        part.box([STALK_T, STALK, STALK_T], { at: [0, STALK / 2 - 0.02, 0] }),
        part.box([0.14, 0.12, 0.008], { at: [0, STALK - 0.02 - 0.06, 0] }),
      ],
    });
    const pinAxis: Vec3 = [-v.way * dir(FLAG_B)[0], 0, -v.way * dir(FLAG_B)[2]];
    r.hinge(stand, flag, {
      name: 'flag pin', at: flagAt, axis: pinAxis, limits: [-Math.PI / 2 - 0.05, Math.PI / 2 + 0.05],
      notches: { at: [-Math.PI / 2, 0, Math.PI / 2], hold: FLAG_HOLD }, stiffness: 4, damping: 0.3,
    });

    // --- The post, on its narrow foot. Knocked down, the flag lies the way the arm swings (positive on its pin,
    // whose axis points at the axle when the arm comes toward the back wall and away from it when the arm comes the
    // other way).
    const postAt = at(POST_R, postB, FOOT_H + (POST_H - FOOT_H) / 2);
    const post: BodyRef = r.body({
      name: 'post', at: postAt, rot: [0, postB, 0], mass: POST_MASS, color: YELLOW, friction: 0.8,
      parts: [
        part.box([POST_W, POST_H - FOOT_H, POST_W]),
        part.box([FOOT_W, FOOT_H, FOOT_W], { at: [0, -(POST_H - FOOT_H) / 2 - FOOT_H / 2, 0] }),
      ],
    });

    // The goal: the post standing in its outline, and the flag in its own, lying knocked down the way the arm comes, a
    // quarter turn on its pin, and judged as the pin was: within 0.25 radians of that (a flag knocked down rests on the
    // pin's limit, 0.05 past it).
    const postStanding = r.outline(post, { at: postAt, rot: [0, postB, 0], horizontal: 0.03, angle: 2.5 });
    const knockedDown = eulerOf({ turn: quatMul(quatAxisAngle(pinAxis, Math.PI / 2), quatFromEuler([0, FLAG_B, 0])) });
    const flagDown = r.outline(flag, { at: flagAt, rot: knockedDown, angle: (0.25 * 180) / Math.PI });
    r.goal(flagDown, postStanding);
  },
});
