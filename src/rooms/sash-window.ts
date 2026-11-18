//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sash window: a tall, heavy sash with a stone flower box on its sill, raised by a crank through a sprung catch, with
// its counterweight in a glazed case beside it, a crate of iron discs on the floor and a prop standing by.
//
// The sash (25 kg, 1.16 by 1.15 m) slides up and down between its jambs, resting on a stone sill. A sill board runs
// along its bottom rail out into the room, and on the board, between the two iron chocks of its cradle, stands a stone
// flower box full of earth and flowers (22 kg, 40 cm long). The sash's cord runs from its top over a pulley in the head
// to a 14 kg iron counterweight hanging in the right-hand jamb (mirrored, the left), which is a case glazed below and
// open in a slot above, where the counterweight's plate stands while the sash is down: five iron discs (1.8 kg each) in
// a crate on the floor go onto the plate through the slot. On the left jamb (mirrored, the right) an iron lever (4 kg)
// hangs from a pivot 1.6 m up, its roller 0.8 m down, just under the front edge of the sill board, a centimetre inboard
// of a rubber stop on the stone sill that keeps it from swinging back past hanging. The crank turns a hub on the same
// axle, and the hub carries the lever round through a catch: a coil spring on the hub presses a brass roller into the
// first of two notches, 20 degrees apart, in a wheel on the lever's root. While the roller sits in its notch the lever
// turns with the crank; pulled back harder than 154 N·m it rides up the notch's flank and lags behind the pointer lever
// on the hub, drawn after it never harder than that; once the pointer is 10 degrees ahead, the roller rides over the
// crest into the second notch and the lever drops back to stand 20 degrees behind the pointer, as the well crane's arm
// drops back. Cranked back to the bottom, the lever comes against its stop and the roller climbs back into the first
// notch. The crank has five stops to 67 degrees (as built, v0; see Variants). As the lever rises its roller runs along
// under the board and lifts the sash, so what the catch must hold grows with the lever's lean: the sash's net weight
// times 0.8 m times the sine of the lever's angle. Beyond the board's end on the lever's side a latch housing holds a
// sprung brass bolt whose bevelled nose reaches 4 cm in under the board: the rising board pushes it back, and once the
// board's underside has risen 37 cm it springs out under it, so the sash can then only come down onto it. A timber prop
// with a crosshead stands by the wall. The goal is the sash in its outline on the latch with the flower box in its
// cradle.
//
// The crux: the catch only has to carry what rides on the sash while the lever lifts it; once the sash is on the bolt,
// the bolt carries it, flower box and all. So the box comes off (carried, or set down anywhere), the bare sash is
// cranked up past the bolt (its moment is 91 N·m at the top, under two thirds of what the catch holds, and the lever
// keeps within 6 degrees of the crank however it is clicked, well inside the 10 at which the catch slips), and the box
// goes back in its cradle: the lever cannot hold it, and the sash settles from 43.3 cm onto the bolt at 37, and stays.
// It has to be planned: the box must be off before the crank is worked up. Cranked with the box on, the catch slips at
// the top (below), and the lever, 20 degrees behind the crank, then lifts the sash no higher than 24 cm however much
// comes off it; the crank must go back to the bottom, the box off, before it lifts the sash to the bolt.
//
// The obvious approach, and the assumption the room relies on: the window is too heavy to crank, so make it lighter to
// lift, with the counterweight that is plainly there to be loaded, or prop it and crank again. The flower box is in
// use, part of the goal: the goal says where it must end up, and it never looks like a weight to take off.
//
// The trap and the distractors, each failing for a reason that can be seen:
// - Cranked as it stands, the sash rises 12.8 cm and stops while the pointer goes on without the lever: its moment, 275
//   N·m times the sine of the lever's angle, meets the catch's 154 at 34 degrees. A click or two on, the roller rides
//   over into the second notch and the lever drops back; the sash comes down with it, and the last stop takes it back
//   up to the same stall, 12.8 cm, with the pointer 32 degrees ahead. Lifted off now, the box leaves the lever free to
//   rise only to its second notch, 20 degrees behind the crank: the bare sash goes 22 cm up, and with the box put back
//   settles to its stall again.
// - The counterweight is the decoy machine, with a near-miss gradient. Each disc on its plate takes 1.8 kg off the
//   sash's net weight, and the lever climbs further before its moment meets the catch: with 0 to 5 discs the sash rises
//   12.8, 14.6, 16.6, 19.1, 22.2 and 26.3 cm before the catch slips (within 5 mm in each variant, but for v2's four
//   discs, 21.5). With all five the board's top stops about 3 cm under the bolt's bevel, and the bolt needs 37: at 58
//   degrees the sash with five discs needs 173 N·m, 12% more than the catch holds. On the last stop the catch slips
//   under every load, since even with five discs the pointer stands 17 degrees ahead of the stalled lever; the sash then
//   rests 12.8, 14.5, 16.5, 19.1, 19.7 and 19.9 cm up, and lifting the box off lets it rise only to 22.1 to 23.9. There
//   is no sixth disc, and nothing else fits the case: the box (40 cm long, 20 square) and the prop's crosshead (30
//   long) are refused at the slot of a case 20 cm wide inside.
// - The prop holds the sash part way. Its crosshead stands 15 cm above the board's resting height, so it goes under the
//   board only once the sash stands higher (with two discs or more, or bare); cranked back, the sash rests on it 14.8
//   cm up, and cranked up from there the lever lifts it to the same height as before, since what the catch must hold
//   depends on how far the sash has risen, not where the lever took it up from.
// - The false insight, a better way of cranking: five stops at a click, single clicks fast or slow, or rocking the crank
//   back and forth in any rhythm. The catch never pushes harder, and the guides are damped so heavily that nothing runs
//   on: no way of clicking lifts the loaded sash more than 2 cm above its stall. A faster crank only slips the catch
//   sooner.
// - Weight added to the sash makes it worse: discs in the flower box or on the sill leave it 11.4, 9.2 and 7.5 cm up
//   with 1, 3 and 5.
// - The box set down anywhere off the sill lets the bare sash go up onto the bolt, but the goal wants it in its cradle.
//
// Variants. Three, each with the same window, catch, counterweight, discs, prop, latch and goal, changing the moves:
// which way the machine stands (and so which click steps the crank up), how many equal stops the crank takes to its
// last, at 67 degrees, and where on the sill the cradle stands, and so where the box goes back.
//     v0  the lever on the left, so a left click steps the crank up; five stops of 13.4 degrees; the cradle at the
//         sill's middle
//     v1  the whole machine mirrored about the window's middle: the lever, latch and catch on the right and the
//         counterweight's case on the left, so a right click steps the crank up and a left click is refused; six stops
//         of 11.2, so a Shift-click (five) leaves the bare sash 30.6 cm up, short of the bolt, and it takes one more;
//         the cradle 54 cm right of the middle, at the lever's end of the sill
//     v2  as v0, but seven stops of 9.6 (its sixth leaves the bare sash 32.4 cm up), and the cradle 54 cm left of the
//         middle, at the lever's end of the sill
// Each is answered as v0 is: the box off, the bare sash cranked to the last stop (5, 6 or 7 clicks; a Shift-click and
// none, one or two more), and the box back in its cradle where it started. In v1 a right click with the box in hand
// puts it down, so it waits on the floor while the crank is worked. The trick, the trap and every distractor are the
// same in all three (the mirror and the cradle change no load, and each crank has a stop between 52 and 58 degrees, so
// every disc count can be seen at its full stall before the catch slips; v2's four discs show 21.5 cm, the others'
// 22.2). A player tells them apart by looking: which side the lever, the latch and the case stand on, and where the box
// stands on the sill; and by cheap trying: a left click on v1's crank does nothing, and the stops are counted by
// clicking (right clicks undo them; left in v1).
//
// No variant's answer opens another, and no one plan answers two. Cranked to the end and back with the box off, the
// bare sash ends on the bolt in every variant, so what tells them apart is where the box goes back: the cradles stand
// 54 cm apart (v1's and v2's 108), so the 40 cm box sitting in one stands 14 cm clear of where it would sit in any
// other, and no put, aimed anywhere into the space it would fill or within a seat's 12 cm catch, seats it in two
// variants' cradles. After that crank, a put on the sill seats the box and opens v2 from 64 to 42 cm left of the
// middle, v0 from 10 left to 12 right, and v1 from 42 to 64 right, and nowhere else.
//
// Why it is built so. The lever lifts the sash from under its sill as a crank lifts a slotted link, its roller running
// along the board's underside, so the catch's load grows with the sine of the lever's lean: each disc moves the stall
// up, which is what makes the counterweight a gradient. A cord wound on a drum would ask the catch for one moment the
// whole way, and the sash would go all the way or not at all. The catch has two notches, as the well crane's has, so
// that a stalled lever does not keep pulling after the crank: with one notch it would pull at 154 N·m toward the
// crank's last stop however far behind, and lifting the box would let that pull raise the bare sash past the bolt by
// itself (the room would be solved by taking the box to the counterweight, refused, and putting it back). The second
// notch stands so close (20 degrees) that the catch slips at the top under any load the box is part of, the pointer
// then 17 to 32 degrees ahead against the 10 at which it slips, and far enough that the lever in it, 20 degrees behind
// the crank's last stop, lifts the bare sash no higher than 24 cm, well short of the bolt at 37; while the bare lever,
// at most 6 degrees behind, never slips. The rubber stop at hanging is what lets the roller find its first notch again:
// cranked back, the slipped lever comes against it and the pointer runs back to it. The board stands out in front of
// the jambs and the lever swings in front of the board, its roller reaching back under the board's front edge, so the
// lever never meets the board or the box; the pivot's bracket stands up from the axle, so a box in a cradle at the
// lever's end passes under it. The roller and the sash are slick and the guides heavily damped, so where the sash stops
// depends only on its load (see Built so). The cradle is a welded seat, and the goal counts the box by where it stands
// in its cradle, however it got there. The case's slot is the only way to the counterweight, and the counterweight
// stands under it only with the sash down, so discs go on before cranking; below the slot the glass shows it go down.
//
// Built so: the three variants agree within a millimetre except where noted.
// - However the crank is worked, with no discs the sash never passes 14.6 cm, with five never 26.5; the bolt needs
//   37.0. With the prop under the sash the same.
// - Cranked with the box on to any stop, the box lifted off and put back, and then left, cranked on to the end or
//   cranked back down, it never solves. Lifted off the stalled sash at the last stop and left off, the box lets it
//   rise to 22.1 cm with no discs, 23.9 with five. Only while the crank is still turning after a loaded click, before
//   the catch has slipped (with fewer than five discs, never after a single click; with five, up to 0.3 s after the
//   last; 0.3 to 0.8 s after a Shift-click from below), does a box lifted off let the lever carry the bare sash on
//   up; a player who acts only once the room is at rest never meets that.
// - The bare sash keeps within 4.8 degrees of the crank on single clicks and 5.9 on Shift-clicks
//   (it slips at 10); it reaches 43.3 cm at the last stop (46.1 with five discs on), and with all five discs and no
//   box it still rests on its sill until cranked. After a slip, cranked back to the bottom with the box off, the lever
//   rests 0.6 to 0.8 degrees past hanging against its stop and takes the bare sash to 43.3 again.
// - The answer solves in each variant: as the solution goes (the box set on the floor, single clicks);
//   carried while cranking; with Shift-clicks; the box aimed 8 cm off its cradle, or 10 cm sideways and 5 deep; with
//   five discs on the counterweight; after stalling the loaded sash with three discs and propping it; after stalling
//   it with none, the crank run back to the bottom with the box off; with the crank run back down before or after the
//   box goes back. Put back while the bare sash still climbs, the box brings it down until the board has passed the
//   bolt (about 1.3 s into a Shift-click), and from then on solves. In play v0 takes five actions (take, put down, a
//   Shift-click, take, put).
// - Left alone nothing moves 0.01 mm in a minute; solved, nothing moves 0.1 mm in a minute.
// - Engine settings: physics.pgsIterations 4. At the defaults the crank, holding the catch's full 154 N·m, cannot reach
//   its stops: it gives up to a lower one, and the loaded sash stops 6.3 cm up instead of 12.8 (2.5 in v1). With 2 it
//   stands 4 degrees short, too near v1's give-up point (40% of an 11-degree stop); with 4, 1.3. A roller with friction
//   drags along the board: at the default friction, with five discs the sash stops 6.5 cm up instead of 26.3; at a
//   third of it, with the guides lightly damped, where it stops hangs on how the crank is clicked (41 to 51 degrees).
//   Slick, it stops at 48.5 every time. With the guides damped at 150 and 60, clicking throws the five-disc sash
//   6 cm past where it settles; at 300 and 120 it settles from below. Resting in a plain seat the flower box would
//   creep 1 cm a minute along the board; welded, it does not.
//
// With its goal hidden, only the goal's words would say the flower box must end in its cradle, and the crux takes it
// off, so a sash latched with the box left off would stay shut with nothing to show why. So the box has a ghost too, in
// its cradle as it rides on the latched sash: 37 cm straight over where it stands, in every variant, so it shows
// nothing the box's place does not already, and nothing of taking it off. It is judged loosely (6 cm sideways, 8 in
// height, 10 degrees), so that it holds wherever the cradle and the sash's outline do.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef } from '../core/types.ts';

