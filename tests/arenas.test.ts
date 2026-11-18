//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Larger arenas: rooms up to 30 x 30 m and 6 m high, and interior walls with doorways (`r.wall`, src/core/walls.ts), each
// in a tiny room.

import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { checkRoom, defineRoom, describe as build, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { fingerprint, replay, walkThere } from '../src/core/replay.ts';
import { doorwaysOf, wallBoxes } from '../src/core/walls.ts';
import type { RoomDesc, SolutionStep } from '../src/core/types.ts';
import type { Vec3 } from '../src/core/math.ts';
import { buildView } from '../src/view/scene.ts';
import { PLAN } from '../src/view/walls.ts';
import { Player } from '../src/play/player.ts';
import { hint, overview, playSolution, standingOf } from '../src/play/solution.ts';

beforeAll(async () => {
  await initPhysics();
});

/** A room of `size`, the player starting at `at`, with a body or not, and no plants. */
const room = ({ size = [8, 3, 6], at = [0, 2], body = false, solution, buildRoom }: {
  size?: Vec3; at?: [number, number]; body?: boolean; solution?: SolutionStep[]; buildRoom: (r: Builder) => void;
}) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size,
  spawn: { at, look: [0, 1, 0] }, body, dressing: { plants: false }, solution, build: (r) => {
    buildRoom(r);
    // A goal no test meets, so that a room is never solved by accident.
    r.goal(() => false);
  },
});

/**
 * Two rooms side by side in a hall 8 m by 6 m, 3 m high: a wall across the middle from the back wall to the front, x = 0,
 * with a doorway 90 cm wide and 2.1 m high, its lintel over it, 1.5 m from the back wall (z = -1.5), and one without a
 * lintel, 1.2 m wide, 1.5 m from the front.
 */
const twoRooms = (r: Builder) => {
  r.wall({ name: 'partition', from: [0, -3], to: [0, 3], doorways: [{ at: 1.5 }, { at: 4.5, width: 1.2, lintel: false }] });
};

/** A player in the room, without a page (as tests/player-puts.test.ts makes one): the view's meshes are what it aims at. */
function playerIn(sim: Sim): { player: Player; view: ReturnType<typeof buildView> } {
  const view = buildView(sim.desc);
  const listener = { addEventListener: () => {} };
  const globals = globalThis as Record<string, unknown>;
  globals.window = listener;
  globals.document = listener;
  let player: Player;
  try {
    player = new Player(listener as unknown as HTMLCanvasElement, sim.desc, view, () => sim);
  } finally {
    delete globals.window;
    delete globals.document;
  }
  view.update(sim, 0);
  player.update(0);
  return { player, view };
}

