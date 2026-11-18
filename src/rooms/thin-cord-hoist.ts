//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Thin cord hoist: a thin cord that snaps lifting the crate straight lifts it easily doubled through a loose block.
//
// A loft runs along the back wall 2.2 m up, and a beam crosses the room in front of its edge, 4.5 m up, with two
// sheaves and three eyes under it. A 25 kg crate with a bail on its lid stands on the floor under the beam; its outline
// hangs in the air in front of the loft, its floor level with the loft's. A hand winch to the right (a heavy handwheel,
// 20 cm of cord a click) winds a thin cord that runs up through a guide eye, over the lead sheave, along under the beam
// and down over the hoist sheave. From there it runs through a loose pulley block (1 kg, red, lying on the crate's lid)
// and ends in a snap hook (yellow, lying on a trestle beside the crate). The cord parts at 200 N. Either hook goes on
// the crate's bail; the snap hook also goes in any of the three eyes, which hang 1.05, 0.6 and 0.15 m left of where the
// cord comes down off the hoist sheave, the middle one 0.3 m left of the crate's middle. The block and the snap hook
// lie on their sides, and go on only stood up with the hook across the bar it hangs on.
//
// The first move that suggests itself, the cord's end hooked to the bail, hangs the crate on one strand. It needs
// 245 N, and on the 22nd click, once the winch has taken up the slack, the cord pulls past 200 N with the crate still
// on the floor and snaps, its loose end hanging from the hoist sheave and the rest lying over the crate. The block's
// hook on the bail with the snap hook left lying comes to the same: the hook is hauled up into the block and the cord
// snaps. With the block on the bail and the snap hook in an eye, the crate hangs in a bight of the cord, and each
// strand takes half of crate and block: 127 N, up to 158 N while a click gets the crate moving. The crate rises 10 cm
// a click.
//
// Which eye. The block runs free along the cord, so the crate hangs where the bight's two strands lean equally, about
// midway between the hoist sheave's side and the eye: the left eye brings it up 0.22 m left of where it stands, the
// middle eye straight up, the right eye 0.22 m to the right. Rigged on an eye to one side, the crate swings out under
// that eye's midpoint as it leaves the floor, and rises there. The strands of the left eye's bight splay most, 26
// degrees each side of the vertical with the crate level with the loft, which takes them from 127 to 141 N (152 N while
// a click moves it); the beam is 4.5 m up and the crate 25 kg so that this stays well under 200 N. Each eye hangs at
// the height that brings the crate level with the loft after a whole number of clicks, the left highest, the middle 4
// cm lower and the right 16 cm lower, as their bolts show.
//
// Variants: where the outline hangs, and so which eye the snap hook goes in.
//   v0  the outline straight over the crate: the middle eye, 27 clicks
//   v1  0.22 m to the left: the left eye, 26 clicks
//   v2  0.22 m to the right: the right eye, 28 clicks
// Each solution: the block on the bail, the snap hook in that variant's eye, the clicks. Everything but the outline is
// the same in all three. Rigged on another variant's eye, the crate comes up level with the loft 0.22 m (or 0.44) to
// one side of the outline, which allows 6 cm, so no solution opens another. Nor does one lie on the way to another:
// from the click that lifts it the crate hangs under its own eye's midpoint, and it moves across only if the snap hook
// is moved to another eye. The answers are three eyes 0.45 m apart, too far for a put meant for one to go in another.
// A player tells the variants apart by looking: the outline is over the crate, or to its left or right, under eyes in
// plain view. Or by trying: rigged on an eye, the crate shows where that eye takes it the moment it leaves the floor.
// The winch stops a click past the most clicks any eye takes, 29.
//
// Engine notes. The winch pulls up to 250 N, more than the cord holds, so hung straight the cord snaps rather than the
// winch stalling. A click starts with the winch pulling all it can; its handwheel is heavy (about 1.1 kg m²), so most
// of that goes into turning the wheel, not into the cord. A five-stop turn that takes up the last of the slack snatches
// the cord for a single step (up to 245 N), which a cord shrugs off: it parts only after six steps past 200 N, or a
// jerk as hard. The cord passes the block at one point, its sheave's axle, which is the block's centre of mass, and is
// tied to the snap hook at its swivel, all of the hook that is solid and so its centre of mass. The cord solve takes a
// body that something holds as heavy to pull along but still free to turn, so a cord wrapped round a block's rim, or
// tied off a hook's middle, with the piece lying held on the lid, would let the winch wind on with the cord stretched
// and pulling almost nothing, and the cord would never snap. So the strands meet at the block's middle, inside its
// frame, instead of running round its rim. The bail is only drawn, so the block, dragged across the lid as the cord
// takes up its slack, never wedges against it (wedged, it would spring free and the cord snap with a jerk that throws
// the crate over). The block and hook are damped, so the cord's last snatch at them as it straightens does not fling
// them, and so is the crate, so it swings out under an eye to one side and settles within a click instead of swinging on
// for five. The trestle and winch stand clear of the crate's swing to the right. The guide eye on the run up from the
// winch keeps the drop to the crate the cord's longest span, which is where it parts, so the break shows there. The
// cord has 0.9 m to spare rigged on the left eye with the crate down, enough for the snap hook to reach any eye with the
// block still lying on the lid: the first four or five clicks take up slack.

