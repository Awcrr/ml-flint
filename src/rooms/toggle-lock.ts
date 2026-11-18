//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Toggle lock: a heavy sliding door, pulled open by a counterweight, held shut by a toggle strut whose knee
// stands past straight.
//
// Everything stands on the back wall. The door hangs from a track over a doorway, and a cable from its left
// edge runs over a pulley to an iron counterweight in a glass shaft, so the door is always pulled open, to the
// left. Two iron links hold it shut: the left one pivots on a bracket, the right one ends in a pin that sits in
// an open fork on the door's edge. The knee between them stands above straight, against a stop bolt, so the
// door's push only presses it harder against the bolt. The knee lever on the left link is weak: while the
// counterweight presses through the strut it cannot push the knee down past straight. On the right, a winch drum
// hauls the door the other way through a cable to its right edge. Its crank turns the drum through a pinion; the
// clutch lever swings the crank and pinion out of mesh and lets the drum run free. In front of the door, near its
// top, a latch hangs from the track, its tooth riding on an iron keeper along the door's face.
//
// The way out is to take the load off the strut first: clicks of the crank haul the door a few centimetres
// further shut, the fork moves off the pin, and the knee can go over centre. (Straightening the knee lengthens
// the strut, so a click too few lets the knee only part way before the pin meets the fork again.) Then the knee
// folds down, the pin slides out of the fork and drops, and throwing the clutch out lets the counterweight run
// the door open. A click too many hauls the keeper's end past the latch's tooth, which drops behind it and holds
// the door shut until the reset. The trap: the knee lever stalls, cranking back only slackens the cable,
// throwing the clutch lets the door back onto the pin and loses the winch until the reset, and cranking the door
// shut looks like going the wrong way.
//
// Variants: how far the knee stands past straight, so how far the door has to be hauled before it goes over, and
// where the keeper ends. A crank click hauls 3.2 cm (the first only 1.4, taking up the slack); the knee needs the
// door hauled as far as straightening it lengthens the strut, and the keeper ends where the latch drops between
// the click that gets that far and the next.
//   v0: knee 12 degrees up, keeper's end 5.2 cm short of the tooth: two left clicks of the crank.
//   v1: knee 18 degrees up, keeper's end 8.4 cm short: three left clicks.
//   v2: knee 22 degrees up, keeper's end 11.6 cm short: four left clicks.
// Then, in each, a left click of the knee lever and a left click of the clutch. Hauled anywhere from 2.2 to 5.0 cm
// past shut v0 opens, from 6.0 to 8.1 v1, from 9.2 to 11.4 v2, and nothing else opens anything: below each window
// the knee stalls, above it the latch has dropped, and each window starts past where the one before it latches.
// So no plan opens two variants, or passes through one's answer to another's. To open a variant, its knee has to
// go over with the door hauled into its window, and the door must never have gone past the window's end; to go
// over in a later variant, the door has to be hauled past the end of every earlier variant's window, where their
// latches drop. And the drum lets go only of a clutch arm already past its balance, which falls out and stays out,
// so a door is never let run and then caught on the winch again, and a plan that has opened one variant has no
// winch left to haul the door for another. The answers stand on neighbouring stops of the crank, but no
// near miss finds another variant's: a click short, the knee stalls as it always does and comes back to
// its bolt; a click over, the latch drops. A player tells the variants apart by looking: the knee bends a little,
// more or a lot, and the keeper ends close to the tooth, further or furthest. Or by trying, cheaply and undoably:
// a click of the crank at a time, then the knee lever, which stalls and comes back until the door has been hauled
// far enough, and then folds. The goal, the notes, the parts and their counts, and every handle's stops are the
// same in all three.
//
// How it is built. The knee lever works the left link's pivot through a weak motor; the stop bolt on the right
// link's lug is the knee joint's limit, and the left link's pivot stops there too, so the lever's right click is
// refused. At rest the counterweight's push holds the knee on its bolt with 85 N m or more against the lever's
// 16 N m and the links' 7 N m of weight; a click short of the window the knee gets at most about half way to
// straight before the pin meets the fork again, and the lever gives up. Only the pin reaches into the fork's
// plane, and it stops 15 mm in front of the door's face, so once it is out nothing of the folded strut can catch
// the door, and a strut straightening after the door has been hauled past the pin never catches the pin on the
// door's edge. Hauled past 13 cm, the fork's tines leave the pin and the strut sags out of line; by then the latch
// is down in every variant and holds the door alone. The winch cable starts 2 cm slack, so the strut, not the
// winch, carries the door at rest. The crank's travel, six clicks either way, stops short of the door's jamb stop,
// because a drum driven through gears never stalls back onto the crank; a Shift click from the start takes it
// five, past every window. The drum's motor pulls with 40 N m, about twice what the counterweight puts on it: with
// more, it would yank the door a centimetre or more on past where the crank stops. The latch hangs in front of the
// door's face, clear of it, and rides on its tooth's lower right corner, so it drops all at once, to its stop with
// its foot 24 mm below the keeper's top; dropped, the tooth's face leans back from the keeper's end, so the keeper
// pushing back meets the tooth below the pivot and only turns it down onto its stop. It is an 8 kg casting: a 1 kg
// latch, pressed between its stop and the door with the counterweight behind it, would jitter on the stop and be
// worked up and over by a door slammed or paid out into it; this one rises at most 0.6 degrees of the 8 it would
// need. The clutch arm stands upright over its pivot with the crank on it, its weight turning it outward with about
// 6 N m a radian, held by a lever of 0.1 N m: past 1 degree the weight beats the lever, and the arm falls to its
// stop at 20, where it stays. The pinion leaves the gear's reach only at 2.5 degrees, so the drum is let go only by
// an arm already on its way out for good: a clutch clicked out and back comes back in mesh if it comes back at all,
// and a drum once let go runs free until the reset, so the crank's count stays tied to the drum's turn and its
// travel cannot be rewound. With a lever of 1 N m the balance would stand at 10 degrees, and a clutch clicked out and
// back a tenth of a second apart would let go of the drum and catch it again.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const D2R = Math.PI / 180;
const WALL = -3.0; // the back wall's face
const ZD = WALL + 0.11; // the door's mid-plane, and both cables'
const DOOR: Vec3 = [1.1, 1.9, 0.05];
const X_SHUT = 0.35; // the door's centre, shut
const Y_DOOR = 0.07 + DOOR[1] / 2;
const OPEN = 1.05; // its travel to the open stop: the outline
const OVER = 0.2; // how far it could be hauled past shut, to its jamb stop (the crank stops short of it)

