//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shadows and sections. The engine knows light only as the beams' rays, so the core works out two more things light
// does, as flat polygons, in a room that has a screen or a sheet of light (and in no other), after each step in which
// anything has moved (see STILL):
// - A lamp is a point of light, and a screen a flat panel. Every solid part between a lamp and its screen casts its
//   shadow there: the part projected from the lamp onto the screen's plane (a box, a wedge or a hull by its corners, a
//   cylinder by its two rims at the 32 points round it that it is drawn with, a ball by the circle where the lamp's light
//   grazes it), the shadows joined, and cut off at the screen's edges. In a room with a body the robot casts one too.
// - A sheet of light is a plane lit across a rectangle. Where it meets a solid part it cuts it in a polygon (a convex
//   part's cut is convex), and the cuts are joined. It is lit all round every part it cuts: one part does not shade another
//   within the sheet.
// Each is judged against a shape painted for it (convex pieces), by how much of the shape it covers and how much of it
// falls outside the shape, as shares of the shape's area: a screen's shadow where it falls on the screen, a sheet's cut by
// its shape and its turn in the sheet, not where it lies there (it is moved so that its middle is the shape's). The areas
// are exact for the polygons: their union is measured in strips, cut at every corner and every crossing of two edges,
// across each of which it runs between straight edges that stay the same, so an edge two polygons share or nearly share,
// or a sliver thinner than any tolerance, changes the area by no more than the sliver's own. The joined outline, which a
// sheet's cut is drawn by, is found by cutting every edge where another polygon's edges cross it and keeping the pieces
// with nothing on their outer side. The view draws these same polygons, so what a player sees is what the goal judges.
//
// What casts and what is cut: every solid part of every body in the room but a pane (`clear`) or a splitter, which let the
// light through, a part only drawn (`visualOnly`: a gear's teeth), the body a lamp is on and a screen's own body; and the
// robot in a room with a body (elsewhere it is only drawn, and casts none). The carried piece is out of the room, as it is
// for beams, so it casts no shadow and is cut by no sheet; nor is its pale copy, which is only drawn, and a lit hint's copy
// neither. That is a decision, not only how the engine happens to be: were the pale copy to cast, a player could turn a
// piece in the hand over its place and watch the screen for the turn that fills the shape, a free preview of the answer.
// So a shadow or a cut shows how a piece stands only once it is put there, and in a room whose answer is how a piece is
// turned each try costs a put and a take. The robot's shadow counts as any other's (it has no way to be left out, which a
// player would see as a shadow it fails to cast): a room with a body keeps the robot out of the light where standing in
// it would meet the goal by itself, by its walls or by its goal (`not(zone.robot)`). A lamp, screen, sheet or plaque on a
// piece the player carries would be out of the room with it: checkRoom reports one, and a lamp out of the room lights
// nothing.

import { cross, dot, length, normalize, quatFromEuler, rotate, scale, sub, add, type Quat, type Vec3 } from './math.ts';
import { trig } from './exact-math.ts';
import { solidOf } from './gearing.ts';
import { wedgePoints } from './bounds.ts';
import { HEIGHT as BODY_HEIGHT, RADIUS as BODY_RADIUS } from './body.ts';
import type { LampDef, PanelDef, Point2, RoomDesc, ScreenDef, Shape, SheetDef } from './types.ts';

export type { Point2 };
/** A convex polygon on a panel or in a sheet: its corners counter-clockwise, in metres from the middle (u, v). */
export type Polygon2 = Point2[];
/** A stretch of an outline, from one point to the next, with what it bounds on its left. */
export type Edge2 = [Point2, Point2];

/** How many points a round part is taken by: round a cylinder's rims (as many as it is drawn with), and a ball's. */
export const ROUND = 32;
/** A solid is cut off this far in front of its lamp's own plane before it is projected: nearer, its shadow has no end. */
const NEAR = 1e-4;
/**
 * The light is worked out again once a body has moved this far (metres, or this much in any part of its turn's
 * quaternion) since it was last, or come into the room or left it, or the robot's feet have moved FEET_STILL: so a room at
 * rest costs nothing (a piece resting on another trembles by under a ten-thousandth of a millimetre a step, the robot's
 * feet standing still by up to 0.15 mm), and as the room is the same each time it is played, so is when. Shadows that far
 * apart do not differ to the eye, nor to any goal.
 */
const STILL = 1e-5, FEET_STILL = 1e-3;
/**
 * How far either side of an edge an outline looks to see what lies there, and how near another polygon's corner must
 * come to an edge to cut it (metres): two edges this near are one, as two cubes' shadows side by side share an edge.
 */
const SIDE = 1e-6;
/** A polygon or a cut of less area than this (square metres) is none. */
const SPECK = 1e-12;
/** The colour a screen or a plaque is painted (and a shadow on it is drawn a shade of). */
export const PANEL_COLOUR = '#f4f1e8';
/** How thick a screen or a plaque of its own is (metres), its face at its middle and the rest behind. */
export const PANEL_THICK = 0.012;
/** How thick a screen or a plaque drawn on a body is (metres): only drawn, on the body's face. */
export const PAINTED_THICK = 0.004;

/** Where a screen, a sheet or a plaque is now: its middle, the way it faces, and its right (u) and up (v), in the world. */
export interface Frame { at: Vec3; normal: Vec3; right: Vec3; up: Vec3; size: [number, number] }

/** What a screen shows: its shadow (convex pieces, overlapping, cut off at its edges), and how it lies on the shape. */
export interface ScreenState { shadow: Polygon2[]; cover: number; spill: number }
/** What a sheet of light shows: each part's cut, the outline of them all, and how they lie on the shape. */
export interface SheetState { cuts: Polygon2[]; outline: Edge2[]; cover: number; spill: number }

/** What the shadows read from the simulation that runs them. */
export interface ShadowHost {
  /** A body's pose now. */
  pose({ body }: { body: string }): { at: Vec3; rot: Quat };
  /** The body is in the room: not carried, and not shattered. */
  present({ body }: { body: string }): boolean;
  /** In a room with a body, where the robot's feet are now; else null. */
  feet(): Vec3 | null;
}

/**
 * A solid part as light meets it, in its body's frame: the corners of a convex solid (a round one's sampled), or a ball;
 * and its edges, the pairs of corners a plane cutting it cuts between (every pair, where they are not known: a hull's).
 */
interface Caster {
  /** The body it is a part of, or null for the robot's body. */
  body: string | null;
  corners: Vec3[];
  edges: [number, number][] | null;
  ball?: { centre: Vec3; radius: number };
  /** A sphere round it, to pass it over where light cannot meet it. */
  middle: Vec3;
  reach: number;
}

/** A solid part where it is now, in the world: its corners worked out only when asked for (a ball's seldom are). */
interface Placed { corners: () => Vec3[]; edges: [number, number][] | null; ball?: { centre: Vec3; radius: number }; middle: Vec3; reach: number }

/** Visit each edge of a solid: its own, or every pair of its corners. */
function eachEdge({ count, edges, visit }: { count: number; edges: [number, number][] | null; visit: (first: number, second: number) => void }): void {
  if (edges) { for (const [first, second] of edges) visit(first, second); return; }
  for (let first = 0; first < count; first++) for (let second = first + 1; second < count; second++) visit(first, second);
}

/** A body's pose this step: its turn as a matrix (row by row), and where its origin is. */
interface Pose { matrix: number[]; at: Vec3 }

