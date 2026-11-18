//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Holding E, the mouse turns a carried piece as if it were held by its near side, and the view holds still: left and
// right turn it, up and down tilt it, the wheel rolls it. Without E, or with a tool in hand, the mouse looks as ever.
// A tilt or roll goes about the piece's own edge nearest the view's axis, so a piece square to the room stays square
// from wherever the player stands, and Gauge plate's casting can be brought to its answer from where a person starts.

import { beforeAll, describe, expect, it } from 'vitest';
import { describe as build, solutionOf, variantCount } from '../src/core/builder.ts';
import { Sim, initPhysics, type SimCall } from '../src/core/sim.ts';
import { dot, quatAngle, quatConj, quatFromEuler, rotate, type Quat, type Vec3 } from '../src/core/math.ts';
import { ownAxisNearest, rollAxis, tiltAxis, turnBetween } from '../src/core/orient.ts';
import { buildView } from '../src/view/scene.ts';
import { Player } from '../src/play/player.ts';
import crossingTrestles from '../src/rooms/crossing-trestles.ts';
import gaugePlate from '../src/rooms/gauge-plate.ts';
import lowBridge from '../src/rooms/low-bridge.ts';
import marbleDrop from '../src/rooms/marble-drop.ts';

beforeAll(async () => {
  await initPhysics();
});

const TURN = (15 * Math.PI) / 180, COARSE_TURN = Math.PI / 2;

/**
 * A player in the room, without a page, the pointer caught: `send` hands an event to what the player listens for, as
 * the page would.
 */
function playerIn({ sim }: { sim: Sim }): { player: Player; send: (type: string, event: Record<string, unknown>) => void } {
  const view = buildView(sim.desc);
  const listeners: Record<string, ((event: unknown) => void)[]> = {};
  const listener = { addEventListener: (type: string, handle: (event: unknown) => void) => (listeners[type] ??= []).push(handle) };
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
  view.update(sim, 0);
  player.update(0);
  const send = (type: string, event: Record<string, unknown>) => {
    globals.WheelEvent = { DOM_DELTA_PIXEL: 0 };
    try {
      const keys = { repeat: false, shiftKey: false, metaKey: false, ctrlKey: false, deltaX: 0, preventDefault: () => {} };
      for (const handle of listeners[type] ?? []) handle({ ...keys, ...event });
    } finally {
      delete globals.WheelEvent;
    }
  };
  return { player, send };
}

/** Carrying a piece (`tool` for Low bridge's pole), each turn of it kept in `turns`. */
function carrying({ tool }: { tool: boolean }) {
  const sim = new Sim(build(tool ? lowBridge : crossingTrestles));
  sim.settle(2);
  const piece = sim.desc.bodies.find((body) => body.carry && !!body.tool === tool)!;
  expect(sim.take(piece.id).ok).toBe(true);
  const turns: SimCall[] = [];
  sim.onAct = (call) => { if (call.act === 'turn') turns.push(call); };
  const { player, send } = playerIn({ sim });
  return { sim, player, send, turns };
}