const D = Math.PI / 180;
const P = {
  // The catch: the most it holds (N·m), and how far apart its two notches are. Pulled back harder, the lever lags behind
  // the crank, drawn after it never harder than this until it is half the notches' spacing behind, when the roller rides
  // over into the second notch and the lever drops back to stand that far behind the crank.
  HOLD: 154, NOTCH_K: 3000, NOTCH_C: 60, SLIP: 20 * D,
  // The crank: stiff, damped, and twice as strong as the catch, so the catch is what gives.
  HUB_K: 10000, HUB_C: 5000, HUB_MAX: 320, M_HUB: 10,
  M_ARM: 4, ARM_DAMP: 4,
  // The sash, its counterweight, and how stiffly they run in their guides: heavily enough that nothing runs on past
  // where the lever leaves it (see Built so).
  M_SASH: 25, M_CW: 14, SASH_DAMP: 300, CW_DAMP: 120,
  M_BOX: 22, M_DISC: 1.8, DISCS: 5,
  M_BOLT: 2, BOLT_HOLD: 3, SLICK: 0.05,
  M_PROP: 2,
};

const WALL = -2.5;
const ZF = -2.28; // the jambs' front faces, and the sash's
const SASH_T = 0.05;
const ZS = ZF - SASH_T / 2; // the sash's middle plane
const BOARD_D = 0.24, BOARD_T = 0.045; // the sill board on the sash's bottom rail: its depth and thickness
const ZB1 = ZF + BOARD_D; // its front edge
const ZBM = (ZF + ZB1) / 2;
const Z_ARM = ZB1 + 0.035; // the plane the lever swings in, just in front of the board
const Z_HUB = Z_ARM + 0.075; // the crank's hub and pointer, in front of the lever
const Y0 = 0.8; // the stone sill's top, where the sash rests
const SASH_W = 1.16, SASH_H = 1.15;
const JX0 = SASH_W / 2, JX1 = JX0 + 0.24; // the jambs, from the sash's edge out
const XP = -0.68, PY = 1.6; // the pivot, over the left jamb (mirrored, over the right)
const R = 0.8; // pivot to the roller's axle
const ROLL_R = 0.035;
const YU0 = PY - R + ROLL_R + 0.005; // the board's underside with the sash down
const BX0 = XP - 0.1, BX1 = 0.56; // the board's ends: past the lever's roller, and short of the counterweight case
const TOP = 67; // the crank's last stop, degrees
const H_LATCH = 0.37; // how far the sash rises to rest on the bolt
const TRAVEL = 0.56;
const BOX: Vec3 = [0.4, 0.2, 0.2];
const IRON = '#5d5f66', DARK = '#3d3f45', TIMBER = '#c9b48f', PAINT = '#f1ece0', BRASS = '#c9a24a';
const STONE = '#b9b2a4', GLASS = '#bcd8e0';