/** A turn as a matrix, row by row. */
function matrixOf({ rotation }: { rotation: Quat }): number[] {
  const [x, y, z, w] = rotation;
  return [
    1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
    2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
    2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y),
  ];
}

/** A point in a body's frame, in the world. */
function placedAt({ pose, point }: { pose: Pose; point: Vec3 }): Vec3 {
  const [x, y, z] = point, m = pose.matrix;
  return [pose.at[0] + m[0] * x + m[1] * y + m[2] * z, pose.at[1] + m[3] * x + m[4] * y + m[5] * z, pose.at[2] + m[6] * x + m[7] * y + m[8] * z];
}

/** A box's 12 edges, its corners numbered 4x + 2y + z (each 0 on the - side, 1 on the +). */
const BOX_EDGES: [number, number][] = [];
for (let first = 0; first < 8; first++) for (const bit of [1, 2, 4]) if (!(first & bit)) BOX_EDGES.push([first, first | bit]);
/** A wedge's 9 edges, its corners as wedgePoints gives them: its two triangular ends, and the three between. */
const WEDGE_EDGES: [number, number][] = [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]];
/** A cylinder's edges, its corners round it two by two (bottom, top): up each side, and round each rim. */
const CYLINDER_EDGES: [number, number][] = Array.from({ length: ROUND }, (_, index): [number, number][] => {
  const next = (index + 1) % ROUND;
  return [[2 * index, 2 * index + 1], [2 * index, 2 * next], [2 * index + 1, 2 * next + 1]];
}).flat();

/**
 * The corners a part is taken by, in its body's frame, and its edges: a round solid by its rims, a ball by points over
 * its surface (only for one cut off by its lamp's plane or its screen's).
 */
function cornersOf({ shape, at, rot }: { shape: Shape; at: Vec3; rot: Vec3 }): { corners: Vec3[]; edges: [number, number][] | null; ball?: { centre: Vec3; radius: number } } {
  const solid = solidOf(shape);
  const turn = quatFromEuler(rot);
  const place = (point: Vec3): Vec3 => add(at, rotate(turn, point));
  let local: Vec3[], edges: [number, number][] | null;
  switch (solid.kind) {
    case 'box': {
      const [halfX, halfY, halfZ] = scale(solid.size, 0.5);
      local = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x * halfX, y * halfY, z * halfZ] as Vec3)));
      edges = BOX_EDGES;
      break;
    }
    case 'wedge': local = wedgePoints(solid.size); edges = WEDGE_EDGES; break;
    case 'hull': local = solid.points; edges = null; break;
    case 'ball': return { corners: spherePoints({ centre: at, radius: solid.radius }), edges: null, ball: { centre: at, radius: solid.radius } };
    case 'cylinder': case 'gear': {
      // As the view draws it: THREE.CylinderGeometry's points, at x = r sin a, z = r cos a.
      local = [];
      for (let index = 0; index < ROUND; index++) {
        const angle = (index / ROUND) * 2 * Math.PI;
        for (const y of [-solid.height / 2, solid.height / 2]) local.push([solid.radius * trig.sin(angle), y, solid.radius * trig.cos(angle)]);
      }
      edges = CYLINDER_EDGES;
      break;
    }
  }
  return { corners: local.map(place), edges };
}

/** Points over a ball, for the rare ball cut off by its lamp's plane or its screen's: rings of latitude, and the poles. */
function spherePoints({ centre, radius }: { centre: Vec3; radius: number }): Vec3[] {
  const points: Vec3[] = [add(centre, [0, radius, 0]), add(centre, [0, -radius, 0])];
  for (let ring = 1; ring < 8; ring++) {
    const latitude = (ring / 8) * Math.PI;
    for (let index = 0; index < 16; index++) {
      const longitude = (index / 16) * 2 * Math.PI;
      points.push(add(centre, scale([trig.sin(latitude) * trig.cos(longitude), trig.cos(latitude), trig.sin(latitude) * trig.sin(longitude)], radius)));
    }
  }
  return points;
}

/**
 * The robot's body as light meets it, from the middle of its capsule: rings round its straight part's ends and over its
 * round ends, and its top and bottom.
 */
function capsule(): { corners: Vec3[]; edges: [number, number][] } {
  const half = (BODY_HEIGHT - 2 * BODY_RADIUS) / 2, around = 16, latitudes = [0, Math.PI / 6, Math.PI / 3];
  const corners: Vec3[] = [[0, half + BODY_RADIUS, 0], [0, -half - BODY_RADIUS, 0]];
  /** Which corner is number `index` round the ring at latitude number `ring`, at the top end (0) or the bottom (1). */
  const at = ({ ring, end, index }: { ring: number; end: number; index: number }) => 2 + (ring * 2 + end) * around + (index % around);
  latitudes.forEach((latitude) => {
    for (const end of [1, -1]) {
      for (let index = 0; index < around; index++) {
        const longitude = (index / around) * 2 * Math.PI;
        corners.push([BODY_RADIUS * trig.cos(latitude) * trig.cos(longitude), end * (half + BODY_RADIUS * trig.sin(latitude)), BODY_RADIUS * trig.cos(latitude) * trig.sin(longitude)]);
      }
    }
  });
  // Round each ring; up each line of longitude from ring to ring and to the pole; and down the straight part.
  const edges: [number, number][] = [];
  for (let index = 0; index < around; index++) {
    for (const end of [0, 1]) {
      latitudes.forEach((_, ring) => {
        edges.push([at({ ring, end, index }), at({ ring, end, index: index + 1 })]);
        edges.push([at({ ring, end, index }), ring + 1 < latitudes.length ? at({ ring: ring + 1, end, index }) : end]);
      });
    }
    edges.push([at({ ring: 0, end: 0, index }), at({ ring: 0, end: 1, index })]);
  }
  return { corners, edges };
}

/** A sphere round some points: their middle, and the furthest of them from it. */
function sphereRound({ corners }: { corners: Vec3[] }): { middle: Vec3; reach: number } {
  const middle = scale(corners.reduce((sum, point) => add(sum, point), [0, 0, 0] as Vec3), 1 / corners.length);
  return { middle, reach: Math.max(...corners.map((point) => length(sub(point, middle)))) };
}

// --- flat geometry ----------------------------------------------------------------------------------------------------

/** How far `point` turns left of the line from `origin` through `toward` (twice the triangle's area, signed). */
const turnOf = ({ origin, toward, point }: { origin: Point2; toward: Point2; point: Point2 }): number =>
  (toward[0] - origin[0]) * (point[1] - origin[1]) - (toward[1] - origin[1]) * (point[0] - origin[0]);

/** A polygon's area, signed: positive when its corners run counter-clockwise. */
export function signedArea({ polygon }: { polygon: Point2[] }): number {
  let twice = 0;
  for (let index = 0; index < polygon.length; index++) {
    const from = polygon[index], to = polygon[(index + 1) % polygon.length];
    twice += from[0] * to[1] - to[0] * from[1];
  }
  return twice / 2;
}

/** The convex hull of some points, counter-clockwise, corners in a line left out; none if it has no area. */
export function convexHull({ points }: { points: Point2[] }): Polygon2 {
  if (points.length < 3) return [];
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (run: Point2[]): Point2[] => {
    const kept: Point2[] = [];
    for (const point of run) {
      while (kept.length >= 2 && turnOf({ origin: kept[kept.length - 2], toward: kept[kept.length - 1], point }) <= 0) kept.pop();
      kept.push(point);
    }
    return kept.slice(0, -1);
  };
  const hull = [...half(sorted), ...half(sorted.reverse())];
  return signedArea({ polygon: hull }) > SPECK ? hull : [];
}

