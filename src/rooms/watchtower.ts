//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Watchtower: a farmyard at dusk, 14 by 10 m and 4 m high. A lantern hangs out over a round pond near the west wall, on
// an arm from a wooden post that stands in the pond by its west rim, the flame 1.3 m up. Three sheep pens stand about
// the yard, each a square of low rails (1.24 by 1.05 m, the rails 0.3 and 0.56 m up) behind a white board across its
// front, 1.1 m wide and 0.12 to 0.62 m up; every board faces the lantern, and a sheep is painted on it (a body, a head
// and four legs, 0.52 by 0.32 m). Along the west wall south of the lantern stand two wattle hurdles, solid panels 1 m
// across and 1.15 m tall on a short foot at each end. They go down only on the bare ground: never on one another, and
// not in the pond, which reaches 1.05 m out from under the lantern. A hurdle set down between the lantern and a board
// casts its shadow on the board, and the goal is every sheep in shadow at once: each board's shadow
// covering at least 0.95 of its sheep, however much of the rest of the board it darkens (spill unlimited), held a
// second. The player starts in the south-east corner, the pens' boards turned away toward the lantern.
//
// The crux: visual perspective taking, what another viewpoint (the lantern) sees, reasoned in plan, with
// occlusion. There are three sheep and two hurdles. Two of the pens stand nearly in one line from the lantern: the near
// one 4.8 m off, the far one 7 or 8 m, 15 degrees round from it, so that from beside the lantern the far board shows
// just past the edge of the near one (about 4 degrees of yard between them). The third pen stands 58 degrees or more
// away. One hurdle set on that line, nearer the lantern than the near pen, spans both sheep, and the other hurdle
// shades the third. Where on the line is the second half of the idea, and it is physical and seen:
// - Near the lantern a hurdle hides a wide angle (a metre at 1.5 m spans 37 degrees), near a board little more than
//   itself: so the hurdle must stand well short of the near pen. Set close in front of the near board (0.4 or 0.8 m),
//   a hurdle shades that sheep and nothing else.
// - The lantern hangs 15 cm higher than a hurdle's top, so a hurdle's shadow climbs a board only so far: up to 1.3 m
//   less 0.15 m times how many times farther the board is than the hurdle. A hurdle shades a sheep (its head is 0.52 m
//   up) only from about a fifth of the board's distance out: from 0.9 m for the near pen, 1.4 to 1.5 m for the far one.
//   Nearer the lantern, its shadow on the far board stops short of the sheep's back, and the player sees the line of
//   it across the sheep. So there is a window: on the line between the pair, from 1.15 to 1.3 m out to 2.9 m, up to
//   about 23 degrees wide at its near end (1.3 m out, in v0 and v1) and closing to a point at its far end. (Nor can a
//   hurdle go nearer the lantern than the pond lets it: see below.)
// The trap: the box that each thing to be hidden needs its own screen set in front of it. A hurdle close in front of
// each of two pens runs out at two. The distractor: from the start, in every variant, two pens look in line, one behind
// the other, that are not the lantern's pair:
//   v0  the far pen of the pair, 4.0 m off, and the lone pen behind it, 12.0 m off (from the lantern 104 degrees apart);
//   v1  the lone pen, 2.8 m off, and the near pen of the pair behind it, 10.0 m (58 degrees apart from the lantern);
//   v2  the near pen of the pair, 6.6 m off, and the lone pen behind it, 11.6 m (74 degrees apart).
// From the start the lantern's own pair looks 14 to 32 degrees apart.
//
// Variants: where the pens stand, and so which two line up from the lantern and where the near hurdle goes. Told apart
// by looking from beside the lantern (and by where the pens stand, from anywhere). The lantern, its pond, the hurdles,
// the rails, boards and sheep, the start and the goal are the same in all three. As the lantern sees them (metres out,
// bearing in degrees from due east toward the north wall, +z), with the pens named by bearing, south to north:
//   v0  pair to the south-east: near 4.8 at -30 (pen 1), far 7 at -15 (pen 2); lone 2.6 at 89, north beside the
//       lantern (pen 3). Answer: a hurdle 1.9 out at -22.5, and one 1.6 out at 89.
//   v1  pair to the north-east: near 4.8 at 45 (pen 3), far 7 at 30 (pen 2); lone 8.4 at -13, across the yard to the
//       south-east (pen 1). Answer: 1.9 out at 37.5, and 5 out at -13.
//   v2  pair to the east: near 4.8 at 0 (pen 1), far 8 at 15 (pen 2); lone 3.1 at 74, north (pen 3). Answer: 1.9 out
//       at 7.5, and 2 out at 74.
// Each answer's hurdles face the lantern (a hurdle carried from the wall faces east). No variant's answer opens
// another, nor does any other answer of it: a hurdle anywhere in one variant's window with one anywhere it shades its
// lone pen, standing, on its end or upside down, leaves a sheep of every other variant lit (below).
//
// How it is built:
// - Places are Sightings, as the lantern sees them (distance along the ground, bearing); groundPoint turns one into the
//   yard, facingLantern into the turn about the upright that faces a body's local +z back at the lantern. The lantern
//   is r.lamp on the post's body, so the post, its arm, the lantern's drawn frame and the pond cast no shadow. Each
//   board is r.screen on its pen's body, 4 mm out from a plank across the pen's front, so a pen's own posts and rails
//   cast none on its own board; they do on the others', and are low and placed so that none falls on another's sheep
//   (with the yard as built, no board has any shadow on it at all). The hurdles stand behind the lantern as it shines
//   on every board.
// - The pens are named by bearing, so pen 1 is not always the near pen; the board each sheep is on says nothing of its
//   part either.
// - A hurdle's stakes and feet are part of its body; the feet (0.2 m deep) are what it stands on. The hurdles are
//   seatsOnly with no seats, so they go down only on the room's own floor, flat on it as they
//   are carried: standing, on an end (it stands, 1 m tall and 1.15 m wide), upside down on its stakes' tops (it stands),
//   or on its face (it lies 0.2 m high). Tilted part way, one falls when let go.
// - The pond is a solid disc 3 cm high on the post's body, under the lantern, 1.05 m round: no hurdle goes down on it,
//   so none is set down within 1.05 m of the lantern's foot (one tipped in lies there). The post stands 0.95 m behind
//   the lantern, to the west, where nothing leaning on it can shade a board: from the lantern no line to a board runs
//   west.
// - The layouts come from a search by a model of the light: pairs 15 degrees apart,
//   lone pens that look in line with one of the pair from the start, no spot from which one hurdle on the ground shades
//   the lone pen and either of the pair, and no answer of one variant opening another.
//
// Measured, in the engine:
// - The window (one hurdle alone shading both of the pair), in spot-turns (a 5 cm square at one turn of 15 degrees
//   each): standing 861, 828 and 722 (v0, v1, v2), 1.15 to 2.87 m out in v0, 1.17 to 2.85 in v1, 1.30 to 2.87 in v2,
//   46 per cent of it facing the lantern within 7.5 degrees and the rest turned up to 52 degrees off (so
//   turned hurdles at the window's tips widen it a little and open nothing else); on its end 99, 83 and 29 (2.2 to
//   3.1 m out); upside down 308, 278 and 170 (1.35 to 2.87 m out). On its face a hurdle shades nothing. Where one
//   hurdle alone shades the lone pen: 1973, 13782 and 2988 standing.
// - No spot and turn of any of those shades the lone pen and either of the pair. In v1 69 shade some of each, at best
//   0.63 of the lone sheep with 0.83 of the far (upside down, 1.2 m out at 7 degrees); none in v0 and v2.
// - Every pair of those spot-turns that shades all three sheep has a hurdle that alone shades both sheep of the pair:
//   in v0 and v2 every one; in v1 all but 4, in which one hurdle shades both of the pair at 0.945 to 0.95 (at 0.94,
//   none is left). So no wall of two, nor two shadows sharing a sheep, is a way round the pair (with the feet 0.5 m deep
//   and the pond 0.88 m round there would be 2857 such pairs in v1, with 0.3 m 105, each with a hurdle upside down).
// - Every variant's answers on every other (any spot-turn of its window with any spot-turn that shades its lone pen, all
//   four ways up): none shades all three sheep of another.
// - Hurdles leaning, rolled 15 to 75 degrees about the line across the face and tilted up to 30 degrees, as only a lean
//   on something holds one, if held up wherever put: none shades the lone pen with one of the pair; with any other
//   hurdle, none in v0 and v2 shades all three without one alone in the window, and in v1 4748 pairs do, each a
//   hurdle rolled 15 degrees about 1.1 m out on the lone pen's side (the lone sheep and 0.6 of the far one) with the
//   other short of the window. Rolled 15 degrees a hurdle stands only on something under its raised foot, and the
//   only thing left to put there is the other hurdle, which then shades nothing: no lean of one hurdle on the other
//   shades all three, nor does one tipped into the pond; a hurdle comes to rest at most 1.52 m tall (leaning on the
//   other, rolled 45 degrees), and within 0.6 m of the lantern's foot at most 1.22 m, shading nothing.
// - The view: from the start the lantern on its post over the pond, the hurdles by the far wall and
//   all three pens are in sight, two of them in line; from beside the lantern the pair's boards stand side by side, the
//   far one past the near one's edge, the sheep orange on white; shaded, the board is a dark grey and its sheep dark;
//   the pond reads dark blue in a grey rim.
//
// Why it is built so:
// 1) The hurdles are 1.15 m tall, under the 1.3 m lantern. Hurdles a metre tall would shade a sheep
//    only from 40 per cent of its board's distance out, and the window would all but close. The lantern stays above the
//    hurdles on purpose: a lantern below their tops would let a hurdle stood beside it hide a wedge of 120 degrees and
//    more, any two pens and often all three; this way that wedge's shadow falls short of every board.
// 2) The pair is 15 degrees apart from the lantern rather than "nearly behind": the far board must show past the near
//    one, or a hurdle close in front of the near board would shade both and the trap would pass.
// 3) No gate: an open-barred gate would prop hurdles up and make up their shadows (below).
// 4) The hurdles stand on their feet by the wall rather than leaning on it: a leaning piece creeps in the engine.
// 5) The start is in the south-east corner, where the boards are seen from behind: from there, two pens that are not the
//    lantern's pair look in line in every variant, and the pair does not. A start near the lantern
//    could not have that and also keep the lone pen out of reach of the pair's hurdle.
// 6) The goal asks only that each sheep be covered (0.95), not that no shadow fall beside it: the goal text says shade
//    the sheep, and a hurdle's shadow is broader than a sheep by design.
// 7) No body: the robot would cast a shadow, and nothing in the room needs it.
// 8) The lantern hangs over a pond, on a post behind it (below).
//
// Raising a hurdle above its own height skips the idea, so nothing in the yard raises one:
// - A tower: hurdle 1 set down 15 cm east of the lantern as carried, and hurdle 2 put on its top edge, would balance
//   there (2.3 m tall) and hide the lantern from the whole yard: all three variants, 4 actions, no looking. So the
//   hurdles go down only on the room's own floor (seatsOnly): nothing is put on anything. Puts aimed at the other
//   hurdle are refused.
// - A pond under the lantern, 1.05 m round, that nothing goes down in, and the post 0.95 m behind the lantern, by the
//   pond's rim: with nothing stacked a hurdle still rises above 1.15 m by leaning, rolled, on something (on the other
//   hurdle, to 1.51 m), and by the model a hurdle rolled 15 to 45 degrees by the lantern would hide all
//   three sheep in every variant, with a post 0.3 m from it to lean one on. The pond keeps every hurdle's foot 1.05 m
//   off; the window keeps all but a sliver at its near end (861, 828 and 722 standing spot-turns, against 916, 881 and
//   746 with a pond 0.88 m round).
// - No gate. Laid upside down by the lantern, slanted on its stay, an open-barred gate would hold a hurdle put on it
//   leaning with its top at 1.49 m, shading pens 1 and 2 in every variant; and set down rolled beside it, a hurdle
//   would rest on it with its raised foot up to 1.43 m, shading the lone sheep from there. Its stripes would also make
//   up what a hurdle left lit: in each variant about 2 million pairs of a hurdle's spot-turn and the gate's, on a 5 cm
//   grid, would shade both of the pair where the hurdle alone did not, the hurdle shading as little as 0.36 (v0), 0.39
//   (v1) or 0.46 (v2) of one of them, always on the pair's line; with rails and stiles as thin as 1.5 and 3 cm it still
//   would. Seen from the start, the pens that look in line are the room's distractor.
// - The hurdles' feet are 0.2 m deep: upside down a hurdle stands on its stakes' tops with its feet in the air, and
//   their ends, reaching away from the lantern at its top, lift the shadow's edge; with feet 0.5 m deep a hurdle upside
//   down 1.2 m out would shade v1's lone sheep with 0.82 of the far one (0.98 and 0.82), and with the pond 0.88 m round
//   2857 pairs would shade all three without the idea. With short feet, at most 0.63 with 0.83, and the 4 pairs above.
// Left known, not closed:
// - v1 is the weak variant: its lone pen is 43 degrees round from the far pen, and a hurdle about 1.1 m out at 0 to 10
//   degrees spans both. Only its height keeps it from shading the lone sheep: standing it shades 0.46 with 0.62 of the
//   far one at best, upside down 0.63 with 0.83, rolled 15 degrees (raised to about 1.35 m) 1.00 with 0.58, if something
//   held it so.
// - Leans, rolled hurdles on hurdles, and a hurdle rolled into the pond.
// - A hurdle upside down shades a little farther than one standing; in v1 one at -4.35, 0.10 turned 150 degrees from as
//   carried shades the lone sheep (0.95) alone from 1.25 m out.
// - The rule that nothing stand or lean on anything to rise above a hurdle's height holds only in part: nothing goes on
//   anything, nothing goes down by the lantern, and only the other hurdle is left to lean on; but a hurdle rolled 45
//   degrees still rests on the other 1.52 m tall (outside the pond, shading nothing beyond what is measured above).
//
// Known: a hurdle 1.3 to 1.6 m from the lantern's foot, straight on the line to either pen of the pair and facing the
// lantern, shades both sheep in every variant, since there the window is 17.5 to 23 degrees wide, more
// than the pair's 15, so the pair need not be bisected; on the lone pen's line it shades only the lone sheep; pen 2, the
// middle one by bearing, is always one of the pair. None of these gives a way in: two-hurdle leans 1.0 to 2.4
// m out (rolled 15 to 75 degrees, tilted 15 or 30, some upside down, the prop standing, lying, on an end or upside
// down: none solves without the idea, the tallest rests 1.52 m, the best v1's 0.98, 0.69 and 1.00); hurdles tipped
// onto pens, boards and rails (at most 1.33 m, shading only their own pen's sheep and at most 0.64 of it) or into the
// pond, some with the other leaned on them (at most 1.50 m, never two sheep); two shadows sharing a sheep in v1 with
// no hurdle alone covering the pair beyond 0.9 (the far sheep stays at 0.90); near misses of each answer, moved up to
// 0.35 m, turned up to 45 degrees, standing or upside down (some open their own variant, none another); the post and
// the west wall (behind the lantern).

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, Point2, SolutionStep } from '../core/types.ts';