describe('holding E with a piece in hand', () => {
  it("turns the piece by a mouse moved right so the side nearest the player goes right, and the view holds still", () => {
    const { sim, player, send, turns } = carrying({ tool: false });
    const { yaw, pitch } = player;
    // Toward the player, and to their right, in the piece's own frame as it was.
    const before = sim.carriedRotation();
    const toward = rotate(quatConj(before), [Math.sin(yaw), 0, Math.cos(yaw)]);
    send('keydown', { code: 'KeyE' });
    send('mousemove', { movementX: 50, movementY: 0 });
    expect(turns).toEqual([{ act: 'turn', counted: true, radians: TURN }]);
    // Each step turned is an action, as the take before it was.
    expect(sim.actions).toBe(2);
    const right: Vec3 = [Math.cos(yaw), 0, -Math.sin(yaw)];
    expect(dot(rotate(sim.carriedRotation(), toward), right)).toBeGreaterThan(0.2);
    expect([player.yaw, player.pitch]).toEqual([yaw, pitch]);
  });

  it('tilts it by a mouse moved up so its near side goes up and its top away', () => {
    const { sim, player, send, turns } = carrying({ tool: false });
    const before = sim.carriedRotation();
    const toward = rotate(quatConj(before), [Math.sin(player.yaw), 0, Math.cos(player.yaw)]);
    send('keydown', { code: 'KeyE' });
    send('mousemove', { movementX: 0, movementY: -50 });
    expect(turns).toEqual([{ act: 'turn', counted: true, radians: TURN, axis: ownAxisNearest({ rotation: before, axis: tiltAxis(player.yaw) }) }]);
    expect(rotate(sim.carriedRotation(), toward)[1]).toBeGreaterThan(0.2);
  });

  it('turns only once the mouse has gone a step, and a drag a little off straight only turns', () => {
    const { send, turns } = carrying({ tool: false });
    send('keydown', { code: 'KeyE' });
    send('mousemove', { movementX: 40, movementY: 30 });
    expect(turns).toEqual([]);
    send('mousemove', { movementX: 20, movementY: 15 });
    expect(turns).toEqual([{ act: 'turn', counted: true, radians: TURN }]);
    // The 45 pixels gathered up went with the turn: as many again do not tilt it.
    send('mousemove', { movementX: 0, movementY: 45 });
    expect(turns).toHaveLength(1);
  });

  it('goes a quarter turn at a time with Shift, and starts afresh once E is let go', () => {
    const { sim, send, turns } = carrying({ tool: false });
    send('keydown', { code: 'KeyE' });
    send('mousemove', { movementX: -300, movementY: 0, shiftKey: true });
    expect(turns).toEqual([{ act: 'turn', counted: true, radians: -COARSE_TURN }]);
    // A quarter turn with Shift is one action, as a step without it is.
    expect(sim.actions).toBe(2);
    send('mousemove', { movementX: -40, movementY: 0 });
    send('keyup', { code: 'KeyE' });
    send('keydown', { code: 'KeyE' });
    send('mousemove', { movementX: -40, movementY: 0 });
    expect(turns).toHaveLength(1);
  });

  it('rolls it with the wheel, which without E turns it', () => {
    const { sim, player, send, turns } = carrying({ tool: false });
    send('wheel', { deltaY: 50, deltaMode: 0 });
    const rolledFrom = sim.carriedRotation();
    send('keydown', { code: 'KeyE' });
    send('wheel', { deltaY: 50, deltaMode: 0 });
    const rolledAbout = ownAxisNearest({ rotation: rolledFrom, axis: rollAxis(player.yaw) });
    expect(turns).toEqual([{ act: 'turn', counted: true, radians: TURN }, { act: 'turn', counted: true, radians: TURN, axis: rolledAbout }]);
  });
});

describe('a two-finger swipe sideways, holding E', () => {
  it('rolls the piece its top the way the fingers go, under natural scrolling', () => {
    const { sim, player, send, turns } = carrying({ tool: false });
    send('keydown', { code: 'KeyE' });
    // Natural scrolling scrolls right for a swipe left.
    const leftFrom = sim.carriedRotation();
    send('wheel', { deltaX: 60, deltaY: 4, deltaMode: 0 });
    expect(turns).toEqual([{ act: 'turn', counted: true, radians: TURN, axis: ownAxisNearest({ rotation: leftFrom, axis: rollAxis(player.yaw) }) }]);
  });

  it('and the other way in Safari when it says natural scrolling is off', () => {
    const { sim, player, send, turns } = carrying({ tool: false });
    send('keydown', { code: 'KeyE' });
    const rightFrom = sim.carriedRotation();
    send('wheel', { deltaX: 60, deltaY: 4, deltaMode: 0, webkitDirectionInvertedFromDevice: false });
    expect(turns).toEqual([{ act: 'turn', counted: true, radians: -TURN, axis: ownAxisNearest({ rotation: rightFrom, axis: rollAxis(player.yaw) }) }]);
  });

  it('does nothing without E', () => {
    const { send, turns } = carrying({ tool: false });
    send('wheel', { deltaX: 60, deltaY: 0, deltaMode: 0 });
    expect(turns).toEqual([]);
  });
});

