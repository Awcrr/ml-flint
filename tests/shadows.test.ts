//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shadows and sections (shadows.ts), each in a tiny room.

import { beforeAll, describe, expect, it } from 'vitest';
import { all, checkRoom, defineRoom, describe as build, not, part, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { fingerprint, playBack, replay, walkThere, type Recorded } from '../src/core/replay.ts';
import { clipToConvex, convexHull, unionOutline, type Point2, type Polygon2 } from '../src/core/shadows.ts';
import type { SolutionStep } from '../src/core/types.ts';
import { buildView } from '../src/view/scene.ts';
import { hint, playSolution } from '../src/play/solution.ts';
import type * as THREE from 'three';

beforeAll(async () => {
  await initPhysics();
});

const room = (buildRoom: (r: Builder) => void, solution: SolutionStep[] = [], body = false) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [2, 2], look: [0, 1, 0] }, body, dressing: { plants: false }, solution, build: buildRoom,
});
const simOf = (buildRoom: (r: Builder) => void, body = false) => new Sim(build(room(buildRoom, [], body)));
/** A square `side` across, its middle at (u, v), counter-clockwise. */
const square = (u: number, v: number, side: number): Point2[] => [[u - side / 2, v - side / 2], [u + side / 2, v - side / 2], [u + side / 2, v + side / 2], [u - side / 2, v + side / 2]];
const areaOf = (polygons: Polygon2[]) => unionOutline({ polygons }).area;

/**
 * A lamp 1 m up in front of a screen 2 m away: the bulb at z = 1, the screen's face at z = -1, 1.6 m square, its middle
 * level with the bulb. A point halfway between them casts its shadow twice as far from the screen's middle as it is from
 * the line between them; a point nearer the lamp, further.
 */
const lampAndScreen = (r: Builder, shape: Point2[][] = []) => {
  const lamp = r.lamp({ name: 'lamp', at: [0, 1, 1] });
  return r.screen({ name: 'screen', lamp, at: [0, 1, -1], facing: [0, 0, 1], size: [1.6, 1.6], shape });
};

/**
 * A block on the floor, and a glass table between the lamp and the screen with a seat on it: set there, the block's
 * shadow is the square painted on the screen. Glass casts no shadow.
 */
const tableSolution: SolutionStep[] = [{ take: 'block' }, { put: 'block', at: [0, 0.9, 0] }];
const tableRoom = () => build(room((r) => {
  const screen = lampAndScreen(r, [square(0, 0, 0.2 * 2 / 0.9)]);
  r.body({
    name: 'table', at: [0, 0, 0], fixed: true, role: 'glass',
    parts: [part.box([0.5, 0.04, 0.5], { at: [0, 0.88, 0], clear: true }), ...[-1, 1].map((x) => part.box([0.04, 0.86, 0.04], { at: [x * 0.2, 0.43, 0], clear: true }))],
  });
  const block = r.box({ name: 'block', at: [1.5, 0.1, 0.5], size: [0.2, 0.2, 0.2], mass: 1, carry: true });
  r.seat({ name: 'on the table', at: [0, 1.001, 0], accepts: [block] });
  r.goal(screen.fills());
}, tableSolution));