// The strut. The fork's bottom face is where the pin bears; the links lie in planes in front of the fork.
const YS = 1.2; // the strut's line
const L = 0.7; // each link, pin to pin
const FOLD = 30; // degrees below straight the folded left link comes to rest
const R_PIN = 0.018;
const GAP = 0.006; // between the pin and each tine
const TINE = 0.13; // how far the fork's tines reach left of its bottom
const TINE_T = 0.026;
const Z_FORK0 = ZD + DOOR[2] / 2; // the door's front face
const Z_FORK1 = Z_FORK0 + 0.06;
const BAR: [number, number] = [0.045, 0.025]; // link section, depth and thickness
const Z_L2 = Z_FORK1 + 0.03;
const Z_L1 = Z_L2 + 0.035;
const X_FORK = X_SHUT - DOOR[0] / 2 + 0.02;
const P0: Vec3 = [X_FORK - R_PIN - 0.0005, YS, Z_L2];
const R_EYE = 0.03;
const M_LINK = 1.0;
const KNEE_TORQUE = 16; // N m at the left link's pivot

// The counterweight.
const XP = -2.3, YP = 1.8, RP = 0.08; // pulley centre and radius
const XC = XP - RP; // the counterweight's line
const CW: Vec3 = [0.2, 0.3, 0.16];
const YC = 1.4;
const SHAFT_TOP = 1.66;

