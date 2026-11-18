//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Fairground booth (fairground-booth): a booth at a fair seen through a long window, three barrels inside that look
// alike from the window's middle, and a gap in the glass that only the biggest of them fills.
//
// The scene. A walkway before the boarded front of a booth, which runs wall to wall and floor to ceiling. In the front,
// a long window 2.8 m wide, its sill at the eye's height (1.6 m) and its head at 2.45 m, framed and with a painted sign
// board over it; in the window's middle a gap in the glass 70 cm wide and the window's full height, frameless, where a
// teal outline of a barrel stands half in, half out. Through the window, a striped booth with a blue-chequered ceiling
// and, on its stage, three barrels, left, middle and right (16 degrees either side of straight ahead from the window's
// middle). Under the window, before the front, three winches on the floor, each a drum and a hand wheel with a crank on
// its rim; from each drum a rope goes up over a pulley at the sill's height and in through a fairlead under the gap,
// under the stage to its barrel (left crank, left barrel). A click winds in 6 cm, an eighth of a turn; the barrel runs
// straight from where it stands to the gap, and stops there, half through the glass. The player starts at the window's
// middle, 2 m back from the glass, facing it. The goal: the gap filled, a barrel standing in its outline.
//
// The crux is active perception: size and depth judged by moving, against a view built to deceive from one place. From
// the window's middle the three barrels look the same size and the booth looks square; each really stands as many
// times as far from that point as it is big (1, 3/4 or 1/2 of the outline's barrel, so one is twice as far as another
// and twice as large), and only the biggest, furthest back, fills the gap. Walk along the window and they slide across
// the striped back wall by how near they stand, the near ones fast; from the window's ends one passes before another,
// and the booth shows its true, crooked shape. The box: what the eye sees from where it stands is how big things are.
// The trap: winding out the barrel that looks right from where the player starts, which is most likely the middle one,
// seen through the gap itself and lined up with its outline. The distractors: the barrel nearest the window, which
// looks the biggest from the window's ends; and the back wall's stripes, painted so that from the middle each barrel
// stands before the same two. A third: the booth's far corner is on the right in every variant, which says nothing of
// where the big barrel stands. A barrel wound out goes no further than the gap, and nothing brings it back, so a wrong
// one blocks the gap until the reset.
//
// Variants: how big each barrel is, and so how far back it stands; the gap's barrel is the biggest. Left, middle,
// right, as shares of the outline's barrel (0.6 m across, 0.8 m tall, 5.39 m from the window's middle), and clicks:
//   v0  1, 3/4, 1/2      left crank 58     (a wrong one reaches the gap in 34 clicks middle, 15 right)
//   v1  3/4, 1, 1/2      middle crank 56   (36 left, 15 right)
//   v2  1/2, 3/4, 1      right crank 58    (15 left, 34 middle)
// Everything else is the same in every variant: the booth, the window, the gap, the winches, the ropes outside. From
// the window's middle the three variants draw the same, pixel for pixel but for 5 to 10 pixels of 1,024,000 at the
// edge of a barrel's band, by up to 20 levels in 255 (each barrel is the outline's barrel scaled about the eye, and
// nothing else differs). No answer opens another: every wrong barrel is smaller than the gap, comes into it and stops
// there, not filling it, and the outline is the gap's barrel's alone. A player tells the variants apart by looking from
// anywhere but the middle, or by trying (a few clicks of a crank move its barrel, and how fast it grows from the middle
// says how near it is), never by a hidden property.
//
// Why it is built so:
// - Barrels. All three run to one gap, from three directions, and the gap's barrel comes in 25 degrees off square to
//   the glass: a round barrel fills a gap 5 cm wider than itself either side from any direction, where a square crate
//   coming in at a slant would need one a third wider than itself, which it would not fill.
// - A gap in the glass. One gap all three share is what makes a wrong try cost the reset: a wrong barrel in it blocks
//   the others. The gap carries the outline, so
//   it is the size to match.
// - The stage is at the eye's height, so its boards, and the barrels' feet, are seen edge on from everywhere a player
//   can stand (the eye is always 1.6 m up). A floor that rises toward the far corner would not serve: a flat-bottomed
//   crate on a sloping floor shows its tilt from the eye, and a floor that looks level from one point falls away, not
//   rises, toward the far corner (every point of it lies further down its own line of sight). With the stage edge on
//   there is no floor to fake, and the barrels can stand anywhere along their lines of sight.
// - The booth is an Ames room above the stage, the same in every variant: from the window's middle a square room 5.2 m
//   wide, its back wall 6 m off and its ceiling 1 m above the eye; really every point of it stands on its own line of
//   sight, as far as it looks at the left wall and 1.5 times as far at the right, by a projective map, so its walls and
//   ceiling stay flat (the back wall runs from 6 m to 9 m off, the ceiling rises to 1.5 m over the eye). Its walls and
//   ceiling are drawn unlit and without ink (PartDef.unshaded, unlined), so neither their turn nor a line's thickness
//   tells how they stand; the barrels are drawn without ink too, since a line of fixed width draws thinner further off.
//   The window's sides and head are splayed along the lines of sight from the middle, back to the booth, so they show
//   from everywhere but there.
// - The gap's barrel is always the biggest, so the answer is the barrel furthest back, and every wrong barrel comes
//   into the gap rather than jamming at it.
// - The chequers are on the booth's ceiling; the stripes behind the barrels are the distractor that counts.
//
// How it is built. The booth is one fixed body: each face a hull of its corners mapped by `real`,
// thickened along the lines of sight (`face`); stripes and chequers are thin faces 5 mm nearer the eye; the splayed
// reveals are `plate`s from the window's edges to the booth's front edges. All of it is drawn only (visualOnly), but
// the stage: nothing can reach it (the barrels run on their rails clear of every wall, the ceiling stays over 2.6 m
// where the biggest barrel's top is 2.4, and the front and glass keep the player out), and as solid hulls it would make
// a step of the room three times as dear (1.1 to 1.6 ms against 0.5 to 0.6). Each barrel is a passive slide from where
// it stands to the gap, with friction 150 so it follows its rope without coasting, and a solid cylinder a hair inside
// bands of wood and iron stacked one on another (hoops laid over a barrel flicker against it, further off the more);
// the solid is all the outline shows. All weigh 5 kg, whatever their size, so a drum feels the same whichever it winds.
// Each rope is a cable from its drum over its pulley and through the fairlead to a point under its barrel's middle,
// 3 cm below the eye, under the stage; drawn straight even when slack, since a slack cable's sag is shared along its
// whole length, which runs under the stage to the barrel and so tells how far back it stands. The winches are light
// (4 kg shafts, their origins 2.4 m below their axles, as in Second look) with weak motors (8 N·m): at Second look's
// strength (1000 N·m), or at 60, a crank wound on past its barrel's stop would turn the drum on through the cable (the
// cable solve does not see the slide's limit: the barrel answers as a heavy body would, and the strong motor draws it
// on), and the room would never come to rest; at 8 the crank is held there and gives back to its stop. BARREL_AT is set
// so the gap's barrel takes a whole number of clicks to come into the gap whichever side it stands (3 mm short of its
// stop).
//
// Every single click of any crank in any variant comes to rest 1.73 s after it, a Shift click 2.37 s, whatever barrel
// it draws (one click in a winding of a side crank 1.75 s, at every depth); a click once the barrel is in the gap, 0.5
// to 1.1 s. The rope runs at most 8 mm slack winding the gap's barrel in, 15 mm the nearest. From the ends of the
// window the three variants plainly differ: the near barrel crosses in front of another, and the booth's right end
// shows deep and its ceiling's chequers stretched. A barrel far back at the window's own end can be out of sight from
// there (v0's left one from the left end).
//
// Other ways in. Winding a crank a few clicks and watching from the middle how fast its barrel grows still judges depth
// by motion, and is fair. The view from above, for the solution, sees the booth's ceiling, not the barrels under it.
// - Wind a little, then look, from the middle without walking: a Shift-click on each crank (5 clicks, safe for every
//   wrong barrel: a half barrel blocks the gap from about 9 clicks, a three-quarter one from about 16), then wind the
//   barrel that moved least (left x5, middle x5, right x5, then the answer's crank x53, or x51 for the middle) solves
//   every variant; the side barrels move about 40 px against 7. It is depth told by motion and needs the room's
//   insight, but it amplifies the cue (the near barrels' rails run 53 degrees off the line of sight against 25, so
//   their sideways speed is slant as well as depth) and lets a player solve without walking. It is fair.
// - A wrong barrel can push the right one the last stretch (v0: left x50 then middle x40; v1: middle x50 then left
//   x40), which needs the right barrel already about 50 clicks in.
// - From the middle 5 to 15 pixels differ between variants, by 20 levels or less, of no use with one variant to look
//   at; no shadows or fog; the ropes, drums and cranks move alike. Every click rests at 1.717 s, every Shift-click at
//   2.35 s, 3 agent frames a click, but for the half barrel on the right sometimes one step (17 ms) later.
// - The illusion is fair from the window's ends, for a person and for an agent that turns to the booth and reasons
//   about parallax. A far barrel at the window's own end is out of sight from that end, so a player needs both ends;
//   from the ends the nearest barrel looks biggest (the distractor above). A small white seam near the gap shows from
//   either end, the same in every variant.

