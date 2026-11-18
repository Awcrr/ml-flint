//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Scoring a player on navigation, each part in a tiny room: how far a
// player walks (agentAct), a room's route and the SPL it gives (RoomFile.route), and counted walks (`forward 5`).

import { beforeAll, describe, expect, it } from 'vitest';
import { defineRoom, describe as build, part, routeLength, splOf, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { buildView } from '../src/view/scene.ts';
import { Player } from '../src/play/player.ts';
import { agentAct, parseToken, runOn } from '../src/play/agent.ts';
import loftMaze from '../src/rooms/loft-maze.ts';

beforeAll(async () => {
  await initPhysics();
});

/** A room 6 m square, the player starting at `at` (x, z) and facing -z, with a body or not. */
const room = ({ buildRoom = () => {}, at = [0, 2] as [number, number], body = false, route }: {
  buildRoom?: (r: Builder) => void; at?: [number, number]; body?: boolean; route?: Parameters<typeof defineRoom>[0]['route'];
}) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at, look: [at[0], 1.6, at[1] - 3] }, body, dressing: { plants: false, rug: false }, route,
  solution: [{ walk: [0, 0] }, { walk: [2, 0] }],
  build: (r) => { buildRoom(r); r.goal(() => false); },
});

/**
 * A player in the room, without a page (as tests/player-puts.test.ts makes one): it listens to the window and the
 * document, which node has not, so they are stood in for while it is made.
 */
function playerIn(sim: Sim): Player {
  const view = buildView(sim.desc);
  const listener = { addEventListener: () => {} };
  const globals = globalThis as Record<string, unknown>;
  globals.window = listener;
  globals.document = listener;
  try {
    const player = new Player(listener as unknown as HTMLCanvasElement, sim.desc, view, () => sim);
    view.update(sim, 0);
    player.update(0);
    return player;
  } finally {
    delete globals.window;
    delete globals.document;
  }
}

describe('a route, and SPL', () => {
  it('is the length of the walk from where the player starts, through the route\'s points', () => {
    // From (0, 2) to (0, 0) and on to (2, 0): 2 m and 2 m.
    const file = room({ route: [[0, 0], [2, 0]] });
    expect(routeLength({ file })).toBeCloseTo(4, 9);
    expect(build(file).route).toBeCloseTo(4, 9);
  });

  it('may be its solution\'s walks, in a room with a body, or a function of the variant', () => {
    expect(build(room({ body: true, route: 'solution' })).route).toBeCloseTo(4, 9);
    const varied = { ...room({}), variants: [1, 3], route: (v: number) => [[0, 2 - v] as [number, number]] };
    expect([0, 1].map((variant) => routeLength({ file: varied, variant }))).toEqual([1, 3]);
  });

  it('is left out of a room that gives none, and one of no length is refused', () => {
    expect(build(room({})).route).toBeUndefined();
    expect(() => build(room({ route: [] }))).toThrow(/route has no length/);
    expect(() => build({ ...room({ body: true, route: 'solution' }), solution: [] })).toThrow(/route has no length/);
  });

  it('scores a solve by the route over the longer of it and the walk, and no solve 0', () => {
    expect(splOf({ solved: true, route: 30, walked: 30 })).toBe(1);
    expect(splOf({ solved: true, route: 30, walked: 60 })).toBe(0.5);
    // A walk shorter than the route (a corner cut where the route keeps to the middle of a passage) scores 1, no more.
    expect(splOf({ solved: true, route: 30, walked: 28 })).toBe(1);
    expect(splOf({ solved: false, route: 30, walked: 30 })).toBe(0);
  });

  it('is Loft maze\'s shortest way, from its solution\'s walks', () => {
    expect([0, 1, 2].map((variant) => Math.round(routeLength({ file: loftMaze, variant })! * 10) / 10)).toEqual([29.7, 29.7, 28.6]);
  });
});

describe('walking', () => {
  it('is measured along the floor: the eye\'s steps in a room without a body', () => {
    const sim = new Sim(build(room({ buildRoom: (r) => { r.box({ at: [0, 1, -0.5], size: [6, 2, 0.2], fixed: true }); } })));
    const player = playerIn(sim);
    const step = agentAct(parseToken('forward')!, sim, player);
    expect(step.ok).toBe(true);
    expect(step.walked).toBeCloseTo(0.6, 6);
    // On toward the wall at z = -0.5: the player stops short of it, a step that walks less, and then ones that walk
    // nowhere (head on, a short step slides by nothing along the wall, so the room says nothing was in the way).
    const steps = [1, 2, 3, 4].map(() => agentAct(parseToken('forward')!, sim, player));
    expect(steps.reduce((metres, s) => metres + s.walked, 0)).toBeLessThan(2.4);
    expect(steps.at(-1)!.walked).toBe(0);
    // Turning walks nowhere.
    expect(agentAct(parseToken('turn_left 90')!, sim, player).walked).toBe(0);
  });

  it('is the feet\'s walk in a room with a body, and none while it is held back', () => {
    const sim = new Sim(build(room({ body: true, buildRoom: (r) => { r.box({ at: [0, 1, 0.5], size: [6, 2, 0.2], fixed: true }); } })));
    sim.settle(2);
    const player = playerIn(sim);
    const step = agentAct(parseToken('sforward')!, sim, player);
    // 1.08 m with Shift, walked by the room in steps of its own.
    expect(step.walked).toBeGreaterThan(1.05);
    expect(step.walked).toBeLessThan(1.1);
    runOn(sim);
    const back = agentAct(parseToken('back 5')!, sim, player);
    expect(back.walked).toBeLessThan(0.6);
  });

  it('takes several steps as one token, from 1 to 20, with Shift or without', () => {
    expect(parseToken('forward 5')).toEqual({ base: 'forward', shifted: false, stepCount: 5 });
    expect(parseToken('sleft 3')).toEqual({ base: 'left', shifted: true, stepCount: 3 });
    expect(parseToken('back 20')?.stepCount).toBe(20);
    for (const token of ['forward 0', 'forward 21', 'forward 2.5', 'left_click 2', 'wait 3']) expect(parseToken(token)).toBeNull();
  });
});