describe('the gimbal in place of the crosshair', () => {
  it('shows while E turns a piece, its ring lit for a little after a turn, tilt or roll', () => {
    const { player, send } = carrying({ tool: false });
    expect(player.gimbal).toBeNull();
    send('keydown', { code: 'KeyE' });
    expect(player.gimbal).toEqual({ lit: null });
    send('mousemove', { movementX: 0, movementY: -50 });
    expect(player.gimbal).toEqual({ lit: 'tilt' });
    send('wheel', { deltaX: 60, deltaY: 0, deltaMode: 0 });
    expect(player.gimbal).toEqual({ lit: 'roll' });
    player.update(1);
    expect(player.gimbal).toEqual({ lit: null });
    send('keyup', { code: 'KeyE' });
    expect(player.gimbal).toBeNull();
  });

  it('not with a tool in hand, nor while the room is paused', () => {
    const holdingTool = carrying({ tool: true });
    holdingTool.send('keydown', { code: 'KeyE' });
    expect(holdingTool.player.gimbal).toBeNull();
    const holdingPiece = carrying({ tool: false });
    holdingPiece.send('keydown', { code: 'KeyE' });
    holdingPiece.player.paused = true;
    expect(holdingPiece.player.gimbal).toBeNull();
  });

  it('for a piece that turns only one way, only the ring nearest its axis as the player stands, lit after any turn', () => {
    const sim = new Sim(build(marbleDrop));
    sim.settle(2);
    const deflector = sim.desc.bodies.find((body) => body.turnsOnly)!;
    expect(sim.take(deflector.id).ok).toBe(true);
    const { player, send } = playerIn({ sim });
    send('keydown', { code: 'KeyE' });
    // Facing the board, the axis a deflector turns about is the line of sight: a roll.
    player.yaw = 0;
    expect(player.gimbal).toEqual({ lit: null, only: 'roll' });
    // Moved up, the mouse tilts a piece, but a deflector still turns in the board's plane, so the roll is lit.
    send('mousemove', { movementX: 0, movementY: -50 });
    expect(player.gimbal).toEqual({ lit: 'roll', only: 'roll' });
    // Seen side on, the same axis lies across the view: a tilt.
    player.yaw = Math.PI / 2;
    expect(player.gimbal).toEqual({ lit: 'tilt', only: 'tilt' });
    player.update(1);
    expect(player.gimbal).toEqual({ lit: null, only: 'tilt' });
  });
});

describe('the mouse looks around as ever', () => {
  it('without E', () => {
    const { player, send, turns } = carrying({ tool: false });
    const { yaw } = player;
    send('mousemove', { movementX: 100, movementY: 0 });
    expect(turns).toEqual([]);
    expect(player.yaw).toBeLessThan(yaw);
  });

  it('holding E with a tool in hand, which points where it would go', () => {
    const { player, send, turns } = carrying({ tool: true });
    const { yaw } = player;
    send('keydown', { code: 'KeyE' });
    send('mousemove', { movementX: 100, movementY: 0 });
    expect(player.turningByMouse).toBe(false);
    expect(turns).toEqual([]);
    expect(player.yaw).toBeLessThan(yaw);
  });
});

/** The 24 square turns. */
const SQUARE_TURNS: Quat[] = [0, 90, 180, 270].flatMap((x) => [0, 90, 180, 270].flatMap((y) => [0, 90, 180, 270].map((z) => quatFromEuler([x, y, z]))));
const offSquare = (rotation: Quat) => Math.min(...SQUARE_TURNS.map((square) => quatAngle(square, rotation)));