import { defineRoom, part, type BodyRef, type JointRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

// --- The eye the booth is built for: the window's middle, where the player starts ----------------------------------
const EYE = 1.6; // the eye's height (src/play/player.ts), which is also the stage's: its boards are never seen
const EYE_Z = 3.2;
const TO_GLASS = 2.0;
const GLASS_Z = EYE_Z - TO_GLASS; // the facade's front face; the window's edges are cut there
const FACADE = 0.06; // the facade's thickness, behind its front face
const WINDOW_X = 1.4, WINDOW_TOP = 2.45;
const SLOPE_X = WINDOW_X / TO_GLASS, SLOPE_Y = (WINDOW_TOP - EYE) / TO_GLASS;

// --- The booth as it looks from there: a square room, in depths in front of the eye -------------------------------
const BACK = 6.0, HALF_WIDTH = 2.6, CEILING = 1.0; // its ceiling this far above the eye
// Each point of the booth stands on its own line of sight from the eye, as many times as far as it looks as this says:
// 1 at the left wall, FAR_SCALE at the right, in between as a projective map gives (planes stay planes).
const FAR_SCALE = 1.5;

// --- The barrels ----------------------------------------------------------------------------------------------------
const BARREL_AT = 5.393; // a barrel of the gap's size stands this far from the eye (its middle, across the floor)
const BARREL_TURN = 16; // degrees round from straight ahead, either side, of the side barrels
const BARREL_RADIUS = 0.3, BARREL_HEIGHT = 0.8; // the gap's barrel; the others are 3/4 and 1/2 of it in every way
const BARREL_MASS = 5;
const BARREL_FRICTION = 150;
const BARREL_NAMES = ['left barrel', 'middle barrel', 'right barrel'] as const;
const BARREL_ASTRAY = 0.05;

// --- The gap in the glass, where a barrel ends up -----------------------------------------------------------------
const GLASS_T = 0.02, GLASS_MID = GLASS_Z - FACADE / 2;
const GAP: Vec3 = [0, EYE + BARREL_HEIGHT / 2, GLASS_MID]; // the middle of a barrel standing in it

// --- The winches, on the floor in front of the facade -----------------------------------------------------------------
const CLICK = Math.PI / 4;
const ROPE_PER_CLICK = 0.06;
const DRUM_RADIUS = ROPE_PER_CLICK / CLICK;
const STOPS = 64;
const WINCH_X = [-0.75, 0, 0.75];
const CRANK_NAMES = ['left crank', 'middle crank', 'right crank'] as const;
const DRUM_Y = 0.95, WINCH_Z = GLASS_Z + 0.42;
const WHEEL_Z = WINCH_Z + 0.18, WHEEL_RADIUS = 0.2;
const CLICK_STIFFNESS = 3000, CLICK_DAMPING = 880, CLICK_STRENGTH = 8, SHAFT_MASS = 4;
const SHAFT_ORIGIN = 2.4;
const ROPE_Y = EYE - 0.03; // the ropes run level this high, under the stage's boards and through the facade
const PULLEY_RADIUS = 0.05, PULLEY_Y = ROPE_Y - PULLEY_RADIUS, PULLEY_Z = WINCH_Z - PULLEY_RADIUS;
const FAIRLEAD: Vec3 = [0, ROPE_Y, GLASS_Z + 0.01];

interface Variant {
  /** Each barrel's scale, left to right: its size, and how far from the eye it stands, over the gap's barrel's. */
  scale: [number, number, number];
}
const VARIANTS: Variant[] = [
  { scale: [1, 0.75, 0.5] },
  { scale: [0.75, 1, 0.5] },
  { scale: [0.5, 0.75, 1] },
];
const answerOf = (v: Variant) => v.scale.indexOf(1);

// --- Geometry ---------------------------------------------------------------------------------------------------------
const eye: Vec3 = [0, EYE, EYE_Z];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dist = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** A point of the booth as it looks: across, up, and its depth in front of the eye. */
const looks = (x: number, y: number, depth: number): Vec3 => [x, y, EYE_Z - depth];
/** The point on the same line of sight `k` times as far from the eye. */
const along = (p: Vec3, k: number): Vec3 => [eye[0] + (p[0] - eye[0]) * k, eye[1] + (p[1] - eye[1]) * k, eye[2] + (p[2] - eye[2]) * k];
/** How many times as far as it looks the booth stands, at a point that looks to be `x` across. */
const boothScale = (x: number) => 1 / (1 + (1 / FAR_SCALE - 1) * (x + HALF_WIDTH) / (2 * HALF_WIDTH));
const real = (p: Vec3): Vec3 => along(p, boothScale(p[0]));

/** Where a barrel stands at the start: its middle, on the stage. */
function barrelStart(index: number, scale: number): Vec3 {
  const a = ((index - 1) * BARREL_TURN * Math.PI) / 180;
  return [trig.sin(a) * BARREL_AT * scale, EYE + (BARREL_HEIGHT * scale) / 2, EYE_Z - trig.cos(a) * BARREL_AT * scale];
}
/** Where a barrel ends, in the gap: its middle there, its foot on the stage's line. */
const barrelEnd = (scale: number): Vec3 => [GAP[0], EYE + (BARREL_HEIGHT * scale) / 2, GAP[2]];
/** The point under a barrel's middle its rope is tied to. */
const anchorOf = (middle: Vec3): Vec3 => [middle[0], ROPE_Y, middle[2]];
/** How much rope a barrel's crank winds in to bring it from where it starts into the gap. */
function ropeToGap(index: number, scale: number): number {
  return dist(anchorOf(barrelStart(index, scale)), FAIRLEAD) - dist(anchorOf(barrelEnd(scale)), FAIRLEAD);
}
/** Clicks of its crank that bring the gap's barrel into the gap. */
const clicksFor = (index: number) => Math.round(ropeToGap(index, 1) / ROPE_PER_CLICK);

// --- Colours -----------------------------------------------------------------------------------------------------------
const RED = '#d9655f', CREAM = '#fbeee4', BLUE = '#8fa8d8', WOOD = '#b07a45', HOOP = '#4a3a30';
const BOARD = '#e7b9a6', TRIM = '#b97d6a', GOLD = '#efc35a', IRON = '#3e4249', STEEL = '#9aa3aa', ROPE = '#d9c79a', DARK = '#26282c';

/** A face of the booth, its corners as they look, made a thin plate where the booth really stands. */
function face(corners: Vec3[], color: string, o: { visual?: boolean; thick?: number } = {}): PartDef {
  const front = corners.map(real);
  const thick = o.thick ?? 0.03;
  const behind = front.map((p) => along(p, 1 + thick / dist(p, eye)));
  return part.hull([...front, ...behind], { color, unlined: true, unshaded: true, visualOnly: o.visual ?? true });
}
/** A plate of the given corners (already where they stand), thickened along the lines of sight away from the eye. */
function plate(corners: Vec3[], color: string, thick = 0.03): PartDef {
  const behind = corners.map((p) => along(p, 1 + thick / dist(p, eye)));
  return part.hull([...corners, ...behind], { color, unlined: true, unshaded: true, visualOnly: true });
}
const box = (size: Vec3, at: Vec3, o: { color?: string; visual?: boolean; rot?: Vec3 } = {}): PartDef =>
  part.box(size, { at, color: o.color, visualOnly: o.visual, rot: o.rot });
const rodZ = (radius: number, length: number, at: Vec3, o: { color?: string; visual?: boolean } = {}): PartDef =>
  part.cylinder(radius, length, { at, rot: [90, 0, 0], color: o.color, visualOnly: o.visual });

export default defineRoom<Variant>({
  id: 'fairground-booth',
  number: 292,
  title: 'Fairground booth',
  group: 'Building and stacking',
  abilities: ['spatial-cognition'],
  goal: 'Fill the gap in the window with a barrel from the booth.',
  notes: 'Each crank winds in 6 cm of its rope a click, an eighth of a turn. Each rope runs in under the stage to one barrel and draws it straight to the gap; wound back, the rope goes slack and the barrel stays where it is until the room is started again.',
  palette: 'sherbet',
  size: [8.4, 3.3, 12],
  spawn: { at: [0, EYE_Z], look: [0, EYE + 0.35, EYE_Z - 4] },
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [{ click: CRANK_NAMES[answerOf(v)], times: clicksFor(answerOf(v)) }],
  build(r, v) {
    const room = r.room;
    const top = EYE + CEILING;
    const sideFront = HALF_WIDTH / SLOPE_X; // where the window's side edge sees the side wall
    const ceilingFront = CEILING / SLOPE_Y; // where the window's top edge sees the ceiling
    const cornerX = ceilingFront * SLOPE_X;

    // --- The facade: a wall across the room with the long window, its sill at the eye's height ---------------------
    const [W, H] = [8.4, 3.3];
    const back = GLASS_Z - FACADE;
    // The window's sides and head are cut along the lines of sight from its middle, so none of them shows from there.
    const splay = (x: number) => (x * (TO_GLASS + FACADE)) / TO_GLASS;
    const headBack = EYE + SLOPE_Y * (TO_GLASS + FACADE);
    const facade: PartDef[] = [
      box([W, EYE, FACADE], [0, EYE / 2, GLASS_Z - FACADE / 2]),
      part.hull([[-W / 2, WINDOW_TOP, GLASS_Z], [W / 2, WINDOW_TOP, GLASS_Z], [-W / 2, headBack, back], [W / 2, headBack, back],
        [-W / 2, H, GLASS_Z], [W / 2, H, GLASS_Z], [-W / 2, H, back], [W / 2, H, back]]),
      ...[-1, 1].map((side) => part.hull([[side * WINDOW_X, EYE, GLASS_Z], [side * splay(WINDOW_X), EYE, back], [side * WINDOW_X, H, GLASS_Z], [side * splay(WINDOW_X), H, back],
        [side * W / 2, EYE, GLASS_Z], [side * W / 2, EYE, back], [side * W / 2, H, GLASS_Z], [side * W / 2, H, back]])),
      // A frame round the window, a board under it and a sign board over it, painted, and the rope's fairlead.
      box([2 * WINDOW_X + 0.24, 0.1, 0.03], [0, WINDOW_TOP + 0.05, GLASS_Z + 0.015], { color: TRIM }),
      box([2 * WINDOW_X + 0.24, 0.05, 0.05], [0, EYE - 0.025, GLASS_Z + 0.025], { color: TRIM }),
      ...[-1, 1].map((side) => box([0.12, WINDOW_TOP - EYE + 0.1, 0.03], [side * (WINDOW_X + 0.06), (EYE + WINDOW_TOP) / 2, GLASS_Z + 0.015], { color: TRIM })),
      box([2 * WINDOW_X + 0.6, 0.55, 0.03], [0, WINDOW_TOP + 0.42, GLASS_Z + 0.015], { color: GOLD, visual: true }),
      ...[-1.25, -0.75, -0.25, 0.25, 0.75, 1.25].map((x, i) => box([0.16, 0.16, 0.01], [x, WINDOW_TOP + 0.42, GLASS_Z + 0.035], { color: i % 2 ? RED : BLUE, visual: true, rot: [0, 0, 45] })),
      rodZ(0.022, 0.012, [FAIRLEAD[0], FAIRLEAD[1], GLASS_Z + 0.006], { color: STEEL, visual: true }),
      rodZ(0.012, 0.014, [FAIRLEAD[0], FAIRLEAD[1], GLASS_Z + 0.007], { color: DARK, visual: true }),
    ];
    for (let x = -W / 2 + 0.3; x < W / 2; x += 0.3) {
      if (Math.abs(x) < WINDOW_X + 0.2) continue;
      facade.push(box([0.012, H - 0.1, 0.006], [x, H / 2, GLASS_Z + 0.003], { color: TRIM, visual: true }));
    }
    for (let x = -W / 2 + 0.15; x < W / 2; x += 0.3) facade.push(box([0.012, EYE - 0.15, 0.006], [x, (EYE - 0.15) / 2 + 0.05, GLASS_Z + 0.003], { color: TRIM, visual: true }));
    r.body({ name: 'facade', at: [0, 0, 0], fixed: true, color: BOARD, parts: facade });

    // The glass, either side of the gap, and frameless at the gap: wide enough for the gap's barrel coming in at a slant.
    const glassBack = GLASS_MID - GLASS_T / 2;
    const paneTop = EYE + SLOPE_Y * (EYE_Z - glassBack) - 0.002;
    const paneEnd = (SLOPE_X * (EYE_Z - glassBack)) - 0.002;
    const gapHalf = gapHalfWidth();
    r.body({
      name: 'glass', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [-1, 1].map((side) => box([paneEnd - gapHalf, paneTop - EYE, GLASS_T], [side * (paneEnd + gapHalf) / 2, (EYE + paneTop) / 2, GLASS_MID]))
        .map((p) => ({ ...p, clear: true })),
    });

    // --- The booth: what the eye at the window's middle sees as a square room -------------------------------------
    const booth: PartDef[] = [];
    const STRIPE = 0.4, LIFT = 0.005;
    // The back wall, cream, with red stripes.
    booth.push(face([looks(-HALF_WIDTH, EYE, BACK), looks(HALF_WIDTH, EYE, BACK), looks(HALF_WIDTH, top, BACK), looks(-HALF_WIDTH, top, BACK)], CREAM));
    for (let x0 = -HALF_WIDTH + STRIPE / 2; x0 < HALF_WIDTH - 0.01; x0 += 2 * STRIPE) {
      const x1 = Math.min(x0 + STRIPE, HALF_WIDTH);
      booth.push(face([looks(x0, EYE, BACK - LIFT), looks(x1, EYE, BACK - LIFT), looks(x1, top, BACK - LIFT), looks(x0, top, BACK - LIFT)], RED, { visual: true, thick: 0.003 }));
    }
    // The side walls, as far as the window shows them, cream with red stripes.
    for (const side of [-1, 1]) {
      const x = side * HALF_WIDTH;
      booth.push(face([looks(x, EYE, sideFront), looks(x, EYE, BACK), looks(x, top, BACK), looks(x, top, sideFront)], CREAM));
      for (let d1 = BACK - STRIPE / 2; d1 > sideFront; d1 -= 2 * STRIPE) {
        const d0 = Math.max(d1 - STRIPE, sideFront), xs = side * (HALF_WIDTH - LIFT);
        booth.push(face([looks(xs, EYE, d0), looks(xs, EYE, d1), looks(xs, top, d1), looks(xs, top, d0)], RED, { visual: true, thick: 0.003 }));
      }
    }
    // The ceiling, as far as the window shows it, cream with blue chequers.
    booth.push(face([
      looks(-cornerX, top, ceilingFront), looks(cornerX, top, ceilingFront), looks(HALF_WIDTH, top, sideFront),
      looks(HALF_WIDTH, top, BACK), looks(-HALF_WIDTH, top, BACK), looks(-HALF_WIDTH, top, sideFront),
    ], CREAM));
    const SQUARE = 0.52;
    const across = Math.round((2 * HALF_WIDTH) / SQUARE);
    for (let i = 0; i < across; i++) {
      for (let j = 0; ; j++) {
        const d1 = BACK - j * SQUARE, d0 = d1 - SQUARE;
        if (d1 <= ceilingFront) break;
        if ((i + j) % 2) continue;
        const x0 = -HALF_WIDTH + (i * 2 * HALF_WIDTH) / across, x1 = -HALF_WIDTH + ((i + 1) * 2 * HALF_WIDTH) / across;
        // Cut to what the window shows: the lines of sight past its top and sides.
        const lo = Math.max(d0, ceilingFront);
        const cut = clipToWindow([[x0, lo], [x1, lo], [x1, d1], [x0, d1]]);
        if (cut.length >= 3) booth.push(face(cut.map(([x, d]) => looks(x, top - LIFT, d)), BLUE, { visual: true, thick: 0.003 }));
      }
    }
    // The window's splayed sides and head, from the facade back to the booth: seen edge on from the window's middle.
    for (const side of [-1, 1]) {
      const wx = side * splay(WINDOW_X);
      booth.push(plate([
        [wx, EYE, back], [wx, headBack, back],
        real(looks(side * cornerX, top, ceilingFront)), real(looks(side * HALF_WIDTH, top, sideFront)), real(looks(side * HALF_WIDTH, EYE, sideFront)),
      ], CREAM));
    }
    booth.push(plate([
      [-splay(WINDOW_X), headBack, back], [splay(WINDOW_X), headBack, back],
      real(looks(cornerX, top, ceilingFront)), real(looks(-cornerX, top, ceilingFront)),
    ], CREAM));
    // The stage the barrels stand on, its boards a hair under the eye's height, so never seen from the window.
    const stageLeft = -HALF_WIDTH - 0.1, stageRight = HALF_WIDTH * FAR_SCALE + 0.1, stageBack = EYE_Z - BACK * FAR_SCALE - 0.1;
    booth.push(part.box([stageRight - stageLeft, 0.2, back - stageBack], { at: [(stageLeft + stageRight) / 2, EYE - 0.102, (back + stageBack) / 2], color: '#c99a7a', unlined: true }));
    r.body({ name: 'booth', at: [0, 0, 0], fixed: true, parts: booth });

    // --- The winches on the floor before the facade, and the pulleys over them ------------------------------------
    const crankJoints: JointRef[] = WINCH_X.map((x, i) => {
      const frame = r.body({
        name: `${CRANK_NAMES[i]} frame`, at: [x, 0, WINCH_Z], fixed: true, color: IRON,
        parts: [
          box([0.36, 0.05, 0.42], [0, 0.025, 0.03]),
          box([0.07, DRUM_Y + 0.05, 0.04], [0, (DRUM_Y + 0.05) / 2, -0.11]),
          box([0.07, DRUM_Y + 0.05, 0.04], [0, (DRUM_Y + 0.05) / 2, 0.1]),
          rodZ(0.04, 0.05, [0, DRUM_Y, -0.11], { visual: true }),
          rodZ(0.04, 0.05, [0, DRUM_Y, 0.1], { visual: true }),
          // The post up to the pulley over it.
          box([0.04, PULLEY_Y - 0.03, 0.04], [0.15, (PULLEY_Y - 0.03) / 2 + 0.03, PULLEY_Z - WINCH_Z]),
        ],
      });
      const zw = WHEEL_Z - WINCH_Z;
      const rim: PartDef[] = [];
      for (let k = 0; k < 16; k++) {
        const a = (k * 360) / 16, rad = (a * Math.PI) / 180;
        rim.push(box([0.035, 2 * trig.tan(Math.PI / 16) * WHEEL_RADIUS + 0.004, 0.035], [trig.cos(rad) * WHEEL_RADIUS, trig.sin(rad) * WHEEL_RADIUS + SHAFT_ORIGIN, zw], { color: IRON, rot: [0, 0, a] }));
      }
      const shaft = r.body({
        name: `${CRANK_NAMES[i]} shaft`, at: [x, DRUM_Y - SHAFT_ORIGIN, WINCH_Z], mass: SHAFT_MASS, role: 'worked',
        parts: [
          rodZ(0.016, zw + 0.16, [0, SHAFT_ORIGIN, (zw - 0.16) / 2], { color: STEEL }),
          rodZ(DRUM_RADIUS, 0.12, [0, SHAFT_ORIGIN, 0], { color: ROPE, visual: true }),
          rodZ(DRUM_RADIUS + 0.03, 0.01, [0, SHAFT_ORIGIN, 0.065], { visual: true }),
          rodZ(DRUM_RADIUS + 0.03, 0.01, [0, SHAFT_ORIGIN, -0.065], { visual: true }),
          ...rim,
          ...[0, 60, 120].map((a) => box([2 * WHEEL_RADIUS, 0.024, 0.016], [0, SHAFT_ORIGIN, zw], { color: IRON, visual: true, rot: [0, 0, a] })),
          rodZ(0.045, 0.05, [0, SHAFT_ORIGIN, zw], { color: IRON, visual: true }),
        ],
      });
      return r.hinge(frame, shaft, {
        name: `${CRANK_NAMES[i]} axle`, at: [x, DRUM_Y, WINCH_Z], axis: [0, 0, 1],
        stops: Array.from({ length: STOPS + 1 }, (_, k) => k * CLICK),
        stiffness: CLICK_STIFFNESS, damping: CLICK_DAMPING, maxForce: CLICK_STRENGTH,
        handle: { name: CRANK_NAMES[i], at: [0, WHEEL_RADIUS - 0.03 + SHAFT_ORIGIN, zw + 0.03], normal: [0, 0, 1], look: 'crank' },
      });
    });
    r.body({
      name: 'pulleys', at: [0, 0, 0], fixed: true, color: IRON,
      parts: WINCH_X.flatMap((x) => {
        const px = x - DRUM_RADIUS;
        return [
          part.cylinder(PULLEY_RADIUS, 0.03, { at: [px, PULLEY_Y, PULLEY_Z], rot: [0, 0, 90], color: STEEL, visualOnly: true }),
          part.cylinder(0.012, 0.06, { at: [px, PULLEY_Y, PULLEY_Z], rot: [0, 0, 90], color: IRON, visualOnly: true }),
          part.cylinder(0.01, x + 0.17 - px, { at: [(px + x + 0.15) / 2, PULLEY_Y, PULLEY_Z], rot: [0, 0, 90], color: IRON, visualOnly: true }),
        ];
      }),
    });

    // --- The barrels, each on its rails to the gap, and the ropes ----------------------------------------------------
    const barrels: BodyRef[] = v.scale.map((scale, i) => {
      const start = barrelStart(i, scale), end = barrelEnd(scale);
      const radius = BARREL_RADIUS * scale, height = BARREL_HEIGHT * scale;
      const barrel = r.body({
        name: BARREL_NAMES[i], at: start, mass: BARREL_MASS, color: WOOD, role: 'cargo', astray: BARREL_ASTRAY,
        parts: barrelParts(radius, height),
      });
      const run = sub(end, start), travel = trig.hypot(run[0], run[2]);
      r.slide(room, barrel, { name: `${BARREL_NAMES[i]} rails`, at: start, axis: [run[0] / travel, 0, run[2] / travel], limits: [0, travel], friction: BARREL_FRICTION });
      const px = WINCH_X[i] - DRUM_RADIUS;
      r.cable({
        name: `${CRANK_NAMES[i]} rope`, drum: { joint: crankJoints[i], radius: DRUM_RADIUS }, straight: true,
        points: [
          [room, [px, DRUM_Y, WINCH_Z]],
          [room, [px, PULLEY_Y, WINCH_Z]],
          [room, [px, ROPE_Y, PULLEY_Z]],
          [room, FAIRLEAD],
          [barrel, anchorOf(start)],
        ],
      });
      return barrel;
    });

    r.goal(r.outline(barrels[answerOf(v)], { at: barrelEnd(1), horizontal: 0.03, vertical: 0.02 }));
  },
});

/**
 * A barrel `height` tall and `radius` round, its origin at its middle: drawn as bands of wood and of iron hoops stacked,
 * none over another, so that one far off draws as one near does, the same to the pixel from the eye; its solid a plain
 * cylinder a hair inside them, which is all its outline in the gap shows.
 */
function barrelParts(radius: number, height: number): PartDef[] {
  // Bands from the foot up, as shares of the height: wood, hoop, wood, a darker girth, wood, hoop, wood.
  const bands: [number, string][] = [[0.11, WOOD], [0.05, HOOP], [0.315, WOOD], [0.05, '#8a5a32'], [0.315, WOOD], [0.05, HOOP], [0.11, WOOD]];
  const parts: PartDef[] = [part.cylinder(radius * 0.995, height - 0.024, { unlined: true })];
  let y = -height / 2;
  for (const [share, color] of bands) {
    parts.push(part.cylinder(radius, share * height, { at: [0, y + (share * height) / 2, 0], color, unlined: true, visualOnly: true }));
    y += share * height;
  }
  return parts;
}

/** How wide the gap must be, either side of its middle, for the gap's barrel to come through it from either side. */
function gapHalfWidth(): number {
  const start = barrelStart(0, 1), end = barrelEnd(1);
  const slant = trig.atan2(Math.abs(end[0] - start[0]), Math.abs(end[2] - start[2]));
  return BARREL_RADIUS / trig.cos(slant) + GLASS_T * trig.tan(slant) + 0.008;
}

/** A polygon (x, depth) on the ceiling, cut to what the window shows of it from the eye. */
function clipToWindow(poly: [number, number][]): [number, number][] {
  const planes: ((p: [number, number]) => number)[] = [
    ([x, d]) => SLOPE_X * d - x,
    ([x, d]) => SLOPE_X * d + x,
  ];
  let out = poly;
  for (const f of planes) {
    const next: [number, number][] = [];
    for (let i = 0; i < out.length; i++) {
      const a = out[i], b = out[(i + 1) % out.length], fa = f(a), fb = f(b);
      if (fa >= 0) next.push(a);
      if ((fa >= 0) !== (fb >= 0)) {
        const t = fa / (fa - fb);
        next.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    out = next;
  }
  return out;
}