import { defineRoom, intact, part, type BodyRef } from '../core/builder.ts';
import { add, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const ZC = -1.6; // the plane of the cord, the beam and the crate
const LOFT = 2.2; // the loft's floor
const LOFT_FRONT = -2.05; // its front edge
const BACK = -3.2; // the back wall
const BEAM_Y = 4.5, BEAM_H = 0.18, BEAM_T = 0.16; // the beam across the room
const UNDER = BEAM_Y - BEAM_H / 2; // its underside
const RS = 0.1; // the beam's two sheaves
const YS = 4.1; // their axles
const RB = 0.1; // the block's sheave
const SB = 0.26; // the block's sheave above its hook's throat
const HT = 0.18; // the snap hook's swivel, where the cord is tied, above its throat
const XH = 0.4; // the hoist sheave
const XT = XH - RS; // where the cord comes down off it, on its left side
const STEP = 0.2; // cord a click
const RD = STEP / (Math.PI / 2); // the drum
const XD = 1.75, YD = 1.0; // the drum's axle
const XL = XD + RD - RS; // the lead sheave, over the drum's right side
const CW = 0.9, CH = 0.45, CDP = 0.5; // the crate
const BAIL_X = 0.1; // the bail's legs, either side of the crate's middle
const BAR_Y = CH / 2 + 0.13, BAR_R = 0.014; // the bail's bar over the crate's middle (crate coordinates)
const RING = 0.15, RING_BAR = 0.025; // an eye under the beam: a square ring facing the room
const M_CRATE = 25, M_BLOCK = 1, M_HOOK = 0.4;
const STRENGTH = 200; // the cord parts, newtons
const PULL = 250; // the most the winch pulls, newtons
const M_DRUM = 50, WR = 0.3, WZ = 0.2; // the drum and its handwheel: its radius, and how far in front of the cord
const GUIDE_Y = 2.25; // a guide eye on the cord's run up from the drum, on a bracket off the loft's edge
/**
 * How far (degrees) the block or the snap hook may be carried off hanging as it would on the bail or an eye and still go
 * on: twice a plain seat's. Which way up a hook hangs is no part of the puzzle, and a plain seat's window is easily
 * turned through again and again without stopping in it.
 */
const HANG_TOLERANCE = 40;

// --- The eyes, and where each brings the crate. Rigged right, the crate hangs in a bight of the cord between the hoist
// sheave and the snap hook in an eye. The block runs free along the bight to where its two strands lean equally, so the
// crate hangs about midway between where the cord comes down off the sheave and the eye: the farther left the eye, the
// farther left the crate. Each eye's height is set so that its rig brings the crate to the loft's level after a whole
// number of clicks.
const AXLE_DOWN = CH / 2 + BAR_Y - BAR_R + SB; // the block's axle, on the bail of the crate standing on the floor
const AXLE_OUT = LOFT + 0.02 + AXLE_DOWN; // the block's axle with the crate level with the loft
const TIE_TOP = UNDER - 0.005 - (RING - RING_BAR) + RING_BAR / 2 - HT; // the highest an eye holds the hook's tie
/** The bight with the crate level with the loft: from the hoist sheave to the block and up to a tie `spread` left. */
const bightAt = ({ tieHeight, spread }: { tieHeight: number; spread: number }) =>
  trig.hypot(YS - AXLE_OUT + tieHeight - AXLE_OUT, spread);
const SPREADS = [1.05, 0.6, 0.15]; // the left, middle and right eyes, how far left of the cord's drop
const BIGHT_LEFT = bightAt({ tieHeight: TIE_TOP, spread: SPREADS[0] }); // the left eye hangs highest, its ring at the beam
/** How high an eye hangs: as high as it can with its bight a whole number of clicks shorter than the left eye's. */
function tieHeightFor(spread: number): number {
  for (let clicksShorter = 1; clicksShorter < 10; clicksShorter++) {
    const tieHeight = Math.sqrt((BIGHT_LEFT - clicksShorter * STEP) ** 2 - spread ** 2) - (YS - AXLE_OUT) + AXLE_OUT;
    if (tieHeight <= TIE_TOP) return tieHeight;
  }
  throw new Error(`no height for an eye ${spread} m out`);
}
interface Eye { name: string; x: number; tie: number; bight: number; crate: number }
const EYES: Eye[] = SPREADS.map((spread, eyeIndex) => {
  const tieHeight = eyeIndex === 0 ? TIE_TOP : tieHeightFor(spread);
  return {
    name: ['left eye', 'middle eye', 'right eye'][eyeIndex], x: XT - spread, tie: tieHeight,
    bight: bightAt({ tieHeight, spread }),
    // The block's strands lean equally, so the drops to the sheave's side and to the tie share the spread between
    // them as they share the height.
    crate: XT - ((YS - AXLE_OUT) * spread) / (YS - AXLE_OUT + tieHeight - AXLE_OUT),
  };
});
const X0 = EYES[1].crate; // the crate stands on the floor under where the middle eye brings it up
const GOAL = 27; // clicks that bring the crate, rigged on the middle eye, level with the loft
/** Clicks that bring the crate, rigged on an eye, level with the loft. */
const clicksFor = (eye: Eye) => Math.round(GOAL + (EYES[1].bight - eye.bight) / STEP);
const STOPS = Math.max(...EYES.map(clicksFor)) + 1; // quarter turns of the crank: one past the most any rig takes

/** Each variant: the eye whose rig brings the crate into its outline, the middle, left or right one. */
interface Variant { eye: number }
const VARIANTS: Variant[] = [{ eye: 1 }, { eye: 0 }, { eye: 2 }];

const IRON = '#4d4a48', STEEL = '#a7b2b8', TIMBER = '#b98a58', OAK = '#9c6f45', CRATE = '#c99a62', DARK = '#3a3532';

const dist = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const disc = (r: number, h: number, o: { at?: Vec3; color?: string | number; visualOnly?: boolean } = {}) =>
  part.cylinder(r, h, { rot: [90, 0, 0], ...o });
/** Points round a circle in the cord's plane, centre (cx, cy), from angle `from` to `to` (degrees). */
const arc = (cx: number, cy: number, r: number, from: number, to: number, n: number): Vec3[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180;
    return [cx + r * trig.cos(a), cy + r * trig.sin(a), ZC];
  });