describe('a screen', () => {
  it('shows the shadow of a block between it and its lamp, the larger the nearer the lamp', () => {
    // The block's face toward the lamp, 1.1 m in front of the screen, is 0.9 m from the bulb: its 20 cm shadow is 2/0.9
    // as wide. Half a metre nearer the lamp it is 0.4 m from the bulb, and five times as wide.
    const middle = simOf((r) => { lampAndScreen(r); r.box({ at: [0, 1, 0], size: [0.2, 0.2, 0.2], fixed: true }); });
    expect(areaOf(middle.shadows!.screen({ id: 'screen' }).shadow)).toBeCloseTo((0.2 * 2 / 0.9) ** 2, 6);
    const near = simOf((r) => { lampAndScreen(r); r.box({ at: [0, 1, 0.5], size: [0.2, 0.2, 0.2], fixed: true }); });
    expect(areaOf(near.shadows!.screen({ id: 'screen' }).shadow)).toBeCloseTo(1, 6);
  });

  it('shows a ball round, and a cylinder end on as a disc', () => {
    // A ball 10 cm round 1 m from the bulb: the light grazes it at sin a = 0.1, and its shadow 2 m from the bulb is
    // 2 tan a round, drawn with 32 corners as a cylinder is.
    const corners = 32, inscribed = (radius: number) => (corners / 2) * Math.sin((2 * Math.PI) / corners) * radius * radius;
    const ball = simOf((r) => { lampAndScreen(r); r.ball({ at: [0, 1, 0], radius: 0.1, fixed: true }); });
    expect(areaOf(ball.shadows!.screen({ id: 'screen' }).shadow)).toBeCloseTo(inscribed(2 * Math.tan(Math.asin(0.1))), 4);
    // A cylinder lying along the line to the lamp: its near rim, 0.9 m from the bulb, casts the disc, the far one a
    // smaller disc inside it.
    const cylinder = simOf((r) => { lampAndScreen(r); r.cylinder({ at: [0, 1, 0], radius: 0.1, height: 0.2, rot: [90, 0, 0], fixed: true }); });
    expect(areaOf(cylinder.shadows!.screen({ id: 'screen' }).shadow)).toBeCloseTo(inscribed(0.1 * 2 / 0.9), 4);
  });

  it('fills its shape with the shadow of a piece set in the right place, which meets the goal', () => {
    const desc = tableRoom();
    expect(checkRoom(desc)).toEqual([]);
    const left = new Sim(desc);
    left.run(3);
    expect(left.overlap({ id: 'screen' })).toEqual({ cover: 0, spill: 0 });
    expect(left.solved).toBe(false);
    const sim = new Sim(desc);
    replay(sim, tableSolution);
    expect(sim.solved).toBe(true);
    const { cover, spill } = sim.overlap({ id: 'screen' });
    expect(cover).toBeGreaterThan(0.99);
    expect(spill).toBeLessThan(0.01);
  });

  it('needs nothing new of the hint player: each action of its solution is hinted at from where the room stood before it', () => {
    const desc = tableRoom();
    const solution = playSolution(desc, tableSolution);
    expect(solution.problem).toBe('');
    expect(solution.solved).not.toBeNull();
    for (const played of solution.played) expect(hint(solution, desc, played.before).lit).toEqual(played.lit);
  });

  it('takes no shadow from the carried piece, nor from its pale copy: only a put shows where it casts', () => {
    // A block on a pedestal, the pedestal's shadow falling below the shape and the block's over it.
    const sim = simOf((r) => {
      lampAndScreen(r, [square(0, 0, 0.3)]);
      r.box({ name: 'block', at: [0, 1, 0], size: [0.2, 0.2, 0.2], mass: 1, carry: true });
      r.box({ at: [0, 0.45, 0], size: [0.3, 0.9, 0.3], fixed: true });
    });
    sim.run(0.5);
    expect(sim.overlap({ id: 'screen' }).cover).toBeGreaterThan(0.99);
    sim.take('block');
    sim.step();
    // Only the pedestal's shadow is left.
    expect(sim.overlap({ id: 'screen' }).cover).toBe(0);
    expect(sim.shadows!.screen({ id: 'screen' }).shadow.length).toBe(1);
  });

  it('takes the shadow of a piece only the way round it casts it: turned over, an L casts its mirror image', () => {
    // An L of three 10 cm cubes, flat toward the lamp. Its shadow is three cells of an L, each about 21 cm, the cube's
    // face 0.95 m from the bulb and 1.05 m from the screen.
    const cell = 0.1 * 2 / 0.95;
    const shape = [square(0, 0, cell), square(cell, 0, cell), square(0, cell, cell)];
    const ell = (rot: [number, number, number]) => simOf((r) => {
      lampAndScreen(r, shape);
      r.body({ name: 'ell', at: [0, 1, 0], rot, fixed: true, parts: [[0, 0], [0.1, 0], [0, 0.1]].map(([x, y]) => part.box([0.1, 0.1, 0.1], { at: [x, y, 0] })) });
    });
    const right = ell([0, 0, 0]).overlap({ id: 'screen' });
    expect(right.cover).toBeGreaterThan(0.97);
    expect(right.spill).toBeLessThan(0.05);
    // Turned about the upright, the arm along x points the other way: one cell of three falls outside the shape.
    const mirror = ell([0, 180, 0]).overlap({ id: 'screen' });
    expect(mirror.cover).toBeLessThan(0.7);
    expect(mirror.spill).toBeGreaterThan(0.3);
  });

  it("is filled by cubes whose faces cast the shape exactly, a hair off its grid either way and in either order", () => {
    // Three 10 cm cubes in a row, level with the bulb, their faces toward it 1 m from it and 1 m from the screen: each
    // face casts a 20 cm square of the shape exactly, and an end cube, lit from the side, casts wider toward the middle.
    // A hair off (as a seat leaves a piece, by a few hundredths of a micrometre), the middle cube's shadow reaches into
    // an end square by twice as much, and cut to it is a sliver along its edge, thinner than SIDE: counted with the end
    // cube's own cut, the edge they share is counted once, not twice, which would lose a square a quarter of its area.
    for (const off of [-1.5e-8, 1.5e-8]) {
      for (const order of [[0, -0.1, 0.1], [-0.1, 0.1, 0]]) {
        const sim = simOf((r) => {
          lampAndScreen(r, [square(-0.2, 0, 0.2), square(0, 0, 0.2), square(0.2, 0, 0.2)]);
          r.body({ at: [off, 1, -0.05], fixed: true, parts: order.map((x) => part.box([0.1, 0.1, 0.1], { at: [x, 0, 0] })) });
        });
        const { cover, spill } = sim.overlap({ id: 'screen' });
        expect(cover).toBeCloseTo(1, 6);
        expect(spill).toBeCloseTo(0, 6);
      }
    }
  });

  it('takes no shadow from a pane or a splitter, nor from the body the lamp is on', () => {
    const sim = simOf((r) => {
      // The lamp on a bracket whose arm reaches out in front of the bulb, toward the screen.
      const bracket = r.body({ at: [0, 1.1, 1], fixed: true, parts: [part.box([0.04, 0.04, 0.6], { at: [0, 0, -0.25] })] });
      const lamp = r.lamp({ name: 'lamp', at: [0, 1, 1], body: bracket });
      r.screen({ name: 'screen', lamp, at: [0, 1, -1], facing: [0, 0, 1], size: [1.6, 1.6] });
      r.body({ at: [0, 1, 0.3], fixed: true, parts: [part.box([0.4, 0.4, 0.01], { clear: true }), part.box([0.2, 0.2, 0.01], { at: [0, 0, 0.1], splitter: true })] });
      // Glass by its role only is only its colour: it is solid, and casts.
      r.box({ at: [0, 1, 0], size: [0.3, 0.3, 0.02], fixed: true, role: 'glass' });
    });
    expect(sim.shadows!.screen({ id: 'screen' }).shadow.length).toBe(1);
  });

  it('follows a lamp on a body as the body moves', () => {
    // The lamp hangs under a carriage clicked 20 cm along x: the block's shadow goes the other way, by 20 cm times how
    // far the screen is from the lamp over how far the block's face is, less the 20 cm.
    const sim = simOf((r) => {
      const carriage = r.box({ name: 'carriage', at: [0, 1.15, 1], size: [0.2, 0.05, 0.2], mass: 1 });
      r.slide(r.room, carriage, { at: [0, 1.15, 1], axis: [1, 0, 0], stops: [0, 0.2] });
      const lamp = r.lamp({ name: 'lamp', at: [0, 1, 1], body: carriage });
      r.screen({ name: 'screen', lamp, at: [0, 1, -1], facing: [0, 0, 1], size: [1.6, 1.6] });
      r.box({ at: [0, 1, 0], size: [0.2, 0.2, 0.2], fixed: true });
    });
    const middle = () => unionOutline({ polygons: sim.shadows!.screen({ id: 'screen' }).shadow }).middle[0];
    expect(middle()).toBeCloseTo(0, 3);
    sim.click(sim.handle('carriage').id, 1);
    sim.settle(3);
    expect(sim.shadows!.lampAt({ id: 'lamp' })[0]).toBeCloseTo(0.2, 2);
    expect(middle()).toBeLessThan(-0.2);
  });

  it("shows the robot's shadow in a room with a body", () => {
    const sim = simOf((r) => {
      const lamp = r.lamp({ name: 'lamp', at: [0, 1, 2.2] });
      r.screen({ name: 'screen', lamp, at: [0, 1, -2.9], facing: [0, 0, 1], size: [2, 2] });
    }, true);
    // Standing behind the lamp it casts nothing on the screen; between them, its shadow; off to the side, none on it.
    expect(sim.shadows!.screen({ id: 'screen' }).shadow).toEqual([]);
    expect(walkThere({ sim, at: [0, 0] })).toBeNull();
    sim.step();
    expect(areaOf(sim.shadows!.screen({ id: 'screen' }).shadow)).toBeGreaterThan(0.5);
    expect(walkThere({ sim, at: [2.6, 1] })).toBeNull();
    sim.step();
    expect(sim.shadows!.screen({ id: 'screen' }).shadow).toEqual([]);
  });

  it('is kept from being darkened by the robot alone where the goal asks for the robot out of the light', () => {
    // Standing in the light, the robot darkens the square painted on the screen: a goal asking only that it be dark is met
    // by standing there. Asked for with the robot out of the zone between the lamp and the screen, it is not.
    const lit = (r: Builder, robotOut: boolean) => {
      const lamp = r.lamp({ name: 'lamp', at: [0, 1, 2.2] });
      const screen = r.screen({ name: 'screen', lamp, at: [0, 1, -2.9], facing: [0, 0, 1], size: [2, 2], shape: [square(0, 0, 0.3)] });
      const light = r.zone({ name: 'light', at: [0, 1, -0.35], size: [1.2, 2, 4.9], look: 'none' });
      r.goal(robotOut ? all(screen.fills({ spill: Infinity }), not(light.robot)) : screen.fills({ spill: Infinity }));
    };
    for (const robotOut of [false, true]) {
      const sim = simOf((r) => lit(r, robotOut), true);
      expect(walkThere({ sim, at: [0, 0] })).toBeNull();
      sim.run(2);
      expect(sim.overlap({ id: 'screen' }).cover).toBeCloseTo(1, 6);
      expect(sim.solved).toBe(!robotOut);
    }
  });

  it('casts a ball sunk a hair into a screen on the floor as it casts one resting on it', () => {
    const floorBall = (lift: number) => simOf((r) => {
      const lamp = r.lamp({ name: 'lamp', at: [0.3, 1.5, 0], stand: false });
      r.screen({ name: 'floor', lamp, at: [0, 0.2, 0], facing: [0, 1, 0], size: [1.6, 1.6] });
      r.ball({ at: [0, 0.3 + lift, 0], radius: 0.1, fixed: true });
    });
    const resting = areaOf(floorBall(0).shadows!.screen({ id: 'floor' }).shadow);
    expect(areaOf(floorBall(-1e-6).shadows!.screen({ id: 'floor' }).shadow)).toBeCloseTo(resting, 6);
    // Half sunk, it casts only what stands above the board, and its own cut there.
    const half = areaOf(floorBall(-0.1).shadows!.screen({ id: 'floor' }).shadow);
    expect(half).toBeLessThan(resting);
    expect(half).toBeGreaterThan(Math.PI * 0.1 * 0.1 * 0.99);
  });
});