/** What of a convex polygon lies on the side of the line where `across · point <= offset`. */
function clipHalf({ polygon, across, offset }: { polygon: Polygon2; across: Point2; offset: number }): Polygon2 {
  const kept: Polygon2 = [];
  const beyond = (point: Point2) => across[0] * point[0] + across[1] * point[1] - offset;
  for (let index = 0; index < polygon.length; index++) {
    const here = polygon[index], next = polygon[(index + 1) % polygon.length];
    const hereBeyond = beyond(here), nextBeyond = beyond(next);
    if (hereBeyond <= 0) kept.push(here);
    if ((hereBeyond < 0 && nextBeyond > 0) || (hereBeyond > 0 && nextBeyond < 0)) {
      const share = hereBeyond / (hereBeyond - nextBeyond);
      kept.push([here[0] + (next[0] - here[0]) * share, here[1] + (next[1] - here[1]) * share]);
    }
  }
  return kept;
}

/** What of a convex polygon lies within a rectangle `size` across, centred on the middle. */
export function clipToRectangle({ polygon, size }: { polygon: Polygon2; size: [number, number] }): Polygon2 {
  let clipped = polygon;
  for (const [across, offset] of [[[1, 0], size[0] / 2], [[-1, 0], size[0] / 2], [[0, 1], size[1] / 2], [[0, -1], size[1] / 2]] as [Point2, number][]) {
    if (clipped.length < 3) return [];
    clipped = clipHalf({ polygon: clipped, across, offset });
  }
  return signedArea({ polygon: clipped }) > SPECK ? clipped : [];
}

interface Box2 { minU: number; minV: number; maxU: number; maxV: number }
const boxOf = ({ points }: { points: Point2[] }): Box2 => {
  const box = { minU: Infinity, minV: Infinity, maxU: -Infinity, maxV: -Infinity };
  for (const [u, v] of points) {
    box.minU = Math.min(box.minU, u); box.maxU = Math.max(box.maxU, u);
    box.minV = Math.min(box.minV, v); box.maxV = Math.max(box.maxV, v);
  }
  return box;
};

/** The point (u, v) lies strictly inside the convex polygon (counter-clockwise). */
function strictlyInside({ polygon, box, u, v }: { polygon: Polygon2; box: Box2; u: number; v: number }): boolean {
  if (u <= box.minU || u >= box.maxU || v <= box.minV || v >= box.maxV) return false;
  for (let index = 0, last = polygon.length - 1; index < polygon.length; last = index++) {
    const from = polygon[last], to = polygon[index];
    if ((to[0] - from[0]) * (v - from[1]) - (to[1] - from[1]) * (u - from[0]) <= 0) return false;
  }
  return true;
}

/** The point (u, v) lies inside the convex polygon (counter-clockwise) by more than `margin` from every edge. */
function insideBy({ polygon, box, u, v, margin }: { polygon: Polygon2; box: Box2; u: number; v: number; margin: number }): boolean {
  if (u <= box.minU + margin || u >= box.maxU - margin || v <= box.minV + margin || v >= box.maxV - margin) return false;
  for (let index = 0, last = polygon.length - 1; index < polygon.length; last = index++) {
    const from = polygon[last], to = polygon[index];
    const runU = to[0] - from[0], runV = to[1] - from[1];
    if (runU * (v - from[1]) - runV * (u - from[0]) <= margin * trig.hypot(runU, runV)) return false;
  }
  return true;
}

/** A chain of corners in order along u: each corner's u and v, and the slope of the stretch from it to the next. */
interface Chain { u: number[]; v: number[]; rise: number[] }

/**
 * A convex polygon (counter-clockwise) as its two chains of corners from its leftmost corner to its rightmost: the one
 * along its foot (its corners in their own order) and the one along its top (theirs backwards). A stretch that does not
 * run on along u (an upright edge, or one that rounding turns a hair backwards) has slope 0, and is passed over.
 */
function chainsOf({ polygon }: { polygon: Polygon2 }): { foot: Chain; top: Chain } {
  let left = 0, right = 0;
  polygon.forEach(([u, v], index) => {
    if (u < polygon[left][0] || (u === polygon[left][0] && v < polygon[left][1])) left = index;
    if (u > polygon[right][0] || (u === polygon[right][0] && v > polygon[right][1])) right = index;
  });
  const chainOf = ({ step }: { step: number }): Chain => {
    const chain: Chain = { u: [], v: [], rise: [] };
    for (let index = left; ; index = (index + step + polygon.length) % polygon.length) {
      chain.u.push(polygon[index][0]);
      chain.v.push(polygon[index][1]);
      if (index === right) break;
    }
    for (let at = 0; at + 1 < chain.u.length; at++) {
      const run = chain.u[at + 1] - chain.u[at];
      chain.rise.push(run > 0 ? (chain.v[at + 1] - chain.v[at]) / run : 0);
    }
    return chain;
  };
  return { foot: chainOf({ step: 1 }), top: chainOf({ step: -1 }) };
}

/**
 * Where two chains cross, strictly between the ends of the span along u that two of their stretches share: the u of each
 * crossing, added to `cuts`. Each pair of stretches whose spans overlap is tried once, walking both chains together.
 */
function crossingsOf({ first, second, cuts }: { first: Chain; second: Chain; cuts: number[] }): void {
  const firstU = first.u, firstV = first.v, firstRise = first.rise, secondU = second.u, secondV = second.v, secondRise = second.rise;
  for (let inFirst = 0, inSecond = 0; inFirst + 1 < firstU.length && inSecond + 1 < secondU.length;) {
    const from = Math.max(firstU[inFirst], secondU[inSecond]), to = Math.min(firstU[inFirst + 1], secondU[inSecond + 1]);
    if (from < to) {
      // How far the first runs above the second at each end of the span they share.
      const gapFrom = firstV[inFirst] + firstRise[inFirst] * (from - firstU[inFirst]) - secondV[inSecond] - secondRise[inSecond] * (from - secondU[inSecond]);
      const gapTo = firstV[inFirst] + firstRise[inFirst] * (to - firstU[inFirst]) - secondV[inSecond] - secondRise[inSecond] * (to - secondU[inSecond]);
      if ((gapFrom < 0 && gapTo > 0) || (gapFrom > 0 && gapTo < 0)) cuts.push(from + ((to - from) * gapFrom) / (gapFrom - gapTo));
    }
    const firstEnds = firstU[inFirst + 1], secondEnds = secondU[inSecond + 1];
    if (firstEnds <= secondEnds) inFirst++;
    if (secondEnds <= firstEnds) inSecond++;
  }
}

/**
 * The area of the union of convex polygons (counter-clockwise; they may overlap), and its middle (the centre of its
 * area), by strips across u: cut at every corner and wherever two polygons' edges cross, so that within a strip each
 * polygon spans the stretch between two straight edges, no edge crosses another, and the union crosses it in runs
 * between edges that stay the same all across it, whose areas and moments are summed exactly. Nothing here looks
 * across an edge by a tolerance, so an edge shared or nearly shared, or a sliver thinner than any tolerance (as a shadow
 * cut to a piece of a shape it only touches is), changes the area by no more than the sliver's own; and a crossing that
 * rounding misplaces, or misses between two edges all but parallel, by no more than the sliver between those two.
 */
