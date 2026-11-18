//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Blocks that tip (`tips` on a box, in a room with a body; see src/core/tipping.ts): walked into hard enough, a block
// goes over a quarter turn about the bottom edge on the far side of the face walked into, and lands exactly one face
// down and exactly a quarter turn round, on the next flag along. Each test's tiny room has a 50 cm die
// with a red face, on a row of flags laid at its side, tipped along by walking into it, and stopped by what stands in
// its way.

import { beforeAll, describe, expect, it } from 'vitest';
import RAPIER from '@dimforge/rapier3d-simd-compat';
import { checkRoom, defineRoom, describe as build, part, type Builder, type RoomFile } from '../src/core/builder.ts';
import { DT, Sim, initPhysics, type SimCall } from '../src/core/sim.ts';
import { fingerprint, playBack, replay, walkThere, type Recorded } from '../src/core/replay.ts';
import { FAST, HEIGHT, PUSH, RADIUS, WALK } from '../src/core/body.ts';
import { TIP_STEPS } from '../src/core/tipping.ts';
import { dot, rotate, type Quat, type Vec3 } from '../src/core/math.ts';

beforeAll(async () => {
  await initPhysics();
});

/** The die's side, and the flags' pitch: a room lays its flags at the block's side. */
const SIDE = 0.5;
/** How thick a flag is: the die stands on it, its middle this much and half its side up. */
const FLAG = 0.02;
const RED = 0xd03030;

/**
 * A 50 cm die that tips when walked into within 37° of square (120 N of the robot's 150 N push): one solid box, and a
 * thin painted panel on each face, only drawn, red on its own +x, so a room can tell which face is down by where that
 * axis points.
 */
const die = ({ r, at, name = 'die', rot, tips = 120, side = SIDE }: { r: Builder; at: [number, number]; name?: string; rot?: Vec3; tips?: number; side?: number }) => {
  const colours = [RED, 0x3050d0, 0x30a050, 0xe0c030, 0xf4f4f4, 0x202020];
  const panels = ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as Vec3[]).map((normal, index) =>
    part.box(normal.map((along) => (along ? 0.004 : side - 0.06)) as Vec3, { at: normal.map((along) => along * (side / 2 + 0.002)) as Vec3, color: colours[index], visualOnly: true }));
  return r.body({ name, at: [at[0], FLAG + side / 2, at[1]], rot, tips, color: 0xc8a070, parts: [part.box([side, side, side]), ...panels] });
};

/** A row of flags along x from `from`, `count` of them `pitch` apart, a centimetre's groove between each. */
const flags = ({ r, from, count, z = 0, pitch = SIDE }: { r: Builder; from: number; count: number; z?: number; pitch?: number }) => {
  for (let index = 0; index < count; index++) r.box({ at: [from + index * pitch, FLAG / 2, z], size: [pitch - 0.01, FLAG, pitch - 0.01], fixed: true, color: 0xa8a29a });
};

/** A room with a body, the robot starting at `spawn` facing along +x, built by `buildRoom`, goal as given. */
const roomOf = ({ buildRoom, spawn = [-2.5, 0], size = [8, 3, 5], goal, solution = [] }: {
  buildRoom: (r: Builder) => void; spawn?: [number, number]; size?: Vec3; goal?: (sim: Sim) => boolean; solution?: RoomFile['solution'];
}): RoomFile => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size,
  spawn: { at: spawn, look: [1, 0, 0] }, body: true, dressing: { plants: false },
  build(r) {
    buildRoom(r);
    r.goal((s) => goal?.(s as Sim) ?? false);
  },
  solution,
});
const simOf = (o: Parameters<typeof roomOf>[0]) => new Sim(build(roomOf(o)));

/** Where the die's own axis `axis` points now. */
const pointing = ({ sim, axis, name = 'die' }: { sim: Sim; axis: Vec3; name?: string }) => rotate(sim.rotation(name), axis);

