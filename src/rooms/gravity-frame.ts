//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gravity frame: a square frame hangs on an axle through its middle, and a crank turns it a sixth of a turn a
// click. A red ball and a blue ball lie at the bottom of its two columns, and both must be dropped out of it into
// the tray, while a yellow ball in a bell under the frame must stay in.
//
// A divider splits the frame into a left and a right column behind a clear pane, the right the mirror image of the
// left but for its hole. From the bottom up, each column has three zigzag shelves, gapped at the outer wall, the
// divider and the outer wall again; a roof rising from both walls to a hole in its middle; a peaked shelf, its peak
// right over that hole, with a gap at each end; and a wall from the peak up to the top rail, which splits the top of
// the column into an inner and an outer pocket. Each pocket's ceiling rises from its two walls to its middle, and
// over one pocket of each column the top rail is broken by a hole there, so with the frame upside down that pocket
// empties into the tray below. The other pocket is shut. Nothing else lets a ball out.
//
// Upside down, a ball just presses up against the shelf above it and rests in the corner at its closed end,
// behind a small lip on the shelf's underside. It rolls over the lip only once the frame leans more than 53
// degrees past upside-down towards the shelf's gap, so one click past does it: the ball rolls along the
// underside and climbs the wall through the gap, until the next shelf, or the roof, stops it in a corner. So the
// balls climb the zigzag only while the frame rocks one click either side of upside-down, each rock lifting both
// a shelf, and each ends in its roof's corner by the outer wall. The columns are mirror images, so whichever ball's
// lowest gap faces the way the frame first leans is a rock ahead: four clicks from upright, to one click past
// upside-down, and two back bring it to its roof while the other is still under its top shelf. Turning straight to
// upside-down drops nothing.
//
// In the roof's corner a ball stays only while the frame leans towards the outer wall. Once the frame stands upside
// down, or leans the other way, the ball rolls up the roof (12 degrees) to the hole and rises through it to the
// peak, and while the frame stands upside down it sits there. From the peak it goes whichever way the frame leans
// next: down the peaked shelf, out of the gap at that end and up the wall into that side's pocket. So a frame rocked
// straight over to the other side, stopping upside-down on the way or not, takes the ball into its inner pocket,
// and only a frame that stands upside down until the ball has risen to the peak, then leans back towards the outer
// wall, takes it into its outer pocket; going back sooner leaves it in the roof's corner or holds the frame upside
// down with the ball at the peak, to go again. A pocket with a hole empties into the tray as soon as the frame
// stands upside down or leans the other way, rolling the ball under the hole. A shut pocket keeps its ball while
// the frame leans less than a quarter turn from upside-down, so only turning past sideways, which spills the yellow
// ball, or the reset gets it out.
//
// Variants: which pocket of each column has the hole over it, and so which way each ball must be sent from its
// peak. The clicks, left clicks positive:
//     v0  holes over both outer pockets       4, -2, 1, -1, 2, -1, 1, -1
//     v1  over red's outer and blue's inner   4, -2, 1, -1, 2, -2, 1
//     v2  over red's inner and blue's outer   4, -2, 2, -1, 1, -1
// Four left clicks and two right bring red, which leads, to its roof. For its outer pocket one on to upside-down,
// where it rises, and one back again; for its inner two on, over to the other side, which also brings blue to its
// roof. Blue's turn is the same the other way round: one back and one on for its outer pocket, then a last click
// back to upside-down drops it; two back for its inner, and a last click on. Begun with right clicks, blue leads,
// and the same moves the other way round send blue first and red after (so v1's clicks mirrored are v2's answer,
// and v2's are v1's). Both inner pockets, the one way left out, is what plain rocking gives: rocked one click
// either side of upside-down without a look at the holes, both balls go into their inner pockets, shut in v0 for
// both, in v1 for red and in v2 for blue. Standing upside down after every lean and leaning the same way again,
// without a look, sends both into their outer pockets and opens only v0. No variant's answer opens another: played
// on either of the other two, each sends at least one ball into a shut pocket, and a ball in a shut pocket stays
// there, so no answer lies on the way to another's, and answers played one after another without the reset open
// the door only if the first is this variant's. The goal, the notes and every part but the two holes are the same
// in all three. A player tells them apart by looking at the top rail, broken over one pocket of each column, which
// shows from the start against the back wall; or, the frame upside down, by the hole at the bottom of one pocket
// in each column.
//
// The yellow ball keeps the frame near upside-down. It starts in a cup in the bell, an open-bottomed box under
// the bottom rail. The first time the frame turns past sideways it falls out of the cup, along a side wall and
// up onto the bell's ceiling, and from then on it stays up there only while the frame leans less than about 70
// degrees from upside-down: the bell's side walls lean out 20 degrees, so leaning further, two clicks past
// upside-down or back towards upright, runs it down a wall and out of the open bottom, and only the reset
// brings it back. The ceiling is barely wider than the ball, so it sits there instead of rolling across and
// gathering speed when the frame swings through upside-down, and rocking one click either side of
// upside-down, by single or quick double clicks, never spills it. A frame swung in big arcs does: alternating
// Shift clicks without letting the frame stop swing it back past sideways, and a swing kept short enough to
// spare the yellow ball seldom leans far enough, both ways, to lift a ball over a lip.
//
// The frame is heavy and balanced on its axle (its bottom rail is as thick as it takes to balance everything inside
// the columns, the lips and the bell), and its motor is stiff, so the balls never lean it. Everything is mirrored but
// the holes, which in v1 and v2 put the centre of mass 4 mm to one side, leaning the frame less than a hundredth of
// a degree against its motor. Its angular damping holds a turn under about one radian a second, so a moving ball
// keeps up with the frame instead of being flung. Being heavy, it cannot turn back at once: a click back while it
// still swings towards upside-down holds it there, with a ball that has left its roof's corner at the peak. A ball
// still in a holed pocket when the frame turns through upside-down without stopping can fall out as far round as
// the next stop, with some sideways speed; the tray is long enough to catch it.
//
// The tray is painted, and the bell's walls and back plate are in the goal's colour, marking the place the third ball
// must stay, so that a player who swings the frame wide and spills it sees why the room stays shut, the goal's words
// aside: like an outline a ball starts in, it is met from the start, and it turns with the frame. The third ball is
// yellow: a green one would read as the goal's own ball, all but lost against its bell, and spilled it would fall into
// the painted tray and look delivered. The tray is trimmed in the red and the blue balls' colours round its outside and
// the bell's walls in yellow along the pane, as Ball key trims its cup: each place shows whose ball it is, and when the
// room stays shut the bell shows empty and the yellow ball lies out of place.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const FY = 1.6, FZ = -2.85; // the axle, through the frame's middle
const H = 0.8; // half the inside of the frame
const T = 0.05; // the rails round it
const D = 0.2; // inside depth, back plate to pane
const PLATE = 0.02, PANE = 0.012;
const RD = PLATE + D + PANE; // the rails' depth
const DIV = 0.04; // the divider
const SHELVES = 3; // zigzag shelves in each column, below the roof
const PITCH = 0.29; // between them, from the bottom rail up
const SH = 0.035; // shelf thickness
const GAP = 0.2; // the gap at one end of each shelf, and at each end of the peaked shelf
const TILT = 0.1; // each zigzag shelf falls this much from its closed end to its gap
const W = H - DIV / 2; // each column's width
const COL = (DIV / 2 + H) / 2; // each column's middle
// Above the zigzag shelves: a roof rising from both walls to a hole in its middle, a peaked shelf over it with a gap
// at each end, and a wall up from the peak splitting the top of the column into two pockets.
const ROOF_Y = 0.34, ROOF_RISE = 0.06, ROOF_HOLE = 0.2; // the roof at the walls, its rise to the hole, the hole
const PEAK_Y = 0.57, PEAK_RISE = 0.05; // the peaked shelf at its ends, and its rise to the peak
const BAFFLE = 0.03; // the wall between the pockets
const POCKET = (W - BAFFLE) / 2; // each pocket's width
const HOLE = 0.16; // the hole in the top rail over one pocket of each column
const RISE = 0.03; // each pocket's ceiling rises this much from its walls to the middle, where a hole may be
const R = 0.06; // the balls
const HOLD = (53 * Math.PI) / 180; // how far past upside-down a ball rolls over the lip under a shelf's closed end
const STEP = Math.PI / 3; // a sixth of a turn a click
const STOPS = Array.from({ length: 25 }, (_, i) => (i - 12) * STEP); // two full turns either way
const TRAY: Vec3 = [3.2, 0.12, 0.8];
const TRAY_Z = FZ + 0.05;
const WALL = -3.25; // the back wall