// The winch. A crank click is a quarter turn; through the gears it turns the drum 0.45 rad and hauls 3.2 cm.
const R_D = 0.0713; // drum barrel
const R_G = 0.14; // drum gear
const R_P = 0.04; // pinion
const XW = 1.42;
const YW = YS - R_D; // the drum's axle
const Z_GEAR = ZD - 0.088; // the gear and pinion, behind the drum
const ARM = 0.25; // clutch arm, pivot to the crank's axle
const XPN = XW + R_G + R_P; // the pinion's axle
const SLACK = 0.02;
const QUARTER = Math.PI / 2;
const CRANK_TRAVEL = 6; // clicks either way
const THROW = 20 * D2R; // the clutch arm's throw, past where its weight beats its lever
const CLUTCH_TORQUE = 0.1; // N m: holds the arm upright, cannot lift it back once it is a degree out

// The latch: a bar hung from the track in front of the door, its tooth riding on the keeper, an iron bar along the
// door's face near its top.
const FACE = ZD + DOOR[2] / 2; // the door's front face
const KEEPER: [number, number] = [0.04, 0.035]; // the keeper's height and depth (where it ends is the variant's)
const Y_KEEPER = 1.83; // the keeper's top
const Z_LATCH = FACE + 0.018; // the latch's mid-plane: in the keeper's, clear of the door's face
const LATCH_DEPTH = 0.024;
const X_TOOTH = 0.81; // the tooth's right edge, where it rides on the keeper
const TOOTH_W = 0.02;
const LATCH_ARM = 0.16; // pivot to the tooth's right edge
const Y_PIVOT = Y_KEEPER + 0.015;
const TOOTH_DROPPED = Y_KEEPER - 0.024; // the tooth's foot, the latch down at its stop
const UNDERCUT = 6 * D2R; // the tooth's face, dropped, leans back from the keeper's end by this

/** A version of the room. */
interface Variant {
  /** Degrees the knee stands above straight. */
  alpha: number;
  /** Left clicks of the crank that haul the door far enough off the pin for the knee to go over centre. */
  clicks: number;
  /** How far past shut (m) the door is hauled when the keeper's end passes the latch's tooth. */
  latch: number;
}
const VARIANTS: Variant[] = [
  { alpha: 12, clicks: 2, latch: 0.052 },
  { alpha: 18, clicks: 3, latch: 0.084 },
  { alpha: 22, clicks: 4, latch: 0.116 },
];

const box = (size: Vec3, at: Vec3, o: { color?: string; visual?: boolean; rot?: Vec3 } = {}): PartDef =>
  part.box(size, { at, color: o.color, visualOnly: o.visual, rot: o.rot });
const rodZ = (r: number, len: number, at: Vec3, o: { color?: string; visual?: boolean } = {}): PartDef =>
  part.cylinder(r, len, { at, rot: [90, 0, 0], color: o.color, visualOnly: o.visual });