const SIZE: Vec3 = [14, 4, 10];
/** The lantern's flame: over the pond near the yard's west wall, 15 cm higher than a hurdle's top. */
const LANTERN: Vec3 = [-5.6, 1.3, 0];

/** A place in the yard as the lantern sees it: how far off (metres, along the ground) and its bearing (degrees from +x toward +z). */
interface Sighting { distance: number; bearing: number }
/** Where a sighting is, on the ground. */
const groundPoint = ({ distance, bearing }: Sighting): Vec3 => [
  LANTERN[0] + distance * trig.cos(bearing * Math.PI / 180),
  0,
  LANTERN[2] + distance * trig.sin(bearing * Math.PI / 180),
];
/** The turn about the upright (degrees) that faces a body's local +z back toward the lantern from a bearing. */
const facingLantern = ({ bearing }: { bearing: number }): number => {
  const bearingToLantern = (bearing + 180) * Math.PI / 180;
  return trig.atan2(trig.cos(bearingToLantern), trig.sin(bearingToLantern)) * 180 / Math.PI;
};

// The pens: a white board across the front, facing the lantern, a sheep painted on it; low rails round a pen behind.
const BOARD_SIZE: [number, number] = [1.1, 0.5];
const BOARD_MIDDLE = 0.37; // the board's middle, 0.12 to 0.62 m up
const PEN_WIDTH = 1.24, PEN_DEPTH = 1.05, RAILS = [0.3, 0.56];