// The bell under the frame's bottom rail, with the yellow ball's cup in it.
const G = 0.05; // the yellow ball
const FLARE = (20 * Math.PI) / 180; // its side walls lean out this far from upright
const BELL_TOP = 0.24; // inside width under the rail: room for the yellow ball to sit, not to roll
const BELL_H = 0.29; // from the rail down to the walls' lower ends
const BW = 0.02; // its walls
const BELL_TRIM = 0.012; // its walls' trim along the pane, in the yellow ball's colour
const CUP_IN = 0.065, CUP_LIP = 0.015, CUP_BASE = 0.015, CUP_H = 0.062; // the cup: half width inside, lip, base, lip height
const CUP_CLEAR = 0.2; // from the rail down to the cup's lips, where the walls leave room to pass it

const INSIDE = '#b8774b';
const BACK = '#ecd9b6';
const RED = '#d8473b', BLUE = '#4a7fc4', YELLOW = '#e8c34a'; // the balls

type Pocket = 'inner' | 'outer';
/** Which pocket of each column has the hole over it: red's column is the left one, blue's the right. */
interface Variant { red: Pocket; blue: Pocket }

/** Where a pocket's middle stands across the frame, in column `s` (-1 left, 1 right). */
const pocketX = (s: number, pocket: Pocket) => s * (DIV / 2 + (pocket === 'inner' ? POCKET / 2 : W - POCKET / 2));

