//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pipe tangle: five glass header tanks along a gantry, each with a tap and a spout under it; ten pipes in three colours
// and two thicknesses that drop from a row of funnels, cross and weave over and under one another, and end in five
// basins on the floor; the green basin and the red basin to be brought to their marks and the other three left dry.
//
// The scene. Each tank holds 10 litres, 10 cm deep in its 40 x 25 cm glass. Under it a tap, a lever standing upright
// on a spindle with a ball on its top, and under that a spout on a pivot, hanging straight down between the two funnels
// on the shelf below, over a drain in the shelf; a click swings it over the right funnel, a right click over the left,
// and a click the other way brings it back over the drain. Each funnel's pipe runs down through the tangle to one
// basin. The basins stand in a row on the floor under the tanks, each 40 x 25 cm inside like a tank, with a dark mark
// painted round its glass 10 cm up: one tank's whole water brings a basin to it, standing as deep as it stood in its
// tank; two tanks' water stands at 20 cm. A tank opened with its spout over the drain pours away and wets nothing.
// Every pipe is in view from where the player starts and from anywhere along the front, and a step to one side shows
// the gap at each crossing. The pipes are orange (#e8893a), blue (#3a78c2) and cream (#efe5cc), each colour on three or
// four pipes, thick (4.8 cm) or thin (3.8 cm).
//
// The crux is reading the tangle: which basin each funnel's pipe ends in, followed by eye from one end to the other
// through its crossings, never guessed from where the funnel and the basin stand nor matched by colour. Read
// backwards: the pipes into the green basin, each followed up to its funnel, say which tanks can fill it and with the
// spout which way; the same for red; then one tank for each, two different tanks, since a tank empties whole into one
// funnel. The trap is the box, "the pipe under a tap goes to the basin under it", tried tank by tank from the nearest,
// opening a tap to see where its water goes: neither the tank over the green basin nor the one over the red feeds it,
// whichever way its spout swings, and every wrong try wets a basin that must stay dry, or pours a tank away, which only
// the reset puts back. Two distractors are in every variant. Each pipe into a target is one of three or four of its
// colour and thickness, ending in other basins, and crosses at least one of them, so matching a basin's mouth to the
// collar of its colour under the shelf leaves three or four funnels, and a follower who slips at a crossing of two
// pipes alike comes up to the wrong one. And one target basin is entered by a second pipe, from the other funnel of the
// tank the other target needs, so the tank that looks right for it is the one the other target needs. Each variant has
// one answer.
//     v0  green basin 2, red basin 5. Red has one pipe, a thick blue from tank 3's right funnel, one of four thick
//         blues; green has two, a thick blue from tank 3's left and a thin cream from tank 5's left, one of three thin
//         creams. Tank 3 must go to red, so green takes tank 5, the tank over red: spout 5 right-clicked, spout 3
//         clicked, taps 5 and 3.
//     v1  green basin 4, red basin 1. Red has one pipe, a thick orange from tank 5's right, one of four thick oranges;
//         green has two, a thin blue from tank 2's right, one of three thin blues, and a thick orange from tank 5's
//         left. Tank 5 must go to red, so green takes tank 2: spouts 2 and 5 clicked, taps 2 and 5.
//     v2  green basin 1, red basin 3. Green has one pipe, a thick cream from tank 4's left, one of four thick creams;
//         red has two, a thick cream from tank 1's left and a thin blue from tank 4's right, one of three thin blues.
//         Tank 4 must go to green, so red takes tank 1, the tank over green: spouts 4 and 1 right-clicked, taps 4
//         and 1.
// The variants differ in how the pipes run, their colours, and which basins are green and red, all seen at a glance;
// the goal, the tanks, taps, spouts, funnels, basins and the count of pipes are the same in all three. The answers'
// shapes differ (one spout each way, both right, both left), as do their tanks (3 and 5, 2 and 5, 1 and 4, one of them
// over a target basin in two), and the answer's two pipes are of one colour and thickness in v2 and of two in v0 and
// v1. Played on another variant, each answer wets a basin that must stay dry. (Answers that share a tank differ in the
// other, as any two pairs of five tanks do: that is another answer, not a near miss of one.) The other funnel of each
// answer's tank sends its water where it must not go.
//
// Choices, and why.
// - A cock of one clicked joint with a stop for each pipe and each pipe's valve keyed to its own stop cannot be
//   built. A valve keyed to a joint (`open` in src/core/water.ts) passes the square root of how far the joint stands
//   from its `shut` toward its `open`, clamped: it is open at every position past `open`, so a pipe keyed to stop 1 is
//   open at stops 2 and 3 too, and a pipe has one valve. And a lever whose stops run shut, 1, 2, 3 stands at each on
//   the way, a click an action and the tank running out while it stands: pipe 3 is reached only through pipes 1 and
//   2. Only a lever whose shut stop is in the middle reaches two pipes, each with one click.
// - So the cock is two parts: the tap, which only opens, and the spout, which chooses a funnel and is swung dry. The
//   spout hangs over the drain, between its funnels, and swings to either with one click: every answer swings both
//   spouts, each its own way.
// - Each cock sends its tank's water down one of two pipes, or none: ten pipes. With
//   fifteen the panel would not stay readable.
// - No tap may be timed: a tank empties whole once opened. The tap's lever is top-heavy (0.4 kg, its centre of mass
//   9.4 cm up): clicked, it topples onto its rest, and its motor, 0.1 N.m at most against the 0.37 N.m its weight pulls
//   with lying down, cannot lift it back. The tap passes nothing till the lever is 20 degrees over (the valve's
//   `shut`); a click back shuts it only within 4 steps of the first click (2.9 degrees over), and from 5 steps (4.5
//   degrees) the lever's way carries it over against its motor and it falls whole (it is the lever's momentum, not the
//   16 degrees at which the motor's torque matches its weight, that sets the limit). It falls in 0.35 s and the tank
//   runs out whole in 4.4 s, the room at rest in 4.6. A left click on a fallen tap is refused at its end, and a right
//   click lifts nothing.
// - The engine draws every pipe in one copper. The room draws each funnel's pipe itself, as visual-only tubes in its
//   colour round the engine's pipe on the same path (the copper, 2.8 cm in radius at bore 1.6 cm, hidden inside;
//   collars under the shelf and at the mouth hide its flanges). The downpipes and spout arms stay copper. A few
//   colours: three, and two thicknesses, each style on up to four pipes.
//
// How it is built. Each tank's pipe runs from a port in its floor (so it drains to nothing) through the spout's pivot
// to the nozzle on the spout's body, so the water falls from wherever the spout hangs: into a funnel below, or onto the
// shelf at its drain (a dark slot, drawn only), where it is lost. The spout's hinge has three stops, 35 degrees left,
// straight down (where it starts) and 35 degrees right. The funnels are tanks 10 x 10 x 7 cm on a steel shelf, which
// also takes what falls between them while a spout swings mid-pour. A funnel's pipe leaves its floor, bore 1.6 cm (2.6
// l/s under 1.5 m, more than the tap's 2.3, so a funnel stands only 8 mm deep), and ends 3 cm over its basin's rim,
// pouring in. The tap's lever has its origin at its ball, and fallen its ball stands 18 cm from where it stood. The
// solution swings both spouts and then opens both taps.
// The pipes lie in three depths 13 cm apart, each pipe's depth at each bend chosen with the bends. As built, at every
// crossing the pipes' surfaces are 3.4 cm apart in depth or more, the crossing is at 40 degrees or more (40.1 at the
// least, and 52.6 where two pipes of one style cross), 16.9 cm or more from any bend and 15.3 cm from any other
// crossing; pipes that do not cross keep 4.5 cm clear of each other (11 cm for two of one style), but for two into one
// basin, side by side at its mouth, and none climbs. The layouts come from a search over those rules (22, 21 and 22
// crossings, 7, 7 and 6 of them between pipes of one style), each pipe's first bend under the shelf free in height,
// after the styles were chosen: each pipe into a target one of three or four of its style ending in other basins, which
// it swaps order with along the shelf and the floor (so crosses, every pipe running down) for at least one, every pipe
// of the group crossing another of it, and no rule of order (each group's funnels along the shelf matched to its
// mouths along the floor kept, reversed, or turned one place either way) naming the answer. A bend moved must
// keep them. The marks are judged within 1.5 cm (1.5 l), a dry basin under 50 ml.
//
// A tank's 10 litres arrive whole: the basin stands at 0.1400 m, the mark, and stays. A spout takes about 1.4 s to
// come within a degree of its funnel and a tank 4.6 s to run out. Of every setting of the five
// tanks on every variant, each shut, swung left, swung right or over the drain and opened (1024, the 243 without the
// drain among them), only the variant's own answer opens it, with any other tank shut or poured away (in v2 with tank 5
// too, opened after the answer had already met the goal; opened first, it wets a dry basin).
//
// The hints:
// - The hints see water: a room's standing keeps the water in each tank, and a tank run out where the solution has it
//   full is a thing only the reset puts right, said once the water has stopped running ("Wait while the water runs"
//   till then). Every wrong first action of each variant (each spout either way, each tap) solves by the hints.
// Also known:
// - The room has no near-matching pair of colours: its three colours are well apart, and pipes of one style are alike
//   by design.
// - A tank split between its funnels mid-pour (two quick clicks, through the drain) loses 0.14 to 0.56 L on the shelf
//   and cannot bring two marks up; split at 4 s it leaves 42 mL in the second basin, which counts as dry. A tank opened
//   over the drain and swung over a funnel loses about 0.2 L in the first 10 steps and 1.1 L in 30 (half a second), so
//   a person quick enough still brings a basin to its mark; it still goes where the pipe goes.
// - A tap clicked back within 4 steps shuts with nothing run, and from 5 steps falls whole (above).
//
// Every pipe can be
// followed by eye from the spawn and close up, the dark outlines showing which is in front, even where three thick
// orange pipes cross in v1; the crossings nearest a bend (0.4 to 1 pipe-width off) are all between two colours, and
// two alike pipes cross 1.9 widths or more from one. There is no rule in the depth layers, the over and under counts,
// the pipes' lengths (each has four bends), the collars or the drains. Every wrong start of one action, or a spout
// then a tap (195), solves by the hints in at most 9 more. Also known, and left:
// - A tap opened over the drain and swung within half a second still brings a basin to its mark (8.9 L).
// - Green's tank is green's basin plus three, round the five, in all three variants; red's is not, and the pattern is
//   of use only to one who already knows the answers.
//
// With the goal's words hidden, the green and the red basins stand out, but the same mark on all five would read as
// fill them all, and "leave the others dry" would be only in the words: a trial pour, the natural first move, wets a
// plain basin and breaks the goal. So only the green and the red basins have a mark, painted in the goal's colour at
// the same 10 cm, and the three plain ones have none, so water in them reads as wrong. Which basins are green and red
// is already in view, so the marks give nothing away. A plain basin wetted by a trial pour, both marks then met and
// the room shut, would still give no sign why; so each plain basin has a signal lamp
// on a plate on the front of its frame, green while it is dry and red once water has run into it (50 mL counts as dry).
// The lamps are on the plain basins, which every variant already shows, and name no tank, spout or funnel.