describe('a sheet of light', () => {
  /** A level sheet 1 m up, 1.2 m square, lit from its left edge, its shape painted on the back wall. */
  const sheetAt = (r: Builder, shape: Point2[][] = []) => r.sheet({
    name: 'sheet', at: [0, 1, 0], normal: [0, 1, 0], size: [1.2, 1.2], from: [-0.9, 1, 0], shape,
    plaque: { at: [0, 1.5, -2.98], facing: [0, 0, 1] },
  });
  const cutsOf = (sim: Sim) => sim.shadows!.sheet({ id: 'sheet' });

  it('cuts a cube in a square, and a cube on its edge in a wider oblong', () => {
    const flat = simOf((r) => { sheetAt(r); r.box({ at: [0, 1, 0], size: [0.2, 0.2, 0.2], fixed: true }); });
    expect(areaOf(cutsOf(flat).cuts)).toBeCloseTo(0.04, 6);
    const tipped = simOf((r) => { sheetAt(r); r.box({ at: [0, 1, 0], size: [0.2, 0.2, 0.2], rot: [0, 0, 45], fixed: true }); });
    expect(areaOf(cutsOf(tipped).cuts)).toBeCloseTo(0.2 * 0.2 * Math.SQRT2, 6);
  });

  it('outlines what it cuts all round, two cubes side by side as one oblong', () => {
    const sim = simOf((r) => {
      sheetAt(r);
      r.body({ at: [0, 1, 0], fixed: true, parts: [-0.1, 0.1].map((x) => part.box([0.2, 0.2, 0.2], { at: [x, 0, 0] })) });
    });
    const { outline } = cutsOf(sim);
    const run = outline.reduce((total, [from, to]) => total + Math.hypot(to[0] - from[0], to[1] - from[1]), 0);
    expect(run).toBeCloseTo(2 * (0.4 + 0.2), 6);
    // No edge runs across the middle, where the two cubes meet.
    expect(outline.some(([from, to]) => Math.abs(from[0]) < 1e-6 && Math.abs(to[0]) < 1e-6)).toBe(false);
  });

  it('cuts a ball in a circle, smaller the further from its middle', () => {
    const sim = simOf((r) => { sheetAt(r); r.ball({ at: [0, 1.06, 0], radius: 0.1, fixed: true }); });
    expect(areaOf(cutsOf(sim).cuts)).toBeCloseTo(16 * Math.sin(Math.PI / 16) * 0.08 ** 2, 6);
  });

  it('judges a cut by its shape and turn, not by where it lies in the sheet', () => {
    // An L of three 10 cm cubes lying flat across the sheet, at one side of it; the shape painted is the L, anywhere.
    const shape = [square(0, 0, 0.1), square(0.1, 0, 0.1), square(0, 0.1, 0.1)];
    const ell = (yaw: number) => simOf((r) => {
      sheetAt(r, shape);
      r.body({ at: [0.3, 1, 0.2], rot: [0, yaw, 0], fixed: true, parts: [[0, 0], [0.1, 0], [0, -0.1]].map(([x, z]) => part.box([0.1, 0.1, 0.1], { at: [x, 0, z] })) });
    });
    const placed = ell(0).overlap({ id: 'sheet' });
    expect(placed.cover).toBeCloseTo(1, 6);
    expect(placed.spill).toBeCloseTo(0, 6);
    // A quarter turn about the upright: the same L, turned in the sheet.
    expect(ell(90).overlap({ id: 'sheet' }).cover).toBeLessThan(0.8);
  });

  it('meets the goal once a stand clicked up lifts a block into it', () => {
    // A block 20 cm tall on a lift, its top 25 cm under the sheet, clicked up 10 cm a time: only at the third stop does
    // the sheet cut it.
    const solution: SolutionStep[] = [{ click: 'lift', times: 3 }];
    const desc = build(room((r) => {
      const sheet = sheetAt(r, [square(0, 0, 0.2)]);
      const lift = r.box({ name: 'lift', at: [0, 0.65, 0], size: [0.2, 0.2, 0.2], mass: 2 });
      r.slide(r.room, lift, { at: [0, 0.65, 0], axis: [0, 1, 0], stops: [0, 0.1, 0.2, 0.3], maxForce: 200 });
      r.goal(sheet.cuts());
    }, solution));
    expect(checkRoom(desc)).toEqual([]);
    const sim = new Sim(desc);
    sim.click(sim.handle('lift').id, 1, 2);
    sim.settle(4);
    expect(cutsOf(sim).cuts).toEqual([]);
    const solved = new Sim(desc);
    replay(solved, solution);
    expect(solved.solved).toBe(true);
  });
});