/** The sheep painted on each board, [right, up] from the board's middle as seen facing it: a body, a head, four legs. */
const SHEEP: Point2[][] = [
  [[-0.17, -0.07], [0.13, -0.07], [0.18, -0.02], [0.18, 0.06], [0.13, 0.11], [-0.17, 0.11], [-0.22, 0.06], [-0.22, -0.02]],
  [[0.18, 0.0], [0.26, 0.02], [0.30, 0.08], [0.27, 0.14], [0.21, 0.15], [0.18, 0.06]],
  ...[-0.16, -0.10, 0.06, 0.12].map((legMiddle): Point2[] => [[legMiddle - 0.018, -0.17], [legMiddle + 0.018, -0.17], [legMiddle + 0.018, -0.07], [legMiddle - 0.018, -0.07]]),
];

// A hurdle: a wattle panel 1 m across between two stakes, 1.15 m tall, each stake on a foot 0.2 m deep (short, so that
// upside down, standing on its stakes' tops, its feet reach out little above it; see the header).
const HURDLE_TOP = 1.15, HURDLE_WIDTH = 1.0, FOOT = 0.2;
/** Where the hurdles stand, along the west wall south of the lantern: x, and each one's z. */
const RACK_X = -6.45, RACK_Z = [-1.35, -2.45];