import { defineRoom, part, type Builder, type TankRef } from '../core/builder.ts';
import { add, deg, length, scale, sub, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

/** A funnel: its tank, 0 to 4 from the left, and its side, 0 left of the spout (a right click) or 1 right (a click). */
type Funnel = [number, 0 | 1];
/** A pipe from a funnel to a basin. */
interface Run { from: Funnel; to: number; colour: Hue; thick: boolean; via: Vec3[] }
/** A version of the room: which basins are green and red, the funnels that fill each in its answer, the pipes. */
interface Tangle { green: number; red: number; feeds: { green: Funnel; red: Funnel }; runs: Run[] }
type Hue = 'orange' | 'blue' | 'cream';

/** The pipes' three colours, each on three or four pipes, thick and thin. */
const COLOURS: Record<Hue, string> = { orange: '#e8893a', blue: '#3a78c2', cream: '#efe5cc' };

// The three tangles. Each run's `via` is its bends: under the shelf, two in the tangle, over its basin; each with its
// depth, the plane's or 13 cm before or behind it.
const TANGLES: readonly Tangle[] = [
  // v0: 22 crossings.
  {
    green: 1, red: 4, feeds: { green: [4, 0], red: [2, 1] }, runs: [
      { from: [0, 0], to: 3, colour: 'orange', thick: true, via: [[-2.503, 1.73, -2.13], [-2.398, 1.589, -2], [-0.088, 1.45, -2], [1.06, 0.6, -2.13]] },
      { from: [0, 1], to: 2, colour: 'blue', thick: true, via: [[-2.297, 1.739, -1.87], [-2.154, 1.403, -1.87], [-1.001, 1.363, -2], [-0.1, 0.6, -2.13]] },
      { from: [1, 0], to: 0, colour: 'orange', thick: true, via: [[-1.303, 1.74, -2.13], [-1.448, 1.099, -2.13], [-2.378, 0.898, -2.13], [-2.5, 0.6, -1.87]] },
      { from: [1, 1], to: 3, colour: 'cream', thick: false, via: [[-1.097, 1.74, -1.87], [-0.002, 1.573, -2.13], [1.163, 0.72, -2], [1.2, 0.6, -2]] },
      { from: [2, 0], to: 1, colour: 'blue', thick: true, via: [[-0.103, 1.738, -1.87], [-0.464, 1.283, -1.87], [-1.1, 1.112, -1.87], [-1.3, 0.6, -1.87]] },
      { from: [2, 1], to: 4, colour: 'blue', thick: true, via: [[0.103, 1.661, -2], [0.309, 1.6, -2.13], [1.189, 0.916, -2.13], [2.4, 0.6, -2.13]] },
      { from: [3, 0], to: 3, colour: 'orange', thick: false, via: [[1.097, 1.736, -2], [1.112, 1.232, -2.13], [1.424, 1.044, -2], [1.34, 0.6, -1.87]] },
      { from: [3, 1], to: 0, colour: 'blue', thick: true, via: [[1.303, 1.634, -1.87], [-0.224, 1.093, -1.87], [-1.835, 0.72, -2.13], [-2.3, 0.6, -1.87]] },
      { from: [4, 0], to: 1, colour: 'cream', thick: false, via: [[2.297, 1.733, -1.87], [1.281, 1.468, -1.87], [-0.748, 0.72, -1.87], [-1.1, 0.6, -2.13]] },
      { from: [4, 1], to: 2, colour: 'cream', thick: false, via: [[2.503, 1.627, -2], [2.445, 1.324, -2], [1.529, 1.247, -1.87], [0.1, 0.6, -1.87]] },
    ],
  },
  // v1: 21 crossings.
  {
    green: 3, red: 0, feeds: { green: [1, 1], red: [4, 1] }, runs: [
      { from: [0, 0], to: 4, colour: 'blue', thick: false, via: [[-2.503, 1.607, -1.87], [-2, 0.9, -1.87], [1.616, 0.875, -1.87], [2.26, 0.6, -2]] },
      { from: [0, 1], to: 1, colour: 'blue', thick: false, via: [[-2.297, 1.668, -2], [-2.03, 1.441, -2], [-1.446, 1.258, -2.13], [-1.3, 0.6, -2.13]] },
      { from: [1, 0], to: 2, colour: 'orange', thick: true, via: [[-1.303, 1.654, -2.13], [-0.592, 1.454, -1.87], [-0.221, 1.299, -2.13], [-0.1, 0.6, -2]] },
      { from: [1, 1], to: 3, colour: 'blue', thick: false, via: [[-1.097, 1.74, -1.87], [0.462, 1.435, -1.87], [0.883, 1.243, -2.13], [1.1, 0.6, -2]] },
      { from: [2, 0], to: 1, colour: 'cream', thick: false, via: [[-0.103, 1.731, -2.13], [-0.519, 1.228, -2.13], [-0.798, 0.72, -2], [-1.1, 0.6, -1.87]] },
      { from: [2, 1], to: 4, colour: 'cream', thick: false, via: [[0.103, 1.74, -1.87], [2.478, 1.015, -2.13], [2.48, 0.87, -1.87], [2.4, 0.6, -2]] },
      { from: [3, 0], to: 2, colour: 'cream', thick: false, via: [[1.097, 1.731, -2.13], [0.532, 1.217, -2.13], [0.211, 0.737, -2], [0.1, 0.6, -1.87]] },
      { from: [3, 1], to: 4, colour: 'orange', thick: true, via: [[1.303, 1.603, -2.13], [2.638, 1.156, -2.13], [2.749, 0.732, -2.13], [2.54, 0.6, -1.87]] },
      { from: [4, 0], to: 3, colour: 'orange', thick: true, via: [[2.297, 1.74, -2.13], [2.297, 0.9, -1.87], [2.075, 0.836, -2.13], [1.3, 0.6, -2.13]] },
      { from: [4, 1], to: 0, colour: 'orange', thick: true, via: [[2.503, 1.616, -1.87], [1.793, 1.073, -1.87], [-2.281, 1.039, -2], [-2.4, 0.6, -2.13]] },
    ],
  },
  // v2: 22 crossings.
  {
    green: 0, red: 2, feeds: { green: [3, 0], red: [0, 0] }, runs: [
      { from: [0, 0], to: 2, colour: 'cream', thick: true, via: [[-2.503, 1.729, -2.13], [-2.407, 1.481, -2], [-0.602, 1.152, -2.13], [-0.1, 0.6, -2.13]] },
      { from: [0, 1], to: 3, colour: 'blue', thick: false, via: [[-2.297, 1.674, -2], [-1.917, 1.557, -2], [-0.101, 1.189, -2.13], [1.06, 0.6, -2.13]] },
      { from: [1, 0], to: 1, colour: 'orange', thick: true, via: [[-1.303, 1.657, -1.87], [-1.263, 1.091, -1.87], [-1.371, 1.035, -2.13], [-1.3, 0.6, -1.87]] },
      { from: [1, 1], to: 4, colour: 'blue', thick: false, via: [[-1.097, 1.726, -1.87], [-0.427, 1.548, -2], [0.893, 0.963, -2.13], [2.3, 0.6, -2]] },
      { from: [2, 0], to: 4, colour: 'cream', thick: true, via: [[-0.103, 1.675, -2.13], [1.125, 1.181, -2.13], [2.367, 1.079, -2], [2.5, 0.6, -1.87]] },
      { from: [2, 1], to: 3, colour: 'orange', thick: false, via: [[0.103, 1.74, -1.87], [0.186, 1.41, -2.13], [1.023, 1.074, -2], [1.2, 0.6, -2]] },
      { from: [3, 0], to: 0, colour: 'cream', thick: true, via: [[1.097, 1.74, -2], [-0.06, 1.004, -1.87], [-1.919, 0.754, -1.87], [-2.4, 0.6, -1.87]] },
      { from: [3, 1], to: 2, colour: 'blue', thick: false, via: [[1.303, 1.734, -1.87], [1.135, 1.379, -1.87], [0.209, 0.727, -1.87], [0.1, 0.6, -1.87]] },
      { from: [4, 0], to: 1, colour: 'orange', thick: false, via: [[2.297, 1.74, -2], [1.015, 1.52, -2], [0.111, 0.913, -1.87], [-1.1, 0.6, -2.13]] },
      { from: [4, 1], to: 3, colour: 'cream', thick: true, via: [[2.503, 1.653, -2], [1.88, 1.416, -2], [1.7, 0.908, -1.87], [1.34, 0.6, -2]] },
    ],
  },
];

const PLANE_Z = -2.0; // the plane the tanks, funnels, pipes and basins stand in
const GLASS = 0.02;
const COLUMN = 1.2; // between tanks, and between basins
const columnX = ({ index }: { index: number }) => (index - 2) * COLUMN;

// The gantry and the five header tanks on it: 40 x 25 cm inside, each holding 10 litres, 10 cm deep.
const RAIL_TOP = 2.46;
const RAIL_Z = 0.12;
const TANK: Vec3 = [0.4, 0.16, 0.25];
const TANK_FLOOR = RAIL_TOP + GLASS;
const LITRES = 10;
// The tap under each: a weighted lever on a spindle, standing up when shut; tipped over, it lies on its rest, open.
const TAP_Y = 2.26;
const TAP_Z = PLANE_Z + 0.05;
const LEVER = 0.13;
const TAP_BORE = 0.02;
// The tap passes nothing till its lever is this far over (degrees); a lever clicked back from more than 4.5 falls.
const TAP_SHUT = 20;
const TAP_OPEN = 85;
// The spout under it, on a pivot, hanging straight down between the two funnels below, over the shelf's drain.
const PIVOT_Y = 2.12;
const ARM = 0.18;
const SWING = 35; // degrees either side of straight down, to a funnel
const TIP_X = ARM * trig.sin(deg(SWING));
// The funnels on their shelf, and the pipes from them.
const FUNNEL: Vec3 = [0.1, 0.07, 0.1];
const FUNNEL_WALL = 0.01;
const FUNNEL_FLOOR = 1.86;
const SHELF_TOP = FUNNEL_FLOOR - FUNNEL_WALL;
const SHELF_THICKNESS = 0.02;
const PIPE_BORE = 0.016;
const THICK = 0.048, THIN = 0.038;
// The engine draws each pipe in copper, 1.2 cm wider than its bore, with flanges at its ends 1.7 times that: these
// collars, under the shelf and at the mouth over the basin, hide the flanges.
const COLLAR = 0.056;
// The basins on the floor: the same 40 x 25 cm inside as a tank, so a tank's water stands as deep in one, at the mark.
const BASIN: Vec3 = [0.4, 0.26, 0.25];
const BASIN_FLOOR = 0.04;
const MARK = BASIN_FLOOR + LITRES / 1000 / (BASIN[0] * BASIN[2]);
const WITHIN = 0.015;
const MOUTH_Y = BASIN_FLOOR + BASIN[1] + 0.03;
const DRY = 0.05; // litres
// The signal on each plain basin, green while it is dry: a lamp in a bezel on a plate on the front of its frame, above
// where one tank's water stands.
const BASIN_FRONT = BASIN[2] / 2 + GLASS + 0.002; // the front of a basin's frame, from its middle
const LAMP = 0.034, LAMP_BEZEL = 0.042;
const LAMP_PLATE: Vec3 = [0.12, 0.1, 0.01];
const LAMP_Y = BASIN_FLOOR + BASIN[1] - 0.05;

const STEEL = '#4a4f57', IRON = '#3b4047', GANTRY = '#6f7d88', TANK_TRIM = '#7d8a93', DRAIN = '#1b1f24';
const GREEN = '#3e9d55', RED = '#d0402e', PLAIN = '#b7c1c7';

/** A floor and four walls round an inner box `inner` centred at `centre` (world), as parts of a body at `bodyAt`. */
function boxWalls({ inner, centre, bodyAt, thickness = GLASS, floorColour, sideColour, clear = true }: {
  inner: Vec3; centre: Vec3; bodyAt: Vec3; thickness?: number; floorColour?: string; sideColour?: string; clear?: boolean;
}): PartDef[] {
  const offset = sub(centre, bodyAt);
  const [width, height, depth] = inner;
  const side = { clear, color: sideColour };
  return [
    part.box([width + 2 * thickness, thickness, depth + 2 * thickness], { at: [offset[0], offset[1] - height / 2 - thickness / 2, offset[2]], color: floorColour }),
    part.box([thickness, height, depth + 2 * thickness], { ...side, at: [offset[0] - (width + thickness) / 2, offset[1], offset[2]] }),
    part.box([thickness, height, depth + 2 * thickness], { ...side, at: [offset[0] + (width + thickness) / 2, offset[1], offset[2]] }),
    part.box([width, height, thickness], { ...side, at: [offset[0], offset[1], offset[2] - (depth + thickness) / 2] }),
    part.box([width, height, thickness], { ...side, at: [offset[0], offset[1], offset[2] + (depth + thickness) / 2] }),
  ];
}

/** Corner posts and a top rim round a glass box `inner` centred at the body's origin, so it reads as a box. */
function cornerFrame({ inner, colour, thickness = 0.022 }: { inner: Vec3; colour: string; thickness?: number }): PartDef[] {
  const [width, height, depth] = inner;
  const postX = width / 2 + GLASS - thickness / 2 + 0.002, postZ = depth / 2 + GLASS - thickness / 2 + 0.002;
  const rimY = height / 2 - thickness / 2 + 0.002;
  const drawn = { color: colour, visualOnly: true };
  const parts: PartDef[] = [];
  for (const sideX of [-1, 1]) for (const sideZ of [-1, 1]) {
    parts.push(part.box([thickness, height + GLASS, thickness], { ...drawn, at: [sideX * postX, -GLASS / 2, sideZ * postZ] }));
  }
  for (const sideZ of [-1, 1]) parts.push(part.box([width + 2 * GLASS + 0.004, thickness, thickness], { ...drawn, at: [0, rimY, sideZ * postZ] }));
  for (const sideX of [-1, 1]) parts.push(part.box([thickness, thickness, depth + 2 * GLASS + 0.004], { ...drawn, at: [sideX * postX, rimY, 0] }));
  return parts;
}

/** A band painted round the outside of a glass box `inner` centred at the body's origin, at `height` (body). */
function paintedBand({ inner, height, depth, colour, proud = 0.002 }: { inner: Vec3; height: number; depth: number; colour: string; proud?: number }): PartDef[] {
  const outerWidth = inner[0] + 2 * GLASS + 2 * proud, outerDepth = inner[2] + 2 * GLASS + 2 * proud;
  const paint = { color: colour, visualOnly: true, unlined: true };
  return [
    part.box([outerWidth, depth, proud], { ...paint, at: [0, height, outerDepth / 2 - proud / 2] }),
    part.box([outerWidth, depth, proud], { ...paint, at: [0, height, -outerDepth / 2 + proud / 2] }),
    part.box([proud, depth, outerDepth], { ...paint, at: [outerWidth / 2 - proud / 2, height, 0] }),
    part.box([proud, depth, outerDepth], { ...paint, at: [-outerWidth / 2 + proud / 2, height, 0] }),
  ];
}

/** A straight length of pipe from `from` to `to` (world, on a body at the origin), drawn only. */
function tube({ from, to, radius, colour }: { from: Vec3; to: Vec3; radius: number; colour: string }): PartDef {
  const along = sub(to, from);
  const direction = scale(along, 1 / length(along));
  // Turned so the cylinder's own Y runs along it: about Z first, then about X.
  const rot: Vec3 = [(trig.atan2(direction[2], direction[1]) * 180) / Math.PI, 0, (trig.asin(-direction[0]) * 180) / Math.PI];
  return part.cylinder(radius, length(along), { at: scale(add(from, to), 0.5), rot, color: colour, visualOnly: true });
}

/** Where a tank's funnel stands, left (0) or right (1) of the tank's middle, under the spout hanging that way. */
const funnelX = ({ tankIndex, side }: { tankIndex: number; side: 0 | 1 }) => columnX({ index: tankIndex }) + (side ? TIP_X : -TIP_X);

export default defineRoom({
  id: 'pipe-tangle',
  number: 258,
  title: 'Pipe tangle',
  group: 'Water',
  abilities: ['spatial-cognition'],
  goal: 'Bring the water in the green basin and the red basin to their marks and leave the others dry.',
  notes: 'Each header tank holds just what brings one basin to its mark. A tap\'s weighted lever, tipped over, stays down ' +
    'and the tap stays open till the tank is empty; it is not lifted again till the reset. The spout under it hangs ' +
    'between two funnels, over a drain, and a click swings it over one or the other, as a push where you click it would. Each ' +
    'funnel\'s pipe runs to one basin.',
  palette: 'harbour',
  size: [7.2, 3.3, 5.6],
  spawn: { at: [0, 1.4], look: [0, 1.25, PLANE_Z] },
  // A tank takes under five seconds to run out, its funnel a moment more, a spout a second and a half to settle.
  variants: TANGLES,
  // Both spouts swung first, then both taps, green's first.
  solution: ({ feeds }: Tangle): SolutionStep[] => [
    ...[feeds.green, feeds.red].map(([tankIndex, side]): SolutionStep => ({ click: `spout ${tankIndex + 1}`, times: side ? 1 : -1 })),
    ...[feeds.green, feeds.red].map(([tankIndex]): SolutionStep => ({ click: `tap ${tankIndex + 1}`, times: 1 })),
  ],
  build(builder: Builder, { green, red, runs }: Tangle) {
    // The gantry: two rails the tanks stand on, on a pair of posts at each end.
    builder.body({
      name: 'gantry', at: [0, RAIL_TOP, PLANE_Z], fixed: true, color: GANTRY,
      parts: [
        ...[-1, 1].map((sideZ) => part.box([6.5, 0.03, 0.05], { at: [0, -0.015, sideZ * RAIL_Z] })),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) =>
          part.box([0.07, RAIL_TOP, 0.07], { at: [sideX * 3.25, -RAIL_TOP / 2 - 0.03, sideZ * RAIL_Z] }))),
        ...[-1, 1].map((sideX) => part.box([0.07, 0.05, 2 * RAIL_Z + 0.07], { at: [sideX * 3.25, -0.055, 0] })),
      ],
    });

    // The shelf the funnels stand on, which takes what a spout pours over its drain or while it swings past it.
    const shelfParts: PartDef[] = [part.box([6.0, SHELF_THICKNESS, 0.2], { at: [0, SHELF_TOP - SHELF_THICKNESS / 2, PLANE_Z], color: STEEL })];
    const funnels: TankRef[][] = [];
    for (let tankIndex = 0; tankIndex < 5; tankIndex++) {
      const name = `${tankIndex + 1}`;
      const middleX = columnX({ index: tankIndex });
      // The header tank: glass walls on a steel floor, and its trim.
      const tankAt: Vec3 = [middleX, TANK_FLOOR + TANK[1] / 2, PLANE_Z];
      builder.body({
        name: `tank ${name}`, at: tankAt, fixed: true,
        parts: [
          ...boxWalls({ inner: TANK, centre: tankAt, bodyAt: tankAt, floorColour: TANK_TRIM }),
          ...cornerFrame({ inner: TANK, colour: TANK_TRIM }),
        ],
      });
      const tank = builder.tank({ name: `tank ${name}`, at: tankAt, size: TANK, water: LITRES });

      // The tap: its body round the downpipe, a stem out to the spindle, and the rest its lever falls onto.
      builder.body({
        name: `tap ${name} body`, at: [middleX, TAP_Y, PLANE_Z], fixed: true, color: IRON,
        parts: [
          part.cylinder(0.042, 0.07, { visualOnly: true }),
          part.cylinder(0.012, 0.04, { at: [0, 0, 0.03], rot: [90, 0, 0], visualOnly: true }),
          part.box([0.02, 0.02, 0.03], { at: [-0.06, -0.02, TAP_Z - PLANE_Z] }),
        ],
      });
      // The lever: a hub, an arm and a ball, standing up. Its motor topples it, but is too weak to lift it back. Its
      // origin is the ball's centre (see the header).
      const leverAt: Vec3 = [middleX, TAP_Y + LEVER, TAP_Z];
      const lever = builder.body({
        name: `tap ${name}`, at: leverAt, mass: 0.4, role: 'worked',
        parts: [
          part.cylinder(0.02, 0.02, { at: [0, -LEVER, 0], rot: [90, 0, 0] }),
          part.box([0.018, LEVER, 0.014], { at: [0, -LEVER / 2, 0] }),
          part.ball(0.028),
        ],
      });
      const tap = builder.hinge(builder.room, lever, {
        at: [middleX, TAP_Y, TAP_Z], axis: [0, 0, 1], stops: [0, deg(90)], stiffness: 40, damping: 3, maxForce: 0.1,
        handle: { name: `tap ${name}`, at: [0, -LEVER, 0.012], normal: [0, 0, 1], along: [0, 1, 0], look: 'crank' },
      });

      // The spout: a hub on the pivot and the arm the downpipe runs down to its nozzle, hanging straight down over the
      // drain; a click swings it right, over the right funnel, a right click left.
      const pivot: Vec3 = [middleX, PIVOT_Y, PLANE_Z];
      const spout = builder.body({
        name: `spout ${name}`, at: pivot, mass: 0.4, role: 'worked',
        parts: [
          part.cylinder(0.034, 0.06, { rot: [90, 0, 0], color: IRON }),
          part.box([0.02, ARM, 0.02], { at: [0, -ARM / 2, 0] }),
        ],
      });
      builder.hinge(builder.room, spout, {
        at: pivot, axis: [0, 0, 1], stops: [-deg(SWING), 0, deg(SWING)], start: 1, stiffness: 300, damping: 60, maxForce: 20,
        handle: { name: `spout ${name}`, at: [0, 0, 0.035], normal: [0, 0, 1], along: [0, -1, 0], look: 'crank' },
      });
      builder.pipe({
        name: `downpipe ${name}`, from: [tank, [middleX, TANK_FLOOR, PLANE_Z]], spout: [spout, [middleX, PIVOT_Y - ARM, PLANE_Z]],
        via: [pivot], bore: TAP_BORE, valve: { joint: tap, shut: deg(TAP_SHUT), open: deg(TAP_OPEN) },
      });
      // The drain in the shelf under it, where a spout hanging straight down pours: the water is lost.
      shelfParts.push(part.box([0.05, 0.004, 0.12], { at: [middleX, SHELF_TOP + 0.002, PLANE_Z], color: DRAIN, visualOnly: true, unlined: true }));

      // Its two funnels, one under each place the spout swings to.
      funnels.push(([0, 1] as const).map((side) => {
        const funnelAt: Vec3 = [funnelX({ tankIndex, side }), FUNNEL_FLOOR + FUNNEL[1] / 2, PLANE_Z];
        shelfParts.push(...boxWalls({
          inner: FUNNEL, centre: funnelAt, bodyAt: [0, 0, 0], thickness: FUNNEL_WALL, floorColour: STEEL, sideColour: STEEL, clear: false,
        }));
        return builder.tank({ name: `funnel ${2 * tankIndex + side + 1}`, at: funnelAt, size: FUNNEL });
      }));
    }
    builder.body({ name: 'funnels', at: [0, 0, 0], fixed: true, color: STEEL, parts: shelfParts });

    // The basins, each with its mark, the green and the red among them.
    const basins = [0, 1, 2, 3, 4].map((basinIndex) => {
      const colour = basinIndex === green ? GREEN : basinIndex === red ? RED : PLAIN;
      const basinAt: Vec3 = [columnX({ index: basinIndex }), BASIN_FLOOR + BASIN[1] / 2, PLANE_Z];
      const plinth = BASIN_FLOOR - GLASS;
      builder.body({
        name: `basin ${basinIndex + 1}`, at: basinAt, fixed: true,
        parts: [
          ...boxWalls({ inner: BASIN, centre: basinAt, bodyAt: basinAt, floorColour: colour }),
          part.box([BASIN[0] + 2 * GLASS + 0.04, plinth, BASIN[2] + 2 * GLASS + 0.04], { at: [0, -BASIN[1] / 2 - GLASS - plinth / 2, 0], color: colour }),
          ...cornerFrame({ inner: BASIN, colour, thickness: 0.03 }),
          // The mark, in the goal's colour, only on the green and the red: the plain basins have none to fill to.
          ...(colour === PLAIN ? [] : paintedBand({ inner: BASIN, height: MARK - basinAt[1], depth: 0.012, colour: 'goal' })),
          // The plain basins' signal plate and bezel (see the goal).
          ...(colour === PLAIN ? [
            part.box(LAMP_PLATE, { at: [0, LAMP_Y - basinAt[1], BASIN_FRONT + LAMP_PLATE[2] / 2], color: IRON, visualOnly: true }),
            part.cylinder(LAMP_BEZEL, 0.012, { at: [0, LAMP_Y - basinAt[1], BASIN_FRONT + LAMP_PLATE[2] + 0.006], rot: [90, 0, 0], color: IRON, visualOnly: true }),
          ] : []),
        ],
      });
      return builder.tank({ name: `basin ${basinIndex + 1}`, at: basinAt, size: BASIN });
    });

    // The pipes, each from its funnel's floor down through its bends to its basin, drawn in its colour round the
    // engine's own pipe on the same path.
    const pipeParts: PartDef[] = [];
    for (const run of runs) {
      const [tankIndex, side] = run.from;
      const port: Vec3 = [funnelX({ tankIndex, side }), FUNNEL_FLOOR, PLANE_Z];
      const mouth: Vec3 = [run.via[run.via.length - 1][0], MOUTH_Y, PLANE_Z];
      const path: Vec3[] = [port, ...run.via, mouth];
      const radius = run.thick ? THICK : THIN;
      const colour = COLOURS[run.colour];
      for (let index = 0; index + 1 < path.length; index++) pipeParts.push(tube({ from: path[index], to: path[index + 1], radius, colour }));
      for (const bend of run.via) pipeParts.push(part.ball(radius, { at: bend, color: colour, visualOnly: true }));
      // A collar where it leaves the shelf, on its own line there, and one at its mouth.
      const collarY = SHELF_TOP - SHELF_THICKNESS - 0.015;
      const share = (FUNNEL_FLOOR - collarY) / (FUNNEL_FLOOR - run.via[0][1]);
      pipeParts.push(part.cylinder(COLLAR, 0.03, { at: add(port, scale(sub(run.via[0], port), share)), color: colour, visualOnly: true }));
      pipeParts.push(part.cylinder(COLLAR, 0.04, { at: [mouth[0], MOUTH_Y + 0.015, PLANE_Z], color: colour, visualOnly: true }));
      builder.pipe({
        name: `pipe ${2 * tankIndex + side + 1}`, from: [funnels[tankIndex][side], port], to: [basins[run.to], mouth], via: run.via, bore: PIPE_BORE,
      });
    }
    builder.body({ name: 'pipework', at: [0, 0, 0], fixed: true, parts: pipeParts });

    // Green and red at their marks, the others dry.
    const plain = [0, 1, 2, 3, 4].filter((basinIndex) => basinIndex !== green && basinIndex !== red);
    const dry: Check[] = plain.map((basinIndex) => basins[basinIndex].holds(0, DRY));
    builder.goal(basins[green].surface(MARK - WITHIN, MARK + WITHIN), basins[red].surface(MARK - WITHIN, MARK + WITHIN), ...dry);
    // Each plain basin's signal, in the bezel on its front: green while it is dry, red once water has run into it.
    plain.forEach((basinIndex, plainIndex) => builder.indicator({
      name: `basin ${basinIndex + 1} dry`, at: [columnX({ index: basinIndex }), LAMP_Y, PLANE_Z + BASIN_FRONT + LAMP_PLATE[2] + 0.015],
      facing: [0, 0, 1], radius: LAMP, shows: dry[plainIndex], look: 'signal',
    }));
  },
});