/**
 * The frame's parts, with a bottom rail `bottom` thick, and their moment about the axle (volume times height).
 * Everything is mirrored left to right but the holes. Top and bottom differ by everything inside the columns, the
 * lips and the bell.
 */
function frame(bottom: number, v: Variant): { parts: PartDef[]; moment: number } {
  const parts: PartDef[] = [];
  let moment = 0;
  const box = (size: Vec3, at: Vec3, o: { color?: string; clear?: boolean } = {}) => {
    parts.push(part.box(size, { at, ...o }));
    moment += size[0] * size[1] * size[2] * at[1];
  };
  // A block from z0 to z1 with the given convex outline in the frame's plane.
  const prism = (pts: [number, number][], o: { color?: string; clear?: boolean; z0?: number; z1?: number } = {}) => {
    const z0 = o.z0 ?? -D / 2, z1 = o.z1 ?? D / 2;
    parts.push(part.hull(pts.flatMap(([x, y]) => [z0, z1].map((z): Vec3 => [x, y, z])), { color: o.color ?? INSIDE, clear: o.clear }));
    let area = 0, first = 0;
    pts.forEach(([x0, y0], i) => {
      const [x1, y1] = pts[(i + 1) % pts.length];
      const c = x0 * y1 - x1 * y0;
      area += c / 2;
      first += ((y0 + y1) * c) / 6;
    });
    moment += Math.sign(area) * first * (z1 - z0);
  };
  const zc = (PANE - PLATE) / 2;
  box([2 * H, 2 * H, PLATE], [0, 0, -D / 2 - PLATE / 2], { color: BACK });
  box([2 * H, 2 * H, PANE], [0, 0, D / 2 + PANE / 2], { clear: true });
  for (const s of [-1, 1]) box([T, 2 * H + T + bottom, RD], [s * (H + T / 2), (T - bottom) / 2, zc]);
  box([2 * H, bottom, RD], [0, -H - bottom / 2, zc]);
  // The top rail, broken by a hole over one pocket of each column.
  const holes = [pocketX(-1, v.red), pocketX(1, v.blue)];
  let from = -H;
  for (const x of [...holes, H + HOLE / 2]) {
    const to = x - HOLE / 2;
    box([to - from, T, RD], [(from + to) / 2, H + T / 2, zc]);
    from = x + HOLE / 2;
  }
  box([DIV, 2 * H, D], [0, 0, 0], { color: INSIDE });
  for (const s of [-1, 1]) {
    // The left column (s = -1) has its shelves' gaps at the outer wall, the divider and the outer wall again from the
    // bottom up; the right column is its mirror image. Each shelf falls gently from its closed end to its gap.
    const outerX = s * H, innerX = (s * DIV) / 2;
    const across = (u: number) => innerX + s * u; // u from the divider's face (0) to the outer wall (W)
    for (let j = 1; j <= SHELVES; j++) {
      const [gapX, shutX] = j % 2 === 1 ? [outerX, innerX] : [innerX, outerX];
      const dir = Math.sign(gapX - shutX);
      const end = gapX - dir * GAP;
      const y = -H + j * PITCH, yShut = y + TILT / 2, yEnd = y - TILT / 2;
      prism([[shutX, yShut + SH / 2], [shutX, yShut - SH / 2], [end, yEnd - SH / 2], [end, yEnd + SH / 2]]);
      // A lip under the closed end. A ball pressed up into that corner rests against it, and rolls over it only
      // once the frame leans more than HOLD past upside-down towards the gap.
      const under = (x: number) => yShut - SH / 2 + ((x - shutX) / (end - shutX)) * (yEnd - yShut);
      const slope = trig.atan(TILT / Math.abs(end - shutX));
      const cy = under(shutX + dir * R) - R / trig.cos(slope); // the ball's centre in the corner
      const x0 = shutX + dir * R * (1 + trig.sin(HOLD)), x1 = x0 + dir * 0.025, y0 = cy + R * trig.cos(HOLD);
      prism([[x0, under(x0) + 0.005], [x0, y0], [x1, y0], [x1, under(x1) + 0.005]]);
    }
    // The roof: from each wall up to the hole in its middle.
    for (const [wall, edge] of [[0, W / 2 - ROOF_HOLE / 2], [W, W / 2 + ROOF_HOLE / 2]]) {
      const top = ROOF_Y + ROOF_RISE;
      prism([
        [across(wall), ROOF_Y + SH / 2], [across(wall), ROOF_Y - SH / 2], [across(edge), top - SH / 2], [across(edge), top + SH / 2],
      ]);
    }
    // The peaked shelf, a gap at each end, and the wall up from its peak between the pockets.
    const peak = PEAK_Y + PEAK_RISE;
    for (const end of [GAP, W - GAP]) {
      prism([
        [across(end), PEAK_Y - SH / 2], [across(end), PEAK_Y + SH / 2], [across(W / 2), peak + SH / 2], [across(W / 2), peak - SH / 2],
      ]);
    }
    box([BAFFLE, H - peak, D], [across(W / 2), (H + peak) / 2, 0], { color: INSIDE });
    // Each pocket's ceiling, rising from its walls to its middle, where the rail is broken over one of them.
    for (const pocket of ['inner', 'outer'] as Pocket[]) {
      const mid = pocketX(s, pocket);
      for (const side of [-1, 1]) {
        const wallX = mid + (side * POCKET) / 2, edgeX = mid + (side * HOLE) / 2;
        prism([[wallX, H - RISE], [wallX, H], [edgeX, H]]);
      }
    }
  }
  // The bell under the bottom rail: two side walls leaning out, a back plate and a pane, open below, with the
  // yellow ball's cup in the middle. Its walls and back plate are in the goal's colour, as the place the yellow ball
  // must stay, and its walls are trimmed along the pane in the yellow ball's yellow, as the tray is in red and blue.
  const yc = -H - bottom, ye = yc - BELL_H, fl = trig.tan(FLARE);
  const wx = (y: number) => BELL_TOP / 2 + (yc - y) * fl; // inside face of the right wall at height y
  for (const s of [-1, 1]) {
    const wallOutline: [number, number][] = [[s * wx(yc), yc], [s * wx(ye), ye], [s * (wx(ye) + BW), ye], [s * (wx(yc) + BW), yc]];
    prism(wallOutline, { color: 'goal', z1: D / 2 - BELL_TRIM });
    prism(wallOutline, { color: YELLOW, z0: D / 2 - BELL_TRIM });
  }
  const outline: [number, number][] = [[-wx(yc) - BW, yc], [-wx(ye) - BW, ye], [wx(ye) + BW, ye], [wx(yc) + BW, yc]];
  prism(outline, { color: 'goal', z0: -D / 2 - PLATE, z1: -D / 2 });
  prism(outline, { clear: true, z0: D / 2, z1: D / 2 + PANE });
  const cupTop = yc - CUP_CLEAR, cupFloor = cupTop - CUP_H;
  box([2 * (CUP_IN + CUP_LIP), CUP_BASE, D], [0, cupFloor - CUP_BASE / 2, 0], { color: INSIDE });
  for (const s of [-1, 1]) box([CUP_LIP, CUP_H, D], [s * (CUP_IN + CUP_LIP / 2), cupFloor + CUP_H / 2, 0], { color: INSIDE });
  return { parts, moment };
}