describe('an interior wall', () => {
  it('is built as fixed boxes: the stretches between its doorways, floor to ceiling, and a lintel over a doorway that has one', () => {
    const desc = build(room({ buildRoom: twoRooms }));
    expect(checkRoom(desc)).toEqual([]);
    const wall = desc.bodies.find((body) => body.id === 'partition')!;
    expect(wall.fixed).toBe(true);
    // To the ceiling, unless told; 12 cm thick; along its own x from its first point.
    expect(wall.wall).toEqual({
      length: 6, height: 3, thickness: 0.12,
      doorways: [{ at: 1.5, width: 0.9, height: 2.1, lintel: true }, { at: 4.5, width: 1.2, height: 2.1, lintel: false }],
    });
    const boxes = wallBoxes({ wall: wall.wall!, name: wall.id });
    // Back wall to the first doorway (1.05 m), between the doorways (1.95 m), the second to the front wall (0.9 m), and
    // the first's lintel, 0.9 m high.
    expect(boxes.map((box) => box.size.map((side) => +side.toFixed(3)))).toEqual([[1.05, 3, 0.12], [0.9, 0.9, 0.12], [1.95, 3, 0.12], [0.9, 3, 0.12]]);
    expect(boxes.filter((box) => box.lintel)).toHaveLength(1);
    expect(wall.parts).toHaveLength(4);
    // Its doorways where the room builds them, and the way through each.
    const doorways = doorwaysOf({ desc });
    expect(doorways.map((doorway) => doorway.at.map((v) => +v.toFixed(6) + 0))).toEqual([[0, 0, -1.5], [0, 0, 1.5]]);
    expect(Math.abs(doorways[0].through[0])).toBeCloseTo(1, 6);
  });

  it('refuses a doorway past its end, one overlapping another, and one higher than it', () => {
    const tryWall = (doorways: { at: number; width?: number; height?: number }[]) => () => build(room({ buildRoom: (r) => r.wall({ from: [-2, 0], to: [2, 0], doorways }) }));
    expect(tryWall([{ at: 0.3 }])).toThrow(/runs past an end/);
    expect(tryWall([{ at: 1 }, { at: 1.6 }])).toThrow(/overlaps/);
    expect(tryWall([{ at: 2, height: 3.5 }])).toThrow(/higher than its wall/);
    // A wall lower than a doorway's 2.1 m has its doorways open to the top.
    const low = build(room({ buildRoom: (r) => r.wall({ name: 'low', from: [-2, 0], to: [2, 0], height: 1.5, doorways: [{ at: 2 }] }) }));
    expect(low.bodies.find((body) => body.id === 'low')!.parts).toHaveLength(2);
    // checkRoom says when a wall leaves the room or stands higher than it.
    const outside = build(room({ buildRoom: (r) => { r.wall({ name: 'long', from: [-5, 0], to: [2, 0] }); r.wall({ name: 'tall', from: [0, -1], to: [0, 1], height: 3.5 }); } }));
    expect(checkRoom(outside)).toEqual(['wall long has an end outside the room, at -5.00, 0.00', 'wall tall is 3.5 m high, higher than the room (3 m)']);
  });

  it('holds back the robot, which walks through its doorways, but not under a lintel lower than its head', () => {
    const sim = new Sim(build(room({ body: true, at: [2, -1.5], buildRoom: (r) => {
      twoRooms(r);
      r.wall({ name: 'low lintel', from: [2.5, 3], to: [2.5, 0], doorways: [{ at: 0.75, height: 1.5 }] });
    } })));
    // Straight at the wall, away from a doorway: held back on its own side.
    expect(walkThere({ sim, at: [-2, 0] })).toMatch(/held back/);
    expect(sim.body!.feet()[0]).toBeGreaterThan(0.2);
    // Back in front of the first doorway, and straight through it.
    expect(walkThere({ sim, at: [1, -1.5] })).toBeNull();
    expect(walkThere({ sim, at: [-2, -1.5] })).toBeNull();
    // Through the one without a lintel, back again.
    expect(walkThere({ sim, at: [-1, 1.5] })).toBeNull();
    expect(walkThere({ sim, at: [1.5, 1.5] })).toBeNull();
    // A doorway 1.5 m high stops a robot 1.78 m tall.
    expect(walkThere({ sim, at: [1.9, 2.25] })).toBeNull();
    expect(walkThere({ sim, at: [3.5, 2.25] })).toMatch(/held back/);
  });

  it('stops a beam, which passes through a doorway to a target in the next room', () => {
    const lamp = (z: number) => (r: Builder) => {
      twoRooms(r);
      r.emitter({ at: [3, 1, z], dir: [-1, 0, 0] });
      r.receiver({ name: 'target', at: [-3, 1, z], facing: [1, 0, 0] });
    };
    const blocked = new Sim(build(room({ buildRoom: lamp(0) })));
    blocked.run(0.1);
    expect(blocked.lit('target')).toBe(false);
    const through = new Sim(build(room({ buildRoom: lamp(-1.5) })));
    through.run(0.1);
    expect(through.lit('target')).toBe(true);
  });

  it('runs askew, and a player without a body walks up to it and along it', () => {
    // A wall corner to corner of a 6 m square room, along x + z = 0, the player starting 1.4 m off it.
    const sim = new Sim(build(room({ size: [6, 3, 6], at: [1, 1], buildRoom: (r) => r.wall({ name: 'diagonal', from: [-3, 3], to: [3, -3], thickness: 0.1 }) })));
    sim.run(0.1);
    // Its footprint for walking: slices along it, the whole line but nothing 15 cm off it either side, where the box
    // round all of it would be the whole room.
    const footprints = sim.partBoxes();
    const inside = (x: number, z: number) => footprints.some((box) => x > box.min[0] && x < box.max[0] && z > box.min[2] && z < box.max[2]);
    const off = (d: number): [number, number] => [d / Math.SQRT2, d / Math.SQRT2];
    for (const along of [-2, 0, 2]) expect(inside(along, -along)).toBe(true);
    expect(inside(...off(0.15))).toBe(false);
    expect(inside(...off(-0.15))).toBe(false);
    const { player } = playerIn(sim);
    // Straight at it, the player stops short: 28 cm round the slices' level boxes, which at 45 degrees is under half a
    // metre from the wall's middle line.
    for (let k = 0; k < 60; k++) player.tryMove(-0.05 / Math.SQRT2, -0.05 / Math.SQRT2);
    const fromLine = (player.x + player.z) / Math.SQRT2;
    expect(fromLine).toBeGreaterThan(0.3);
    expect(fromLine).toBeLessThan(0.55);
    // Along it, it goes on, now and then catching on a slice's corner and sliding one way instead of both.
    const [x, z] = [player.x, player.z];
    for (let k = 0; k < 20; k++) expect(player.tryMove(0.05 / Math.SQRT2, -0.05 / Math.SQRT2)).toBe(true);
    expect(Math.hypot(player.x - x, player.z - z)).toBeGreaterThan(0.9);
  });

  it('stops the crosshair, which sees no body there, and is drawn as a plan from above the ceiling', () => {
    const sim = new Sim(build(room({ at: [2, -0.4], buildRoom: twoRooms })));
    sim.run(0.1);
    const { player, view } = playerIn(sim);
    player.lookAt([-2, 1.6, -0.4]);
    const aim = player.aim()!;
    // The wall's face is 6 cm from its middle line, 2 m from the eye.
    expect(aim.distance).toBeCloseTo(2 - 0.06, 2);
    expect(aim.body).toBeUndefined();
    // Through the doorway, the far wall.
    player.z = -1.5;
    player.lookAt([-2, 1.6, -1.5]);
    expect(player.aim()!.distance).toBeCloseTo(6, 1);
    // From above the ceiling the walls are drawn cut off a metre up; from inside, whole.
    const drawnTop = () => {
      const box = new THREE.Box3();
      view.scene.traverseVisible((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.isMesh && mesh.userData.merged) box.expandByObject(mesh);
      });
      return box.max.y;
    };
    view.cutAway(new THREE.Vector3(0, 10, 8));
    expect(drawnTop()).toBeCloseTo(PLAN, 2);
    view.cutAway(new THREE.Vector3(2, 1.6, 0));
    expect(drawnTop()).toBeGreaterThan(2.99);
  });
});

