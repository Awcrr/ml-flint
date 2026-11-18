//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Walking out of what has come onto the player, in a room without a body (src/play/player.ts, tryMove). A part swung
// onto a player standing still, or a piece set down at their feet, passes through them, since nothing in the room feels
// them: they walk out of it as if it were not there, but never on through a wall, nor out of the room. Letting any move
// go while the player overlaps anything would let a door opened onto them walk them through the wall beside it.

import { beforeAll, describe, expect, it } from 'vitest';
import { describe as build } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { buildView } from '../src/view/scene.ts';
import { Player } from '../src/play/player.ts';
import { agentAct, parseToken, runOn } from '../src/play/agent.ts';
import landmarkWalk from '../src/rooms/landmark-walk.ts';
import keyAndLock from '../src/rooms/key-and-lock.ts';

beforeAll(async () => {
  await initPhysics();
});

/** How far round the player's feet reach, as player.ts walks it (its RADIUS). */
const FOOT = 0.28;

/** A player in the room, without a page, as tests/player-puts.test.ts makes one; and `sync`, to draw the room as it is. */
function playerIn(sim: Sim): { player: Player; sync: () => void } {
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
  const sync = () => {
    view.update(sim, 0);
    player.update(0);
  };
  sync();
  return { player, sync };
}

/** Whether the player's feet are inside a body's box, where it is now: whether it has come onto them. */
const under = ({ sim, body, player }: { sim: Sim; body: string; player: Player }): boolean => {
  const box = sim.bounds(body);
  return player.x > box.min[0] - FOOT && player.x < box.max[0] + FOOT && player.z > box.min[2] - FOOT && player.z < box.max[2] + FOOT;
};

/** An agent's token, and the room run on after it, as the page plays one (src/main.ts). */
const play = ({ sim, player, sync, token }: { sim: Sim; player: Player; sync: () => void; token: string }) => {
  const result = agentAct(parseToken(token)!, sim, player);
  runOn(sim);
  sync();
  return result;
};

/** The heading that faces level along (x, z), as the player's yaw counts it: forward is (-sin yaw, -cos yaw). */
const facing = ({ x, z }: { x: number; z: number }): number => Math.atan2(-x, -z);

describe('walking out of what has come onto the player', () => {
  // Landmark walk's booth: its door opens inward, north, its leaf coming to lie along the station's east wall, whose
  // inner face is at x = 2.15. A player standing in the booth by that wall, south of the posts, with the door shut
  // behind them (as they may after coming in), is under the leaf when they open it again.
  const EAST_WALL = 2.15;

  it('in Landmark walk, a door opened onto a player standing by a wall does not let them walk on through it', () => {
    const sim = new Sim(build(landmarkWalk, 0));
    const { player, sync } = playerIn(sim);
    const leaf = sim.handle('booth door').body;
    player.x = 1.85;
    player.z = -0.05;
    player.lookAt(sim.position(leaf));
    sync();
    expect(under({ sim, body: leaf, player })).toBe(false);
    expect(play({ sim, player, sync, token: 'left_click' }).ok).toBe(true);
    expect(under({ sim, body: leaf, player })).toBe(true);
    // East, into the wall: held where the wall begins, never into it.
    player.yaw = facing({ x: 1, z: 0 });
    for (let step = 0; step < 3; step++) play({ sim, player, sync, token: 'forward' });
    expect(player.x).toBeLessThan(EAST_WALL - FOOT + 1e-9);
    // West, out from under the leaf: it walks out as if it were not there.
    play({ sim, player, sync, token: 'back' });
    expect(player.x).toBeLessThan(1.85 - 0.5);
    expect(under({ sim, body: leaf, player })).toBe(false);
  });

  it('in Landmark walk, a door swinging through a player pressed against a wall does not carry them through it', () => {
    // A person in the passage just inside the front door, walking east (3.1 m/s, a frame at a time) against the booth's
    // west wall, at x = -0.75 to -0.65, as the door swings open south through them: the wall holds them, rather than
    // letting them walk through it, across the booth and out of the station.
    const sim = new Sim(build(landmarkWalk, 0));
    const { player, sync } = playerIn(sim);
    player.x = -1.05;
    player.z = -1.85;
    sync();
    expect(sim.click(sim.handle('front door').id, 1).ok).toBe(true);
    let wasUnder = false;
    for (let frame = 0; frame < 90; frame++) {
      sim.step();
      sync();
      wasUnder ||= under({ sim, body: sim.handle('front door').body, player });
      player.tryMove(3.1 / 60, 0);
    }
    expect(wasUnder).toBe(true);
    expect(player.x).toBeLessThan(-0.75 - FOOT + 1e-9);
  });

  it('in Key and lock, a key put down at the player\'s feet by the walls does not let them walk out of the room', () => {
    // The west chamber's front left corner, 0.62 m from the west wall and 0.87 m from the front wall: looking down to
    // the front, the end key put on the floor comes onto the player's feet.
    const sim = new Sim(build(keyAndLock, 0));
    const { player, sync } = playerIn(sim);
    const [width, , depth] = sim.desc.size;
    expect(sim.take('end key').ok).toBe(true);
    player.x = -3.88;
    player.z = 1.93;
    player.yaw = facing({ x: 0, z: 1 });
    player.pitch = -1.2;
    sync();
    expect(under({ sim, body: 'end key', player })).toBe(false);
    expect(play({ sim, player, sync, token: 'right_click' }).ok).toBe(true);
    expect(sim.held()).toBe(null);
    expect(under({ sim, body: 'end key', player })).toBe(true);
    // Front, then west: held inside the room's walls each way.
    player.pitch = 0;
    for (const way of [{ x: 0, z: 1 }, { x: -1, z: 0 }]) {
      player.yaw = facing(way);
      for (let step = 0; step < 4; step++) play({ sim, player, sync, token: 'forward' });
      expect(Math.abs(player.x)).toBeLessThanOrEqual(width / 2 - FOOT);
      expect(Math.abs(player.z)).toBeLessThanOrEqual(depth / 2 - FOOT);
    }
    // Back into the chamber, out from over the key.
    player.yaw = facing({ x: 1, z: -1 });
    for (let step = 0; step < 2; step++) play({ sim, player, sync, token: 'forward' });
    expect(under({ sim, body: 'end key', player })).toBe(false);
    expect(player.x).toBeGreaterThan(-3.88);
  });
});