/** The frame with its bottom rail made just heavy enough to put its centre of mass on the axle. */
function balancedFrame(v: Variant): { parts: PartDef[]; bottom: number } {
  let lo = 0.01, hi = 0.2;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (frame(mid, v).moment > 0) lo = mid;
    else hi = mid;
  }
  const bottom = (lo + hi) / 2;
  return { parts: frame(bottom, v).parts, bottom };
}

const VARIANTS: Variant[] = [
  { red: 'outer', blue: 'outer' },
  { red: 'outer', blue: 'inner' },
  { red: 'inner', blue: 'outer' },
];

/**
 * The clicks of the crank from upright, left clicks positive. Four and two back bring red to its roof's corner, the
 * frame one click past upside-down leaning towards red's outer wall. Red goes to its outer pocket by one on (it rises
 * to the peak) and one back again, then two on drop it and bring blue to its roof; or to its inner pocket by two on
 * at once, which bring blue up too. The frame then leans towards blue's outer wall: blue goes to its outer pocket by
 * one back and one on, and a last click back to upside-down drops it; or to its inner by two back, and a last click
 * on drops it.
 */
function answer({ red, blue }: Variant): number[] {
  const redClicks = red === 'outer' ? [1, -1, 2] : [2];
  const blueClicks = blue === 'outer' ? [-1, 1, -1] : [-2, 1];
  return [4, -2, ...redClicks, ...blueClicks];
}