describe('a building', () => {
  /**
   * A hall 20 by 16 m, 2.4 m high, of six rooms off a corridor: the corridor along z = 0 from wall to wall, 2 m wide,
   * between two long walls each with three doorways, and a wall across each side between its rooms. The robot starts
   * at the corridor's west end.
   */
  const building = (r: Builder) => {
    r.wall({ name: 'north', from: [-10, -1], to: [10, -1], doorways: [{ at: 3 }, { at: 10 }, { at: 17 }] });
    r.wall({ name: 'south', from: [-10, 1], to: [10, 1], doorways: [{ at: 3 }, { at: 10 }, { at: 17 }] });
    for (const x of [-3.5, 3.5]) {
      r.wall({ name: `north ${x}`, from: [x, -8], to: [x, -1] });
      r.wall({ name: `south ${x}`, from: [x, 1], to: [x, 8] });
    }
  };
  // Along the corridor to the middle south room's doorway, through it, and to the far corner of that room.
  const walk: SolutionStep[] = [{ walk: [0, 0] }, { walk: [0, 2] }, { walk: [2.5, 6.5] }];
  const hall = (solution?: SolutionStep[]) => room({ size: [20, 2.4, 16], at: [-9, 0], body: true, solution, buildRoom: building });

  it('is walked through door by door, the same way each time', () => {
    const play = () => {
      const sim = new Sim(build(hall()));
      replay(sim, walk);
      return sim;
    };
    const one = play(), two = play();
    expect(Math.hypot(one.body!.feet()[0] - 2.5, one.body!.feet()[2] - 6.5)).toBeLessThan(0.05);
    expect(fingerprint(one)).toBe(fingerprint(two));
    expect(one.steps).toBe(two.steps);
    // Straight from the start at there, the robot slides along the corridor's wall into the first doorway it meets, and
    // is held back in the room beyond, which has no way on.
    const straight = new Sim(build(hall()));
    expect(walkThere({ sim: straight, at: [2.5, 6.5] })).toMatch(/held back/);
    const [x, , z] = straight.body!.feet();
    expect(z).toBeGreaterThan(1);
    expect(x).toBeLessThan(-3.5);
  });

  it('gives hints doorway by doorway, the ring at the next place the solution walks to', () => {
    const file = hall(walk);
    const desc = build(file);
    const solution = playSolution(desc, walk);
    const sim = new Sim(desc);
    sim.settle(12);
    const first = hint(solution, desc, standingOf(sim));
    expect(first.say).toBe('Walk to the lit ring.');
    expect(first.lit?.stand?.[0]).toBeCloseTo(0, 6);
    expect(walkThere({ sim, at: [0, 0] })).toBeNull();
    sim.settle(4);
    expect(hint(solution, desc, standingOf(sim)).lit?.stand?.[2]).toBeCloseTo(2, 6);
  });
});

