//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The robot's reach, set by a room (`reach: { out, up }`, beside `body: true`): it clicks a part, takes a piece, puts one
// down or pushes one only if one of its solid parts comes within `out` of the upright through the robot's feet, from 5 cm
// below them to `up` above them: a body that bends down and stretches up (for a put, the piece where it would rest). The
// room itself refuses an action beyond it as too far, so a solution and a replay must walk where the robot
// reaches; a person and an agent are told "Too far to reach", and nothing is done or counted, and a hint sends them to
// where the solution stood until they reach. A tool's stroke still goes as far as the tool, from the hand. Each test's
// tiny room has a latch above reach from the floor, and a crate to stand on to reach it.

import { beforeAll, describe, expect, it } from 'vitest';
import { checkRoom, defineRoom, describe as build, part, type Builder, type RoomFile } from '../src/core/builder.ts';
import { REACH, Sim, initPhysics, type SimCall } from '../src/core/sim.ts';
import { ReplayError, fingerprint, playBack, replay, walkThere, type Recorded } from '../src/core/replay.ts';
import { EYE } from '../src/core/tools.ts';
import type { Reach, SolutionStep } from '../src/core/types.ts';
import { add, normalize, rotate, scale, sub, quatAxisAngle, type Vec3 } from '../src/core/math.ts';
import { buildView, type View } from '../src/view/scene.ts';
import { Player } from '../src/play/player.ts';
import { agentAct, parseToken } from '../src/play/agent.ts';

beforeAll(async () => {
  await initPhysics();
});

/** An arm's length round the robot, and a hand 42 cm over its 1.78 m head. */
const ROOM_REACH: Reach = { out: 0.9, up: 2.2 };
/** Where the crate goes, against the back wall under the latch: the floor point under its middle. */
const UNDER_LATCH: Vec3 = [0, 0, -2.68];
/** Where the robot stands under the latch, on the floor or on the crate there; and beside the crate where it lies. */
const BELOW_LATCH: [number, number] = [0, -2.6];
const BESIDE_CRATE: [number, number] = [0.9, 0];
/**
 * Where it stands to set the crate down under the latch: the crate's near edge 0.78 m off, in reach; the floor point
 * under its middle 1.08 m off, not.
 */
const BEFORE_LATCH: [number, number] = [0, -1.6];

/**
 * The latch: a bar against the back wall, its underside 2.36 m up, slid along the wall by its handle to open; and a crate
 * 28 cm high, a step the robot climbs, lying on the floor across the room. From the floor the robot's hand gets 2.2 m
 * up, 16 cm short of the bar; standing on the crate under it, 2.48 m.
 */
const latchRoom = (r: Builder) => {
  const bar = r.box({ name: 'bar', at: [0, 2.4, -2.9], size: [0.6, 0.08, 0.1], mass: 2 });
  const latch = r.slide(r.room, bar, {
    at: [0, 2.4, -2.9], axis: [1, 0, 0], stops: [0, 0.25], start: 0, handle: { name: 'latch', at: [0.2, 0, 0.05], normal: [0, 0, 1] },
  });
  r.box({ name: 'crate', at: [1.6, 0.14, 0], size: [0.6, 0.28, 0.6], mass: 15, carry: true });
  r.goal((s) => s.jointPosition(latch.id) > 0.2);
};

const SOLUTION: SolutionStep[] = [
  { walk: BESIDE_CRATE }, { take: 'crate' }, { walk: BEFORE_LATCH }, { put: 'crate', at: UNDER_LATCH },
  { walk: BELOW_LATCH }, { click: 'latch', times: 1 },
];

/** The room, with the reach asked for (none: the robot reaches 8 m), and `body` as asked. */
const roomFile = ({ reach, body = true, buildRoom = latchRoom, solution = SOLUTION, size = [6, 4.2, 6], spawn = [0, 2.4] }: {
  reach?: Reach; body?: boolean; buildRoom?: (r: Builder) => void; solution?: SolutionStep[]; size?: Vec3; spawn?: [number, number];
}): RoomFile => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size,
  spawn: { at: spawn, look: [0, 1.6, 0] }, body, reach, dressing: { plants: false }, build: buildRoom, solution,
});
const simOf = ({ reach }: { reach?: Reach }) => new Sim(build(roomFile({ reach })));