/**
 * Each version: which way the machine stands (1 as built, the lever on the left; -1 mirrored, the lever on the right
 * and its crank stepped by a right click), how many equal stops the crank takes to TOP, and where the flower box's
 * cradle stands along the sill (x, as built; mirrored with the rest).
 */
interface Variant { side: 1 | -1; stops: number; cradle: number }
const VARIANTS: readonly Variant[] = [
  { side: 1, stops: 5, cradle: 0 },
  { side: -1, stops: 6, cradle: -0.54 },
  { side: 1, stops: 7, cradle: -0.54 },
];

const polar = (r: number, a: number, z: number): Vec3 => [r * trig.cos(a), r * trig.sin(a), z];
/** A box lying along the direction at angle `a`, from radius `r0` to `r1`, `w` wide and `t` deep, at depth `z`. */
const radial = (r0: number, r1: number, a: number, w: number, t: number, z: number, o: { color?: string } = {}): PartDef =>
  part.box([w, r1 - r0, t], { at: polar((r0 + r1) / 2, a, z), rot: [0, 0, (a / D) - 90], visualOnly: true, ...o });

// The lever's wheel, and its two notches: the first, which the catch's roller sits in while the lever keeps up with the
// crank, and the second, P.SLIP further round, which it rides over into once the lever has fallen half that far behind.
const WHEEL_R = 0.13, NOTCH_D = 0.03, FLANK = 45 * D;
const CATCH = 120 * D; // where the first notch is, seen from the front, with the lever hanging (as built; mirrored, 60)