/** A quarter turn, tilt or roll of the carried piece, each way, as a person makes them with Shift. */
const QUARTERS: { name: string; make: (player: Player) => void }[] = [
  { name: 'turn left', make: (player) => player.turn(1, true) },
  { name: 'turn right', make: (player) => player.turn(-1, true) },
  { name: 'tilt forward', make: (player) => player.tilt(1, true) },
  { name: 'tilt back', make: (player) => player.tilt(-1, true) },
  { name: 'roll left', make: (player) => player.roll(1, true) },
  { name: 'roll right', make: (player) => player.roll(-1, true) },
];
/** Every run of up to `most` quarters, the shortest first. */
function runsOf(most: number): (typeof QUARTERS)[] {
  if (most === 0) return [[]];
  const shorter = runsOf(most - 1);
  return [...shorter, ...shorter.filter((run) => run.length === most - 1).flatMap((run) => QUARTERS.map((quarter) => [...run, quarter]))];
}

/** Gauge plate's casting in hand, the player where a person starts, facing as they do. */
function holdingTheCasting({ variant }: { variant: number }) {
  const sim = new Sim(build(gaugePlate, variant));
  sim.settle(2);
  expect(sim.take('casting').ok).toBe(true);
  const { player } = playerIn({ sim });
  const start = sim.carriedRotation();
  /** The casting put back as it was taken, in one turn. */
  const restore = () => {
    const back = turnBetween(sim.carriedRotation(), start);
    if (back.radians) sim.turnCarried(back.radians, back.axis);
  };
  return { sim, player, restore };
}

describe('a tilt or roll goes about the piece\'s own edge', () => {
  it('nearest the axis asked for, pointing its way', () => {
    expect(ownAxisNearest({ rotation: quatFromEuler([0, 0, 0]), axis: [-0.97, 0, 0.26] })).toEqual([-1, 0, 0]);
    expect(ownAxisNearest({ rotation: quatFromEuler([0, 30, 0]), axis: [-1, 0, 0] })).toEqual(
      rotate(quatFromEuler([0, 30, 0]), [-1, 0, 0]).map((value) => Math.round(value * 1e12) / 1e12 + 0));
    // Tipped a quarter about x, its own y lies along z.
    expect(ownAxisNearest({ rotation: quatFromEuler([90, 0, 0]), axis: [0.26, 0, 0.97] })).toEqual([0, 0, 1]);
  });

  it('so a square piece stays square through any two quarters, facing any way', () => {
    const { sim, player, restore } = holdingTheCasting({ variant: 0 });
    for (let heading = 0; heading < 360; heading += 7) {
      player.yaw = (heading * Math.PI) / 180;
      for (const run of runsOf(2)) {
        restore();
        for (const quarter of run) quarter.make(player);
        expect(offSquare(sim.carriedRotation()), `${heading}°: ${run.map((quarter) => quarter.name).join(', ')}`).toBeLessThan(1e-6);
      }
    }
  });

  it('and a piece a turn off square stays a turn off, inside the 20 degrees a seat takes it within', () => {
    const { sim, player, restore } = holdingTheCasting({ variant: 0 });
    player.yaw = (25 * Math.PI) / 180;
    for (const run of runsOf(2)) {
      restore();
      player.turn(1, false);
      for (const quarter of run) quarter.make(player);
      expect(offSquare(sim.carriedRotation()) * 180 / Math.PI).toBeCloseTo(15, 6);
    }
  });
});

describe('Gauge plate, from where a person starts', () => {
  it.each(Array.from({ length: variantCount(gaugePlate) }, (_, variant) => variant))(
    'v%i: the casting comes to its answer in three quarters or fewer, and drops through the opening', (variant) => {
      const put = solutionOf(gaugePlate, variant).find((step) => 'put' in step)!;
      if (!('put' in put) || !put.rot || !('at' in put)) throw new Error("the solution's put has no turn or point");
      const answer = quatFromEuler(put.rot);
      const searching = holdingTheCasting({ variant });
      const found = runsOf(3).find((run) => {
        searching.restore();
        for (const quarter of run) quarter.make(searching.player);
        return quatAngle(searching.sim.carriedRotation(), answer) < 1e-6;
      });
      expect(found, 'no run of three quarters or fewer reaches the answer').toBeDefined();
      const { sim, player } = holdingTheCasting({ variant });
      for (const quarter of found!) quarter.make(player);
      expect(sim.place(put.at).ok).toBe(true);
      sim.settle(8);
      expect(sim.solved).toBe(true);
    });
});