/**
 * Strips across x over convex polygons, for checking unionOutline another way: cut at every corner and every crossing of
 * two edges, so that within each every polygon's span along y, and so the union's length across, runs straight.
 */
function strips({ polygons }: { polygons: Polygon2[] }): { from: number; to: number }[] {
  const edges = polygons.flatMap((polygon, owner) => polygon.map((corner, index) => ({ from: corner, to: polygon[(index + 1) % polygon.length], owner })));
  const xs = edges.map((edge) => edge.from[0]);
  for (const first of edges) {
    for (const second of edges) {
      if (first.owner >= second.owner) continue;
      const run: Point2 = [first.to[0] - first.from[0], first.to[1] - first.from[1]], otherRun: Point2 = [second.to[0] - second.from[0], second.to[1] - second.from[1]];
      const across = run[0] * otherRun[1] - run[1] * otherRun[0];
      if (Math.abs(across) < 1e-18) continue;
      const offset: Point2 = [second.from[0] - first.from[0], second.from[1] - first.from[1]];
      const share = (offset[0] * otherRun[1] - offset[1] * otherRun[0]) / across, otherShare = (offset[0] * run[1] - offset[1] * run[0]) / across;
      if (share >= 0 && share <= 1 && otherShare >= 0 && otherShare <= 1) xs.push(first.from[0] + run[0] * share);
    }
  }
  xs.sort((a, b) => a - b);
  return xs.slice(1).map((to, index) => ({ from: xs[index], to })).filter(({ from, to }) => to > from);
}