export function unionArea({ polygons }: { polygons: Polygon2[] }): { area: number; middle: Point2 } {
  const kept = polygons.filter((polygon) => polygon.length >= 3);
  const chains = kept.map((polygon) => chainsOf({ polygon })), boxes = kept.map((polygon) => boxOf({ points: polygon }));
  const found: number[] = [];
  chains.forEach(({ foot, top }, index) => {
    found.push(...foot.u, ...top.u);
    const box = boxes[index];
    for (let other = index + 1; other < chains.length; other++) {
      const otherBox = boxes[other];
      if (otherBox.minU >= box.maxU || otherBox.maxU <= box.minU || otherBox.minV > box.maxV || otherBox.maxV < box.minV) continue;
      for (const first of [foot, top]) for (const second of [chains[other].foot, chains[other].top]) crossingsOf({ first, second, cuts: found });
    }
  });
  const cuts = Float64Array.from(found).sort();
  const count = kept.length;
  const byLeft = kept.map((_, index) => index).sort((a, b) => boxes[a].minU - boxes[b].minU);
  const leftOf = Float64Array.from(boxes, (box) => box.minU), rightOf = Float64Array.from(boxes, (box) => box.maxU);
  // Which stretch of its foot and of its top each polygon is on: they only move on, strip by strip.
  const onFoot = new Int32Array(count), onTop = new Int32Array(count);
  // The polygons the strip crosses, kept in order of their feet: from one strip to the next that order changes only
  // where edges cross, so sorting it again by insertion costs little.
  const active: number[] = [];
  // Each polygon's span across the strip's middle: its foot and top, as heights there and slopes.
  const low = new Float64Array(count), lowSlope = new Float64Array(count), high = new Float64Array(count), highSlope = new Float64Array(count);
  let area = 0, momentU = 0, momentV = 0, entered = 0;
  for (let index = 0; index + 1 < cuts.length; index++) {
    const from = cuts[index], to = cuts[index + 1];
    if (!(to > from)) continue;
    // The strip's middle, its width, and its width's second moment about its middle.
    const middle = (from + to) / 2, width = to - from, spread = (width * width * width) / 12;
    while (entered < count && leftOf[byLeft[entered]] < middle) active.push(byLeft[entered++]);
    let still = 0;
    for (let at = 0; at < active.length; at++) {
      const polygon = active[at];
      if (rightOf[polygon] <= middle) continue;
      active[still++] = polygon;
      const { foot, top } = chains[polygon];
      let footAlong = onFoot[polygon], topAlong = onTop[polygon];
      while (footAlong + 2 < foot.u.length && foot.u[footAlong + 1] <= middle) footAlong++;
      while (topAlong + 2 < top.u.length && top.u[topAlong + 1] <= middle) topAlong++;
      onFoot[polygon] = footAlong;
      onTop[polygon] = topAlong;
      const footRise = foot.rise[footAlong], topRise = top.rise[topAlong];
      const footAt = foot.v[footAlong] + footRise * (middle - foot.u[footAlong]), topAt = top.v[topAlong] + topRise * (middle - top.u[topAlong]);
      // The lower of the two is its foot, so a polygon turned clockwise is measured all the same.
      const footLower = footAt <= topAt;
      low[polygon] = footLower ? footAt : topAt;
      lowSlope[polygon] = footLower ? footRise : topRise;
      high[polygon] = footLower ? topAt : footAt;
      highSlope[polygon] = footLower ? topRise : footRise;
    }
    active.length = still;
    for (let at = 1; at < active.length; at++) {
      const polygon = active[at], polygonLow = low[polygon];
      let before = at - 1;
      for (; before >= 0 && low[active[before]] > polygonLow; before--) active[before + 1] = active[before];
      active[before + 1] = polygon;
    }
    // Spans that overlap or touch are one run, from the lowest foot to the highest top: the same edges all across.
    for (let at = 0; at < active.length;) {
      const bottom = low[active[at]], bottomSlope = lowSlope[active[at]];
      let ceiling = high[active[at]], ceilingSlope = highSlope[active[at]];
      for (at++; at < active.length && low[active[at]] <= ceiling; at++) {
        if (high[active[at]] > ceiling) { ceiling = high[active[at]]; ceilingSlope = highSlope[active[at]]; }
      }
      const runHeight = ceiling - bottom;
      area += width * runHeight;
      momentU += middle * width * runHeight + (ceilingSlope - bottomSlope) * spread;
      momentV += (width * (ceiling * ceiling - bottom * bottom) + (ceilingSlope * ceilingSlope - bottomSlope * bottomSlope) * spread) / 2;
    }
  }
  return { area, middle: area > SPECK ? [momentU / area, momentV / area] : [0, 0] };
}

/**
 * The outline of the union of convex polygons (counter-clockwise; they may overlap), as its edges, each with the union
 * on its left; and the union's area and its middle, from unionArea. Each polygon's edge is cut wherever another
 * polygon's edge crosses it or one of its ends lies on it (within SIDE, as a corner touching it does or an edge running
 * along it), and a piece of it is kept unless another polygon lies just outside it (it is inside the union), or an
 * earlier polygon lies just inside it (the two share it, running the same way, and it is kept once, as the earlier
 * one's). What lies near an edge or a point is found on a grid over the polygons, so an edge is tried only against the
 * edges near it. The outline is only drawn: beside a sliver thinner than SIDE a piece may be kept twice, on the same
 * line or a hair apart, which no one sees, and which is why the area is not summed along it.
 */
