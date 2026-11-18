//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A goal outline's ghost against its check. The view draws a ghost of the body where it must end up, each solid part's
// shape grown about the middle of its drawn bounds (scene.ts), so that it shows round a body sitting in it; grown more
// than its check allows, a body the check refuses looks inside it. So every outlined body in every room, moved just past
// what its check allows, must come out of its ghost somewhere: judged here from the parts' own shapes as the view grows
// them, not as allowedGrowth reckons them. Then worked examples of how close a ghost is drawn.

import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ConvexHull } from 'three/examples/jsm/math/ConvexHull.js';
import { defineRoom, describe as build, part, variantCount, type Builder, type RoomFile } from '../src/core/builder.ts';
import { buildBounds, wedgePoints } from '../src/core/bounds.ts';
import { solidOf } from '../src/core/gearing.ts';
import { add, length, quatAxisAngle, quatConj, quatFromEuler, rotate, scale, sub, type Quat, type Vec3 } from '../src/core/math.ts';
import type { BodyDef, OutlineDef, Shape } from '../src/core/types.ts';
import { ROOMS } from '../src/rooms/index.ts';
import { wheelGeometry } from '../src/view/belts.ts';
import { GHOST_GROWTH, GHOST_LEAST, allowedGrowth, buildView, ghostGrowth } from '../src/view/scene.ts';
import { coilGeometry, geometryOf } from '../src/view/shapes.ts';

/** How far past its check's tolerance a body is moved: just past, by a fiftieth. */
const PAST = 1.02;
/** Directions sideways a body is moved in, round the compass. */
const SIDEWAYS = 16;
const UNIT_AXES: Vec3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

/** A solid shape (in its part's frame): how far outside it a point lies (0 or less within), and points round its surface. */
function solidTest({ shape }: { shape: Shape }): { outside: (point: Vec3) => number; points: Vec3[] } {
  const solid = solidOf(shape);
  if (solid.kind === 'box') {
    const half = scale(solid.size, 0.5);
    const steps = [-1, 0, 1], points: Vec3[] = [];
    // Its corners, and the middles of its edges.
    for (const x of steps) for (const y of steps) for (const z of steps) {
      if ([x, y, z].filter((step) => step !== 0).length >= 2) points.push([x * half[0], y * half[1], z * half[2]]);
    }
    return { outside: (point) => Math.max(...point.map((value, i) => Math.abs(value) - half[i])), points };
  }
  if (solid.kind === 'ball') {
    const points = Array.from({ length: 240 }, (_, i): Vec3 => {
      const up = 1 - (2 * (i + 0.5)) / 240, round = Math.sqrt(1 - up * up), turn = i * Math.PI * (3 - Math.sqrt(5));
      return scale([Math.cos(turn) * round, up, Math.sin(turn) * round], solid.radius);
    });
    return { outside: (point) => length(point) - solid.radius, points };
  }
  if (solid.kind === 'cylinder' || solid.kind === 'gear') {
    const half = solid.height / 2;
    const points = Array.from({ length: 96 }, (_, i) => (2 * Math.PI * i) / 96).flatMap((turn) =>
      [-half, half].map((end): Vec3 => [solid.radius * Math.cos(turn), end, solid.radius * Math.sin(turn)]));
    return { outside: (point) => Math.max(Math.abs(point[1]) - half, Math.hypot(point[0], point[2]) - solid.radius), points };
  }
  const corners = solid.kind === 'wedge' ? wedgePoints(solid.size) : solid.points;
  const hull = new ConvexHull().setFromPoints(corners.map((corner) => new THREE.Vector3(...corner)));
  const faces = hull.faces.map((face) => ({ normal: face.normal.clone(), constant: face.constant }));
  return {
    outside: (point) => Math.max(...faces.map(({ normal, constant }) => normal.x * point[0] + normal.y * point[1] + normal.z * point[2] - constant)),
    points: corners,
  };
}

interface GhostPart { at: Vec3; turn: Quat; middle: Vec3; reach: number; outside: (point: Vec3) => number }