/** Whether a turn is square: each of its components 0, ±½, ±√½ or ±1, as the engine keeps them, so a face is exactly down. */
const square = ({ rot }: { rot: Quat }) => rot.every((component) => [0, 0.5, Math.SQRT1_2, 1].some((value) => Math.abs(Math.abs(component) - Math.fround(value)) < 1e-7));

/** Step the room until the die is down (no tip under way) and the robot stands still, or `most` seconds. */
const settleTips = ({ sim, most = 4 }: { sim: Sim; most?: number }) => {
  for (let step = 0; step < most / DT && (sim.tipping!.busy || sim.body!.going); step++) sim.step();
};

describe('a block that tips', () => {
  it('goes over a quarter turn about its far edge each time it is walked into, landing square on the next flag, and back again exactly', () => {
    // A row of six flags, the die on the first, red facing along the row (+x). Red comes down after one tip, and after
    // five, on the last flag: the socket. Walking straight along the row behind it tips it flag by flag.
    const file = roomOf({
      buildRoom: (r) => { flags({ r, from: -1, count: 6 }); die({ r, at: [-1, 0] }); },
      goal: (s) => Math.abs(s.position('die')[0] - 1.5) < 0.01 && pointing({ sim: s, axis: [1, 0, 0] })[1] < -0.99,
      // Up behind it, then on along the row until it stands on the socket: the robot stops short of its face there.
      solution: [{ walk: [-1.6, 0] }, { walk: [1.5 - SIDE / 2 - 0.3, 0] }],
    });
    const sim = new Sim(build(file));
    const start = { at: sim.position('die'), rot: sim.rotation('die') };
    expect(start.at).toEqual([-1, Math.fround(FLAG + SIDE / 2), 0]);
    // Watched tip by tip: each lands exactly half a metre on, a face exactly down, and red goes round by a quarter turn.
    const landings: Vec3[] = [];
    let busy = false;
    sim.walkTo({ at: [1.5 - SIDE / 2 - 0.3, 0] });
    for (let step = 0; step < 1200 && (sim.body!.heading || sim.tipping!.busy); step++) {
      sim.step();
      if (busy && !sim.tipping!.busy) {
        landings.push(sim.position('die'));
        expect(square({ rot: sim.rotation('die') })).toBe(true);
      }
      busy = sim.tipping!.busy;
    }
    expect(landings).toEqual([-0.5, 0, 0.5, 1, 1.5].map((x) => [x, start.at[1], 0]));
    expect(pointing({ sim, axis: [1, 0, 0] })[1]).toBeCloseTo(-1, 6);
    // Held a second there, red down on the socket: solved.
    sim.run(1.5);
    expect(sim.solved).toBe(true);
    // The room's solution does the same, played as any solution is.
    const played = new Sim(build(file));
    replay(played, file.solution as never);
    expect(played.solved).toBe(true);
    // Round the far end, and back along the row: five tips back put it exactly where it began, exactly as it began.
    for (const at of [[0.95, -0.8], [2.3, -0.8], [2.3, 0], [-1 + SIDE / 2 + 0.3, 0]] as [number, number][]) expect(walkThere({ sim, at })).toBeNull();
    settleTips({ sim });
    expect(sim.position('die')).toEqual(start.at);
    expect(sim.rotation('die')).toEqual(start.rot);
  });

  it('stays where it is when its way over meets a part, or would leave it over nothing fixed', () => {
    // A planter on the next flag, another die there, the die at the edge of a raised dais, and a loose board for the next
    // flag: each walk into it is held back, and it does not move at all.
    const cases: { name: string; buildRoom: (r: Builder) => void }[] = [
      { name: 'a planter', buildRoom: (r) => { flags({ r, from: -1, count: 3 }); die({ r, at: [-1, 0] }); r.box({ name: 'planter', at: [-0.5, FLAG + 0.3, 0], size: [0.4, 0.6, 0.4], fixed: true }); } },
      { name: 'another die', buildRoom: (r) => { flags({ r, from: -1, count: 3 }); die({ r, at: [-1, 0] }); die({ r, at: [-0.5, 0], name: 'other' }); } },
      // A dais 20 cm high, a step the robot climbs: the die stands at its far edge, so its next place is over the floor.
      { name: 'an edge', buildRoom: (r) => { r.box({ at: [-1.375, 0.1, 0], size: [1.25, 0.2, 1.2], fixed: true }); r.body({ name: 'die', at: [-1, 0.2 + SIDE / 2, 0], tips: 120, parts: [part.box([SIDE, SIDE, SIDE])] }); } },
      // A loose board where the next flag would be, as thick as a flag: only what is fixed holds a block up.
      { name: 'a loose board', buildRoom: (r) => { flags({ r, from: -1, count: 1 }); die({ r, at: [-1, 0] }); r.box({ name: 'board', at: [-0.5, FLAG / 2, 0], size: [SIDE - 0.01, FLAG, SIDE - 0.01], mass: 3 }); } },
    ];
    for (const { name, buildRoom } of cases) {
      const sim = simOf({ buildRoom });
      const start = { at: sim.position('die'), rot: sim.rotation('die') };
      const failure = walkThere({ sim, at: [0, 0] });
      expect(failure, name).toMatch(/held back/);
      expect(sim.position('die'), name).toEqual(start.at);
      expect(sim.rotation('die'), name).toEqual(start.rot);
      expect(sim.tipping!.busy, name).toBe(false);
    }
  });

  it('stays where it is when the robot stands where it would come down, or over it', () => {
    // Walking into it, the robot is always behind the face it pushes, out of the block's way over; so here it is put on
    // the far side the moment it has leaned on the block, as a screenshot puts it, or on a shelf a metre over the flag it
    // would come down on, and the tip that lean asked for is refused. Put beside it, the same lean tips it.
    const cases: { standing: Vec3; tips: boolean }[] = [
      { standing: [-0.5, 0, 0], tips: false }, { standing: [-0.5, 1.025, 0], tips: false }, { standing: [-0.5, 0, 0.8], tips: true },
    ];
    for (const { standing, tips } of cases) {
      const sim = simOf({
        buildRoom: (r) => { flags({ r, from: -1, count: 3 }); die({ r, at: [-1, 0] }); r.box({ name: 'shelf', at: [-0.5, 1, 0], size: [0.6, 0.05, 0.6], fixed: true }); },
      });
      sim.walk({ velocity: [WALK, 0] });
      for (let step = 0; step < 120 && !sim.body!.leaning.length; step++) sim.step();
      expect(sim.body!.leaning.length).toBe(1);
      putRobot({ sim, feet: standing });
      sim.step();
      expect(sim.tipping!.busy, standing.join()).toBe(tips);
    }
  });

  it('never has the robot stand on it: not walked onto from a ledge as high, nor dropped onto from one higher as it comes down', () => {
    // A ledge as high as the die's top, up two steps from the floor and against its back: walking on toward the die, the
    // robot stops at the ledge's edge, and the die is not pushed.
    const level = simOf({
      buildRoom: (r) => {
        flags({ r, from: -0.5, count: 3 }); die({ r, at: [0, 0] });
        r.box({ at: [-0.75, (FLAG + SIDE) / 2, 0], size: [1, FLAG + SIDE, 1], fixed: true });
        r.box({ at: [-1.5, (FLAG + SIDE) / 4, 0], size: [0.5, (FLAG + SIDE) / 2, 1], fixed: true });
      },
    });
    for (const at of [[-1.5, 0], [-0.8, 0]] as [number, number][]) expect(walkThere({ sim: level, at })).toBeNull();
    expect(level.standing()!.at[1]).toBeGreaterThan(FLAG + SIDE - 0.01);
    expect(walkThere({ sim: level, at: [0.4, 0] })).toMatch(/held back/);
    expect(level.standing()!.on).not.toBe('die');
    expect(level.position('die')).toEqual([0, Math.fround(FLAG + SIDE / 2), 0]);
    // A ledge 75 cm high beside the flag the die comes down on, the robot on it as the die sets off (put there the moment it
    // has leaned on the die): walking off the ledge toward that flag, it is held at the ledge's edge until the die is
    // down, never inside it, and then does not drop onto it either.
    const ledge = simOf({
      buildRoom: (r) => { flags({ r, from: -0.5, count: 3 }); die({ r, at: [0, 0] }); r.box({ name: 'ledge', at: [0.5, 0.375, 0.8], size: [1, 0.75, 1.06], fixed: true }); },
      spawn: [-1.2, 0],
    });
    ledge.walk({ velocity: [WALK, 0] });
    for (let step = 0; step < 120 && !ledge.body!.leaning.length; step++) ledge.step();
    putRobot({ sim: ledge, feet: [0.5, 0.75, 0.8] });
    ledge.walk({ velocity: [0, -WALK] });
    ledge.step();
    expect(ledge.tipping!.busy).toBe(true);
    const box = new RAPIER.Cuboid(SIDE / 2, SIDE / 2, SIDE / 2);
    for (let step = 0; step < 90; step++) {
      ledge.step();
      expect(ledge.body!.collider.shape.intersectsShape(ledge.body!.rigid.translation(), ledge.body!.rigid.rotation(), box,
        toVector(ledge.position('die')), toQuaternion(ledge.rotation('die')))).toBe(false);
    }
    expect(ledge.position('die')[0]).toBeCloseTo(SIDE, 6);
    expect(ledge.standing()!.on).toBe('ledge');
  });

  it('lets nothing be put down or nudged into its way as it comes down', () => {
    // A brick in hand and another lying beside the next flag: while the die goes over, neither can be put or nudged onto
    // the flag it is coming down on; once it is down, the brick goes down beside it as ever.
    const sim = simOf({
      buildRoom: (r) => {
        flags({ r, from: -1, count: 3 }); flags({ r, from: -1, count: 3, z: SIDE }); die({ r, at: [-1, 0] });
        r.box({ name: 'brick', at: [-2, 0.1, 1.5], size: [0.2, 0.2, 0.2], mass: 2, carry: true });
        r.box({ name: 'block', at: [-0.5, FLAG + 0.1, 0.55], size: [0.2, 0.2, 0.2], mass: 2, carry: true });
      },
    });
    expect(sim.take('brick').ok).toBe(true);
    sim.walk({ velocity: [WALK, 0] });
    for (let step = 0; step < 120 && !sim.tipping!.busy; step++) sim.step();
    expect(sim.tipping!.busy).toBe(true);
    expect(sim.place([-0.5, FLAG, 0])).toMatchObject({ ok: false, reason: 'blocked' });
    expect(sim.nudge('block', [0, 0, -0.5])).toMatchObject({ ok: false, reason: 'blocked' });
    sim.walk({ velocity: [0, 0] });
    settleTips({ sim });
    expect(sim.position('die')[0]).toBeCloseTo(-0.5, 6);
    expect(sim.place([-0.5, FLAG, 1]).ok).toBe(true);
  });

  it('stays where it is when a thin bar crosses what its corner sweeps between the poses it is tried at', () => {
    // A bar 1 cm square across the yard, 45 cm behind the edge the die would go over and 52.5 cm above it: clear of the
    // die at every 3° of its turn, but in the way of the corner between two of them, so the die stays where it is.
    const sim = simOf({
      buildRoom: (r) => {
        flags({ r, from: -1, count: 3 }); die({ r, at: [-1, 0] });
        r.box({ name: 'bar', at: [-0.75 - 0.45, FLAG + 0.525, 0], size: [0.01, 0.01, 0.8], fixed: true });
      },
    });
    expect(walkThere({ sim, at: [0, 0] })).toMatch(/held back/);
    expect(sim.position('die')).toEqual([-1, Math.fround(FLAG + SIDE / 2), 0]);
  });

  it('keeps the robot out of where it is coming down, so that it is never left inside it', () => {
    // Leaning on a 35 cm die from behind (the smallest a block that tips may be, a little taller than a step), then
    // running round it with Shift to the far corner of the flag it is coming down on: the robot is held out of that flag
    // until the die is down, and never overlaps the die at any step. Without being kept out it would get in, and be
    // left inside the die when it came down.
    const small = 0.35;
    const sim = simOf({ buildRoom: (r) => { flags({ r, from: -2 * small, count: 4, pitch: small }); die({ r, at: [0, 0], side: small }); }, spawn: [-1.2, 0] });
    const box = new RAPIER.Cuboid(small / 2, small / 2, small / 2);
    const overlaps = () => sim.body!.collider.shape.intersectsShape(sim.body!.rigid.translation(), sim.body!.rigid.rotation(), box,
      toVector(sim.position('die')), toQuaternion(sim.rotation('die')));
    // How far the robot's middle stands, level, from the flag the die comes down on: no nearer than its radius.
    const fromLanding = () => {
      const feet = sim.body!.feet();
      return Math.hypot(Math.max(0, Math.abs(feet[0] - small) - small / 2), Math.max(0, Math.abs(feet[2]) - small / 2));
    };
    sim.walk({ velocity: [WALK, 0] });
    for (let step = 0; step < 120 && !sim.tipping!.busy; step++) sim.step();
    expect(sim.tipping!.busy).toBe(true);
    let nearest = Infinity;
    for (const point of [[-0.5, -0.5], [0.75, -0.5], [0.7, -0.25]] as [number, number][]) {
      for (let step = 0; step < 60 && sim.tipping!.busy; step++) {
        const feet = sim.body!.feet(), to = [point[0] - feet[0], point[1] - feet[2]], far = Math.hypot(to[0], to[1]);
        if (far < 0.05) break;
        sim.walk({ velocity: [(to[0] / far) * WALK * FAST, (to[1] / far) * WALK * FAST] });
        sim.step();
        expect(overlaps()).toBe(false);
        if (sim.tipping!.busy) nearest = Math.min(nearest, fromLanding());
      }
    }
    // It came right up to the flag before the die was down, and no nearer than touching it.
    expect(sim.tipping!.busy).toBe(false);
    expect(nearest).toBeGreaterThanOrEqual(RADIUS - 0.001);
    expect(nearest).toBeLessThan(RADIUS + WALK * FAST * DT);
    expect(sim.position('die')[0]).toBeCloseTo(small, 6);
    sim.walk({ velocity: [0, 0] });
    sim.run(1);
    expect(overlaps()).toBe(false);
  });

  it('tips only for a walk squarely enough into a face, and only ever over an edge', () => {
    // Its 150 N push times how squarely it walks in: brushing along the die's side at 17° to it pushes 45 N, and walking
    // at 45° into its corner, sliding on along a face, 106 N: under 120 but over 100, when it goes over that face's edge.
    const along = simOf({ buildRoom: (r) => { flags({ r, from: -1, count: 3 }); die({ r, at: [0, 0] }); }, spawn: [-0.1, -0.53] });
    along.walk({ velocity: [WALK * 0.95, WALK * 0.3] });
    along.run(1.5);
    expect(along.body!.feet()[0]).toBeGreaterThan(1);
    expect(along.position('die')).toEqual([0, Math.fround(FLAG + SIDE / 2), 0]);
    expect(PUSH * Math.SQRT1_2).toBeGreaterThan(100);
    for (const tips of [120, 100]) {
      const sim = simOf({ buildRoom: (r) => { flags({ r, from: -1, count: 4 }); flags({ r, from: -1, count: 4, z: SIDE }); die({ r, at: [0, 0], tips }); }, spawn: [-1, -1] });
      sim.walk({ velocity: [WALK * Math.SQRT1_2, WALK * Math.SQRT1_2] });
      for (let step = 0; step < 120 && !sim.tipping!.busy; step++) sim.step();
      for (let step = 0; step < 60 && sim.tipping!.busy; step++) sim.step();
      const at = sim.position('die');
      if (tips === 120) expect(at).toEqual([0, Math.fround(FLAG + SIDE / 2), 0]);
      else {
        // Over one edge, onto the flag beyond it along x or along z, square.
        expect([Math.abs(at[0]), Math.abs(at[2])].sort()).toEqual([0, SIDE]);
        expect(square({ rot: sim.rotation('die') })).toBe(true);
      }
    }
  });

  it('runs a long way round in a yard turned askew without drifting', () => {
    // A yard of flags turned 30° about the vertical, the die square to it: round a square of four flags a side, three
    // times, 48 tips. Each tip lands on the yard's lattice exactly, and the die ends where it began, exactly as it began.
    const yaw = 30, radians = (yaw * Math.PI) / 180;
    const toRoom = ({ u, w }: { u: number; w: number }): [number, number] => [u * Math.cos(radians) + w * Math.sin(radians), -u * Math.sin(radians) + w * Math.cos(radians)];
    const toYard = ({ x, z }: { x: number; z: number }) => ({ u: x * Math.cos(radians) - z * Math.sin(radians), w: x * Math.sin(radians) + z * Math.cos(radians) });
    const sim = simOf({
      buildRoom: (r) => {
        for (let u = -1; u <= 1; u += SIDE) for (let w = -1; w <= 1; w += SIDE) {
          const [x, z] = toRoom({ u, w });
          r.box({ at: [x, FLAG / 2, z], rot: [0, yaw, 0], size: [SIDE - 0.01, FLAG, SIDE - 0.01], fixed: true });
        }
        die({ r, at: toRoom({ u: -1, w: -1 }), rot: [0, yaw, 0] });
      },
      spawn: toRoom({ u: -2.2, w: -1 }), size: [8, 3, 8],
    });
    const start = { at: sim.position('die'), rot: sim.rotation('die') };
    const ways: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const landed = new Set<string>();
    for (let round = 0; round < 3; round++) {
      for (const [du, dw] of ways) {
        for (let tip = 0; tip < 4; tip++) {
          const centre = toYard({ x: sim.position('die')[0], z: sim.position('die')[2] });
          if (tip === 0) walkBehind({ sim, centre, way: [du, dw], toRoom, toYard });
          // On along the way until it stands behind the next flag's die: one tip.
          expect(walkThere({ sim, at: toRoom({ u: centre.u + du * (SIDE / 2 - 0.3), w: centre.w + dw * (SIDE / 2 - 0.3) }) })).toBeNull();
          settleTips({ sim });
          const now = toYard({ x: sim.position('die')[0], z: sim.position('die')[2] });
          expect(Math.abs(now.u - (centre.u + du * SIDE)) + Math.abs(now.w - (centre.w + dw * SIDE))).toBeLessThan(1e-6);
          expect(sim.position('die')[1]).toBe(start.at[1]);
          landed.add(sim.position('die').join(','));
        }
      }
    }
    // Sixteen places round the square, the same sixteen every round.
    expect(landed.size).toBe(16);
    expect(sim.position('die')).toEqual(start.at);
    expect(sim.rotation('die')).toEqual(start.rot);
  });

  it('tips a box that is not a cube by its own sizes, onto its side and up again', () => {
    // A box 40 by 80 by 40 cm standing on end: tipped along x it lies on its side, 40 cm high, its middle 60 cm on; tipped
    // on, it stands up again a further 60 cm on.
    const sim = simOf({ buildRoom: (r) => { r.body({ name: 'post', at: [-1, 0.4, 0], tips: 120, parts: [part.box([0.4, 0.8, 0.4])] }); } });
    expect(walkThere({ sim, at: [-1 + 0.2 - 0.3, 0] })).toBeNull();
    settleTips({ sim });
    expect(sim.position('post')).toEqual([Math.fround(-0.4), Math.fround(0.2), 0]);
    expect(Math.abs(pointing({ sim, axis: [0, 1, 0], name: 'post' })[0])).toBeCloseTo(1, 6);
    expect(walkThere({ sim, at: [-0.4 + 0.4 - 0.3, 0] })).toBeNull();
    settleTips({ sim });
    expect(sim.position('post')).toEqual([Math.fround(0.2), Math.fround(0.4), 0]);
  });

  it('plays a recording of the walking that tipped it again exactly', () => {
    const buildRoom = (r: Builder) => { flags({ r, from: -1, count: 5 }); die({ r, at: [-1, 0] }); };
    const first = simOf({ buildRoom });
    const recorded: Recorded[] = [];
    first.onAct = (call: SimCall) => recorded.push({ step: first.steps, call });
    first.walk({ velocity: [WALK, 0] });
    first.run(1.2);
    first.walk({ velocity: [WALK * 0.8, WALK * 0.3] });
    first.run(0.7);
    first.walk({ velocity: [0, 0] });
    first.run(2);
    expect(first.position('die')[0]).toBeGreaterThan(-0.6);
    const again = simOf({ buildRoom });
    playBack(again, recorded);
    while (again.steps < first.steps) again.step();
    expect(fingerprint(again)).toBe(fingerprint(first));
    expect(again.position('die')).toEqual(first.position('die'));
    expect(again.rotation('die')).toEqual(first.rotation('die'));
    // And so does the reset: the die back where it was built, square.
    again.reset();
    expect(again.position('die')).toEqual([-1, Math.fround(FLAG + SIDE / 2), 0]);
    expect(again.tipping!.busy).toBe(false);
  });

  it('takes half a second a tip, and is no block that tips in a room that has none', () => {
    expect(TIP_STEPS * DT).toBeCloseTo(0.5, 9);
    const sim = simOf({ buildRoom: (r) => { r.box({ name: 'crate', at: [0, 0.3, 0], size: [0.6, 0.6, 0.6], mass: 80 }); } });
    expect(sim.tipping).toBeNull();
  });

  it('is reported by checkRoom when it could not tip', () => {
    const problems = (buildRoom: (r: Builder) => void, body = true) => checkRoom(build({ ...roomOf({ buildRoom }), body }));
    const onAFlag = (r: Builder) => flags({ r, from: 0, count: 1 });
    expect(problems((r) => { onAFlag(r); die({ r, at: [0, 0] }); })).toEqual([]);
    expect(problems((r) => { onAFlag(r); die({ r, at: [0, 0] }); }, false).join()).toMatch(/die tips in a room without a body/);
    expect(problems((r) => { onAFlag(r); die({ r, at: [0, 0], tips: 150 }); }).join()).toMatch(/no more than 140 N/);
    expect(problems((r) => { onAFlag(r); die({ r, at: [0, 0], rot: [20, 0, 0] }); }).join()).toMatch(/does not stand on a face/);
    expect(problems((r) => { r.body({ name: 'low', at: [0, 0.15, 0], tips: 120, parts: [part.box([0.5, 0.3, 0.5])] }); }).join()).toMatch(/would climb it/);
    expect(problems((r) => { r.body({ name: 'two', at: [0, 0.25, 0], tips: 120, parts: [part.box([0.5, 0.5, 0.5]), part.box([0.1, 0.1, 0.1], { at: [0, 0.3, 0] })] }); }).join()).toMatch(/not one solid box/);
    expect(problems((r) => { onAFlag(r); const block = die({ r, at: [0, 0] }); r.hinge(r.room, block, { at: [0, 0, 0], axis: [0, 0, 1] }); }).join()).toMatch(/joined, tied or seated/);
    expect(problems((r) => { r.box({ name: 'held', at: [0, 0.25, 0], size: [0.5, 0.5, 0.5], tips: 120, carry: true }); }).join()).toMatch(/carried/);
    // It must stand on something fixed: not built a metre up, nor sunk 20 cm into the floor, nor on a loose board.
    const block = (r: Builder, y: number) => r.body({ name: 'die', at: [0, y + SIDE / 2, 0], tips: 120, parts: [part.box([SIDE, SIDE, SIDE])] });
    expect(problems((r) => block(r, 0))).toEqual([]);
    expect(problems((r) => block(r, 1)).join()).toMatch(/stands on nothing fixed/);
    expect(problems((r) => block(r, -0.2)).join()).toMatch(/sunk into what is under it/);
    expect(problems((r) => { r.box({ at: [0, FLAG / 2, 0], size: [0.6, FLAG, 0.6], mass: 2 }); block(r, FLAG); }).join()).toMatch(/stands on nothing fixed/);
    expect(problems((r) => { r.box({ at: [0, 0.1, 0], size: [1, 0.2, 1], fixed: true }); block(r, 0.2); })).toEqual([]);
  });
});