export function unionOutline({ polygons }: { polygons: Polygon2[] }): { edges: Edge2[]; area: number; middle: Point2 } {
  const edges: Edge2[] = [];
  const { area, middle } = unionArea({ polygons });
  const total = polygons.reduce((sum, polygon) => sum + polygon.length, 0);
  if (!total) return { edges, area, middle };
  // Every edge, from its polygon's corner to the next, and the polygon it is of.
  const fromU = new Float64Array(total), fromV = new Float64Array(total), toU = new Float64Array(total), toV = new Float64Array(total);
  const owner = new Int32Array(total);
  const boxes = polygons.map((polygon) => boxOf({ points: polygon }));
  let count = 0;
  polygons.forEach((polygon, index) => {
    polygon.forEach((corner, at) => {
      const next = polygon[(at + 1) % polygon.length];
      fromU[count] = corner[0]; fromV[count] = corner[1]; toU[count] = next[0]; toV[count] = next[1]; owner[count] = index;
      count++;
    });
  });
  // The grid: about four edges a cell, at most 64 cells a side.
  const all = boxes.reduce((box, each) => ({ minU: Math.min(box.minU, each.minU), minV: Math.min(box.minV, each.minV), maxU: Math.max(box.maxU, each.maxU), maxV: Math.max(box.maxV, each.maxV) }));
  const cells = Math.max(1, Math.min(64, Math.ceil(Math.sqrt(total / 4))));
  const spanU = all.maxU - all.minU || 1, spanV = all.maxV - all.minV || 1;
  const columnOf = (u: number) => Math.min(cells - 1, Math.max(0, Math.floor(((u - all.minU) / spanU) * cells)));
  const rowOf = (v: number) => Math.min(cells - 1, Math.max(0, Math.floor(((v - all.minV) / spanV) * cells)));
  const edgesIn: number[][] = Array.from({ length: cells * cells }, () => []);
  const polygonsIn: number[][] = Array.from({ length: cells * cells }, () => []);
  const file = ({ lists, box, item }: { lists: number[][]; box: Box2; item: number }) => {
    for (let row = rowOf(box.minV - SIDE); row <= rowOf(box.maxV + SIDE); row++) {
      for (let column = columnOf(box.minU - SIDE); column <= columnOf(box.maxU + SIDE); column++) lists[row * cells + column].push(item);
    }
  };
  const edgeBox = (edge: number): Box2 => ({
    minU: Math.min(fromU[edge], toU[edge]), maxU: Math.max(fromU[edge], toU[edge]), minV: Math.min(fromV[edge], toV[edge]), maxV: Math.max(fromV[edge], toV[edge]),
  });
  for (let edge = 0; edge < total; edge++) file({ lists: edgesIn, box: edgeBox(edge), item: edge });
  boxes.forEach((box, index) => file({ lists: polygonsIn, box, item: index }));
  /** Some polygon but `except` (and, with `before`, only one earlier than it) holds the point strictly inside. */
  const held = ({ u, v, except, before }: { u: number; v: number; except: number; before: boolean }): boolean => {
    for (const index of polygonsIn[rowOf(v) * cells + columnOf(u)]) {
      if (index === except || (before && index > except)) continue;
      if (strictlyInside({ polygon: polygons[index], box: boxes[index], u, v })) return true;
    }
    return false;
  };
  /**
   * Some one polygon but the edge's own holds both its ends, and so (being convex) all of it, further inside than three
   * times SIDE: then every piece of it would be dropped as inside the union, and so would any piece of another edge
   * running within SIDE of it, which the rule for shared pieces might otherwise leave to it. Nearer its edge than that, an
   * edge is cut and its pieces judged as any other's: one lying a float's width inside another polygon's edge, running
   * the same way, may be the one of the two that is kept.
   */
  const swallowed = (edge: number): boolean => {
    for (const index of polygonsIn[rowOf(fromV[edge]) * cells + columnOf(fromU[edge])]) {
      if (index === owner[edge]) continue;
      if (insideBy({ polygon: polygons[index], box: boxes[index], u: fromU[edge], v: fromV[edge], margin: 3 * SIDE })
        && insideBy({ polygon: polygons[index], box: boxes[index], u: toU[edge], v: toV[edge], margin: 3 * SIDE })) return true;
    }
    return false;
  };

  const tried = new Int32Array(total).fill(-1);
  for (let edge = 0; edge < total; edge++) {
    const startU = fromU[edge], startV = fromV[edge], runU = toU[edge] - startU, runV = toV[edge] - startV;
    const runLength = trig.hypot(runU, runV);
    if (runLength < SIDE || swallowed(edge)) continue;
    const box = edgeBox(edge);
    const cuts = [0, 1];
    for (let row = rowOf(box.minV - SIDE); row <= rowOf(box.maxV + SIDE); row++) {
      for (let column = columnOf(box.minU - SIDE); column <= columnOf(box.maxU + SIDE); column++) {
        for (const other of edgesIn[row * cells + column]) {
          if (tried[other] === edge || owner[other] === owner[edge]) continue;
          tried[other] = edge;
          const otherStartU = fromU[other], otherStartV = fromV[other], otherEndU = toU[other], otherEndV = toV[other];
          if (Math.min(otherStartU, otherEndU) > box.maxU + SIDE || Math.max(otherStartU, otherEndU) < box.minU - SIDE
            || Math.min(otherStartV, otherEndV) > box.maxV + SIDE || Math.max(otherStartV, otherEndV) < box.minV - SIDE) continue;
          const otherRunU = otherEndU - otherStartU, otherRunV = otherEndV - otherStartV;
          const otherLength = trig.hypot(otherRunU, otherRunV);
          if (otherLength < SIDE) continue;
          // Where the other edge crosses this one.
          const offsetU = otherStartU - startU, offsetV = otherStartV - startV;
          const denominator = runU * otherRunV - runV * otherRunU;
          if (Math.abs(denominator) > 1e-9 * runLength * otherLength) {
            const share = (offsetU * otherRunV - offsetV * otherRunU) / denominator;
            const otherShare = (offsetU * runV - offsetV * runU) / denominator;
            const slack = SIDE / otherLength;
            if (share > 0 && share < 1 && otherShare >= -slack && otherShare <= 1 + slack) cuts.push(share);
          }
          // Where either of its ends lies on this one.
          const startShare = (offsetU * runU + offsetV * runV) / (runLength * runLength);
          if (startShare > 0 && startShare < 1 && Math.abs(runU * offsetV - runV * offsetU) / runLength <= SIDE) cuts.push(startShare);
          const towardU = otherEndU - startU, towardV = otherEndV - startV;
          const endShare = (towardU * runU + towardV * runV) / (runLength * runLength);
          if (endShare > 0 && endShare < 1 && Math.abs(runU * towardV - runV * towardU) / runLength <= SIDE) cuts.push(endShare);
        }
      }
    }
    cuts.sort((a, b) => a - b);
    const outwardU = runV / runLength, outwardV = -runU / runLength;
    for (let piece = 0; piece + 1 < cuts.length; piece++) {
      if ((cuts[piece + 1] - cuts[piece]) * runLength < SIDE) continue;
      const half = (cuts[piece] + cuts[piece + 1]) / 2;
      const middleU = startU + runU * half, middleV = startV + runV * half;
      if (held({ u: middleU + SIDE * outwardU, v: middleV + SIDE * outwardV, except: owner[edge], before: false })) continue;
      if (held({ u: middleU - SIDE * outwardU, v: middleV - SIDE * outwardV, except: owner[edge], before: true })) continue;
      const start: Point2 = [startU + runU * cuts[piece], startV + runV * cuts[piece]];
      const end: Point2 = [startU + runU * cuts[piece + 1], startV + runV * cuts[piece + 1]];
      edges.push([start, end]);
    }
  }
  return { edges, area, middle };
}

/** The polygons moved by `by`. */
const moved = ({ polygons, by }: { polygons: Polygon2[]; by: Point2 }): Polygon2[] =>
  polygons.map((polygon) => polygon.map(([u, v]) => [u + by[0], v + by[1]] as Point2));

/**
 * How `shape` (convex pieces, not overlapping) is covered by `region` (convex polygons, which may overlap), as shares of
 * the shape's area: how much of the shape lies under the region, and how much of the region lies outside the shape. What
 * of the region lies on the shape is the region cut to each piece in turn, joined.
 */
export function overlapOf({ region, shape, shapeArea, regionArea }: { region: Polygon2[]; shape: Polygon2[]; shapeArea: number; regionArea: number }): { cover: number; spill: number } {
  if (!(shapeArea > SPECK) || !region.length) return { cover: 0, spill: 0 };
  const regionBoxes = region.map((polygon) => boxOf({ points: polygon }));
  let common = 0;
  for (const piece of shape) {
    const pieceBox = boxOf({ points: piece });
    const inside = region.flatMap((polygon, index) => {
      const box = regionBoxes[index];
      if (box.minU >= pieceBox.maxU || box.maxU <= pieceBox.minU || box.minV >= pieceBox.maxV || box.maxV <= pieceBox.minV) return [];
      const clipped = clipToConvex({ polygon, by: piece });
      return clipped.length ? [clipped] : [];
    });
    common += unionArea({ polygons: inside }).area;
  }
  // Not held to [0, 1]: the areas are exact but for rounding, so a share outside it is a fault to be seen, not hidden.
  return { cover: common / shapeArea, spill: (regionArea - common) / shapeArea };
}