/**
 * The lever's wheel, drawn: round, but for two V-notches side by side where the catch's roller sits, with a crest
 * between them. As the loaded lever lags, the roller climbs from the first notch's bottom 10 degrees to the crest and
 * drops into the second; the second's far flank runs 45 degrees round to the rim, further than the roller climbs as the
 * lever lags behind it (12 at most, with no discs). Sectors of hull, one per flank and one for the plain rim; mirrored
 * with `side` -1.
 */
function camWheel(side: 1 | -1): PartDef[] {
  const t = 0.03, second = CATCH + P.SLIP, crest = CATCH + P.SLIP / 2;
  const v = (a: number, c: number, w: number) => Math.max(0, 1 - Math.abs(a - c) / w);
  const rim = (a: number) => WHEEL_R - NOTCH_D * Math.max(v(a, CATCH, a < CATCH ? FLANK : P.SLIP / 2), v(a, second, a > second ? FLANK : P.SLIP / 2));
  const edges = [CATCH - FLANK, CATCH, crest, second, second + FLANK, CATCH - FLANK + 2 * Math.PI];
  return edges.slice(0, -1).map((a0, i) => {
    const a1 = edges[i + 1], pts: Vec3[] = [];
    const n = Math.max(1, Math.ceil((a1 - a0) / (10 * D)));
    for (const z of [-t / 2, t / 2]) {
      pts.push([0, 0, z]);
      for (let k = 0; k <= n; k++) { const a = a0 + ((a1 - a0) * k) / n; pts.push(polar(rim(a), a, z)); }
    }
    return part.hull(pts.map(([x, y, z]) => [side * x, y, z] as Vec3), { visualOnly: true, color: DARK });
  });
}