/** Walk the body there and let the room come to rest. */
const walk = ({ sim, at }: { sim: Sim; at: [number, number] }) => {
  expect(walkThere({ sim, at })).toBeNull();
  sim.settle(4);
};

/** The crate taken from beside it and set down under the latch, from in front of it. */
const crateUnderLatch = ({ sim }: { sim: Sim }) => {
  walk({ sim, at: BESIDE_CRATE });
  expect(sim.take('crate').ok).toBe(true);
  walk({ sim, at: BEFORE_LATCH });
  expect(sim.place(UNDER_LATCH).ok).toBe(true);
  sim.settle(4);
};

/** A player in the room, without a page, the pointer caught, as tests/turns-with-ride.test.ts has one; and its view. */
function playerIn({ sim }: { sim: Sim }): { player: Player; view: View } {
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
  player.paused = false;
  player.locked = true;
  return { player, view };
}

/** The player standing where the body stands, the view drawn as the room is now, looking at `at`. */
const lookAt = ({ sim, player, view, at }: { sim: Sim; player: Player; view: View; at: Vec3 }) => {
  view.update(sim, 0);
  player.update(0);
  player.lookAt(at);
};

/** The middle of the latch bar's front face, and of its underside. */
const BAR_FRONT: Vec3 = [0, 2.4, -2.85];
const BAR_UNDER: Vec3 = [0, 2.36, -2.9];