describe('a room 30 m square and 6 m high', () => {
  const large = (buildRoom: (r: Builder) => void, body = false) => build(room({ size: [30, 6, 30], at: [-14, 14], body, buildRoom }));

  it('carries a beam from corner to corner, 41 m', () => {
    const desc = large((r) => {
      r.emitter({ at: [-14.5, 1, 14.5], dir: [1, 0, -1] });
      r.receiver({ name: 'target', at: [14.4, 1, -14.4], facing: [-1, 0, 1] });
    });
    const sim = new Sim(desc);
    sim.run(0.1);
    const path = sim.beams[0];
    expect(Math.hypot(...([0, 1, 2].map((axis) => path[1][axis] - path[0][axis])) as Vec3)).toBeGreaterThan(40);
    expect(sim.lit('target')).toBe(true);
  });

  it('is walked across by the robot, 40 m corner to corner', () => {
    const sim = new Sim(large(() => {}, true));
    expect(walkThere({ sim, at: [14, -14] })).toBeNull();
    expect(Math.hypot(sim.body!.feet()[0] - 14, sim.body!.feet()[2] + 14)).toBeLessThan(0.03);
  });

  /** A box in each corner of the large room. */
  const corners = (r: Builder) => {
    for (let k = 0; k < 4; k++) r.box({ name: `box ${k}`, at: [-13 + 26 * (k % 2), 0.5, -13 + 26 * Math.floor(k / 2)], size: [1, 1, 1], fixed: true });
  };

  it('is seen across, but a click reaches no further than in any room', () => {
    const sim = new Sim(large(corners));
    sim.run(0.1);
    const { player } = playerIn(sim);
    // Across the room, 37 m off: the crosshair is on the far box, out of reach (8 m) for a click, as anywhere.
    player.lookAt([13, 0.5, -13]);
    const aim = player.aim()!;
    expect(aim.distance).toBeGreaterThan(36);
    expect(aim.body).toBe('box 1');
    expect(player.click(1, false)).toBeNull();
    // From the start the far corner, under 60 m off, is inside the camera's far plane.
    expect(player.camera.far).toBeGreaterThan(Math.hypot(30, 30, 6));
  });

  it('is framed whole in the view from above, inside that camera\'s far plane', () => {
    const desc: RoomDesc = large(corners);
    const solution = playSolution(desc, []);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.05, 100);
    const globals = globalThis as Record<string, unknown>;
    globals.window = { innerWidth: 1280, innerHeight: 800 };
    try {
      overview(camera, solution, desc, { top: 100, bottom: 80 });
    } finally {
      delete globals.window;
    }
    const { min, max } = solution.bounds;
    for (let k = 0; k < 8; k++) {
      const corner = new THREE.Vector3(k & 1 ? max[0] : min[0], k & 2 ? max[1] : min[1], k & 4 ? max[2] : min[2]);
      const seen = corner.clone().project(camera);
      expect(Math.max(Math.abs(seen.x), Math.abs(seen.y))).toBeLessThan(1);
      expect(camera.position.distanceTo(corner)).toBeLessThan(camera.far);
    }
    // It stands above the ceiling, so the walls it stands out past and the ceiling are cut away.
    expect(camera.position.y).toBeGreaterThan(6);
  });
});
