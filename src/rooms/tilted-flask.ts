//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tilted flask: three glass vessels on a bench in a sunroom, a wide jar, a tall bottle and a flat flask, each in a
// wooden cradle that tips it on a hinge, each holding some water, each with a short red mark painted on its front glass.
// Tilt the three until the water in each stands at its mark, without spilling any.
//
// The scene. A bench 86 cm high along the back of the room; on it, 80 cm apart, the jar (left), the bottle (middle) and
// the flat flask (right). Each cradle turns on a post behind it, about a level axis running front to back through the
// middle of its hollow, 10 degrees a click either way, from upright (where it starts) to lying on either side (90).
// A grip along the front of each cradle's base works it: a left click tips its top to the left (its right side up), a
// right click to the right. Inside, the jar is 30 cm wide, 18 tall and 22 deep (11.9 L), the bottle 15 x 36 x 12
// (6.5 L) and the flat flask 26 x 26 x 8 (5.4 L): open glass boxes, 6 mm glass, a white board on the cradle behind
// each so the water and the mark read against it. The mark is a red bar 2.4 x 0.6 cm on the outside of the front
// glass, 1.5 to 3 cm in from a side wall, level in the vessel's own frame, and the same bar on the back glass behind it,
// against the board.
//
// The crux is the water-level task. The surface stays level however the vessel tips; in the vessel's own frame it
// swings about the middle of the hollow (while it covers the floor and is clear of the mouth), so the water climbs the
// low wall and falls down the high one, each by its distance from the middle times the tangent of the tilt. A mark
// above the upright level is met by tipping its side down, by a tilt set by how high it stands and how far out; a mark
// below it by tipping its side up. A mark at one point on the glass meets a level surface at one tilt only, so the
// mark is a short bar rather than a band round the vessel, which once tipped crosses the surface at a slant.
// The box: the water lies along the vessel and tips with it, so that tipping cannot bring it to a mark, or brings it
// there as a block slides. The insight: the vessel tips about the water, and the tilt that meets the mark can be worked
// out from where the mark stands against the level. The narrow bottle's water climbs its wall slowly, so it takes five
// or six clicks; the jar and the flat flask two to four.
//
// The trap is tipping all three by the same number of clicks: in every variant the three answers differ in number
// (and, in each, one vessel goes the other way from the other two), so no count does for all.
//
// Distractors, both in every variant:
// - The mark met twice: one vessel's mark (v0 the bottle, v1 and v2 the jar) stands just below the low corner of the
//   mouth at its answer, so the answer is the last stop before the water pours. A click on, the water pours to the
//   corner and the surface, falling back now as the vessel tips further and empties, stands again at the mark, within
//   the goal's 5 mm, at two stops (v0's bottle at 60 and 70 degrees, 0.5 L and more poured; v1's jar and v2's jar at 50
//   and 60): met again, but with water spilt, which the goal rules out. (Other vessels' surfaces pass their marks too,
//   at 80 degrees or so with much of the water gone: v2's bottle at -8 with 46% gone.)
// - The other way: one vessel's mark (v0 the jar, v1 and v2 the flat flask) stands below the upright level, so that
//   side must go up. Tipped that side down instead, the water climbs away from the mark: 11 to 13 cm off at the last
//   stop before it pours, three or four clicks that way.
//
// Variants: how much water each holds and where each mark is. The vessels, the stops, the goal and the notes are the
// same in all three. Each vessel: litres (how full), the mark's side, its height above the hollow's floor, and the
// answer in clicks (+ left, - right); then where it pours each way.
//   v0  jar 5.9 L (50%), left, 2.0 cm up (6.9 below the level): -3, pours at -4 and +4
//       bottle 4.65 L (72%), right, 33.0 cm up (7.2 above): -5, pours at -6 and +6
//       flat flask 1.4 L (26%), left, 15.9 cm up (9.1 above): +4, pours at +7 and -7
//   v1  jar 3.85 L (32%), right, 15.9 cm up (10.0 above): -4, pours at -5 and +5
//       bottle 3.1 L (48%), left, 24.4 cm up (7.2 above): +5, pours at +7 and -7
//       flat flask 3.75 L (69%), left, 11.4 cm up (6.6 below): -3, pours at -4 and +4
//   v2  jar 7.05 L (59%), left, 15.6 cm up (4.9 above): +2, pours at +3 and -3
//       bottle 2.6 L (40%), right, 24.8 cm up (10.4 above): -6, pours at -8 and +8
//       flat flask 2.45 L (45%), right, 5.1 cm up (6.6 below): +3, pours at +5 and -5
// A player tells them apart by looking: how high the water stands in each and where its mark is. No answer opens
// another: every vessel's answer differs from variant to variant, and each variant's clicks played on another leave no
// vessel at its mark (each 21 mm or more off, or pouring).
//
// The goal, per vessel: the surface (sim.waterLevel) within 5 mm of the mark's middle, where the mark stands in the
// room now (the cradle's pose applied to the mark's point), and no more than 40 mL of the water gone; all three
// together for a second. At each answer the surface stands within 0.4 mm of the mark; at every other stop that keeps
// all the water it stands 15.9 mm off or more (the bottle's neighbours 15.9 to 21 mm, the flat flask's 17.5 or more,
// the jar's 22 or more), which at the bottle's 50 degrees leaves the surface 5 mm clear of the tilted bar's tip.
//
// Decisions:
// - The goal says "red mark": the mark is a short bar, not a band round the wall.
// - The goal says "without spilling any", and the check counts the water: without it the room would have two other
//   ways in: its first distractor, the mark met again after pouring,
//   would be a second answer on a neighbouring stop; and a timed pour (tipped past the lip, tipped back mid-stream
//   when the right amount is left) brings the level to any mark at any stop, upright included, without tilting to it.
//   Every stop either keeps all of a vessel's water, 0.1 L to spare or more, or pours 0.17 L or more (a stream for
//   half a second or more), never a trickle a player might not see. The 40 mL allowance decides one case, harmlessly:
//   a click past the lip called back within about 0.1 s (6 steps) loses 4 to 37 mL, and the room still opens at the
//   answer.
// - The vessels are open boxes, since a tank is a box: the jar wide and low, the bottle narrow and tall, the flat
//   flask square-faced and thin. The goal calls all three flasks.
// - 10-degree stops, from 90 one way to 90 the other: with finer stops the narrow bottle's
//   stops beside an answer stand under 15 mm from its mark, short of its last stops.
//
// How it is built:
// - Each cradle is one body whose origin is the middle of its hollow, on the hinge's axis; the tank is on it, the same
//   size and place; the stand behind is the hinge's other body, so they never collide. Glass, base, board, hub and
//   the mark's two bars are its parts; the bars are drawn only. A cradle clears the bench at every tilt, by 4.8 cm or
//   more.
// - The marks are placed by markOf from four numbers a variant gives each vessel: the water, the side, the inset from
//   the wall and the answer's stop. It finds the level at that tilt from the hollow's cross-section (areaBelow and
//   levelOf, the same geometry as the engine's, which matches it to 0.01 mm) and puts the mark where the surface crosses
//   the glass there. So a variant changed keeps its answer exact; but check again that every other stop that keeps the
//   water misses by 15 mm or more (allowing the hinge 0.5 degrees either way), and that no stop pours less than 0.12 L.
// - The hinges: stiffness 3000, damping 100. A damping of 300 would leave them standing up to 0.3 degrees short of a
//   stop, for good; at 100 they stand 0.03 to 0.24 degrees short (toward upright), and the answers within 0.4 mm.
//   Overdamped, so a cradle left to finish its move never swings past its stop and pours where its stop would not. Sent
//   onward and called back mid-swing, it carries up to about 7 degrees past where it is heading.
// - The vessels are 80 cm apart, so no stream from a lip lands in a neighbour's mouth: what pours is lost on the bench.
//
// On a tank on a clicked hinge the surface stays level (every corner of its drawn surface at one height, to a
// thousandth of a millimetre), stands where the cross-section says to 0.01 mm at every stop, and pours, past the stop
// where the water rises over the lowest corner of the mouth, down to what the hollow holds below that corner. The
// water is drawn (src/view/water.ts, from Water.solid) as the hollow's box cut at the level: see-through blue sides,
// a paler level top, and a line along every edge of it, so where the surface meets the front glass is a crisp level
// line, which a player reads against the mark.
//
// No near miss of one answer opens another variant, and no timed partial pour opens one away from its answer: with
// 40 mL or less lost no wrong stop comes within 14.3 mm. The water count cannot be fooled: a spill skips its own tank
// and lands on the bench. Known, and left:
// - Watching beats predicting. Clicked one stop at a time, the water line closes on the mark, and at the answer it
//   stands within 0.4 mm of it, so a player who watches stops there without predicting anything, and never overshoots.
//   That needs looking, but it means the room asks less of the water-level idea than prediction would: what it
//   tests is which way to tip each vessel (the mark below the upright level) and that the level stays
//   level. A room that made a player predict would hide the surface until the tilt is committed.
// - "Tip each until just before it pours" gets two vessels in v0 (jar at -3, bottle at -5) and v1 (jar at -4, flat
//   flask at -3), and one in v2 (jar at +2), never all three; the distractor above names one vessel a variant.
// - Every answer in turn needs a reset, since v1's and v2's answers pour v0's jar or bottle, and v0's and v1's pour
//   v2's jar. The shortest found is v0's answer, a reset, v2's, then v1's: 23 actions with Shift clicks, opening v0 at
//   8, v2 at 16 and v1 at 23. The rules allow it.
//
// With the goal's words hidden, the red marks read as the room's own, but "without spilling any" is only in the words:
// in every variant one vessel's mark stands below its water as found, which invites pouring some off down to it, and a
// timed pour would bring the water to the mark and leave the room shut, with no sign why. So each vessel has a signal
// lamp on a plaque on the bench's front edge under it, green while all its water is in (the 40 mL aside) and red once
// more has poured; the reset fills the vessel and the lamp is green again. The lamps are the same in every variant and
// say nothing of which way or how far to tip.
//
// Looking down at the bench from 1.8 m back, 15 degrees below level, with v0's bottle a click short, at -4, its surface
// 16.5 mm under the mark, the far edge of the water's top lines up with the bar on the front glass, while the near
// edge, which the goal reads, still stands under it. So the mark has a second bar on the back glass, against the
// board, at the same place in the vessel's frame. The tilt is about a level line from front to back, so the surface
// meets both bars at the same stop, and the goal reads the front one; each edge of the water's top has a bar of its
// own to be read against, and at -4 the back bar stands plainly over the water. It says nothing the front bar does
// not.