describe('a room with a reach of its own', () => {
  it('is well formed only with a body, and an out and an up each over 0 and no more than REACH', () => {
    expect(checkRoom(build(roomFile({ reach: ROOM_REACH })))).toEqual([]);
    expect(checkRoom(build(roomFile({ reach: { out: REACH, up: REACH } })))).toEqual([]);
    expect(checkRoom(build(roomFile({ reach: ROOM_REACH, body: false })))).toEqual(['reach is set in a room without a body (body: true)']);
    for (const reach of [{ out: 0, up: 2 }, { out: 1, up: -1 }, { out: REACH + 1, up: 2 }, { out: 1, up: Number.NaN }]) {
      expect(checkRoom(build(roomFile({ reach })))).toEqual([`reach is { out: ${reach.out}, up: ${reach.up} }: give out and up each over 0 and at most ${REACH} m`]);
    }
    // Not asked for, it is not in the room's description at all.
    expect('reach' in build(roomFile({}))).toBe(false);
  });

  it('takes in what comes within out of the upright through the feet, from 5 cm below them to up above them', () => {
    const sim = simOf({ reach: ROOM_REACH });
    walk({ sim, at: BELOW_LATCH });
    const feet = sim.body!.feet();
    const point = ({ out, up }: { out: number; up: number }): Vec3 => [feet[0] + out, feet[1] + up, feet[2]];
    const within = (at: Vec3) => sim.withinReach({ to: { at }, reach: ROOM_REACH });
    expect(within(point({ out: 0.89, up: 2.19 }))).toBe(true);
    expect(within(point({ out: 0.91, up: 1 }))).toBe(false);
    expect(within(point({ out: 0.5, up: 2.21 }))).toBe(false);
    expect(within(point({ out: 0.5, up: -0.04 }))).toBe(true);
    expect(within(point({ out: 0.5, up: -0.06 }))).toBe(false);
    // The bar, 25 cm out and 2.35 m over the feet at its underside: a reach 15 cm higher takes it in, a narrower one not.
    expect(sim.inReach({ body: 'bar' })).toBe(false);
    expect(sim.withinReach({ to: { body: 'bar' }, reach: { out: 0.9, up: 2.4 } })).toBe(true);
    expect(sim.withinReach({ to: { body: 'bar' }, reach: { out: 0.2, up: 2.4 } })).toBe(false);
    // In a room without a body nothing says where the robot stands: nothing is held to it.
    const unbodied = new Sim(build(roomFile({ reach: ROOM_REACH, body: false })));
    expect(unbodied.inReach({ body: 'bar' })).toBe(true);
  });

  it('refuses a take, a click, a put and a push beyond it as too far, and counts each, as any refused action', () => {
    const sim = simOf({ reach: ROOM_REACH });
    sim.run(1);
    let actions = sim.actions;
    // From where it starts, the crate is 2.5 m off.
    expect(sim.take('crate')).toEqual({ ok: false, reason: 'too far', flash: 'crate' });
    expect(sim.nudge('crate', [0.05, 0, 0])).toEqual({ ok: false, reason: 'too far', flash: 'crate' });
    expect(sim.click(sim.handle('latch').id, 1)).toEqual({ ok: false, reason: 'too far', flash: 'bar' });
    expect(sim.actions).toBe(actions + 3);
    expect(sim.held()).toBeNull();
    // Beside it, its near side 40 cm off: it is pushed, and taken.
    walk({ sim, at: BESIDE_CRATE });
    expect(sim.nudge('crate', [0.05, 0, 0]).ok).toBe(true);
    sim.settle(2);
    expect(sim.take('crate').ok).toBe(true);
    // Set down under the latch from here, it would rest out of reach; from in front of it, its near edge is in reach,
    // though the floor under its middle, the point it is put at, is not.
    actions = sim.actions;
    expect(sim.place(UNDER_LATCH)).toEqual({ ok: false, reason: 'too far', flash: 'crate' });
    expect(sim.actions).toBe(actions + 1);
    expect(sim.held()).toBe('crate');
    walk({ sim, at: BEFORE_LATCH });
    expect(sim.inReach({ at: UNDER_LATCH })).toBe(false);
    expect(sim.inReach(sim.settingDown({ at: UNDER_LATCH }))).toBe(true);
    expect(sim.place(UNDER_LATCH).ok).toBe(true);
    sim.settle(4);
    // The latch, from the floor under it, is too far; from the crate under it, 28 cm higher, it is in reach.
    walk({ sim, at: [0.5, -2.2] });
    expect(sim.click(sim.handle('latch').id, 1).reason).toBe('too far');
    walk({ sim, at: BELOW_LATCH });
    expect(sim.standing()!.on).toBe('crate');
    expect(sim.click(sim.handle('latch').id, 1).ok).toBe(true);
    sim.settle(4);
    sim.run(1.5);
    expect(sim.solved).toBe(true);
  });

  it('reaches 8 m from anywhere in the same room without one, as every room before', () => {
    const sim = simOf({});
    sim.run(1);
    expect(sim.inReach({ body: 'bar' })).toBe(true);
    expect(sim.take('crate').ok).toBe(true);
    expect(sim.place([1.6, 0, 0]).ok).toBe(true);
    expect(sim.click(sim.handle('latch').id, 1).ok).toBe(true);
    sim.settle(4);
    sim.run(1.5);
    expect(sim.solved).toBe(true);
  });

  it('gives a stair to a latch 3.1 m up, a ring across a pit and one below the feet their numbers, as High latch and Sawpit have them', () => {
    // A stair of crates' tops 20, 45, 70 and 95 cm high (no rise over 25 cm) up to a latch whose underside is 3.1 m up;
    // a ring 2 cm thick on the floor beside where the robot starts, one on a nail 2.7 m off (across a 2.4 m pit, from a
    // rail), and one on the floor beside the stair's first step.
    const sim = new Sim(build(roomFile({
      reach: ROOM_REACH, size: [8, 4.2, 6], spawn: [-1, 0],
      buildRoom: (r) => {
        [0.2, 0.45, 0.7, 0.95].forEach((top, index) => r.box({ at: [1 + 0.5 * index, top / 2, 0], size: [0.5, top, 1], fixed: true }));
        const latch = r.box({ name: 'latch', at: [2.5, 3.14, 0], size: [0.6, 0.08, 0.1], mass: 2 });
        r.slide(r.room, latch, { at: [2.5, 3.14, 0], axis: [1, 0, 0], stops: [0, 0.2], start: 0, handle: { name: 'latch', at: [0.2, 0, 0.05], normal: [0, 0, 1] } });
        r.box({ name: 'nail', at: [-3.7, 1.45, 0], size: [0.02, 0.02, 0.1], fixed: true });
        r.box({ name: 'ring across', at: [-3.7, 1.5, 0], size: [0.1, 0.02, 0.1], mass: 0.2, carry: true });
        r.box({ name: 'ring beside', at: [-1.5, 0.01, 0], size: [0.1, 0.02, 0.1], mass: 0.2, carry: true });
        r.box({ name: 'ring below', at: [1, 0.01, 0.8], size: [0.1, 0.02, 0.1], mass: 0.2, carry: true });
        r.goal(() => false);
      },
    })));
    sim.settle(4);
    expect(sim.inReach({ body: 'ring beside' })).toBe(true);
    expect(sim.inReach({ body: 'ring across' })).toBe(false);
    expect(sim.inReach({ body: 'latch' })).toBe(false);
    // Up the stair: the latch comes in only from the top step, its hand 0.95 + 2.2 m up; the ring on the floor beside the
    // first step is below its feet there, though 75 cm out.
    const reached = [0, 1, 2, 3].map((index) => {
      walk({ sim, at: [1 + 0.5 * index, 0] });
      return { latch: sim.inReach({ body: 'latch' }), ring: sim.inReach({ body: 'ring below' }) };
    });
    expect(reached.map(({ latch }) => latch)).toEqual([false, false, false, true]);
    expect(reached[0].ring).toBe(false);
    expect(sim.body!.feet()[1]).toBeCloseTo(0.95, 1);
  });

  it('is solved by a solution that walks where the robot reaches, and a replay that does not is refused', () => {
    const sim = simOf({ reach: ROOM_REACH });
    replay(sim, SOLUTION);
    expect(sim.solved).toBe(true);
    // Without the crate to stand on, the click from the floor under the latch is refused.
    expect(() => replay(simOf({ reach: ROOM_REACH }), [{ walk: BELOW_LATCH }, { click: 'latch', times: 1 }])).toThrow(ReplayError);
    expect(() => replay(simOf({ reach: ROOM_REACH }), [{ walk: BELOW_LATCH }, { click: 'latch', times: 1 }])).toThrow(/too far/);
    // Nor is the crate taken from where the robot starts.
    expect(() => replay(simOf({ reach: ROOM_REACH }), [{ take: 'crate' }])).toThrow(/too far/);
    // Tolerant, as a variant's solution on another is played, a refusal is skipped and the room stays shut.
    const tolerant = simOf({ reach: ROOM_REACH });
    replay(tolerant, [{ take: 'crate' }, { put: 'crate', at: UNDER_LATCH }, { walk: BELOW_LATCH }, { click: 'latch', times: 1 }], undefined, { tolerant: true });
    expect(tolerant.solved).toBe(false);
  });

  it('plays a recording again as it went, refusals and all', () => {
    const sim = simOf({ reach: ROOM_REACH });
    const recorded: Recorded[] = [];
    sim.onAct = (call: SimCall) => recorded.push({ step: sim.steps, call });
    sim.run(0.5);
    expect(sim.take('crate').ok).toBe(false);
    crateUnderLatch({ sim });
    walk({ sim, at: BELOW_LATCH });
    expect(sim.click(sim.handle('latch').id, 1).ok).toBe(true);
    sim.settle(4);
    sim.run(1.5);
    expect(sim.solved).toBe(true);
    const again = simOf({ reach: ROOM_REACH });
    const results: (boolean | undefined)[] = [];
    playBack(again, recorded, (_record, result) => results.push(result?.ok));
    while (again.steps < sim.steps) again.step();
    expect(fingerprint(again)).toBe(fingerprint(sim));
    expect(again.solved).toBe(true);
    expect(results.filter((ok) => ok === false)).toHaveLength(1);
  });

  it('tells a person a part or a piece out of reach is too far, and does nothing and counts nothing', () => {
    const sim = simOf({ reach: ROOM_REACH });
    sim.settle(4);
    const { player, view } = playerIn({ sim });
    // From where it starts: the crate across the room.
    lookAt({ sim, player, view, at: [1.6, 0.28, 0] });
    expect(player.aim()?.body).toBe('crate');
    const actions = sim.actions;
    expect(player.click(1, false)).toEqual({ ok: false, reason: 'too far' });
    expect(player.nudge(1, false)).toEqual({ ok: false, reason: 'too far' });
    expect(sim.actions).toBe(actions);
    // Under the latch, on the floor, looking up at it.
    walk({ sim, at: BELOW_LATCH });
    lookAt({ sim, player, view, at: BAR_UNDER });
    expect(player.aim()?.body).toBe('bar');
    expect(player.click(1, false)).toEqual({ ok: false, reason: 'too far' });
    expect(sim.actions).toBe(actions);
    // An agent is told so too.
    expect(agentAct(parseToken('left_click')!, sim, player)).toMatchObject({ ok: false, reason: 'too far' });
    expect(sim.actions).toBe(actions);
    // Beside the crate it takes it.
    walk({ sim, at: BESIDE_CRATE });
    lookAt({ sim, player, view, at: [1.35, 0.28, 0] });
    expect(player.click(1, false)?.ok).toBe(true);
    expect(sim.held()).toBe('crate');
  });

  it('says too far aimed at a piece out of reach, rather than taking one in reach near the crosshair', () => {
    // A small block on a post 0.8 m along a line 0.05 rad off the line of sight to the crate, 4 m off: within the 0.06
    // rad a click looks round the crosshair for a part when the crosshair is on none it may act on.
    const eye: Vec3 = [0, 0.01 + EYE, 2.4], crateTop: Vec3 = [1.6, 0.28, 0];
    const aside = rotate(quatAxisAngle([0, 1, 0], 0.05), normalize(sub(crateTop, eye)));
    const block = add(eye, scale(aside, 0.8));
    const sim = new Sim(build(roomFile({
      reach: ROOM_REACH,
      buildRoom: (r) => {
        latchRoom(r);
        const postTop = block[1] - 0.017;
        r.box({ name: 'post', at: [block[0], postTop / 2, block[2]], size: [0.03, postTop, 0.03], fixed: true });
        r.box({ name: 'block', at: block, size: [0.03, 0.03, 0.03], mass: 0.1, carry: true });
      },
    })));
    sim.settle(4);
    expect(sim.inReach({ body: 'block' })).toBe(true);
    const { player, view } = playerIn({ sim });
    lookAt({ sim, player, view, at: crateTop });
    expect(player.aim()?.body).toBe('crate');
    expect(player.click(1, false)).toEqual({ ok: false, reason: 'too far' });
    expect(sim.held()).toBeNull();
  });

  it('puts a piece down where it would rest in reach, though the point aimed at is not, and nowhere it would not', () => {
    const sim = simOf({ reach: ROOM_REACH });
    sim.settle(4);
    walk({ sim, at: BESIDE_CRATE });
    expect(sim.take('crate').ok).toBe(true);
    const { player, view } = playerIn({ sim });
    // Aimed at the floor under the latch from beside where the crate lay: the crate would rest there out of reach.
    lookAt({ sim, player, view, at: UNDER_LATCH });
    expect(player.aim()?.point[2]).toBeCloseTo(UNDER_LATCH[2], 2);
    expect(player.drop(player.aim())).toBeNull();
    const actions = sim.actions;
    expect(player.click(-1, false)).toEqual({ ok: false, reason: 'too far' });
    expect(sim.actions).toBe(actions);
    expect(sim.held()).toBe('crate');
    // From in front of the latch, its near edge is in reach.
    walk({ sim, at: BEFORE_LATCH });
    lookAt({ sim, player, view, at: UNDER_LATCH });
    expect(sim.inReach({ at: player.aim()!.point })).toBe(false);
    expect(player.drop(player.aim())).not.toBeNull();
    expect(player.click(-1, false)?.ok).toBe(true);
    expect(sim.held()).toBeNull();
    sim.settle(4);
    expect(Math.abs(sim.position('crate')[2] - UNDER_LATCH[2])).toBeLessThan(0.05);
    // Up on it, the latch is in reach, and a click slides it open.
    walk({ sim, at: BELOW_LATCH });
    lookAt({ sim, player, view, at: BAR_FRONT });
    expect(player.click(1, false)?.ok).toBe(true);
    sim.settle(4);
    sim.run(1.5);
    expect(sim.solved).toBe(true);
  });

  it('lights where to stand before each action that needs it, with no new action for the hint player', async () => {
    const { hint, playSolution, standingOf } = await import('../src/play/solution.ts');
    const desc = build(roomFile({ reach: ROOM_REACH }));
    const solution = playSolution(desc, SOLUTION);
    expect(solution.problem).toBe('');
    expect(solution.solved).not.toBeNull();
    const sim = new Sim(desc);
    sim.settle(4);
    expect(hint(solution, desc, standingOf(sim, true)).say).toBe('Walk to the lit ring.');
    walk({ sim, at: BESIDE_CRATE });
    expect(hint(solution, desc, standingOf(sim, true)).say).toMatch(/Take the lit piece/);
    // The crate set down under the latch, the robot in front of it on the floor: up onto it first.
    expect(sim.take('crate').ok).toBe(true);
    walk({ sim, at: BEFORE_LATCH });
    expect(sim.place(UNDER_LATCH).ok).toBe(true);
    sim.settle(4);
    expect(hint(solution, desc, standingOf(sim, true)).say).toBe('Walk to the lit ring.');
    walk({ sim, at: BELOW_LATCH });
    expect(hint(solution, desc, standingOf(sim, true)).say).toMatch(/lit part/);
  });

  it('counts the robot not yet where the solution stood while it does not reach what comes next, however near', async () => {
    // A reach 50 cm round: from where the solution stands, the crate's near side is 40 cm off; 20 cm further back, within
    // the 30 cm a hint counts as standing there, it is 60 cm off, and its take would be refused.
    const { hint, playSolution, standingOf } = await import('../src/play/solution.ts');
    const steps: SolutionStep[] = [{ walk: BESIDE_CRATE }, { take: 'crate' }];
    const desc = build(roomFile({ reach: { out: 0.5, up: 2.2 }, solution: steps }));
    const solution = playSolution(desc, steps);
    const sim = new Sim(desc);
    sim.settle(4);
    walk({ sim, at: [BESIDE_CRATE[0] - 0.2, BESIDE_CRATE[1]] });
    expect(sim.inReach({ body: 'crate' })).toBe(false);
    const told = hint(solution, desc, standingOf(sim, true));
    expect(told.say).toBe('Walk to the lit ring.');
    expect(told.lit?.stand?.[0]).toBeCloseTo(BESIDE_CRATE[0], 2);
    walk({ sim, at: BESIDE_CRATE });
    expect(sim.inReach({ body: 'crate' })).toBe(true);
    expect(hint(solution, desc, standingOf(sim, true)).say).toBe('Take the lit piece.');
  });

  it('holds no stroke of a tool to it: a pole thrust from the hand at a block the robot cannot take', () => {
    // A short pole on a table beside the robot; a light block on a shelf ahead, 1.6 m out from the robot, beyond its
    // reach but not the pole's from a hand a metre out (its tip 1.1 m on).
    const sim = new Sim(build(roomFile({
      reach: ROOM_REACH,
      buildRoom: (r) => {
        r.box({ name: 'table', at: [1.5, 0.45, 2.4], size: [2, 0.9, 0.4], fixed: true });
        r.body({ name: 'pole', at: [0.7, 0.92, 2.4], mass: 0.3, tool: true, parts: [part.box([0.6, 0.04, 0.04], { at: [0.3, 0, 0] })] });
        r.box({ name: 'shelf', at: [0, 1.35, 0.7], size: [0.5, 0.1, 0.5], fixed: true });
        r.box({ name: 'block', at: [0, 1.5, 0.7], size: [0.2, 0.2, 0.2], mass: 0.3, carry: true });
        r.goal(() => false);
      },
    })));
    sim.settle(4);
    expect(sim.take('block').reason).toBe('too far');
    expect(sim.take('pole').ok).toBe(true);
    // The hand held clear of the robot's own capsule, which Tools' scene queries meet in a room with a body.
    expect(sim.stroke('push', [0, 1.5, 1.4], [0, 0, -1], false)).toEqual({ ok: true });
    for (let step = 0; step < 400 && sim.tools!.out; step++) sim.step();
    expect(sim.position('block')[2]).toBeLessThan(0.6);
  });
});