/** A body's ghost as the view draws it: each solid part's shape `growth` larger across each size of its drawn bounds. */
function ghostOf({ body, growth }: { body: BodyDef; growth: number }): GhostPart[] {
  return body.parts.filter((each) => !each.visualOnly).map((each) => {
    const geometry = body.spring && each.shape.kind === 'cylinder' ? coilGeometry(each.shape.radius, each.shape.height, body.spring.stiffness)
      : each.wheel ? wheelGeometry(each) : geometryOf(each.shape);
    geometry.computeBoundingBox();
    const bounds = geometry.boundingBox!;
    const centre = bounds.getCenter(new THREE.Vector3()).toArray() as Vec3, size = bounds.getSize(new THREE.Vector3()).toArray() as Vec3;
    const grown = size.map((value) => (value + growth) / value);
    const { outside } = solidTest({ shape: each.shape });
    const turn = quatFromEuler(each.rot);
    return {
      at: each.at, turn, middle: add(each.at, rotate(turn, centre)), reach: (length(size) + 2 * growth) / 2,
      // A point of the ghost, shrunk back about the middle of the part's bounds, is a point of the part.
      outside: (point: Vec3) => outside(point.map((value, i) => centre[i] + (value - centre[i]) / grown[i]) as Vec3),
    };
  });
}

/**
 * How far outside a ghost a point (in the body's frame) lies: the least of its parts', `first` first, and no further
 * once one is within `enough`.
 */
function outsideGhost({ ghost, point, first, enough = -Infinity }: { ghost: GhostPart[]; point: Vec3; first: number; enough?: number }): number {
  const of = (each: GhostPart) => each.outside(rotate(quatConj(each.turn), sub(point, each.at)));
  let least = of(ghost[first]);
  for (const [index, each] of ghost.entries()) {
    if (least <= enough) break;
    if (index === first || length(sub(point, each.middle)) > each.reach + 1e-6) continue;
    least = Math.min(least, of(each));
  }
  return least;
}

/** Points round a body's solid parts (in its frame), each with how far outside its ghost it lies where it is. */
function samplesOf({ body, ghost }: { body: BodyDef; ghost: GhostPart[] }): { point: Vec3; part: number; rest: number }[] {
  return body.parts.filter((each) => !each.visualOnly).flatMap((each, index) => {
    const turn = quatFromEuler(each.rot);
    return solidTest({ shape: each.shape }).points.map((local) => {
      const point = add(each.at, rotate(turn, local));
      // A point already outside its ghost (a hull's is grown askew where its sides slant) shows a move only by going
      // further out.
      return { point, part: index, rest: Math.max(0, outsideGhost({ ghost, point, first: index })) };
    });
  });
}

/** Whether a body moved by `move` (in its own frame) still looks inside its ghost: no point of it further out than it was. */
const looksInside = ({ ghost, samples, move }: { ghost: GhostPart[]; samples: ReturnType<typeof samplesOf>; move: (point: Vec3) => Vec3 }) =>
  samples.every(({ point, part, rest }) => outsideGhost({ ghost, point: move(point), first: part, enough: rest + 1e-9 }) <= rest + 1e-9);