import { defineRoom, part, type Builder } from '../core/builder.ts';
import { add, deg, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

// --- The tilt: every cradle clicks 10 degrees a stop, from 90 degrees one way to 90 the other, upright at the start.
const STEP_DEGREES = 10;
const STOPS_EACH_WAY = 9;
const TILT_STOPS = Array.from({ length: 2 * STOPS_EACH_WAY + 1 }, (_, index) => deg((index - STOPS_EACH_WAY) * STEP_DEGREES));

// --- The goal: the surface within this of the mark's middle (metres), and none of the water poured out (litres).
const WITHIN = 0.005;
const SPILT = 0.04;

// --- The glass and the cradle round it.
const GLASS = 0.006;
const BASE = 0.025; // the wooden base under the glass, this thick
const BASE_MARGIN = 0.015; // how far the base and the board run out past the glass
const BOARD = 0.012; // the white board behind the glass
const MARK: Vec3 = [0.024, 0.006, 0.002]; // the red mark: a short bar painted on the front glass
const RED = '#d2452f', BOARD_WHITE = '#fbf6ea', WOOD = '#b98a5a', WOOD_DARK = '#8f6a45';

// --- The bench and the stands.
const BENCH_TOP = 0.86;
const BENCH_Z = -1.62;
const BENCH_DEPTH = 0.56;
const BENCH_LENGTH = 2.7;
/** The pivots: each hollow's middle, high enough over the bench for any cradle to turn clear of it. */
const PIVOT_Y = BENCH_TOP + 0.28;
/** The back face of every cradle's board, in one line along the bench. */
const BOARD_BACK_Z = -1.7;

// --- The spill lamps: under each vessel a signal on a plaque on the bench's front edge, green while all its water is in.
const LAMP = 0.026, LAMP_BEZEL = 0.034;
const LAMP_PLATE: Vec3 = [0.1, 0.08, 0.01];
const LAMP_Y = BENCH_TOP - 0.04;
const LAMP_IRON = '#4a4f57';

/** One of the three vessels: its name, where it stands along the bench, and its hollow, width x height x depth. */
interface Vessel { name: string; x: number; hollow: Vec3 }
const VESSELS = {
  jar: { name: 'jar', x: -0.8, hollow: [0.3, 0.18, 0.22] },
  bottle: { name: 'bottle', x: 0, hollow: [0.15, 0.36, 0.12] },
  flask: { name: 'flat flask', x: 0.8, hollow: [0.26, 0.26, 0.08] },
} as const satisfies Record<string, Vessel>;
type VesselKey = keyof typeof VESSELS;

/**
 * One vessel in one variant: the water it holds (litres), which side its mark is on (+1 right, -1 left), how far in
 * from that wall the mark's middle is (metres), and the stop (clicks from upright, + left clicks) at which the
 * surface meets it.
 */
interface Fill { litres: number; side: 1 | -1; inset: number; stop: number }
type Variant = Record<VesselKey, Fill>;
const VARIANTS: readonly Variant[] = [
  {
    jar: { litres: 5.9, side: -1, inset: 0.03, stop: -3 },
    bottle: { litres: 4.65, side: 1, inset: 0.015, stop: -5 },
    flask: { litres: 1.4, side: -1, inset: 0.015, stop: 4 },
  },
  {
    jar: { litres: 3.85, side: 1, inset: 0.015, stop: -4 },
    bottle: { litres: 3.1, side: -1, inset: 0.015, stop: 5 },
    flask: { litres: 3.75, side: -1, inset: 0.015, stop: -3 },
  },
  {
    jar: { litres: 7.05, side: -1, inset: 0.015, stop: 2 },
    bottle: { litres: 2.6, side: 1, inset: 0.015, stop: -6 },
    flask: { litres: 2.45, side: 1, inset: 0.015, stop: 3 },
  },
];

/**
 * The area of a hollow's cross-section (width x height, its middle at the origin), turned by `tilt` (radians, about the
 * pivot, + raising its right side), that lies below the height `level`: the water's cross-section there. The water's
 * volume is this times the hollow's depth, since the tilt is about an axis along that depth.
 */
function areaBelow({ width, height, tilt, level }: { width: number; height: number; tilt: number; level: number }): number {
  const cos = trig.cos(tilt), sin = trig.sin(tilt);
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
    const x = (sx * width) / 2, y = (sy * height) / 2;
    return [x * cos - y * sin, x * sin + y * cos];
  });
  const below: number[][] = [];
  corners.forEach((corner, index) => {
    const next = corners[(index + 1) % corners.length];
    if (corner[1] <= level) below.push(corner);
    if ((corner[1] <= level) !== (next[1] <= level)) {
      const along = (level - corner[1]) / (next[1] - corner[1]);
      below.push([corner[0] + along * (next[0] - corner[0]), level]);
    }
  });
  let twiceArea = 0;
  below.forEach((point, index) => {
    const next = below[(index + 1) % below.length];
    twiceArea += point[0] * next[1] - next[0] * point[1];
  });
  return Math.abs(twiceArea) / 2;
}