const WATTLE = '#9c7a4e', WATTLE_DARK = '#7a5c38', STAKE = '#6e5233', POST = '#5f4a36', RAIL = '#8a6a4a';
const PLANK = '#c8bfae', STRAW = '#c9b46a', IRON = '#3a3a3a', STONE = '#8d877c', WATER = '#2f4f6e';
/** The pond round the lantern's foot: how far out from under the lantern it reaches, and how high its rim stands. */
const POND_RADIUS = 1.05, POND_DEPTH = 0.03;
/** How far behind the lantern (west) its post stands, in the pond by its rim, the lantern hung out over the water on an arm. */
const ARM = 0.95;

/**
 * A variant: the three pens as the lantern sees them (two nearly in line, `near` and `far`, and one `lone`), and for the
 * solution where the hurdle that shades the two stands and where the one before the lone pen does.
 */
interface Yard { near: Sighting; far: Sighting; lone: Sighting; shadesTwo: Sighting; shadesOne: Sighting }
const VARIANTS: readonly Yard[] = [
  { near: { distance: 4.8, bearing: -30 }, far: { distance: 7, bearing: -15 }, lone: { distance: 2.6, bearing: 89 }, shadesTwo: { distance: 1.9, bearing: -22.5 }, shadesOne: { distance: 1.6, bearing: 89 } },
  { near: { distance: 4.8, bearing: 45 }, far: { distance: 7, bearing: 30 }, lone: { distance: 8.4, bearing: -13 }, shadesTwo: { distance: 1.9, bearing: 37.5 }, shadesOne: { distance: 5, bearing: -13 } },
  { near: { distance: 4.8, bearing: 0 }, far: { distance: 8, bearing: 15 }, lone: { distance: 3.1, bearing: 74 }, shadesTwo: { distance: 1.9, bearing: 7.5 }, shadesOne: { distance: 2, bearing: 74 } },
];