/** The moves just past what an outline's check allows, in the body's frame, each named. */
function movesPast({ body, outline }: { body: BodyDef; outline: OutlineDef }): { name: string; move: (point: Vec3) => Vec3 }[] {
  const unturn = quatConj(quatFromEuler(outline.rot));
  const shift = (name: string, seen: Vec3) => { const by = rotate(unturn, scale(seen, PAST)); return { name, move: (point: Vec3) => add(point, by) }; };
  const moves = [shift('up', [0, outline.vertical, 0]), shift('down', [0, -outline.vertical, 0])];
  for (let i = 0; i < SIDEWAYS; i++) {
    const bearing = (2 * Math.PI * i) / SIDEWAYS;
    moves.push(shift(`sideways ${Math.round((bearing * 180) / Math.PI)}`, [outline.horizontal * Math.cos(bearing), 0, outline.horizontal * Math.sin(bearing)]));
  }
  // The turns the check judges: none past a quarter turn; none of a lone ball's at its origin, and of a lone round part
  // there only those that tip its axis.
  const solid = body.parts.filter((each) => !each.visualOnly);
  const lone = solid.length === 1 && length(solid[0].at) <= 0.001 ? solidOf(solid[0].shape) : null;
  if (outline.angle >= 90 || lone?.kind === 'ball') return moves;
  let axes = UNIT_AXES;
  if (lone?.kind === 'cylinder' || lone?.kind === 'gear') {
    const own = rotate(quatFromEuler(solid[0].rot), [0, 1, 0]);
    axes = UNIT_AXES.map((axis) => sub(axis, scale(own, own[0] * axis[0] + own[1] * axis[1] + own[2] * axis[2])))
      .filter((tip) => length(tip) > 0.1).map((tip) => scale(tip, 1 / length(tip)));
  }
  const { min, max } = buildBounds({ ...body, at: [0, 0, 0], rot: [0, 0, 0] });
  const pivots: [string, Vec3][] = [['origin', [0, 0, 0]], ['middle', scale(add(min, max), 0.5)]];
  for (const [index, axis] of axes.entries()) for (const [pivotName, pivot] of pivots) for (const sign of [1, -1]) {
    const turn = quatAxisAngle(axis, (sign * PAST * outline.angle * Math.PI) / 180);
    moves.push({ name: `turned ${sign > 0 ? '+' : '-'}${outline.angle} about axis ${index} through its ${pivotName}`, move: (point) => add(pivot, rotate(turn, sub(point, pivot))) });
  }
  return moves;
}

/** Each move just past its check that a body's ghost, `growth` larger than the body, does not show. */
function unshown({ body, outline, growth }: { body: BodyDef; outline: OutlineDef; growth: number }): string[] {
  const ghost = ghostOf({ body, growth }), samples = samplesOf({ body, ghost });
  // A move that leaves the body inside where it was, a round body's turn about its own axis, no ghost could show.
  const bare = ghostOf({ body, growth: 1e-9 }), bareSamples = samplesOf({ body, ghost: bare });
  return movesPast({ body, outline }).filter(({ move }) => looksInside({ ghost, samples, move }) && !looksInside({ ghost: bare, samples: bareSamples, move }))
    .map(({ name }) => name);
}

describe('every outline\'s ghost', () => {
  it('shows a body moved just past its check out of it, in every room and variant', () => {
    const files: RoomFile[] = [...ROOMS];
    const failures: string[] = [];
    let judged = 0;
    for (const file of files) {
      for (let variant = 0; variant < variantCount(file); variant++) {
        const desc = build(file, variant);
        for (const outline of desc.outlines) {
          const body = desc.bodies.find((each) => each.id === outline.body)!;
          const allowed = allowedGrowth({ body, outline });
          const where = `${file.id} v${variant} ${outline.body}`;
          // Drawn as allowed, but never closer than GHOST_LEAST; or as its room says.
          expect(ghostGrowth({ body, outline }), where).toBe(outline.ghost ?? Math.max(GHOST_LEAST, allowed));
          expect(allowed, where).toBeGreaterThan(0);
          expect(allowed, where).toBeLessThanOrEqual(GHOST_GROWTH);
          if (outline.ghost !== undefined) continue;
          judged++;
          for (const name of unshown({ body, outline, growth: allowed })) failures.push(`${where} (${(allowed * 1000).toFixed(1)} mm): ${name}`);
        }
      }
    }
    expect(failures).toEqual([]);
    expect(judged).toBeGreaterThan(750);
  });
});