/** Where the surface stands over the pivot (metres) with `litres` in the hollow turned by `tilt`, found by halving. */
function levelOf({ hollow, litres, tilt }: { hollow: Vec3; litres: number; tilt: number }): number {
  const [width, height, depth] = hollow;
  const area = litres / 1000 / depth;
  let low = -height, high = height;
  for (let halving = 0; halving < 50; halving++) {
    const middle = (low + high) / 2;
    if (areaBelow({ width, height, tilt, level: middle }) < area) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/**
 * The mark's middle in the vessel's own frame (from the middle of its hollow, on the front glass): `inset` in from the
 * wall on its side, and as high as the surface crosses there at the answer's tilt.
 */
function markOf({ hollow, fill }: { hollow: Vec3; fill: Fill }): Vec3 {
  const [width, , depth] = hollow;
  const tilt = deg(fill.stop * STEP_DEGREES);
  const markX = fill.side * (width / 2 - fill.inset);
  const level = levelOf({ hollow, litres: fill.litres, tilt });
  const markY = (level - markX * trig.sin(tilt)) / trig.cos(tilt);
  return [markX, markY, depth / 2 + GLASS + MARK[2] / 2];
}

/** The glass round a hollow, its board and base, the hub it turns on, and its mark, as parts of a body at its middle. */
function vesselParts({ hollow, mark }: { hollow: Vec3; mark: Vec3 }): PartDef[] {
  const [width, height, depth] = hollow;
  const outerWidth = width + 2 * GLASS, outerDepth = depth + 2 * GLASS;
  const boardBottom = -height / 2 - GLASS - BASE, boardTop = height / 2 + 0.01;
  return [
    // The glass: a floor and four walls, open at the top.
    part.box([outerWidth, GLASS, outerDepth], { at: [0, -height / 2 - GLASS / 2, 0], clear: true }),
    part.box([GLASS, height, outerDepth], { at: [-(width + GLASS) / 2, 0, 0], clear: true }),
    part.box([GLASS, height, outerDepth], { at: [(width + GLASS) / 2, 0, 0], clear: true }),
    part.box([width, height, GLASS], { at: [0, 0, -(depth + GLASS) / 2], clear: true }),
    part.box([width, height, GLASS], { at: [0, 0, (depth + GLASS) / 2], clear: true }),
    // The cradle: a wooden base under the glass, a white board behind it, and the hub behind the board.
    part.box([outerWidth + 2 * BASE_MARGIN, BASE, outerDepth + BASE_MARGIN], {
      at: [0, -height / 2 - GLASS - BASE / 2, BASE_MARGIN / 2], color: WOOD,
    }),
    part.box([outerWidth + 2 * BASE_MARGIN, boardTop - boardBottom, BOARD], {
      at: [0, (boardTop + boardBottom) / 2, -outerDepth / 2 - BOARD / 2], color: BOARD_WHITE,
    }),
    part.cylinder(0.035, 0.02, { at: [0, 0, -outerDepth / 2 - BOARD - 0.01], rot: [90, 0, 0], color: WOOD_DARK }),
    // The mark, painted on the front glass; and again on the back glass, against the board, at the same place in the
    // vessel's frame, which the surface meets at the same tilt (the tilt is about a level line from front to back).
    part.box(MARK, { at: mark, color: RED, visualOnly: true, unlined: true }),
    part.box(MARK, { at: [mark[0], mark[1], -depth / 2 - GLASS + MARK[2] / 2], color: RED, visualOnly: true, unlined: true }),
  ];
}

export default defineRoom<Variant>({
  id: 'tilted-flask',
  number: 250,
  title: 'Tilted flask',
  group: 'Water',
  abilities: ['spatial-cognition'],
  goal: 'Tilt the three flasks until the water in each stands at its red mark, without spilling any.',
  notes: 'Each cradle tips its vessel 10 degrees a click, either way, as far as lying on its side. The water stays ' +
    'level however a vessel is tipped, and what rises past the lowest point of its mouth pours out onto the bench; ' +
    'the reset fills them again.',
  palette: 'sunroom',
  size: [4.6, 3, 4.2],
  spawn: { at: [0, -0.3], look: [0, PIVOT_Y - 0.1, BENCH_Z] },
  variants: VARIANTS,
  solution: (variant: Variant): SolutionStep[] =>
    (Object.keys(VESSELS) as VesselKey[]).map((key) => ({ click: VESSELS[key].name, times: variant[key].stop })),
  build(r: Builder, variant: Variant) {
    // The bench: a top on four legs, along the back of the room, and a plaque on its front edge under each vessel, the
    // spill lamp's backplate and bezel.
    const legInset = 0.06;
    r.body({
      name: 'bench', at: [0, 0, BENCH_Z], fixed: true, color: WOOD, parts: [
        part.box([BENCH_LENGTH, 0.05, BENCH_DEPTH], { at: [0, BENCH_TOP - 0.025, 0] }),
        ...[-1, 1].flatMap((alongX) => [-1, 1].map((alongZ) => part.box([0.06, BENCH_TOP - 0.05, 0.06], {
          at: [alongX * (BENCH_LENGTH / 2 - legInset), (BENCH_TOP - 0.05) / 2, alongZ * (BENCH_DEPTH / 2 - legInset)],
          color: WOOD_DARK,
        }))),
        ...Object.values(VESSELS).flatMap((vessel) => [
          part.box(LAMP_PLATE, { at: [vessel.x, LAMP_Y, BENCH_DEPTH / 2 + LAMP_PLATE[2] / 2], color: LAMP_IRON, visualOnly: true }),
          part.cylinder(LAMP_BEZEL, 0.012, { at: [vessel.x, LAMP_Y, BENCH_DEPTH / 2 + LAMP_PLATE[2] + 0.006], rot: [90, 0, 0], color: LAMP_IRON, visualOnly: true }),
        ]),
      ],
    });

    const checks: Check[] = [];
    for (const key of Object.keys(VESSELS) as VesselKey[]) {
      const vessel: Vessel = VESSELS[key];
      const fill = variant[key];
      const [, height, depth] = vessel.hollow;
      const middle: Vec3 = [vessel.x, PIVOT_Y, BOARD_BACK_Z + BOARD + GLASS + depth / 2];
      const hubBack = BOARD_BACK_Z - 0.02;
      // The stand: a post up from the bench behind the board, its bearing on the pivot's line.
      const postHeight = PIVOT_Y + 0.04 - BENCH_TOP;
      const stand = r.body({
        name: `${vessel.name} stand`, at: [vessel.x, BENCH_TOP, hubBack - 0.025], fixed: true, parts: [
          part.box([0.06, postHeight, 0.04], { at: [0, postHeight / 2, 0] }),
          part.box([0.16, 0.02, 0.1], { at: [0, 0.01, 0.01] }),
          part.cylinder(0.03, 0.04, { at: [0, PIVOT_Y - BENCH_TOP, 0], rot: [90, 0, 0] }),
        ],
      });
      const mark = markOf({ hollow: vessel.hollow, fill });
      const cradle = r.body({
        name: vessel.name, at: middle, mass: 2.5, role: 'worked', parts: vesselParts({ hollow: vessel.hollow, mark }),
      });
      r.hinge(stand, cradle, {
        at: middle, axis: [0, 0, 1], stops: TILT_STOPS, start: STOPS_EACH_WAY, stiffness: 3000, damping: 100, maxForce: 60,
        handle: {
          name: vessel.name, at: [0, -height / 2 - GLASS - BASE / 2, depth / 2 + GLASS + BASE_MARGIN], normal: [0, 0, 1],
          along: [1, 0, 0], look: 'grip',
        },
      });
      const tank = r.tank({ name: vessel.name, body: cradle, at: middle, size: vessel.hollow, water: fill.litres });
      const kept: Check = (sim) => sim.litres(tank.id) >= fill.litres - SPILT;
      // At its mark: the surface within WITHIN of the mark's middle, where the cradle now holds it, and all the water in.
      checks.push((sim) => {
        if (!kept(sim)) return false;
        const markHeight = add(sim.position(cradle.id), rotate(sim.rotation(cradle.id), mark))[1];
        return Math.abs(sim.waterLevel(tank.id) - markHeight) <= WITHIN;
      });
      // Its spill lamp, in the bezel on the bench: green while all its water is in, red once any has poured.
      r.indicator({
        name: `${vessel.name} kept`, at: [vessel.x, LAMP_Y, BENCH_Z + BENCH_DEPTH / 2 + LAMP_PLATE[2] + 0.015], facing: [0, 0, 1],
        radius: LAMP, shows: kept, look: 'signal',
      });
    }
    r.goal(...checks);
  },
});