/** What of a convex polygon lies inside another (both counter-clockwise). */
export function clipToConvex({ polygon, by }: { polygon: Polygon2; by: Polygon2 }): Polygon2 {
  let clipped = polygon;
  for (let index = 0; index < by.length; index++) {
    if (clipped.length < 3) return [];
    const from = by[index], to = by[(index + 1) % by.length];
    // Inside lies on the left of each of its edges.
    const across: Point2 = [to[1] - from[1], from[0] - to[0]];
    clipped = clipHalf({ polygon: clipped, across, offset: across[0] * from[0] + across[1] * from[1] });
  }
  return signedArea({ polygon: clipped }) > SPECK ? clipped : [];
}

/** What is wrong with a shape painted for a screen or a sheet: a piece not convex or of no area, or pieces overlapping. */
export function shapeProblems({ name, shape }: { name: string; shape: Point2[][] }): string[] {
  const problems: string[] = [];
  shape.forEach((piece, index) => {
    const convex = piece.length >= 3 && signedArea({ polygon: piece }) > SPECK
      && piece.every((corner, at) => turnOf({ origin: corner, toward: piece[(at + 1) % piece.length], point: piece[(at + 2) % piece.length] }) >= -SPECK);
    if (!convex) problems.push(`${name}: piece ${index + 1} of its shape is not convex, with its corners counter-clockwise: cut it into convex pieces`);
  });
  if (problems.length) return problems;
  const sum = shape.reduce((total, piece) => total + signedArea({ polygon: piece }), 0);
  if (Math.abs(unionArea({ polygons: shape }).area - sum) > 1e-6 * Math.max(sum, 1e-6)) problems.push(`${name}: the pieces of its shape overlap`);
  return problems;
}

// --- the light in a room -----------------------------------------------------------------------------------------------

/** A panel in the world, from its body's pose: middle, normal, right and up. */
function framed({ panel, pose }: { panel: PanelDef; pose: { at: Vec3; rot: Quat } }): Frame {
  const normal = normalize(rotate(pose.rot, panel.normal)), up = normalize(rotate(pose.rot, panel.up));
  return { at: add(pose.at, rotate(pose.rot, panel.at)), normal, up, right: cross(up, normal), size: panel.size };
}

/** A point in a frame's plane: how far right of its middle and up from it. */
const onFrame = ({ frame, point }: { frame: Frame; point: Vec3 }): Point2 => {
  const offset = sub(point, frame.at);
  return [dot(offset, frame.right), dot(offset, frame.up)];
};

/**
 * The shadow a placed solid casts from the lamp at `lamp` (in the world), `depth` in front of the screen, onto the
 * screen's plane: a convex polygon, not yet cut off at the screen's edges. A solid is cut off by the screen's plane and
 * just in front of the lamp's own, so only what lies between them casts.
 */
function shadowOf({ solid, frame, lamp, depth }: { solid: Placed; frame: Frame; lamp: Vec3; depth: number }): Polygon2 {
  const lampOnScreen = onFrame({ frame, point: lamp });
  const project = (point: Vec3): Point2 => {
    const height = dot(sub(point, frame.at), frame.normal);
    const onScreen = onFrame({ frame, point });
    const stretch = depth / (depth - height);
    return [lampOnScreen[0] + (onScreen[0] - lampOnScreen[0]) * stretch, lampOnScreen[1] + (onScreen[1] - lampOnScreen[1]) * stretch];
  };
  const far = depth - NEAR;
  const ball = solid.ball;
  if (ball) {
    const height = dot(sub(ball.centre, frame.at), frame.normal);
    if (height - ball.radius >= far || height + ball.radius <= 0) return [];
    const toLamp = sub(lamp, ball.centre), distance = length(toLamp);
    // The lamp outside it: its shadow is the shadow of the circle where the light grazes it, of what of that circle
    // stands in front of the screen; and where some does not (a ball sunk a hair into a screen laid on the floor), of the
    // circle where the screen's plane cuts it too, which is its own shadow. (A ball reaching the lamp's own plane is cast
    // from points over it, below, cut off there.)
    if (distance > ball.radius) {
      const axis = scale(toLamp, 1 / distance);
      const graze = add(ball.centre, scale(axis, (ball.radius * ball.radius) / distance));
      const radius = ball.radius * Math.sqrt(1 - (ball.radius * ball.radius) / (distance * distance));
      const first = normalize(Math.abs(axis[0]) < 0.9 ? cross(axis, [1, 0, 0]) : cross(axis, [0, 1, 0])), second = cross(axis, first);
      const rim = Array.from({ length: ROUND }, (_, index) => {
        const angle = (index / ROUND) * 2 * Math.PI;
        return add(graze, add(scale(first, radius * trig.cos(angle)), scale(second, radius * trig.sin(angle))));
      });
      const rimHeights = rim.map((point) => dot(sub(point, frame.at), frame.normal));
      if (rimHeights.every((rimHeight) => rimHeight < far)) {
        const outline: Point2[] = rim.filter((_, index) => rimHeights[index] >= 0).map(project);
        if (outline.length < rim.length && Math.abs(height) < ball.radius) {
          const cutRadius = Math.sqrt(ball.radius * ball.radius - height * height), [u, v] = onFrame({ frame, point: ball.centre });
          for (let index = 0; index < ROUND; index++) {
            const angle = (index / ROUND) * 2 * Math.PI;
            outline.push([u + cutRadius * trig.cos(angle), v + cutRadius * trig.sin(angle)]);
          }
        }
        return convexHull({ points: outline });
      }
    }
  }
  const corners = solid.corners();
  const heights = corners.map((corner) => dot(sub(corner, frame.at), frame.normal));
  if (heights.every((height) => height >= far) || heights.every((height) => height <= 0)) return [];
  // A corner on the screen's face (a block standing on a screen laid on the floor) casts where it stands.
  const kept: Vec3[] = corners.filter((_, index) => heights[index] >= 0 && heights[index] <= far);
  if (kept.length < corners.length) {
    // Cut off: where each edge crosses the screen's plane or the lamp's.
    eachEdge({
      count: corners.length, edges: solid.edges, visit: (first, second) => {
        for (const level of [0, far]) {
          const firstAbove = heights[first] - level, secondAbove = heights[second] - level;
          if ((firstAbove < 0 && secondAbove > 0) || (firstAbove > 0 && secondAbove < 0)) {
            kept.push(add(corners[first], scale(sub(corners[second], corners[first]), firstAbove / (firstAbove - secondAbove))));
          }
        }
      },
    });
  }
  return convexHull({ points: kept.map(project) });
}