export default defineRoom<Variant>({
  id: 'toggle-lock',
  number: 95,
  title: 'Toggle lock',
  group: 'Locks and linkages',
  abilities: ['combined-mechanisms', 'planning'],
  goal: 'Open the door into its outline, clear of the doorway.',
  notes: 'The counterweight pulls the door open. Two iron links hold it shut through the pin in the fork on its edge; their knee stands past straight, against the stop bolt. The knee lever is weak. The winch crank turns the drum through the gears, and the clutch lever swings the crank out of mesh; thrown, the clutch arm falls out and stays out. If the door is hauled shut past the end of the keeper on its face, the latch drops behind it and holds the door.',
  palette: 'workshop',
  size: [7, 3, 6],
  spawn: { at: [-0.3, -0.1], look: [-0.3, 1.05, WALL] },
  variants: VARIANTS,
  solution: (variant) => [
    { click: 'winch', times: variant.clicks },
    { click: 'knee lever', times: 1 },
    { click: 'clutch', times: 1 },
  ],
  build(r, variant) {
    const alpha = variant.alpha * D2R;
    const A: Vec3 = [P0[0] - 2 * L * trig.cos(alpha), YS, Z_L1];
    const K: Vec3 = [A[0] + L * trig.cos(alpha), YS + L * trig.sin(alpha), Z_L1];
    const iron = '#4f5761';
    const steel = '#b9bfc5';
    const timber = '#9a6a43';
    const dark = '#3b3029';

    // --- the doorway, the track and the door ------------------------------------------------------------
    const dwL = X_SHUT - 0.45, dwR = X_SHUT + 0.45, dwTop = 1.86;
    const trackL = X_SHUT - DOOR[0] / 2 - OPEN - 0.12, trackR = X_SHUT + DOOR[0] / 2 + OVER + 0.04;
    const trackY = Y_DOOR + DOOR[1] / 2 + 0.07;
    r.body({
      at: [0, 0, WALL], fixed: true, color: '#9c8a73',
      parts: [
        // The dark opening and its frame on the wall behind the door.
        box([dwR - dwL, dwTop, 0.004], [X_SHUT, dwTop / 2, 0.002], { color: dark, visual: true }),
        box([0.07, dwTop + 0.07, 0.04], [dwL - 0.035, (dwTop + 0.07) / 2, 0.02]),
        box([0.07, dwTop + 0.07, 0.04], [dwR + 0.035, (dwTop + 0.07) / 2, 0.02]),
        box([dwR - dwL + 0.14, 0.07, 0.04], [X_SHUT, dwTop + 0.035, 0.02]),
        // The track the door hangs from, on brackets, and the floor guide.
        box([trackR - trackL, 0.05, 0.07], [(trackL + trackR) / 2, trackY + 0.025, ZD - WALL], { color: iron }),
        ...[trackL + 0.1, X_SHUT, trackR - 0.1].map((x) => box([0.05, 0.05, ZD - WALL + 0.035], [x, trackY + 0.075, (ZD - WALL + 0.035) / 2], { color: iron })),
        box([trackR - trackL, 0.025, 0.08], [(trackL + trackR) / 2, 0.0125, ZD - WALL], { color: iron, visual: true }),
        // Rubber buffers at the track's ends: the open stop and the jamb stop.
        box([0.05, 0.1, 0.08], [X_SHUT - DOOR[0] / 2 - OPEN - 0.025, trackY - 0.03, ZD - WALL], { color: dark, visual: true }),
        box([0.05, 0.1, 0.08], [X_SHUT + DOOR[0] / 2 + OVER + 0.025, trackY - 0.03, ZD - WALL], { color: dark, visual: true }),
        // The latch's hanger, down from the front of the track, in front of the latch.
        box([0.03, trackY + 0.025 - (Y_PIVOT - 0.012), 0.01], [X_TOOTH - LATCH_ARM, (trackY + 0.025 + Y_PIVOT - 0.012) / 2, Z_LATCH + LATCH_DEPTH / 2 + 0.011 - WALL], { color: iron, visual: true }),
        box([0.03, 0.025, Z_LATCH + LATCH_DEPTH / 2 + 0.016 - ZD], [X_TOOTH - LATCH_ARM, trackY + 0.025, (Z_LATCH + LATCH_DEPTH / 2 + 0.016 + ZD) / 2 - WALL], { color: iron, visual: true }),
      ],
    });

    const dx = (x: number) => x - X_SHUT, dy = (y: number) => y - Y_DOOR, dz = (z: number) => z - ZD;
    const front = DOOR[2] / 2;
    const doorParts: PartDef[] = [part.box(DOOR)];
    // Planks, two iron straps, and the hangers whose rollers run in the track.
    for (let i = 0; i < 5; i++) doorParts.push(box([0.006, DOOR[1] - 0.04, 0.004], [-DOOR[0] / 2 + (i + 1) * DOOR[0] / 6, 0, front + 0.001], { color: '#7c5434', visual: true }));
    for (const y of [-0.62, 0.62]) doorParts.push(box([DOOR[0] - 0.04, 0.07, 0.008], [0, y, front + 0.004], { color: iron, visual: true }));
    for (const x of [-0.38, 0.38]) {
      doorParts.push(box([0.06, 0.1, 0.01], [x, DOOR[1] / 2 + 0.03, 0], { color: iron, visual: true }));
      doorParts.push(rodZ(0.035, 0.04, [x, DOOR[1] / 2 + 0.07 - 0.035 + 0.035, 0], { color: steel, visual: true }));
    }
    // Eyes for the two cables.
    doorParts.push(box([0.04, 0.04, 0.03], [-DOOR[0] / 2 + 0.02, dy(YP + RP), 0], { color: steel, visual: true }));
    doorParts.push(box([0.04, 0.04, 0.03], [DOOR[0] / 2 - 0.02, dy(YS), 0], { color: steel, visual: true }));
    // The fork: a block on the door's face and two tines reaching left past its edge.
    const fx = dx(X_FORK), fy = dy(YS), fz = (dz(Z_FORK0) + dz(Z_FORK1)) / 2, fd = Z_FORK1 - Z_FORK0;
    const inner = R_PIN + GAP;
    doorParts.push(
      box([0.06, 2 * (inner + TINE_T), fd], [fx + 0.03, fy, fz], { color: steel }),
      box([TINE, TINE_T, fd], [fx - TINE / 2, fy + inner + TINE_T / 2, fz], { color: steel }),
      box([TINE, TINE_T, fd], [fx - TINE / 2, fy - inner - TINE_T / 2, fz], { color: steel }),
    );
    // The keeper along the door's face: its left end is where the latch's tooth drops off it, hauled this far.
    const keeperLeft = dx(X_TOOTH - variant.latch);
    doorParts.push(box([DOOR[0] / 2 - keeperLeft, KEEPER[0], KEEPER[1]], [(keeperLeft + DOOR[0] / 2) / 2, dy(Y_KEEPER - KEEPER[0] / 2), dz(FACE + KEEPER[1] / 2)], { color: iron }));
    const door = r.body({ name: 'door', at: [X_SHUT, Y_DOOR, ZD], mass: 40, color: timber, friction: 0.4, parts: doorParts });
    r.slide(r.room, door, { at: [X_SHUT, Y_DOOR, ZD], axis: [1, 0, 0], limits: [-OPEN, OVER], friction: 150 });

    // --- the latch ---------------------------------------------------------------------------------------
    // Built level, riding on the keeper on its tooth's lower right corner, so the tooth drops all at once when the
    // keeper's end passes under that corner, to its stop, the foot 24 mm below the keeper's top. Dropped, the
    // tooth's face leans back from the keeper's end, so the keeper pushing back meets the corner below the pivot and
    // only turns the latch down onto its stop. It is a heavy casting: a light latch, pressed between the door with
    // the counterweight behind it and its stop, would jitter on the stop and be worked up and over.
    const corner: [number, number] = [LATCH_ARM, Y_KEEPER + 0.001 - Y_PIVOT]; // the riding corner, from the pivot
    const drop = trig.atan2(corner[1], corner[0]) + trig.asin((Y_PIVOT - TOOTH_DROPPED) / trig.hypot(corner[0], corner[1]));
    const lean = drop + UNDERCUT, barTop = 0.006;
    const toothOutline: [number, number][] = [
      corner,
      [corner[0] - (barTop - corner[1]) * trig.tan(lean), barTop],
      [corner[0] - TOOTH_W - 0.004, barTop],
      [corner[0] - TOOTH_W, corner[1] + TOOTH_W * trig.tan(15 * D2R)],
    ];
    const latch = r.body({
      name: 'latch', at: [X_TOOTH - LATCH_ARM, Y_PIVOT, Z_LATCH], mass: 8, friction: 0.4, color: iron,
      parts: [
        box([LATCH_ARM, 2 * barTop, LATCH_DEPTH], [LATCH_ARM / 2 - 0.006, 0, 0]),
        part.hull(toothOutline.flatMap(([x, y]): Vec3[] => [[x, y, -LATCH_DEPTH / 2], [x, y, LATCH_DEPTH / 2]])),
        box([0.06, 0.04, LATCH_DEPTH], [LATCH_ARM - 0.05, barTop + 0.02, 0], { color: iron, visual: true }),
        rodZ(0.009, LATCH_DEPTH + 0.02, [0, 0, 0.01], { color: steel, visual: true }),
      ],
    });
    r.hinge(r.room, latch, { at: [X_TOOTH - LATCH_ARM, Y_PIVOT, Z_LATCH], axis: [0, 0, 1], limits: [-drop, 0.15], friction: 0.3 });

    // --- the toggle strut --------------------------------------------------------------------------------
    // The bracket the left link pivots on; the door runs behind it.
    const bracket = r.body({
      at: [A[0], YS, WALL], fixed: true, color: '#8d8173',
      parts: [
        box([0.2, 0.3, 0.02], [0, 0, 0.01]),
        box([0.09, 0.09, Z_L1 - WALL - 0.016], [0, 0, (Z_L1 - WALL - 0.016) / 2]),
        rodZ(0.014, 0.03, [0, 0, Z_L1 - WALL + 0.02], { color: steel, visual: true }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sy) => rodZ(0.012, 0.012, [sx * 0.075, sy * 0.11, 0.025], { color: steel, visual: true }))),
      ],
    });
    const eye = (x: number) => rodZ(R_EYE, BAR[1], [x, 0, 0]);
    const link1 = r.body({
      name: 'left link', at: [(A[0] + K[0]) / 2, (A[1] + K[1]) / 2, Z_L1], rot: [0, 0, variant.alpha], mass: M_LINK, role: 'worked',
      parts: [part.box([L, BAR[0], BAR[1]]), eye(-L / 2), eye(L / 2), rodZ(0.012, 0.075, [L / 2, 0, -0.022], { color: steel, visual: true })],
    });
    // A left click turns it down, over centre; the pivot stops where the knee meets its stop bolt.
    const fold = alpha + FOLD * D2R;
    r.hinge(bracket, link1, {
      at: A, axis: [0, 0, -1], stops: [0, fold], limits: [0, fold],
      stiffness: 300, damping: 60, maxForce: KNEE_TORQUE,
      handle: { name: 'knee lever', at: [0.1, BAR[0] / 2, 0], normal: [0, 1, 0], look: 'lift' },
    });
    // The right link: the pin at its end reaches back into the fork, and a lug at its knee end carries the stop
    // bolt, which bears on the left link when the knee is bent up as far as it goes (the knee joint's limit).
    // The pin stops 15 mm in front of the door's face, so a strut straightening once the door has been hauled past
    // it never catches the pin on the door's edge, even with the right link leaning back a little under load.
    const pinLen = Z_L2 + 0.02 - (Z_FORK0 + 0.015);
    const lugX = -L / 2 - 0.07; // where the bolt bears, beyond the knee
    const lugZ: [number, number] = [-BAR[1] / 2, Z_L1 - Z_L2 + BAR[1] / 2];
    const boltTip = -trig.tan(2 * alpha) * 0.07 + BAR[0] / 2 / trig.cos(2 * alpha) + 0.002; // just over the left link
    const link2 = r.body({
      name: 'right link', at: [(K[0] + P0[0]) / 2, (K[1] + P0[1]) / 2, Z_L2], rot: [0, 0, -variant.alpha], mass: M_LINK, color: iron,
      parts: [
        part.box([L, BAR[0], BAR[1]]), eye(-L / 2), eye(L / 2),
        rodZ(R_PIN, pinLen, [L / 2, 0, Z_L2 + 0.02 - pinLen / 2 - Z_L2], { color: steel }),
        box([0.12, 0.016, lugZ[1] - lugZ[0]], [-L / 2 - 0.03, BAR[0] / 2 + 0.016, (lugZ[0] + lugZ[1]) / 2], { color: iron, visual: true }),
        part.cylinder(0.009, BAR[0] / 2 + 0.008 - boltTip, { at: [lugX, (BAR[0] / 2 + 0.008 + boltTip) / 2, Z_L1 - Z_L2], color: steel, visualOnly: true }),
        part.cylinder(0.017, 0.014, { at: [lugX, BAR[0] / 2 + 0.031, Z_L1 - Z_L2], color: steel, visualOnly: true }),
      ],
    });
    r.hinge(link1, link2, { at: K, axis: [0, 0, 1], limits: [0, Math.PI], friction: 1 });

    // --- the counterweight -------------------------------------------------------------------------------
    const shaftZ = 0.26;
    r.body({
      name: 'shaft', at: [XC, 0, WALL], fixed: true, role: 'glass',
      parts: [
        ...[-1, 1].map((s) => box([0.012, SHAFT_TOP, shaftZ - 0.02], [s * 0.16, SHAFT_TOP / 2, (shaftZ - 0.02) / 2], {})),
        box([0.32, SHAFT_TOP, 0.012], [0, SHAFT_TOP / 2, shaftZ]),
      ].map((p) => ({ ...p, clear: true })),
    });
    r.body({
      at: [XC, 0, WALL], fixed: true, color: '#8d8173',
      parts: [
        ...[-1, 1].map((s) => box([0.035, SHAFT_TOP + 0.03, 0.035], [s * 0.17, (SHAFT_TOP + 0.03) / 2, shaftZ])),
        box([0.38, 0.035, 0.035], [0, SHAFT_TOP + 0.03, shaftZ]),
        box([0.38, 0.06, shaftZ + 0.02], [0, 0.03, shaftZ / 2]),
        // Guide rails the counterweight rides on, standing out past the wainscot beside it, and the pulley on its
        // wall bracket.
        ...[-1, 1].map((s) => box([0.02, SHAFT_TOP - 0.06, 0.045], [s * (CW[0] / 2 + 0.012), SHAFT_TOP / 2 + 0.03, 0.0325], { color: steel, visual: true })),
        rodZ(RP, 0.03, [XP - XC, YP, ZD - WALL], { color: steel, visual: true }),
        rodZ(0.025, 0.05, [XP - XC, YP, ZD - WALL], { color: iron, visual: true }),
        box([0.05, 0.05, ZD - WALL - 0.02], [XP - XC, YP, (ZD - WALL - 0.02) / 2], { color: iron }),
      ],
    });
    const cw = r.body({
      name: 'counterweight', at: [XC, YC, ZD], mass: 30, color: iron,
      parts: [
        part.box(CW),
        box([0.012, 0.06, 0.012], [-0.05, CW[1] / 2 + 0.03, 0], { color: steel, visual: true }),
        box([0.012, 0.06, 0.012], [0.05, CW[1] / 2 + 0.03, 0], { color: steel, visual: true }),
        box([0.112, 0.014, 0.014], [0, CW[1] / 2 + 0.06, 0], { color: steel, visual: true }),
      ],
    });
    r.slide(r.room, cw, { at: [XC, YC, ZD], axis: [0, 1, 0], limits: [-OPEN - 0.1, OVER + 0.05], friction: 20 });
    r.cable({
      points: [
        [door, [X_SHUT - DOOR[0] / 2 + 0.005, YP + RP, ZD]],
        [r.room, [XP, YP + RP, ZD]],
        [r.room, [XP - RP, YP, ZD]],
        [cw, [XC, YC + CW[1] / 2 + 0.06, ZD]],
      ],
    });

    // --- the winch ---------------------------------------------------------------------------------------
    // A plate on the wall carries the drum's axle; the gear is on the drum's back, against the plate. A post
    // carries the clutch arm's pivot, the arm carries the crank, and the crank's shaft reaches back to the
    // pinion, which meshes with the drum's gear while the arm stands upright.
    const pivotY = YW - ARM;
    const zArm = ZD + 0.095; // the clutch arm's plane, in front of the drum
    const frame = r.body({
      at: [XW, 0, WALL], fixed: true, color: '#8d8173',
      parts: [
        box([0.56, 0.44, 0.012], [0.09, YW - 0.04, 0.006]),
        box([0.08, pivotY, 0.08], [XPN - XW, pivotY / 2, 0.05]),
        box([0.06, 0.06, zArm - WALL - 0.02], [XPN - XW, pivotY, (zArm - WALL - 0.02) / 2]),
        box([0.24, 0.03, 0.18], [XPN - XW, 0.015, 0.09]),
      ],
    });
    const drum = r.body({
      name: 'winch drum', at: [XW, YW, ZD], mass: 8, color: '#6d7680',
      parts: [
        rodZ(R_D, 0.12, [0, 0, 0]),
        rodZ(R_D + 0.035, 0.012, [0, 0, -0.066]),
        rodZ(R_D + 0.035, 0.012, [0, 0, 0.066]),
        part.gear(R_G, 0.02, 28, { at: [0, 0, Z_GEAR - ZD], rot: [90, 0, 0], color: steel, visualOnly: true }),
        rodZ(0.022, 0.2, [0, 0, -0.01], { color: steel, visual: true }),
      ],
    });
    // The drum's motor follows the crank through the gears with about twice the pull the counterweight puts on the
    // cable: enough to haul the door, not so much that it yanks the door on past where the crank stops.
    const drumJoint = r.hinge(frame, drum, { at: [XW, YW, ZD], axis: [0, 0, 1], friction: 0.3, stiffness: 1500, damping: 300, maxForce: 40 });
    const armLow = pivotY - 0.04, armTop = YW + 0.33, armY = (armLow + armTop) / 2;
    // Thrown, only the reset brings it back: a hint takes it for gone astray, and says to hold R, once its middle stands
    // 2 cm from where the solution has it (thrown, it moves 9.4 cm). Otherwise a hint would say to right-click it,
    // which the arm takes and does nothing with.
    const arm = r.body({
      name: 'clutch arm', at: [XPN, armY, zArm], mass: 1.5, role: 'worked', astray: 0.02,
      parts: [
        part.box([0.05, armTop - armLow, 0.02]),
        rodZ(0.028, 0.03, [0, pivotY - armY, 0], { color: steel, visual: true }),
        rodZ(0.032, 0.034, [0, YW - armY, 0], { color: steel, visual: true }),
      ],
    });
    // The arm stands upright over its pivot, the crank's weight on it. Thrown, it falls out to its stop, where its
    // weight turns it outward harder than its weak lever can lift it, so it stays out until the reset. The lever is
    // so weak that a degree out the weight already beats it, and the pinion leaves the gear's reach only at 2.5: the
    // drum is let go only by an arm that will not come back, never let go and caught again.
    r.hinge(frame, arm, {
      at: [XPN, pivotY, zArm], axis: [0, 0, -1], stops: [0, THROW], limits: [0, THROW],
      stiffness: 400, damping: 60, maxForce: CLUTCH_TORQUE,
      handle: { name: 'clutch', at: [0, armTop - 0.12 - armY, 0.01], normal: [0, 0, 1], along: [0, 1, 0], look: 'lift' },
    });
    const crankFront = zArm + 0.03 - Z_GEAR;
    const crank = r.body({
      name: 'crank', at: [XPN, YW, Z_GEAR], mass: 0.8, role: 'worked',
      parts: [
        part.gear(R_P, 0.02, 9, { rot: [90, 0, 0], color: steel, visualOnly: true }),
        rodZ(0.014, crankFront, [0, 0, crankFront / 2]),
      ],
    });
    const crankStops = Array.from({ length: 2 * CRANK_TRAVEL + 1 }, (_, index) => (index - CRANK_TRAVEL) * QUARTER);
    r.hinge(arm, crank, {
      at: [XPN, YW, Z_GEAR], axis: [0, 0, 1], stops: crankStops, start: CRANK_TRAVEL,
      stiffness: 200, damping: 20, maxForce: 30,
      handle: { name: 'winch', at: [0, 0, crankFront], normal: [0, 0, 1], look: 'crank' },
    });
    const doorEye: Vec3 = [X_SHUT + DOOR[0] / 2 - 0.005, YS, ZD];
    r.cable({
      points: [[r.room, [XW, YS, ZD]], [door, doorEye]],
      length: XW - doorEye[0] + SLACK,
      drum: { joint: drumJoint, radius: -R_D },
    });

    r.goal(r.outline(door, { at: [X_SHUT - OPEN, Y_DOOR, ZD] }));
  },
});