/** A hurdle's parts, in its own frame: its face square to local z, its feet on y = 0. */
const hurdleParts = (): PartDef[] => [
  part.box([HURDLE_WIDTH - 0.08, HURDLE_TOP - 0.08, 0.035], { at: [0, 0.08 + (HURDLE_TOP - 0.08) / 2, 0] }),
  ...[-1, 1].flatMap((side) => [
    part.box([0.04, HURDLE_TOP, 0.04], { at: [side * (HURDLE_WIDTH / 2 - 0.02), HURDLE_TOP / 2, 0], color: STAKE }),
    part.box([0.06, 0.05, FOOT], { at: [side * (HURDLE_WIDTH / 2 - 0.03), 0.025, 0], color: STAKE }),
  ]),
  // The weave, drawn only: darker withies across both faces.
  ...[0.16, 0.3, 0.44, 0.58, 0.72, 0.86, 1.0].map((height) => part.box([HURDLE_WIDTH - 0.09, 0.03, 0.04], { at: [0, height, 0], color: WATTLE_DARK, visualOnly: true, unlined: true })),
];

export default defineRoom<Yard>({
  id: 'watchtower',
  number: 290,
  title: 'Watchtower',
  group: 'Light and mirrors',
  abilities: ['spatial-cognition'],
  goal: "Shade the sheep painted on the three pens' boards from the lantern's light.",
  notes: 'The hurdles go down only on the bare ground, never on one another nor in the pond, turned as you carry them. One in your hands casts no shadow; set down, it does.',
  palette: 'twilight',
  size: SIZE,
  dressing: { rug: false, plants: false },
  spawn: { at: [4.5, -4.0], look: [-1.5, 0.6, 0.8] },
  variants: VARIANTS,
  solution: (yard): SolutionStep[] => [
    { take: 'hurdle 1' },
    { put: 'hurdle 1', at: groundPoint(yard.shadesTwo), rot: [0, facingLantern(yard.shadesTwo), 0] },
    { take: 'hurdle 2' },
    { put: 'hurdle 2', at: groundPoint(yard.shadesOne), rot: [0, facingLantern(yard.shadesOne), 0] },
  ],
  build(r, yard) {
    // The lantern, hung out over the pond on an arm from a post by its rim: the post, the arm and the lantern's frame are
    // on the lamp's body, which casts no shadow.
    const post = r.body({
      name: 'lantern post', at: [LANTERN[0] - ARM, 0, LANTERN[2]], fixed: true, color: POST,
      parts: [
        part.box([0.11, 1.8, 0.11], { at: [0, 0.9, 0] }),
        part.box([ARM + 0.06, 0.06, 0.06], { at: [ARM / 2 + 0.01, 1.72, 0] }),
        part.box([0.012, 0.25, 0.012], { at: [ARM, 1.57, 0], color: IRON, visualOnly: true }),
        part.box([0.15, 0.04, 0.15], { at: [ARM, 1.43, 0], color: IRON, visualOnly: true }),
        part.box([0.13, 0.03, 0.13], { at: [ARM, 1.185, 0], color: IRON, visualOnly: true }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.012, 0.22, 0.012], { at: [ARM + sideX * 0.06, 1.3, sideZ * 0.06], color: IRON, visualOnly: true }))),
        // The pond under the lantern: water in a rim of stone, flush with the ground and solid, so that nothing is set
        // down within POND_RADIUS of the lantern's foot.
        part.cylinder(POND_RADIUS, POND_DEPTH, { at: [ARM, POND_DEPTH / 2, 0], color: STONE }),
        part.cylinder(POND_RADIUS - 0.07, 0.004, { at: [ARM, POND_DEPTH + 0.002, 0], color: WATER, visualOnly: true, unlined: true }),
      ],
    });
    const lantern = r.lamp({ name: 'lantern', at: LANTERN, body: post });

    // The pens, named by their bearing from the lantern, south to north, so a name says nothing of which two line up.
    const pens = [yard.near, yard.far, yard.lone].sort((first, second) => first.bearing - second.bearing);
    const screens = pens.map((sighting, index) => {
      const [x, , z] = groundPoint(sighting);
      const facingTurn = facingLantern(sighting);
      const pen = r.body({
        name: `pen ${index + 1}`, at: [x, 0, z], rot: [0, facingTurn, 0], fixed: true, color: RAIL,
        parts: [
          // The board's backing: a plank across the pen's front, its face at z = 0.
          part.box([BOARD_SIZE[0] + 0.06, BOARD_SIZE[1] + 0.06, 0.03], { at: [0, BOARD_MIDDLE, -0.015], color: PLANK }),
          ...[-1, 1].flatMap((side) => [
            part.box([0.08, 0.72, 0.08], { at: [side * PEN_WIDTH / 2, 0.36, -0.04], color: POST }),
            part.box([0.08, 0.66, 0.08], { at: [side * PEN_WIDTH / 2, 0.33, -PEN_DEPTH], color: POST }),
            ...RAILS.map((height) => part.box([0.04, 0.06, PEN_DEPTH - 0.08], { at: [side * PEN_WIDTH / 2, height, -PEN_DEPTH / 2 - 0.02] })),
          ]),
          ...RAILS.map((height) => part.box([PEN_WIDTH - 0.08, 0.06, 0.04], { at: [0, height, -PEN_DEPTH] })),
          // Straw on the pen's floor, drawn only.
          part.box([PEN_WIDTH - 0.1, 0.02, PEN_DEPTH - 0.1], { at: [0, 0.01, -PEN_DEPTH / 2 - 0.02], color: STRAW, visualOnly: true, unlined: true }),
        ],
      });
      const towardLantern: Vec3 = [trig.sin(facingTurn * Math.PI / 180), 0, trig.cos(facingTurn * Math.PI / 180)];
      return r.screen({
        name: `board ${index + 1}`, lamp: lantern, body: pen, at: [x + towardLantern[0] * 0.004, BOARD_MIDDLE, z + towardLantern[2] * 0.004],
        facing: towardLantern, size: BOARD_SIZE, shape: SHEEP,
      });
    });

    // The hurdles, standing along the west wall south of the lantern, behind it as it shines. They go down only on the
    // room's own floor (seatsOnly, and there are no seats): never on one another, nor in the pond.
    RACK_Z.forEach((alongWall, index) => {
      r.body({
        name: `hurdle ${index + 1}`, at: [RACK_X, 0, alongWall], rot: [0, 90, 0], mass: 8, color: WATTLE, carry: true, seatsOnly: true,
        friction: 0.8, restitution: 0, parts: hurdleParts(),
      });
    });

    r.goal(...screens.map((screen) => screen.fills({ cover: 0.95, spill: Infinity })));
  },
});