/** Where a sheet's plane cuts a placed solid: a convex polygon in the sheet, not yet cut off at its edges; or none. */
function cutOf({ solid, frame }: { solid: Placed; frame: Frame }): Polygon2 {
  const ball = solid.ball;
  if (ball) {
    const height = dot(sub(ball.centre, frame.at), frame.normal);
    if (Math.abs(height) >= ball.radius) return [];
    const radius = Math.sqrt(ball.radius * ball.radius - height * height), centre = onFrame({ frame, point: ball.centre });
    return Array.from({ length: ROUND }, (_, index) => {
      const angle = (index / ROUND) * 2 * Math.PI;
      return [centre[0] + radius * trig.cos(angle), centre[1] + radius * trig.sin(angle)] as Point2;
    });
  }
  const corners = solid.corners();
  const heights = corners.map((corner) => dot(sub(corner, frame.at), frame.normal));
  if (heights.every((height) => height > 0) || heights.every((height) => height < 0)) return [];
  const points: Point2[] = corners.filter((_, index) => heights[index] === 0).map((point) => onFrame({ frame, point }));
  eachEdge({
    count: corners.length, edges: solid.edges, visit: (first, second) => {
      const firstAbove = heights[first], secondAbove = heights[second];
      if ((firstAbove < 0 && secondAbove > 0) || (firstAbove > 0 && secondAbove < 0)) {
        points.push(onFrame({ frame, point: add(corners[first], scale(sub(corners[second], corners[first]), firstAbove / (firstAbove - secondAbove))) }));
      }
    },
  });
  return convexHull({ points });
}

interface Screen { def: ScreenDef; lamp: LampDef; target: Polygon2[]; targetArea: number }
interface Sheet { def: SheetDef; target: Polygon2[]; targetArea: number; targetMiddle: Point2 }

/** A room's lamps, screens and sheets of light, worked out afresh each step. */
export class Shadows {
  private readonly host: ShadowHost;
  private readonly casters: Caster[] = [];
  private readonly screens: Screen[];
  private readonly sheets: Sheet[];
  private readonly lamps: Map<string, LampDef>;
  private readonly screenStates = new Map<string, ScreenState>();
  private readonly sheetStates = new Map<string, SheetState>();
  /** Each caster where it is this step, and each body's pose, worked out the first time a screen or sheet asks. */
  private readonly placed = new Map<number, Placed | null>();
  private readonly poses = new Map<string | null, Pose | null>();
  /** Every body, and where each stood when the light was last worked out (see STILL). */
  private readonly bodyIds: string[];
  private seen: (number[] | null)[] | null = null;

  /** The room's light, or null in a room with no screen and no sheet. */
  static of({ desc, host }: { desc: RoomDesc; host: ShadowHost }): Shadows | null {
    return desc.shadows && (desc.shadows.screens.length || desc.shadows.sheets.length) ? new Shadows({ desc, host }) : null;
  }

  private constructor({ desc, host }: { desc: RoomDesc; host: ShadowHost }) {
    this.host = host;
    this.bodyIds = desc.bodies.map((body) => body.id);
    const light = desc.shadows!;
    this.lamps = new Map(light.lamps.map((lamp) => [lamp.id, lamp]));
    for (const body of desc.bodies) {
      for (const part of body.parts) {
        if (part.visualOnly || part.clear || part.splitter) continue;
        const { corners, edges, ball } = cornersOf({ shape: part.shape, at: part.at, rot: part.rot });
        this.casters.push({ body: body.id, corners, edges, ball, ...sphereRound({ corners }) });
      }
    }
    if (desc.body) {
      const { corners, edges } = capsule();
      this.casters.push({ body: null, corners, edges, ...sphereRound({ corners }) });
    }
    this.screens = light.screens.map((def) => ({
      def, lamp: this.lamps.get(def.lamp)!, target: def.target, targetArea: unionArea({ polygons: def.target }).area,
    }));
    this.sheets = light.sheets.map((def) => {
      const { area, middle } = unionArea({ polygons: def.target });
      return { def, target: def.target, targetArea: area, targetMiddle: middle };
    });
  }

  /** A body's pose now (null: the robot's capsule, its middle over its feet), or null where it is out of the room. */
  private poseOf({ body }: { body: string | null }): Pose | null {
    if (this.poses.has(body)) return this.poses.get(body)!;
    let pose: Pose | null = null;
    if (body === null) {
      const feet = this.host.feet();
      if (feet) pose = { matrix: matrixOf({ rotation: [0, 0, 0, 1] }), at: add(feet, [0, BODY_HEIGHT / 2, 0]) };
    } else if (this.host.present({ body })) {
      const { at, rot } = this.host.pose({ body });
      pose = { matrix: matrixOf({ rotation: rot }), at };
    }
    this.poses.set(body, pose);
    return pose;
  }

  /** A caster where it is now, or null where it is out of the room. */
  private place({ index }: { index: number }): Placed | null {
    if (this.placed.has(index)) return this.placed.get(index)!;
    const caster = this.casters[index];
    const pose = this.poseOf({ body: caster.body });
    let placed: Placed | null = null;
    if (pose) {
      let corners: Vec3[] | null = null;
      placed = {
        corners: () => (corners ??= caster.corners.map((point) => placedAt({ pose, point }))),
        edges: caster.edges, middle: placedAt({ pose, point: caster.middle }), reach: caster.reach,
        ...(caster.ball ? { ball: { centre: placedAt({ pose, point: caster.ball.centre }), radius: caster.ball.radius } } : {}),
      };
    }
    this.placed.set(index, placed);
    return placed;
  }

  /** Where every body stands now (its position and turn's quaternion; null out of the room), then the robot's feet. */
  private standing(): (number[] | null)[] {
    const bodies = this.bodyIds.map((body) => {
      if (!this.host.present({ body })) return null;
      const { at, rot } = this.host.pose({ body });
      return [...at, ...rot];
    });
    return [...bodies, this.host.feet()];
  }

  /** Work out every screen's shadow and every sheet's cut as the room stands now, unless nothing has moved (see STILL). */
  update(): void {
    const now = this.standing();
    const still = this.seen !== null && now.every((values, index) => {
      const was = this.seen![index], within = index < this.bodyIds.length ? STILL : FEET_STILL;
      return values === null ? was === null : was !== null && values.every((value, at) => Math.abs(value - was[at]) <= within);
    });
    if (still) return;
    this.seen = now;
    this.placed.clear();
    this.poses.clear();
    for (const screen of this.screens) this.screenStates.set(screen.def.id, this.shade({ screen }));
    for (const sheet of this.sheets) this.sheetStates.set(sheet.def.id, this.cut({ sheet }));
  }