/** A room with what `builds` builds in it, and its first outline with the body it outlines. */
const outlined = (builds: (builder: Builder) => void) => {
  const desc = build(defineRoom({
    id: 'ghosts', title: 'ghosts', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
    spawn: { at: [0, 2.5], look: [0, 1, 0] }, dressing: { plants: false }, build: builds,
  }));
  const outline = desc.outlines[0];
  return { desc, outline, body: desc.bodies.find((each) => each.id === outline.body)! };
};
const crate = ({ size = [0.4, 0.4, 0.4] as Vec3, check = {} }: { size?: Vec3; check?: Partial<{ horizontal: number; vertical: number; angle: number; ghost: number }> } = {}) =>
  outlined((builder) => {
    const body = builder.body({ name: 'crate', at: [0, size[1] / 2, 0], mass: 1, parts: [part.box(size)] });
    builder.goal(builder.outline(body, { at: [1, size[1] / 2, -1], ...check }));
  });

describe('a ghost', () => {
  it('stands 1.2 cm proud of its body where its check allows that much', () => {
    // A crate 40 cm square turned the 6 degrees a default check allows comes 2 cm out across its faces.
    expect(ghostGrowth(crate())).toBe(GHOST_GROWTH);
  });

  it('stands no further proud than its check allows a body to move up or down', () => {
    expect(ghostGrowth(crate({ check: { vertical: 0.004 } }))).toBeCloseTo(0.008, 9);
  });

  it('stands no further proud than a move sideways along a diagonal, across two faces at once, would show', () => {
    // A box moved 1 cm along a diagonal comes out across each of two faces by 1 cm over √2.
    expect(ghostGrowth(crate({ check: { horizontal: 0.01 } }))).toBeCloseTo(2 * 0.01 * Math.SQRT1_2, 9);
  });

  it('stands no further proud than a turn its check refuses brings the body out across its faces', () => {
    // A board 1 m by 50 cm and 4 cm thick, its check 1 degree. Rolled about its length, a corner on its long edge rises
    // through the face above it by 25 cm x sin 1 degree, less the 2 cm x (1 - cos 1 degree) it drops back as it swings;
    // turned about its other axes, its 50 cm ends come out further.
    const board = crate({ size: [1, 0.04, 0.5], check: { angle: 1 } });
    const turned = (1 * Math.PI) / 180;
    expect(ghostGrowth(board)).toBeCloseTo(2 * (0.25 * Math.sin(turned) - 0.02 * (1 - Math.cos(turned))), 6);
  });

  it('leaves out a turn no ghost could show: a lone round part\'s about its own axis', () => {
    // A cylinder 20 cm round and 10 cm tall, its check 1 degree: spun about its axis it shows nothing, so only tipping it
    // counts, which lifts its rim through its end's face by 10 cm x sin 1 degree, less the 5 cm x (1 - cos 1 degree) it
    // drops back.
    const { body, outline } = outlined((builder) => {
      const drum = builder.body({ name: 'drum', at: [0, 0.05, 0], mass: 1, parts: [part.cylinder(0.1, 0.1)] });
      builder.goal(builder.outline(drum, { at: [1, 0.05, -1], angle: 1 }));
    });
    const turned = (1 * Math.PI) / 180;
    expect(ghostGrowth({ body, outline })).toBeCloseTo(2 * (0.1 * Math.sin(turned) - 0.05 * (1 - Math.cos(turned))), 5);
  });

  it('stands a millimetre proud at least, however close its check', () => {
    expect(allowedGrowth(crate({ check: { vertical: 0.0002 } }))).toBeCloseTo(0.0004, 9);
    expect(ghostGrowth(crate({ check: { vertical: 0.0002 } }))).toBe(GHOST_LEAST);
  });

  it('is drawn as its outline says, where it says', () => {
    expect(ghostGrowth(crate({ check: { vertical: 0.004, ghost: 0.03 } }))).toBe(0.03);
  });

  it('is drawn so in the view, each part grown about the middle of its bounds', () => {
    const { desc } = crate({ check: { vertical: 0.004 } });
    const view = buildView(desc);
    const ghosts: THREE.Mesh[] = [];
    view.scene.traverse((object) => {
      if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshBasicMaterial && object.material.opacity === 0.26) ghosts.push(object);
    });
    expect(ghosts).toHaveLength(1);
    expect(ghosts[0].scale.x).toBeCloseTo((0.4 + 0.008) / 0.4, 9);
  });
});