/** A point of a body built at `at`, turned `rot`, in the world. */
const world = (at: Vec3, rot: Vec3, p: Vec3): Vec3 => add(at, rotate(quatFromEuler(rot), p));

const BAIL: Vec3 = [X0, CH / 2 + BAR_Y - BAR_R, ZC]; // a hook's throat on the bail, under its bar, the crate down
/** The snap hook's throat in an eye, on its bottom bar, hung upside down with its tie `HT` below. */
const eyeAt = (eye: Eye): Vec3 => [eye.x, eye.tie + HT, ZC];

// The block lies on its cheek on the crate's lid, right of the bail, its hook towards the room; the snap hook lies
// on a trestle beside the crate, so the cord between them is seen crossing the gap.
const BW = RB + 0.0325; // the block's frame, half its width
const BLOCK_AT: Vec3 = [X0 + CW / 2 - 0.025 - BW, CH + 0.031, ZC - 0.19], BLOCK_ROT: Vec3 = [90, 0, 0];
const TRESTLE_X = 1.1, TRESTLE_Y = 0.6; // the trestle's top
const HOOK_AT: Vec3 = [TRESTLE_X + 0.06, TRESTLE_Y + 0.019, ZC], HOOK_ROT: Vec3 = [0, 0, 90];
const BLOCK_AXLE: Vec3 = [0, SB, 0]; // the cord passes the block at its sheave's axle, its middle (block coordinates)
const TIE: Vec3 = [0, HT, 0]; // the cord's end on the snap hook