/** How long the union of convex polygons is across the line x = `at`: their spans along it, joined. */
function lengthAcross({ polygons, at }: { polygons: Polygon2[]; at: number }): number {
  const spans = polygons.flatMap((polygon) => {
    const ys = polygon.flatMap((corner, index) => {
      const next = polygon[(index + 1) % polygon.length];
      if ((corner[0] - at) * (next[0] - at) > 0 || corner[0] === next[0]) return [];
      return [corner[1] + ((next[1] - corner[1]) * (at - corner[0])) / (next[0] - corner[0])];
    });
    return ys.length >= 2 ? [[Math.min(...ys), Math.max(...ys)] as Point2] : [];
  }).sort((a, b) => a[0] - b[0]);
  let reached = -Infinity, length = 0;
  for (const [low, high] of spans) {
    if (high > reached) { length += high - Math.max(low, reached); reached = high; }
  }
  return length;
}

/** The area of the union of convex polygons, strip by strip: each strip's width times its length across its middle. */
function stripArea({ polygons }: { polygons: Polygon2[] }): number {
  return strips({ polygons }).reduce((area, { from, to }) => area + (to - from) * lengthAcross({ polygons, at: (from + to) / 2 }), 0);
}

/**
 * The union's moment about x = 0 (its area times its middle's x), strip by strip: its length across runs straight within
 * a strip, so the length and its slope at the middle give the strip's moment exactly.
 */