/**
 * Walk the robot round the die, a metre out in its yard, to stand 75 cm behind it from the way `way` it is to go over:
 * corner by corner of a square round it, so it never walks into it on the way.
 */
function walkBehind({ sim, centre, way, toRoom, toYard }: {
  sim: Sim; centre: { u: number; w: number }; way: [number, number];
  toRoom: (o: { u: number; w: number }) => [number, number]; toYard: (o: { x: number; z: number }) => { u: number; w: number };
}): void {
  const corners: [number, number][] = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
  const feet = toYard({ x: sim.body!.feet()[0], z: sim.body!.feet()[2] });
  let index = corners.reduce((best, corner, each) =>
    Math.hypot(centre.u + corner[0] - feet.u, centre.w + corner[1] - feet.w) < Math.hypot(centre.u + corners[best][0] - feet.u, centre.w + corners[best][1] - feet.w) ? each : best, 0);
  // Round to a corner on the side it is pushed from.
  for (let turns = 0; turns < 4 && dot([corners[index][0], 0, corners[index][1]], [way[0], 0, way[1]]) >= 0; turns++) {
    expect(walkThere({ sim, at: toRoom({ u: centre.u + corners[index][0], w: centre.w + corners[index][1] }) })).toBeNull();
    index = (index + 1) % 4;
  }
  expect(walkThere({ sim, at: toRoom({ u: centre.u + corners[index][0], w: centre.w + corners[index][1] }) })).toBeNull();
  expect(walkThere({ sim, at: toRoom({ u: centre.u - way[0] * 0.75, w: centre.w - way[1] * 0.75 }) })).toBeNull();
}

const toVector = (v: Vec3) => ({ x: v[0], y: v[1], z: v[2] });
const toQuaternion = (q: Quat) => ({ x: q[0], y: q[1], z: q[2], w: q[3] });

/**
 * Put the robot's feet at `feet` (x, y, z) at once, on a ledge or a shelf: as Body.teleport puts it on the floor for a
 * screenshot, never a person.
 */
function putRobot({ sim, feet }: { sim: Sim; feet: Vec3 }): void {
  sim.body!.teleport({ at: [feet[0], feet[2]] });
  const middle = { x: feet[0], y: feet[1] + HEIGHT / 2 + 0.01, z: feet[2] };
  sim.body!.rigid.setTranslation(middle, true);
  sim.body!.rigid.setNextKinematicTranslation(middle);
  sim.body!.land();
}