/** A sheave turning in a stirrup under the beam (body coordinates about its axle). */
function sheaveParts(r: number): PartDef[] {
  return [
    disc(0.02, 0.05),
    disc(r - 0.01, 0.03, { visualOnly: true }),
    disc(r + 0.012, 0.006, { at: [0, 0, 0.018], visualOnly: true }),
    disc(r + 0.012, 0.006, { at: [0, 0, -0.018], visualOnly: true }),
    part.box([2 * r - 0.03, 0.025, 0.034], { color: DARK, visualOnly: true }),
  ];
}

export default defineRoom<Variant>({
  id: 'thin-cord-hoist',
  number: 197,
  title: 'Thin cord hoist',
  group: 'Pulleys and winches',
  abilities: ['quantitative-reasoning'],
  goal: 'Hoist the crate into its outline level with the loft without breaking the cord.',
  notes: 'The handwheel winds the cord onto the winch drum, 20 cm a click. The cord runs up over the beam\'s two sheaves, through the loose block and ends in the snap hook; the block runs freely along it. The block\'s hook and the snap hook each go on the crate\'s bail; the snap hook also goes in any of the three eyes under the beam. The crate weighs 25 kg, and the cord parts under a pull of about 20 kg.',
  palette: 'meadow',
  size: [6, 4.8, 6.4],
  spawn: { at: [0.4, 2.85], look: [0.1, 2.1, ZC] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'block' },
    // The block stood up from its cheek, its hook across the bail's bar; the snap hook stood upside down, its hook
    // across the eye's bottom bar.
    { put: 'block', at: add(BAIL, [0, 0.05, 0]), rot: [0, 0, 0] },
    { take: 'snap hook' },
    { put: 'snap hook', at: eyeAt(EYES[v.eye]), rot: [0, 0, 180] },
    { click: 'winch', times: clicksFor(EYES[v.eye]) },
  ],
  build(r, v) {
    // --- The loft along the back wall: a deck, a rail along its edge with a gap where goods come up, a
    // ladder, sacks. All but the deck only drawn.
    const rail = (x0: number, x1: number): PartDef[] => [
      part.box([x1 - x0, 0.05, 0.05], { at: [(x0 + x1) / 2, LOFT + 0.9, LOFT_FRONT - 0.06], color: OAK, visualOnly: true }),
      part.box([x1 - x0, 0.04, 0.04], { at: [(x0 + x1) / 2, LOFT + 0.45, LOFT_FRONT - 0.06], color: OAK, visualOnly: true }),
      ...[x0 + 0.04, x1 - 0.04].map((x) => part.box([0.07, 0.95, 0.07], { at: [x, LOFT + 0.475, LOFT_FRONT - 0.06], color: OAK, visualOnly: true })),
    ];
    const lx = -2.3; // the ladder
    r.body({
      name: 'loft', at: [0, 0, 0], fixed: true, color: TIMBER,
      parts: [
        part.box([6, 0.14, LOFT_FRONT - BACK], { at: [0, LOFT - 0.07, (LOFT_FRONT + BACK) / 2] }),
        part.box([6, 0.22, 0.06], { at: [0, LOFT - 0.11, LOFT_FRONT - 0.03], color: OAK }),
        ...rail(-3, -0.95), ...rail(0.95, 3),
        // The guide eye's bracket, bolted down on a cleat at the loft's edge and reaching out to the cord.
        part.box([0.05, 0.05, ZC - LOFT_FRONT + 0.065], { at: [XD + RD, GUIDE_Y, (ZC + LOFT_FRONT) / 2 - 0.0675], color: IRON, visualOnly: true }),
        part.box([0.04, GUIDE_Y - 0.025 - LOFT, 0.06], { at: [XD + RD, (LOFT + GUIDE_Y - 0.025) / 2, LOFT_FRONT - 0.065], color: IRON, visualOnly: true }),
        ...[-1, 1].map((s) => part.box([0.07, 0.016, 0.016], { at: [XD + RD, GUIDE_Y, ZC + s * 0.027], color: STEEL, visualOnly: true })),
        ...[-1, 1].map((s) => part.box([0.016, 0.016, 0.07], { at: [XD + RD + s * 0.027, GUIDE_Y, ZC], color: STEEL, visualOnly: true })),
        ...[-0.25, 0.25].map((dx) => part.box([0.06, LOFT + 0.91, 0.06], { at: [lx + dx, (LOFT + 0.9) / 2 - 0.005, LOFT_FRONT + 0.25], rot: [-7, 0, 0], color: OAK, visualOnly: true })),
        ...Array.from({ length: 9 }, (_, i) => part.box([0.5, 0.035, 0.035], { at: [lx, 0.3 + i * 0.3, LOFT_FRONT + 0.25 - trig.tan((7 * Math.PI) / 180) * (0.3 + i * 0.3 - (LOFT + 0.9) / 2)], color: OAK, visualOnly: true })),
        part.box([0.7, 0.4, 0.5], { at: [-1.6, LOFT + 0.2, -2.7], color: '#d9c27a', visualOnly: true }),
        part.box([0.5, 0.35, 0.4], { at: [1.0, LOFT + 0.175, -2.6], color: '#cdb98f', visualOnly: true }),
        part.box([0.45, 0.3, 0.35], { at: [-2.4, LOFT + 0.15, -2.9], color: '#cdb98f', visualOnly: true }),
      ],
    });

    // --- The beam across the room in front of the loft's edge, wall to wall, three eyes and the sheaves under it.
    const eyebolt = (eye: Eye): PartDef[] => {
      const pin = eye.tie + HT - RING_BAR / 2; // the middle of the ring's bottom bar
      const top = pin + RING - RING_BAR, mid = pin + (RING - RING_BAR) / 2;
      return [
        // A shank down from the beam to a square ring facing the room.
        part.cylinder(0.014, UNDER - top, { at: [eye.x, (UNDER + top) / 2 - BEAM_Y, 0], color: IRON, visualOnly: true }),
        part.box([RING, RING_BAR, RING_BAR], { at: [eye.x, pin - BEAM_Y, 0], color: STEEL, visualOnly: true }),
        part.box([RING, RING_BAR, RING_BAR], { at: [eye.x, top - BEAM_Y, 0], color: STEEL, visualOnly: true }),
        ...[-1, 1].map((side) => part.box([RING_BAR, RING, RING_BAR], { at: [eye.x + side * (RING - RING_BAR) / 2, mid - BEAM_Y, 0], color: STEEL, visualOnly: true })),
      ];
    };
    const beam = r.body({
      name: 'beam', at: [0, BEAM_Y, ZC], fixed: true, color: OAK,
      parts: [
        part.box([6, BEAM_H, BEAM_T]),
        // The stirrups the sheaves hang in.
        ...[XH, XL].flatMap((x) => [-1, 1].map((s) => part.box([0.05, UNDER - YS + 0.03, 0.012], { at: [x, (YS - 0.03 + UNDER) / 2 - BEAM_Y, s * 0.032], color: IRON, visualOnly: true }))),
        ...EYES.flatMap(eyebolt),
      ],
    });

    // --- The winch: a stand with a drum between two cheeks, a heavy iron handwheel on its front with a grip on
    // the rim. The wheel's weight keeps a click from snatching at the cord.
    const stand = r.body({
      name: 'winch stand', at: [XD, 0, ZC], fixed: true, color: IRON,
      parts: [
        part.box([0.5, 0.05, 0.5], { at: [0, 0.025, 0] }),
        part.box([0.08, YD + 0.12, 0.04], { at: [0, (YD + 0.12) / 2, -0.15] }),
        part.box([0.08, YD + 0.12, 0.04], { at: [0, (YD + 0.12) / 2, 0.15] }),
      ],
    });
    const drum = r.body({
      name: 'drum', at: [XD, YD, ZC], mass: M_DRUM, role: 'worked',
      parts: [
        disc(RD, 0.22, { color: TIMBER }),
        disc(RD + 0.04, 0.02, { at: [0, 0, 0.11] }),
        disc(RD + 0.04, 0.02, { at: [0, 0, -0.11] }),
        // The handwheel, outside the front cheek: a cast disc with a raised rim and boss, a grip near its edge.
        disc(WR, 0.03, { at: [0, 0, WZ] }),
        disc(WR + 0.01, 0.05, { at: [0, 0, WZ + 0.005], color: DARK, visualOnly: true }),
        disc(WR - 0.04, 0.052, { at: [0, 0, WZ + 0.005], visualOnly: true }),
        disc(0.06, 0.08, { at: [0, 0, WZ + 0.01], color: DARK, visualOnly: true }),
        part.cylinder(0.02, 0.12, { at: [0, WR - 0.05, WZ + 0.08], rot: [90, 0, 0], color: DARK, visualOnly: true }),
      ],
    });
    const winch = r.hinge(stand, drum, {
      at: [XD, YD, ZC], axis: [0, 0, -1], stops: Array.from({ length: STOPS + 1 }, (_, i) => (i * Math.PI) / 2),
      stiffness: 600, damping: 500, maxForce: PULL * RD,
      handle: { name: 'winch', at: [0, WR - 0.05, WZ + 0.14], normal: [0, 0, 1], look: 'crank' },
    });

    // The trestle beside the crate that the snap hook lies on.
    r.body({
      name: 'trestle', at: [TRESTLE_X, 0, ZC], fixed: true, color: TIMBER,
      parts: [
        part.box([0.36, 0.04, 0.4], { at: [0, TRESTLE_Y - 0.02, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.04, TRESTLE_Y - 0.04, 0.04], { at: [sx * 0.15, (TRESTLE_Y - 0.04) / 2, sz * 0.16], color: OAK }))),
        ...[-1, 1].map((sx) => part.box([0.03, 0.04, 0.32], { at: [sx * 0.15, 0.2, 0], color: OAK, visualOnly: true })),
      ],
    });

    // The two sheaves under the beam, turning with the cord as it runs over them.
    for (const x of [XH, XL]) {
      const s = r.body({ at: [x, YS, ZC], mass: 0.5, color: STEEL, parts: sheaveParts(RS) });
      r.couple(winch, r.hinge(beam, s, { at: [x, YS, ZC], axis: [0, 0, -1], friction: 0.05 }), -RD / RS);
    }

    // --- The crate on the floor under the beam, a bail on its lid.
    const crate = r.body({
      name: 'crate', at: [X0, CH / 2, ZC], mass: M_CRATE, color: CRATE, friction: 0.6, linearDamping: 1.5, angularDamping: 2,
      parts: [
        part.box([CW, CH, CDP]),
        ...[-1, 1].flatMap((s) => [
          part.box([0.05, CH + 0.01, CDP + 0.01], { at: [s * (CW / 2 - 0.06), 0, 0], color: OAK, visualOnly: true }),
          part.box([CW + 0.01, 0.05, CDP + 0.01], { at: [0, s * (CH / 2 - 0.05), 0], color: OAK, visualOnly: true }),
        ]),
        // The bail: two legs and a bar, iron, only drawn: nothing on the lid catches on it.
        ...[-1, 1].map((s) => part.box([0.024, BAR_Y - CH / 2, 0.024], { at: [s * BAIL_X, (BAR_Y + CH / 2) / 2, 0], color: IRON, visualOnly: true })),
        part.cylinder(BAR_R, 2 * BAIL_X + 0.024, { at: [0, BAR_Y, 0], rot: [0, 0, 90], color: IRON, visualOnly: true }),
      ],
    });

    // --- The block: a sheave in a frame, a swivel hook under it turned across. Its origin is the hook's throat.
    // The frame and sheave are solid and even about the axle, where the cord passes; the hook is only drawn.
    const ay = SB, fw = 0.025, fy = RB + 0.04;
    const block = r.body({
      name: 'block', at: BLOCK_AT, rot: BLOCK_ROT, mass: M_BLOCK, carry: true, color: 0, friction: 0.4, linearDamping: 3, angularDamping: 3,
      parts: [
        disc(RB + 0.012, 0.04, { at: [0, ay, 0], color: STEEL }),
        ...[-1, 1].map((s) => part.box([fw, 2 * fy + fw, 0.06], { at: [s * (BW - fw / 2), ay, 0] })),
        ...[-1, 1].map((s) => part.box([2 * BW, fw, 0.06], { at: [0, ay + s * (fy + fw / 2), 0] })),
        disc(RB - 0.012, 0.042, { at: [0, ay, 0], color: DARK, visualOnly: true }),
        disc(0.03, 0.064, { at: [0, ay, 0], color: STEEL, visualOnly: true }),
        part.box([0.03, ay - fy - fw - 0.03, 0.03], { at: [0, (ay - fy - fw + 0.03) / 2, 0], color: IRON, visualOnly: true }),
        // The hook, bent round under the bail's bar.
        part.box([0.016, 0.06, 0.016], { at: [0, 0.012, -0.024], color: IRON, visualOnly: true }),
        part.box([0.016, 0.016, 0.064], { at: [0, -0.022, 0], color: IRON, visualOnly: true }),
        part.box([0.016, 0.035, 0.016], { at: [0, -0.006, 0.024], color: IRON, visualOnly: true }),
      ],
    });

    // --- The snap hook on the cord's end. Its origin is its throat; the cord is tied to the swivel at its top,
    // which is all of it that is solid (see the engine notes).
    const hook = r.body({
      name: 'snap hook', at: HOOK_AT, rot: HOOK_ROT, mass: M_HOOK, carry: true, color: 2, friction: 0.4, linearDamping: 3, angularDamping: 3,
      parts: [
        part.box([0.035, 0.05, 0.05], { at: TIE }),
        part.box([0.02, HT - 0.03, 0.022], { at: [0, (HT - 0.03) / 2, -0.026], visualOnly: true }),
        part.box([0.02, 0.02, 0.072], { at: [0, -0.024, 0], visualOnly: true }),
        part.box([0.02, 0.055, 0.018], { at: [0, 0.0, 0.026], visualOnly: true }),
        part.box([0.012, 0.08, 0.01], { at: [0, 0.05, 0.0], rot: [-18, 0, 0], color: STEEL, visualOnly: true }),
      ],
    });

    // The seats: the crate's bail takes either hook; each eye takes the snap hook, hung upside down from its bar. Each
    // within HANG_TOLERANCE of hanging so.
    r.seat({ name: 'bail', body: crate, at: BAIL, radius: 0.15, accepts: [block, hook], attach: 'weld', orient: { tolerance: HANG_TOLERANCE } });
    for (const eye of EYES) r.seat({ name: eye.name, body: beam, at: eyeAt(eye), rot: [0, 0, 180], radius: 0.15, accepts: [hook], attach: 'weld', orient: { tolerance: HANG_TOLERANCE } });

    // --- The cord: from the drum, up over the lead sheave, along to the hoist sheave, down through the block and
    // up to the snap hook. Its length is what it takes, rigged on the middle eye, for GOAL clicks to bring the crate
    // level with the loft.
    const drumOut: Vec3 = [XD + RD, YD, ZC];
    const guide: Vec3 = [XD + RD, GUIDE_Y, ZC];
    const lead = arc(XL, YS, RS, 0, 90, 3);
    const hoist = arc(XH, YS, RS, 90, 180, 3);
    const fixedRun = [drumOut, guide, ...lead, ...hoist];
    const length = fixedRun.slice(1).reduce((n, q, i) => n + dist(q, fixedRun[i]), 0) + EYES[1].bight + GOAL * STEP;
    const room = (q: Vec3): [BodyRef | null, Vec3] => [r.room, q];
    const cord = r.cable({
      name: 'cord', length, drum: { joint: winch, radius: RD }, breaks: STRENGTH,
      points: [
        ...fixedRun.map(room),
        [block, world(BLOCK_AT, BLOCK_ROT, BLOCK_AXLE)],
        [hook, world(HOOK_AT, HOOK_ROT, TIE)],
      ],
    });

    // The goal: the crate hanging level with the loft, under where this variant's eye brings it, the cord whole.
    r.goal(r.outline(crate, { at: [EYES[v.eye].crate, LOFT + 0.02 + CH / 2, ZC], horizontal: 0.06, vertical: 0.04 }), intact(cord));
  },
});