export default defineRoom<Variant>({
  id: 'gravity-frame',
  number: 56,
  title: 'Gravity frame',
  group: 'Rolling balls',
  abilities: ['spatial-cognition', 'planning'],
  goal: 'Drop the red and the blue ball out of the frame into the tray, without spilling the yellow ball.',
  notes: 'The crank turns the whole frame on its axle. In each column the three zigzag shelves have a gap at one end and a small lip under the closed end; above them a roof has a hole in its middle, a peaked shelf has a gap at both ends, and a wall splits the top into two pockets, one with a hole in its ceiling. The yellow ball sits in a cup in the open-bottomed bell under the frame.',
  palette: 'sunroom',
  size: [6.5, 3.2, 6.5],
  spawn: { at: [0, 0.3], look: [0, 1.3, FZ] },
  variants: VARIANTS,
  solution: (v) => answer(v).map((times) => ({ click: 'crank', times })),
  build(r, v) {
    const plate = 0.09, back = FZ - D / 2 - PLATE;
    const stub = back - WALL - plate - 0.04;
    const bracket = r.body({
      name: 'bracket', at: [0, FY, WALL], fixed: true,
      parts: [
        part.cylinder(1.3, 0.012, { at: [0, 0, plate], rot: [90, 0, 0], color: '#f4e8d0' }),
        part.cylinder(0.17, 0.04, { at: [0, 0, plate + 0.02], rot: [90, 0, 0] }),
        part.cylinder(0.04, stub, { at: [0, 0, plate + 0.04 + stub / 2], rot: [90, 0, 0] }),
      ],
    });
    const hub = D / 2 + PANE;
    const { parts, bottom } = balancedFrame(v);
    const frameBody = r.body({
      name: 'frame', at: [0, FY, FZ], mass: 80, role: 'worked', friction: 0.4, angularDamping: 2,
      parts: [...parts, part.cylinder(0.08, 0.02, { at: [0, 0, hub + 0.01], rot: [90, 0, 0], visualOnly: true })],
    });
    r.hinge(bracket, frameBody, {
      at: [0, FY, FZ], axis: [0, 0, 1], stops: STOPS, start: 12,
      stiffness: 20000, damping: 4000, maxForce: 90,
      handle: { name: 'crank', at: [0, 0, hub + 0.02], normal: [0, 0, 1] },
    });

    const ball = ({ name, x, color }: { name: string; x: number; color: string }) => r.ball({
      name, at: [x, FY - H + R + 0.001, FZ], radius: R, mass: 0.3, color, angularDamping: 1, linearDamping: 0.2,
    });
    const red = ball({ name: 'red ball', x: -COL, color: RED });
    const blue = ball({ name: 'blue ball', x: COL, color: BLUE });
    const cupFloor = FY - H - bottom - CUP_CLEAR - CUP_H;
    const yellow = r.ball({
      name: 'yellow ball', at: [0, cupFloor + G + 0.001, FZ], radius: G, mass: 0.15, color: YELLOW,
      angularDamping: 1, linearDamping: 0.2,
    });

    // The tray on the floor under the frame, a red band over a blue one round its outside: the red and the blue
    // balls' tray.
    const [tw, th, td] = TRAY;
    const trimHeight = 0.035, trimProud = 0.004;
    const trimBands = [{ bandColor: RED, bandY: th - 0.01 - trimHeight / 2 }, { bandColor: BLUE, bandY: th - 0.01 - 1.5 * trimHeight }];
    r.body({
      name: 'tray', at: [0, 0, TRAY_Z], fixed: true, friction: 0.6,
      parts: [
        part.box([tw, 0.03, td], { at: [0, 0.015, 0] }),
        ...[-1, 1].map((s) => part.box([tw, th, 0.04], { at: [0, th / 2, s * (td / 2 - 0.02)] })),
        ...[-1, 1].map((s) => part.box([0.04, th, td - 0.08], { at: [s * (tw / 2 - 0.02), th / 2, 0] })),
        ...trimBands.flatMap(({ bandColor, bandY }) => [-1, 1].flatMap((side) => [
          part.box([tw + 2 * trimProud, trimHeight, trimProud], { at: [0, bandY, side * (td + trimProud) / 2], color: bandColor, visualOnly: true }),
          part.box([trimProud, trimHeight, td], { at: [side * (tw + trimProud) / 2, bandY, 0], color: bandColor, visualOnly: true }),
        ])),
      ],
    });
    const tray = r.zone({ name: 'tray floor', at: [0, 0.03 + 0.07, TRAY_Z], size: [tw - 0.08, 0.14, td - 0.08] });
    // Everywhere the frame sweeps: the yellow ball is still in it.
    const inFrame = r.zone({ name: 'frame sweep', at: [0, FY, FZ], size: [2.6, 2.6, RD + 0.2], look: 'none' });
    r.goal(tray.holds(red), tray.holds(blue), inFrame.holds(yellow));
  },
});