function stripMoment({ polygons }: { polygons: Polygon2[] }): number {
  return strips({ polygons }).reduce((moment, { from, to }) => {
    const width = to - from, middle = (from + to) / 2;
    const slope = (lengthAcross({ polygons, at: middle + width / 4 }) - lengthAcross({ polygons, at: middle - width / 4 })) / (width / 2);
    return moment + middle * width * lengthAcross({ polygons, at: middle }) + (slope * width ** 3) / 12;
  }, 0);
}

describe('the outline of polygons joined', () => {
  it("keeps an edge a float's width inside another one running the same way, whichever comes first", () => {
    // An oblong whose right edge lies along a square's, a float's width inside it: the union is the square.
    const inside = 1 - Number.EPSILON;
    const oblong: Point2[] = [[0.5, -0.5], [inside, -0.5], [inside, 0.5], [0.5, 0.5]];
    expect(unionOutline({ polygons: [oblong, square(0, 0, 2)] }).area).toBeCloseTo(4, 12);
    expect(unionOutline({ polygons: [square(0, 0, 2), oblong] }).area).toBeCloseTo(4, 12);
  });

  it('measures random unions as strips across them do: overlapping, side by side, and cut to a shape along shared edges', () => {
    let state = 12345;
    const random = () => { state = (Math.imul(state, 1103515245) + 12345) >>> 0; return state / 4294967296; };
    const blob = (): Polygon2 => {
      const [u, v, size] = [random() * 2 - 1, random() * 2 - 1, 0.1 + random() * 0.8];
      return convexHull({ points: Array.from({ length: 3 + Math.floor(random() * 6) }, () => [u + (random() - 0.5) * size, v + (random() - 0.5) * size] as Point2) });
    };
    for (let trial = 0; trial < 400; trial++) {
      const polygons = Array.from({ length: 2 + Math.floor(random() * 6) }, blob).filter((polygon) => polygon.length);
      // Half the trials cut every polygon to one shape, as a shadow is cut to each piece of its target, so that many of
      // their edges lie along the shape's, and along each other's.
      const shape = blob();
      const region = trial % 2 ? polygons : polygons.flatMap((polygon) => {
        const cut = clipToConvex({ polygon, by: shape });
        return cut.length ? [cut] : [];
      });
      if (!region.length) continue;
      expect(Math.abs(unionOutline({ polygons: region }).area - stripArea({ polygons: region }))).toBeLessThan(1e-9);
    }
  });

  it('measures unions on a grid and a hair off it as strips across them do, slivers and all', () => {
    // Polygons with their corners on a 10 cm grid (oblongs, and hulls of grid points, whose edges also run across the
    // grid at a few slopes), each set off it by 0, 1e-9, 1e-7, 1e-6 or 1e-5 m either way along each axis: many of their
    // edges lie along one another's, or a hair off. Half the trials cut every polygon to each square of a shape on the
    // grid, as overlapOf cuts a shadow to each piece of its target, leaving slivers as thin as the offsets beside the
    // squares' edges. Every union's area, and its middle, is measured by strips as well.
    const offsets = [0, 1e-9, 1e-7, 1e-6, 1e-5], grid = 0.1;
    let state = 777;
    const random = () => { state = (Math.imul(state, 1103515245) + 12345) >>> 0; return state / 4294967296; };
    const whole = ({ below }: { below: number }) => Math.floor(random() * below);
    const offset = () => offsets[whole({ below: offsets.length })] * (random() < 0.5 ? -1 : 1);
    const onGrid = (): Polygon2 => {
      const [column, row, offU, offV] = [whole({ below: 8 }) - 4, whole({ below: 8 }) - 4, offset(), offset()];
      const corners: Point2[] = random() < 0.5
        ? [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => [u * (1 + whole({ below: 3 })), v * (1 + whole({ below: 3 }))] as Point2)
        : Array.from({ length: 3 + whole({ below: 4 }) }, () => [whole({ below: 4 }), whole({ below: 4 })] as Point2);
      return convexHull({ points: corners.map(([u, v]) => [(column + u) * grid + offU, (row + v) * grid + offV] as Point2) });
    };
    for (let trial = 0; trial < 600; trial++) {
      const polygons = Array.from({ length: 2 + whole({ below: 7 }) }, onGrid).filter((polygon) => polygon.length);
      const shape = Array.from({ length: 1 + whole({ below: 4 }) }, () => square((whole({ below: 6 }) - 3 + 0.5) * grid, (whole({ below: 6 }) - 3 + 0.5) * grid, grid));
      const regions = trial % 2 ? [polygons] : shape.map((piece) => polygons.flatMap((polygon) => {
        const cut = clipToConvex({ polygon, by: piece });
        return cut.length ? [cut] : [];
      }));
      for (const region of regions.filter((each) => each.length)) {
        const { area, middle } = unionOutline({ polygons: region });
        const measured = stripArea({ polygons: region });
        // Exact but for rounding: looking across each edge by SIDE would be off by up to 0.05 here.
        expect(Math.abs(area - measured)).toBeLessThan(1e-12);
        if (measured < 1e-6) continue;
        // Its middle, by the strips' moments about each axis (the polygons turned over for the second).
        const momentU = stripMoment({ polygons: region }), momentV = stripMoment({ polygons: region.map((polygon) => polygon.map(([u, v]) => [v, u] as Point2)) });
        expect(Math.abs(middle[0] - momentU / measured)).toBeLessThan(1e-9);
        expect(Math.abs(middle[1] - momentV / measured)).toBeLessThan(1e-9);
      }
    }
  });

  it('measures overlapping squares, squares side by side, and a ring with a hole in it exactly', () => {
    expect(unionOutline({ polygons: [square(0, 0, 1), square(0.5, 0, 1)] }).area).toBeCloseTo(1.5, 12);
    expect(unionOutline({ polygons: [square(0, 0, 1), square(0, 0, 1)] }).area).toBeCloseTo(1, 12);
    const pair = unionOutline({ polygons: [square(0, 0, 1), square(1, 0, 1)] });
    expect(pair.area).toBeCloseTo(2, 12);
    expect(pair.edges.length).toBe(6);
    // Eight cells round an empty one: the hole's four edges run the other way, and take its area off.
    const ring = unionOutline({ polygons: [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]].map(([u, v]) => square(u, v, 1)) });
    expect(ring.area).toBeCloseTo(8, 12);
    expect(ring.edges.length).toBe(16);
    expect(ring.middle[0]).toBeCloseTo(1, 12);
  });
});