  private shade({ screen }: { screen: Screen }): ScreenState {
    const frame = this.frame({ id: screen.def.id });
    const lampPose = this.host.pose({ body: screen.lamp.body });
    const lamp = add(lampPose.at, rotate(lampPose.rot, screen.lamp.at));
    const depth = dot(sub(lamp, frame.at), frame.normal);
    const shadow: Polygon2[] = [];
    const lampOnScreen = onFrame({ frame, point: lamp }), far = depth - NEAR;
    const stretch = (height: number) => depth / (depth - height);
    // A lamp behind its screen lights nothing on its face; nor does one out of the room, or on a screen out of it (which
    // checkRoom reports: neither goes on a piece the player carries).
    const inRoom = this.host.present({ body: screen.lamp.body }) && this.host.present({ body: screen.def.body });
    if (depth > NEAR && inRoom) {
      this.casters.forEach((caster, index) => {
        if (caster.body === screen.lamp.body || caster.body === screen.def.body) return;
        const solid = this.place({ index });
        if (!solid) return;
        const height = dot(sub(solid.middle, frame.at), frame.normal);
        if (height + solid.reach <= 0 || height - solid.reach >= far) return;
        // Passed over where its shadow cannot reach the screen: a point within `reach` of the middle casts no further
        // from where the middle casts than `reach` stretched at most, and the middle's way from under the lamp stretched by
        // as much as stretching differs over the solid. (Not one reaching the lamp's plane, whose shadow has no end.)
        if (height + solid.reach < far) {
          const most = stretch(height + solid.reach), least = stretch(Math.max(0, height - solid.reach)), middle = stretch(height);
          const [u, v] = onFrame({ frame, point: solid.middle });
          const fromLamp = trig.hypot(u - lampOnScreen[0], v - lampOnScreen[1]);
          const reach = solid.reach * most + fromLamp * (Math.max(most, middle) - Math.min(least, middle));
          const castU = lampOnScreen[0] + (u - lampOnScreen[0]) * middle, castV = lampOnScreen[1] + (v - lampOnScreen[1]) * middle;
          if (Math.abs(castU) - reach >= frame.size[0] / 2 || Math.abs(castV) - reach >= frame.size[1] / 2) return;
        }
        const cast = clipToRectangle({ polygon: shadowOf({ solid, frame, lamp, depth }), size: frame.size });
        if (cast.length) shadow.push(cast);
      });
    }
    const { area } = unionArea({ polygons: shadow });
    return { shadow, ...overlapOf({ region: shadow, shape: screen.target, shapeArea: screen.targetArea, regionArea: area }) };
  }

  private cut({ sheet }: { sheet: Sheet }): SheetState {
    const frame = this.frame({ id: sheet.def.id });
    const cuts: Polygon2[] = [];
    // A sheet whose lamp is out of the room lights nothing (checkRoom reports a lamp on a piece the player carries).
    if (this.host.present({ body: sheet.def.body })) this.casters.forEach((caster, index) => {
      if (caster.body === sheet.def.body) return;
      const solid = this.place({ index });
      if (!solid || Math.abs(dot(sub(solid.middle, frame.at), frame.normal)) >= solid.reach) return;
      const [u, v] = onFrame({ frame, point: solid.middle });
      if (Math.abs(u) - solid.reach >= frame.size[0] / 2 || Math.abs(v) - solid.reach >= frame.size[1] / 2) return;
      const section = clipToRectangle({ polygon: cutOf({ solid, frame }), size: frame.size });
      if (section.length) cuts.push(section);
    });
    const { edges, area, middle } = unionOutline({ polygons: cuts });
    // Judged by its shape and its turn, not where it lies: moved so that its middle is the shape's.
    const by: Point2 = [sheet.targetMiddle[0] - middle[0], sheet.targetMiddle[1] - middle[1]];
    return { cuts, outline: edges, ...overlapOf({ region: moved({ polygons: cuts, by }), shape: sheet.target, shapeArea: sheet.targetArea, regionArea: area }) };
  }

  /** A screen's shadow as the room last stood. */
  screen({ id }: { id: string }): ScreenState {
    const state = this.screenStates.get(id);
    if (!state) throw new Error(`no screen ${id}`);
    return state;
  }

  /** A sheet's cuts as the room last stood. */
  sheet({ id }: { id: string }): SheetState {
    const state = this.sheetStates.get(id);
    if (!state) throw new Error(`no sheet of light ${id}`);
    return state;
  }

  /** How a screen's shadow or a sheet's cut lies on its shape (see SimView.overlap). */
  overlap({ id }: { id: string }): { cover: number; spill: number } {
    const state = this.screenStates.get(id) ?? this.sheetStates.get(id);
    if (!state) throw new Error(`no screen or sheet of light ${id}`);
    return { cover: state.cover, spill: state.spill };
  }

  /** Where a screen or a sheet is now; or, with `plaque`, the plaque a sheet's shape is painted on. */
  frame({ id, plaque = false }: { id: string; plaque?: boolean }): Frame {
    const screen = this.screens.find((each) => each.def.id === id)?.def;
    const sheet = this.sheets.find((each) => each.def.id === id)?.def;
    const panel = plaque ? sheet?.plaque : screen ?? sheet;
    if (!panel) throw new Error(`no ${plaque ? 'plaque for a sheet' : 'screen or sheet of light'} ${id}`);
    return framed({ panel, pose: this.host.pose({ body: panel.body }) });
  }

  /** Where a lamp is now, in the world. */
  lampAt({ id }: { id: string }): Vec3 {
    const lamp = this.lamps.get(id)!;
    const pose = this.host.pose({ body: lamp.body });
    return add(pose.at, rotate(pose.rot, lamp.at));
  }
}

/**
 * What is wrong with a room's light: a lamp, a screen, a sheet's lamp or a plaque on a piece the player carries; a
 * screen's lamp behind it, or its shape off its face; a shape whose pieces are not convex or overlap; a sheet with a shape
 * and no plaque to paint it on.
 */
export function shadowProblems({ desc }: { desc: RoomDesc }): string[] {
  const light = desc.shadows;
  if (!light) return [];
  const problems: string[] = [];
  const poseOf = (body: string) => {
    const def = desc.bodies.find((each) => each.id === body)!;
    return { at: def.at, rot: quatFromEuler(def.rot) };
  };
  // A carried piece is out of the room: a lamp on it would light nothing, and a screen or a plaque on it would be nowhere.
  const carried = (body: string) => desc.bodies.find((each) => each.id === body)!.carry;
  for (const lamp of light.lamps) if (carried(lamp.body)) problems.push(`lamp ${lamp.id} is on ${lamp.body}, a piece the player carries: put it on a body that stays in the room`);
  for (const screen of light.screens) if (carried(screen.body)) problems.push(`screen ${screen.id} is on ${screen.body}, a piece the player carries: put it on a body that stays in the room`);
  for (const sheet of light.sheets) {
    if (carried(sheet.body)) problems.push(`sheet ${sheet.id}'s lamp is on ${sheet.body}, a piece the player carries: put it on a body that stays in the room`);
    if (sheet.plaque && carried(sheet.plaque.body)) problems.push(`sheet ${sheet.id}'s plaque is on ${sheet.plaque.body}, a piece the player carries: put it on a body that stays in the room`);
  }
  for (const screen of light.screens) {
    const lamp = light.lamps.find((each) => each.id === screen.lamp)!;
    const frame = framed({ panel: screen, pose: poseOf(screen.body) });
    const lampPose = poseOf(lamp.body);
    const depth = dot(sub(add(lampPose.at, rotate(lampPose.rot, lamp.at)), frame.at), frame.normal);
    if (!(depth > 0.01)) problems.push(`screen ${screen.id}: its lamp ${lamp.id} is not in front of it, where the room builds them`);
    if (screen.target.some((piece) => piece.some(([u, v]) => Math.abs(u) > screen.size[0] / 2 + 1e-9 || Math.abs(v) > screen.size[1] / 2 + 1e-9))) {
      problems.push(`screen ${screen.id}: its shape runs off its face`);
    }
    problems.push(...shapeProblems({ name: `screen ${screen.id}`, shape: screen.target }));
  }
  for (const sheet of light.sheets) {
    problems.push(...shapeProblems({ name: `sheet ${sheet.id}`, shape: sheet.target }));
    if (sheet.target.length && !sheet.plaque) problems.push(`sheet ${sheet.id}: it has a shape and no plaque to paint it on`);
  }
  return problems;
}