/** The upper sash, fixed behind the lower one's path up to the head: drawn only, a timber frame round a pane. */
function upperSash(headY: number): PartDef[] {
  const y0 = Y0 + SASH_H - 0.1, h = headY - y0, z = ZS - 0.055, yc = y0 + h / 2;
  return [
    part.box([SASH_W - 0.1, h - 0.1, 0.008], { at: [0, yc, z], color: GLASS, visualOnly: true }),
    ...[-1, 1].map((e) => part.box([0.05, h, 0.04], { at: [e * (SASH_W / 2 - 0.05), yc, z], color: TIMBER, visualOnly: true })),
    ...[-1, 1].map((e) => part.box([SASH_W - 0.1, 0.05, 0.04], { at: [0, yc + e * (h / 2 - 0.025), z], color: TIMBER, visualOnly: true })),
    part.box([0.025, h, 0.03], { at: [0, yc, z], color: TIMBER, visualOnly: true }),
  ];
}

export default defineRoom({
  id: 'sash-window',
  number: 181,
  title: 'Sash window',
  group: 'Ratchets and clutches',
  abilities: [],
  goal: 'Raise the sash onto its latch, with the flower box in its cradle on the sill.',
  notes: 'The crank turns the iron lever through a sprung catch: a roller pressed into the first of two notches in the wheel on the lever\'s root. Pulled back harder than the spring holds, the lever lags behind the crank\'s pointer, and once it is far enough behind, the roller rides over into the second notch and the lever drops back; cranked back to the bottom, the lever comes against its stop and the roller finds the first notch again. The lever\'s roller lifts the sash by its sill. The sash\'s cord runs over a pulley to a counterweight in the glazed case, which takes the iron discs. The bolt beside the sill springs back out under it once the sill has risen past.',
  palette: 'sunroom',
  size: [5, 3, 5],
  physics: { pgsIterations: 4 },
  spawn: { at: [0.15, 0.5], look: [0.05, 1.0, -2.3] },
  variants: VARIANTS,
  solution: (v) => [
    { take: 'flower box' },
    { put: 'flower box', at: [v.side * 0.2, 0, -1.4] },
    { click: 'crank', times: v.side * v.stops },
    { take: 'flower box' },
    { put: 'flower box', at: [v.side * v.cradle, YU0 + H_LATCH + 0.06 + BOARD_T, ZBM] },
  ],
  build(r, v) {
    const s = v.side, X = (x: number) => s * x;
    const pivot: Vec3 = [X(XP), PY, Z_ARM];

    // The frame: two jambs, the right one (mirrored, the left) a case for the counterweight; the head across the top
    // with the pulley over the case; and the upper sash, fixed, behind where the lower one rises.
    const headY = 2.55;
    const caseX = X((JX0 + JX1) / 2); // the counterweight's line
    const CZ0 = WALL + 0.02, CZ1 = ZF - 0.012; // the case's inside, back to front (the glass)
    const caseIn = 0.2; // its inside width
    const caseFoot = 0.25, glassTop = 1.2, openTop = 1.6; // its glass front, from its foot, and the open slot above it
    const frame = r.body({
      name: 'frame', at: [0, 0, 0], fixed: true, color: PAINT,
      parts: [
        // The left jamb (mirrored, the right): solid timber.
        part.box([JX1 - JX0, headY - Y0 + 0.08, ZF - WALL], { at: [X(-(JX0 + JX1) / 2), (headY + Y0 - 0.08) / 2, (ZF + WALL) / 2] }),
        // The case: its back, its two sides, a timber front above the slot and a foot below the glass, and its floor.
        part.box([JX1 - JX0, headY - Y0 + 0.08, 0.02], { at: [caseX, (headY + Y0 - 0.08) / 2, WALL + 0.01] }),
        ...[-1, 1].map((e) => part.box([(JX1 - JX0 - caseIn) / 2, headY, CZ1 - CZ0 + 0.012], { at: [caseX + e * (caseIn + (JX1 - JX0 - caseIn) / 2) / 2, headY / 2, (CZ0 + CZ1 + 0.012) / 2] })),
        part.box([caseIn, headY - openTop, 0.03], { at: [caseX, (headY + openTop) / 2, ZF - 0.015] }),
        part.box([caseIn, caseFoot, 0.03], { at: [caseX, caseFoot / 2, ZF - 0.015] }),
        part.box([caseIn, 0.04, CZ1 - CZ0], { at: [caseX, caseFoot - 0.02, (CZ0 + CZ1) / 2] }),
        // The head, and the upper sash behind the lower one's path, drawn only.
        part.box([2 * JX1, 0.18, ZF - WALL], { at: [0, headY + 0.09, (ZF + WALL) / 2] }),
        ...upperSash(headY),
        // The pivot's bracket on the lever's jamb, standing up from the axle so that a box in a cradle at the lever's
        // end of the sill passes under it however high the sash goes.
        part.box([0.08, 0.12, Z_ARM - 0.045 - ZF], { at: [X(XP), PY + 0.03, (ZF + Z_ARM - 0.045) / 2], color: IRON }),
        part.cylinder(0.02, Z_HUB - ZF + 0.03, { at: [X(XP), PY, (ZF + Z_HUB + 0.03) / 2], rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ],
    });
    // The case's glass, which stops the crosshair: the counterweight below the slot is seen, not reached.
    r.body({
      name: 'case glass', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [part.box([caseIn, glassTop - caseFoot, 0.01], { at: [caseX, (glassTop + caseFoot) / 2, CZ1 + 0.005], clear: true })],
    });
    // The stone sill the sash rests on, with the lever's stop: a rubber block on an iron bracket out from the sill's
    // front, a centimetre outboard of the lever's roller as it hangs, so the lever never swings back past hanging.
    const rz = ZB1 - 0.03; // the roller's middle, back under the board's front edge
    r.body({
      name: 'stone sill', at: [0, 0, 0], fixed: true, color: STONE,
      parts: [
        part.box([2 * JX0, 0.08, ZF - WALL], { at: [0, Y0 - 0.04, (ZF + WALL) / 2] }),
        part.box([2 * JX1 + 0.1, 0.08, 0.04], { at: [0, Y0 - 0.04, ZF + 0.02] }),
        part.box([0.03, 0.02, rz - 0.035 - ZF - 0.04], { at: [X(XP - ROLL_R - 0.025), Y0 - 0.045, (rz - 0.035 + ZF + 0.04) / 2], color: IRON }),
        part.box([0.03, 0.07, 0.07], { at: [X(XP - ROLL_R - 0.025), PY - R, rz], color: '#4a4a4a' }),
      ],
    });

    // The sash: a glazed timber frame, its sill board out along its bottom rail with an iron cradle on it for the
    // flower box, and an eye at its top for its cord.
    const sy = Y0 + SASH_H / 2; // its middle, as built
    const sashParts: PartDef[] = [
      ...[-1, 1].map((e) => part.box([0.06, SASH_H, SASH_T], { at: [e * (SASH_W / 2 - 0.03), 0, 0] })),
      part.box([SASH_W - 0.12, 0.09, SASH_T], { at: [0, -SASH_H / 2 + 0.045, 0] }),
      part.box([SASH_W - 0.12, 0.06, SASH_T], { at: [0, SASH_H / 2 - 0.03, 0] }),
      part.box([SASH_W - 0.12, SASH_H - 0.15, 0.01], { at: [0, 0.015, 0], color: GLASS, visualOnly: true }),
      part.box([0.025, SASH_H - 0.15, 0.03], { at: [0, 0.015, 0.005], visualOnly: true }),
      part.box([SASH_W - 0.12, 0.025, 0.03], { at: [0, 0.015, 0.005], visualOnly: true }),
      // The sill board, out over the stone sill.
      part.box([BX1 - BX0, BOARD_T, BOARD_D], { at: [(X(BX0) + X(BX1)) / 2, YU0 + BOARD_T / 2 - sy, ZBM - ZS] }),
      // The cradle: two iron chocks the flower box stands between.
      ...[-1, 1].map((e) => part.box([0.02, 0.025, 0.16], { at: [X(v.cradle) + e * (BOX[0] / 2 + 0.02), YU0 + BOARD_T + 0.0125 - sy, ZBM - ZS], color: IRON })),
      part.cylinder(0.012, 0.03, { at: [X(JX0 - 0.03), SASH_H / 2 + 0.015, 0], color: BRASS, visualOnly: true }),
    ];
    const sash = r.body({ name: 'sash', at: [0, sy, ZS], mass: P.M_SASH, color: TIMBER, friction: 0, parts: sashParts });
    r.slide(frame, sash, { name: 'sash guide', at: [0, sy, ZS], axis: [0, 1, 0], limits: [-0.01, TRAVEL], friction: P.SASH_DAMP });

    // The flower box: stone, full of earth and flowers, in its cradle.
    const cradleAt: Vec3 = [X(v.cradle), YU0 + BOARD_T, ZBM];
    const box = r.body({
      name: 'flower box', at: cradleAt, mass: P.M_BOX, carry: true, color: STONE, friction: 0.8,
      parts: [
        part.box(BOX, { at: [0, BOX[1] / 2, 0] }),
        part.box([BOX[0] - 0.05, 0.01, BOX[2] - 0.05], { at: [0, BOX[1] + 0.001, 0], color: '#5a4030', visualOnly: true }),
        ...[-0.135, -0.045, 0.045, 0.135].map((x, i) => part.ball(0.05, { at: [x, BOX[1] + 0.06 + (i % 2) * 0.02, (i % 2 ? 0.03 : -0.03)], color: ['#d0546a', '#e9b94c', '#7b62c4', '#e07a3a'][i], visualOnly: true })),
        ...[-0.135, -0.045, 0.045, 0.135].map((x) => part.box([0.012, 0.06, 0.012], { at: [x, BOX[1] + 0.03, 0], color: '#4f7d3a', visualOnly: true })),
      ],
    });
    r.seat({ name: 'cradle', body: sash, at: cradleAt, accepts: [box], holding: box, attach: 'weld' });

    // The counterweight: an iron weight hanging in its case with a plate on top that takes discs, guided upright.
    const cwZ = (CZ0 + CZ1) / 2;
    const plateY = 1.3; // the plate's top with the sash down
    const cw = r.body({
      name: 'counterweight', at: [caseX, plateY, cwZ], mass: P.M_CW, color: IRON,
      parts: [
        part.cylinder(0.05, 0.22, { at: [0, -0.12, 0] }),
        part.cylinder(0.08, 0.012, { at: [0, -0.006, 0] }),
        part.cylinder(0.007, 0.2, { at: [0, 0.1, 0], visualOnly: true }),
        part.cylinder(0.015, 0.01, { at: [0, 0.2, 0], rot: [90, 0, 0], visualOnly: true }),
      ],
    });
    r.slide(frame, cw, { name: 'counterweight guide', at: [caseX, plateY, cwZ], axis: [0, 1, 0], limits: [-TRAVEL - 0.1, 0.02], friction: P.CW_DAMP });
    // The cord: from the eye on the sash's top up over the pulley in the head and down to the counterweight.
    const pr = (Math.abs(caseX) - (JX0 - 0.03)) / 2, pc = s * (JX0 - 0.03 + pr), py = headY - 0.08;
    r.cable({
      name: 'sash cord',
      points: [
        [sash, [X(JX0 - 0.03), Y0 + SASH_H + 0.015, ZS]],
        [r.room, [X(JX0 - 0.03), py, ZS]],
        [r.room, [pc, py + pr, (ZS + cwZ) / 2]],
        [r.room, [caseX, py, cwZ]],
        [cw, [caseX, plateY + 0.2, cwZ]],
      ],
    });
    r.body({
      name: 'pulley', at: [pc, py, (ZS + cwZ) / 2], fixed: true, color: BRASS,
      parts: [part.cylinder(pr, 0.03, { rot: [90, 0, 0], visualOnly: true }), part.cylinder(0.015, 0.06, { rot: [90, 0, 0], color: IRON, visualOnly: true })],
    });

    // The discs, in a row in a low open crate on the floor by the case.
    const DISC_R = 0.064, DISC_T = 0.018, crateX = X(1.35), crateZ = -1.95, cl = P.DISCS * 0.15 + 0.04;
    r.body({
      name: 'crate', at: [crateX, 0, crateZ], fixed: true, color: '#a07a52',
      parts: [
        part.box([cl, 0.02, 0.19], { at: [0, 0.01, 0] }),
        ...[-1, 1].map((e) => part.box([0.02, 0.08, 0.19], { at: [e * (cl / 2 - 0.01), 0.04, 0] })),
        ...[-1, 1].map((e) => part.box([cl - 0.04, 0.08, 0.02], { at: [0, 0.04, e * 0.085] })),
      ],
    });
    for (let i = 0; i < P.DISCS; i++) {
      r.body({
        name: `disc ${i + 1}`, at: [crateX + s * (i - (P.DISCS - 1) / 2) * 0.15, 0.02 + DISC_T / 2 + 0.001, crateZ], mass: P.M_DISC, carry: true, color: IRON, friction: 0.7,
        parts: [part.cylinder(DISC_R, DISC_T), part.cylinder(0.012, DISC_T + 0.004, { color: DARK, visualOnly: true })],
      });
    }

    // The prop: a timber stick with a foot and a crosshead, standing by the window.
    const PROP_H = YU0 + 0.15;
    r.body({
      name: 'prop', at: [X(-1.45), 0, -2.25], mass: P.M_PROP, carry: true, color: '#b08a5a',
      parts: [
        part.box([0.12, 0.03, 0.12], { at: [0, 0.015, 0] }),
        part.box([0.04, PROP_H - 0.07, 0.04], { at: [0, (PROP_H - 0.07) / 2 + 0.03, 0] }),
        part.box([0.3, 0.04, 0.05], { at: [0, PROP_H - 0.02, 0] }),
      ],
    });

    // The crank's hub: a boss and a pointer lever lying along the lever, and the catch, a coil spring on a bracket that
    // presses a brass roller into the notch in the lever's wheel.
    const catchAt = s > 0 ? CATCH : Math.PI - CATCH;
    const zc = 0.035; // the catch's plane, between the lever's wheel and the hub's boss
    const hub = r.body({
      name: 'hub', at: pivot, mass: P.M_HUB, role: 'worked',
      parts: [
        part.cylinder(0.055, 0.04, { at: [0, 0, Z_HUB - Z_ARM], rot: [90, 0, 0] }),
        part.box([0.045, 0.33, 0.022], { at: [0, -0.165, Z_HUB - Z_ARM] }),
        part.cylinder(0.02, Z_HUB - Z_ARM - zc, { at: [0, 0, (Z_HUB - Z_ARM + zc) / 2], rot: [90, 0, 0], visualOnly: true }),
        radial(0.02, WHEEL_R + 0.13, catchAt, 0.03, 0.012, zc + 0.012),
        radial(WHEEL_R + 0.07, WHEEL_R + 0.13, catchAt, 0.06, 0.04, zc - 0.01),
        ...[0, 1, 2, 3].map((i) => radial(WHEEL_R + 0.002 + i * 0.016, WHEEL_R + 0.008 + i * 0.016, catchAt, 0.03, 0.03, zc - 0.01, { color: '#d9d4c7' })),
        radial(WHEEL_R - 0.01, WHEEL_R + 0.07, catchAt, 0.008, 0.008, zc - 0.01, { color: '#d9d4c7' }),
        part.cylinder(0.02, 0.03, { at: polar(WHEEL_R - NOTCH_D + 0.02, catchAt, -0.002), rot: [90, 0, 0], color: BRASS, visualOnly: true }),
      ],
    });
    const stops = Array.from({ length: v.stops + 1 }, (_, k) => s * (TOP / v.stops) * k * D);
    r.hinge(frame, hub, {
      name: 'crank', at: pivot, axis: [0, 0, 1], stops, stiffness: P.HUB_K, damping: P.HUB_C, maxForce: P.HUB_MAX,
      handle: { name: 'crank', at: [0, 0, Z_HUB - Z_ARM + 0.03], normal: [0, 0, 1], sign: s },
    });

    // The lever: an iron bar hanging from the pivot, with a wheel at its root and a roller at its foot under the board.
    const arm = r.body({
      name: 'lever', at: pivot, mass: P.M_ARM, color: IRON, friction: 0, angularDamping: P.ARM_DAMP,
      parts: [
        part.box([0.05, R + 0.04, 0.04], { at: [0, -(R - 0.04) / 2 - 0.02, 0] }),
        ...camWheel(s),
        part.cylinder(ROLL_R, 0.05, { at: [0, -R, ZB1 - 0.03 - Z_ARM], rot: [90, 0, 0] }),
        part.cylinder(0.012, 0.06, { at: [0, -R, -0.03], rot: [90, 0, 0], visualOnly: true }),
      ],
    });
    r.hinge(hub, arm, { name: 'catch', at: pivot, axis: [0, 0, 1], notches: { at: [0, -s * P.SLIP], hold: P.HOLD }, stiffness: P.NOTCH_K, damping: P.NOTCH_C });

    // The latch: a sprung brass bolt in a housing beyond the board's end on the lever's side, its nose reaching under
    // the board; bevelled underneath, so the rising board pushes it back.
    const by1 = YU0 + H_LATCH, bh = 0.036, blen = 0.17;
    const bx0 = X(BX0 + 0.04); // the nose
    const bc: Vec3 = [bx0 - s * blen / 2, by1 - bh / 2, ZBM];
    const housing = r.body({
      name: 'latch', at: [X(BX0 - 0.09), by1 - 0.02, ZBM], fixed: true, color: IRON,
      parts: [
        part.box([0.12, 0.012, 0.09], { at: [0, 0.028, 0] }),
        part.box([0.12, 0.012, 0.09], { at: [0, -0.04, 0] }),
        part.box([0.12, 0.08, 0.012], { at: [0, -0.006, -0.045] }),
        part.box([0.04, 0.2, ZBM - 0.05 - WALL], { at: [X(-0.04), -0.006, (WALL - ZBM - 0.05) / 2], color: TIMBER }),
      ],
    });
    const hy = bh / 2;
    const bolt = r.body({
      name: 'bolt', at: bc, mass: P.M_BOLT, role: 'cargo', color: BRASS, friction: P.SLICK,
      parts: [part.hull([-1, 1].flatMap((e) => [
        [-blen / 2, hy, e * 0.03], [blen / 2, hy, e * 0.03], [blen / 2, hy - 0.006, e * 0.03], [blen / 2 - 0.04, -hy, e * 0.03], [-blen / 2, -hy, e * 0.03],
      ] as Vec3[]).map(([x, y, z]) => [s * x, y, z] as Vec3))],
    });
    r.slide(housing, bolt, { name: 'bolt slide', at: bc, axis: [-s, 0, 0], limits: [0, 0.07], notches: { at: [0], hold: P.BOLT_HOLD }, stiffness: 400, damping: 5 });

    // The flower box counts in its cradle however it got there, by where it stands rather than by the seat: its foot
    // within 5 cm of where the cradle holds it, wherever the sash stands.
    const off: Vec3 = [cradleAt[0], cradleAt[1] - sy, cradleAt[2] - ZS];
    const cradled: Check = (q) => {
      if (q.held() === box.id) return false;
      const b = q.position(box.id), w = q.position(sash.id);
      return trig.hypot(b[0] - w[0] - off[0], b[1] - w[1] - off[1], b[2] - w[2] - off[2]) <= 0.05;
    };
    const latched = r.outline(sash, { at: [0, sy + H_LATCH, ZS], vertical: 0.025 });
    // The box's ghost, in its cradle on the sash latched, so the box is seen to be wanted there too. Loose enough that
    // it holds wherever the cradle and the sash's outline do: the sash 2.5 cm either way, the box 5 cm off its cradle,
    // tipped on a chock.
    const boxGhost = r.outline(box, { at: [cradleAt[0], cradleAt[1] + H_LATCH, cradleAt[2]], horizontal: 0.06, vertical: 0.08, angle: 10 });
    r.goal(latched, cradled, boxGhost);
  },
});