describe('shadows and sections', () => {
  it('play again exactly from a recording', () => {
    const make = () => simOf((r) => {
      lampAndScreen(r, [square(0, 0, 0.4)]);
      const arm = r.body({ name: 'arm', at: [0, 1, 0], mass: 1, role: 'worked', parts: [part.box([0.4, 0.06, 0.06], { at: [0.2, 0, 0] })] });
      r.hinge(r.room, arm, { at: [0, 1, 0], axis: [0, 0, 1], stops: [0, Math.PI / 4, Math.PI / 2] });
      r.box({ name: 'block', at: [1.5, 0.1, 0.5], size: [0.2, 0.2, 0.2], mass: 1, carry: true });
    });
    const sim = make();
    const recorded: (Recorded & { print: string; overlap: string })[] = [];
    sim.onAct = (call) => recorded.push({ step: sim.steps, call, print: fingerprint(sim), overlap: JSON.stringify(sim.overlap({ id: 'screen' })) });
    sim.click(sim.handle('arm').id, 1);
    sim.run(0.6);
    sim.take('block');
    sim.place([0.3, 0, 0.2]);
    sim.run(0.4);
    sim.click(sim.handle('arm').id, 1);
    sim.run(1);
    const again = make();
    playBack(again, recorded, (r) => {
      const was = r as (typeof recorded)[number];
      expect(fingerprint(again)).toBe(was.print);
      expect(JSON.stringify(again.overlap({ id: 'screen' }))).toBe(was.overlap);
    });
    while (again.steps < sim.steps) again.step();
    expect(again.shadows!.screen({ id: 'screen' })).toEqual(sim.shadows!.screen({ id: 'screen' }));
  });

  it("are drawn as the core works them out: the shadow's triangles, and a lit line along each edge of the cut", () => {
    const desc = build(room((r) => {
      lampAndScreen(r, [square(0, 0, 0.3)]);
      r.body({ at: [0, 1, 0], fixed: true, parts: [part.box([0.2, 0.2, 0.2]), part.ball(0.08, { at: [0.15, 0.1, 0] })] });
      sheetOnly(r);
      r.box({ at: [0, 1.2, 1.5], size: [0.2, 0.2, 0.2], rot: [0, 30, 45], fixed: true });
    }));
    const sim = new Sim(desc);
    const view = buildView(desc);
    view.update(sim, 0);
    const found: THREE.Mesh[] = [];
    view.scene.traverse((object) => { if (object.userData.shadowOn || (object.userData.cutBy && object.visible)) found.push(object as THREE.Mesh); });
    const shadow = found.find((mesh) => mesh.userData.shadowOn === 'screen')!;
    const triangles = sim.shadows!.screen({ id: 'screen' }).shadow.reduce((total, polygon) => total + polygon.length - 2, 0);
    expect(triangles).toBeGreaterThan(2);
    expect(shadow.geometry.drawRange.count).toBe(3 * triangles);
    expect(found.filter((mesh) => mesh.userData.cutBy === 'sheet').length).toBe(sim.shadows!.sheet({ id: 'sheet' }).outline.length);
  });

  it('cost nothing in a room without a screen or a sheet', () => {
    const sim = simOf((r) => { r.box({ at: [0, 0.5, 0], size: [0.2, 0.2, 0.2] }); });
    expect(sim.desc.shadows).toBeUndefined();
    expect(sim.shadows).toBeNull();
  });

  it('report a lamp behind its screen, a shape off the screen, pieces not convex or overlapping, and a shape with nowhere painted', () => {
    const problems = checkRoom(build(room((r) => {
      const bulb = r.lamp({ name: 'bulb', at: [0, 1, -1.5] });
      r.screen({ name: 'behind', lamp: bulb, at: [0, 1, -1], facing: [0, 0, 1], size: [1, 1] });
      const front = r.lamp({ name: 'front', at: [0, 1, 1] });
      r.screen({ name: 'off', lamp: front, at: [1, 1, -1], facing: [0, 0, 1], size: [0.4, 0.4], shape: [square(0.3, 0, 0.2)] });
      r.screen({ name: 'bent', lamp: front, at: [-1, 1, -1], facing: [0, 0, 1], size: [0.6, 0.6], shape: [[[0, 0], [0.2, 0], [0.1, 0.05], [0.2, 0.2], [0, 0.2]]] });
      r.screen({ name: 'doubled', lamp: front, at: [-1, 2, -1], facing: [0, 0, 1], size: [0.6, 0.6], shape: [square(0, 0, 0.2), square(0.1, 0, 0.2)] });
      r.sheet({ name: 'unpainted', at: [0, 1, 0], normal: [0, 1, 0], size: [0.5, 0.5], from: [-0.4, 1, 0], shape: [square(0, 0, 0.1)] });
      const torch = r.box({ name: 'torch', at: [2, 1, 2], size: [0.1, 0.1, 0.1], mass: 0.3, carry: true });
      r.lamp({ name: 'carried', at: [2, 1.1, 2], body: torch });
      r.goal(() => false);
    })));
    expect(problems).toContain('lamp carried is on torch, a piece the player carries: put it on a body that stays in the room');
    expect(problems).toContain('screen behind: its lamp bulb is not in front of it, where the room builds them');
    expect(problems).toContain('screen off: its shape runs off its face');
    expect(problems).toContain('screen bent: piece 1 of its shape is not convex, with its corners counter-clockwise: cut it into convex pieces');
    expect(problems).toContain('screen doubled: the pieces of its shape overlap');
    expect(problems).toContain('sheet unpainted: it has a shape and no plaque to paint it on');
  });
});

/** A sheet of light alone: level, 1.2 m up, lit from x = -0.5. */
function sheetOnly(r: Builder) {
  r.sheet({ name: 'sheet', at: [0, 1.2, 1.5], normal: [0, 1, 0], size: [0.8, 0.8], from: [-0.5, 1.2, 1.5] });
}
