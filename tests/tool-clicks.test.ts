//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A carried tool's strokes are clicks: a click let go at once thrusts it out and back, a right click reaches it out, dips
// it and draws it back, and a click held for TOOL_PUT_HOLD where the tool would go down puts it down instead, or, where
// it would go into a seat but for one thing, tries the put and says why it does not go. A click while it is still out on
// a stroke is refused, as still out. E and Q make no strokes.

import { beforeAll, describe, expect, it } from 'vitest';
import { describe as build, solutionOf } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { replay, walkThere } from '../src/core/replay.ts';
import { add, rotate, scale, type Vec3 } from '../src/core/math.ts';
import { buildView } from '../src/view/scene.ts';
import { Player, type InputEvent } from '../src/play/player.ts';
import lowBridge from '../src/rooms/low-bridge.ts';
import canalLock from '../src/rooms/canal-lock.ts';
import hookAndRack from '../src/rooms/diagnostic-rack.ts';
import sawpit from '../src/rooms/sawpit.ts';

beforeAll(async () => {
  await initPhysics();
});

/** A player in the room, without a page, as tests/player-puts.test.ts makes one, its inputs kept in `inputs`. */
function playerIn({ sim }: { sim: Sim }): { player: Player; inputs: InputEvent[]; sync: () => void } {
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
  const inputs: InputEvent[] = [];
  player.onInput = (input) => inputs.push(input);
  player.paused = false;
  const sync = () => { view.update(sim, 0); player.update(0); };
  sync();
  return { player, inputs, sync };
}

/** Low bridge with its pole in hand, the player at the start, looking at the floor a metre ahead. */
function holdingThePole() {
  const sim = new Sim(build(lowBridge));
  sim.settle(2);
  expect(sim.take('pole').ok).toBe(true);
  sim.settle(1);
  const { player, inputs, sync } = playerIn({ sim });
  const [x, z] = sim.desc.spawn.at;
  player.x = x;
  player.z = z;
  player.lookAt([x, 0, z - 1]);
  sync();
  return { sim, player, inputs, sync };
}

describe('a carried tool on clicks', () => {
  it('thrusts it at a click let go at once, and draws it back at a right click', () => {
    const { sim, player, inputs } = holdingThePole();
    player.mouseDown({ back: false, coarse: false });
    expect(inputs).toEqual([]);
    player.mouseUp();
    expect(inputs.map((input) => input.kind)).toEqual(['push']);
    sim.settle(3);
    player.mouseDown({ back: true, coarse: false });
    player.mouseUp();
    expect(inputs.map((input) => input.kind)).toEqual(['push', 'pull']);
    expect(inputs.map((input) => input.result?.ok)).toEqual([true, true]);
    expect(sim.held()).toBe('pole');
  });

  it('refuses a click while the tool is still out, as still out, and strokes again once it is back', () => {
    const { sim, player, inputs } = holdingThePole();
    player.mouseDown({ back: false, coarse: false });
    player.mouseUp();
    expect(sim.tools!.out).toBe('pole');
    const actionsBefore = sim.actions;
    player.mouseDown({ back: false, coarse: false });
    player.mouseUp();
    expect(inputs.map((input) => input.result)).toEqual([{ ok: true }, { ok: false, reason: 'still out' }]);
    expect(sim.actions).toBe(actionsBefore);
    sim.settle(3);
    expect(sim.tools!.out).toBeNull();
    player.mouseDown({ back: true, coarse: false });
    player.mouseUp();
    expect(inputs.map((input) => input.result?.ok)).toEqual([true, false, true]);
  });

  it('puts it down at a click held for half a second, and makes no stroke when it is let go', () => {
    const { sim, player, inputs } = holdingThePole();
    player.mouseDown({ back: false, coarse: false });
    player.update(0.3);
    expect(player.putHeld).toBeGreaterThan(0.5);
    expect(inputs).toEqual([]);
    player.update(0.3);
    expect(inputs.map((input) => input.kind)).toEqual(['put']);
    expect(inputs[0].result?.ok).toBe(true);
    expect(sim.held()).toBeNull();
    player.mouseUp();
    expect(inputs.map((input) => input.kind)).toEqual(['put']);
    expect(player.putHeld).toBe(0);
  });

  it('makes the stroke at a click held where the tool would go nowhere, with no bar and no put', () => {
    const { sim, player, inputs, sync } = holdingThePole();
    const [x, z] = sim.desc.spawn.at;
    // Straight up, at the ceiling: there is nothing to set a pole on.
    player.lookAt([x, 10, z - 0.01]);
    sync();
    player.mouseDown({ back: false, coarse: false });
    player.update(0.3);
    player.update(0.3);
    expect(player.putHeld).toBe(0);
    expect(inputs).toEqual([]);
    player.mouseUp();
    expect(inputs.map((input) => input.kind)).toEqual(['push']);
    expect(sim.held()).toBe('pole');
  });
});

describe('Hook and rack, the tutorial room for putting a tool down', () => {
  /** The room with its hook in hand, the player where it starts, looking at the middle of the rack's shelf. */
  function holdingTheHook() {
    const sim = new Sim(build(hookAndRack));
    sim.settle(2);
    expect(sim.take('hook').ok).toBe(true);
    sim.settle(1);
    const { player, inputs, sync } = playerIn({ sim });
    const [x, z] = sim.desc.spawn.at;
    player.x = x;
    player.z = z;
    player.lookAt(add(sim.position('rack'), [0.1, 0, 0]));
    sync();
    return { sim, player, inputs, sync };
  }

  it('makes a stroke at a quick click on the rack, and keeps the hook', () => {
    const { sim, player, inputs } = holdingTheHook();
    player.mouseDown({ back: false, coarse: false });
    player.mouseUp();
    expect(inputs.map((input) => input.kind)).toEqual(['push']);
    expect(sim.held()).toBe('hook');
  });

  it('puts the hook on its rest at a click held on the rack, which solves the room', () => {
    const { sim, player, inputs } = holdingTheHook();
    player.mouseDown({ back: false, coarse: false });
    player.update(0.3);
    player.update(0.3);
    expect(inputs.map((input) => input.kind)).toEqual(['put']);
    expect(inputs[0].result?.ok).toBe(true);
    expect(sim.held()).toBeNull();
    player.mouseUp();
    for (let time = 0; time < 3 && !sim.solved; time += 1 / 60) sim.step();
    expect(sim.solved).toBe(true);
  });
});

describe('Sawpit, putting the boat hook back on its pegs, where the robot reaches only 90 cm', () => {
  /** The boat hook taken off its pegs, the robot walked to `stand`, and the player looking at the nearer peg's `face`. */
  function atThePegs({ stand, face }: { stand: [number, number]; face: 'top' | 'end' }) {
    const sim = new Sim(build(sawpit, 0));
    sim.settle(1);
    expect(walkThere({ sim, at: [2.95, 1.3] })).toBeNull();
    expect(sim.take('boat hook').ok).toBe(true);
    sim.settle(1);
    walkThere({ sim, at: stand });
    const { player, inputs, sync } = playerIn({ sim });
    const pegs = sim.bounds('pegs'), nearPeg = pegs.max[2] - 0.015, middle = (pegs.min[1] + pegs.max[1]) / 2;
    const target: Vec3 = face === 'top' ? [(pegs.min[0] + pegs.max[0]) / 2, pegs.max[1], nearPeg] : [pegs.min[0], middle, nearPeg];
    player.lookAt(target);
    sync();
    expect(player.aim()?.body).toBe('pegs');
    return { sim, player, inputs };
  }

  /** Hold a click for TOOL_PUT_HOLD and let it go. */
  function holdAndLetGo({ player }: { player: Player }) {
    player.mouseDown({ back: false, coarse: false });
    player.update(0.3);
    player.update(0.3);
    player.mouseUp();
  }

  it('puts it back at a click held on the end of a peg, as on its top, from 65 cm off the wall', () => {
    for (const face of ['top', 'end'] as const) {
      const { sim, player, inputs } = atThePegs({ stand: [2.85, 1.2], face });
      holdAndLetGo({ player });
      expect(inputs).toEqual([{ kind: 'put', result: { ok: true } }]);
      expect(sim.held()).toBeNull();
    }
  });

  it('says it is too far at a click held on the pegs from 1.1 m off, and makes no stroke', () => {
    const { sim, player, inputs } = atThePegs({ stand: [2.4, 1.2], face: 'top' });
    holdAndLetGo({ player });
    expect(inputs).toEqual([{ kind: 'put', result: expect.objectContaining({ ok: false, reason: 'too far' }) }]);
    expect(sim.held()).toBe('boat hook');
    expect(sim.tools!.out).toBeNull();
  });

  it('says the robot stands in its way at a click held on the pegs from right under them, as the room does', () => {
    const { sim, player, inputs } = atThePegs({ stand: [3.4, 1.2], face: 'top' });
    holdAndLetGo({ player });
    expect(inputs).toEqual([{ kind: 'put', result: expect.objectContaining({ ok: false, reason: 'robot in the way' }) }]);
    expect(sim.held()).toBe('boat hook');
    expect(sim.place(sim.refusingSeats().find((seat) => seat.id === 'hook pegs')!.at)).toEqual(expect.objectContaining({ ok: false, reason: 'robot in the way' }));
  });

  it('still makes the stroke at a click held on a pole in its loops, a seat with a piece in it', () => {
    const sim = new Sim(build(sawpit, 0));
    sim.settle(1);
    walkThere({ sim, at: [2.95, 1.3] });
    sim.take('boat hook');
    sim.settle(1);
    walkThere({ sim, at: [-2.85, 0.75] });
    const { player, inputs, sync } = playerIn({ sim });
    player.lookAt(sim.position('broom'));
    sync();
    expect(player.aim()?.body).toBe('broom');
    player.mouseDown({ back: false, coarse: false });
    player.update(0.3);
    player.update(0.3);
    expect(player.putHeld).toBe(0);
    player.mouseUp();
    expect(inputs.map((input) => input.kind)).toEqual(['push']);
    expect(sim.held()).toBe('boat hook');
  });
});

describe('carrying, a press on a handle', () => {
  it('drags the part back, keeping what is carried, as Canal lock asks with the boat hook in hand', () => {
    const sim = new Sim(build(canalLock, 0));
    sim.settle(2);
    const steps = solutionOf(canalLock, 0);
    // Up to the right clicks on the lower gate, the boat hook in hand.
    const backIndex = steps.findIndex((step) => 'click' in step && step.click === 'lower gate' && (step.times ?? 1) < 0);
    replay(sim, steps.slice(0, backIndex));
    expect(sim.held()).toBe('boat hook');
    const { player, inputs, sync } = playerIn({ sim });
    const handle = sim.handle('lower gate');
    const joint = sim.desc.joints.find((candidate) => candidate.id === handle.joint)!.id;
    const before = sim.stop(joint);
    // The gate's lift bar faces up, 6.4 cm off the handle's foot and along the gate: stand beside it, 1.2 m off, where
    // the crosshair meets the bar itself.
    const barAt = add(sim.position(handle.body), rotate(sim.rotation(handle.body), add(handle.at, scale(handle.normal, 0.064))));
    const standAt = add(barAt, [1.2, 0, 0]);
    player.x = standAt[0];
    player.z = standAt[2];
    player.lookAt(barAt);
    sync();
    // Pressed on the bar and dragged a stop back, as a hint's hand would show it from there (see Player.grab).
    const stroke = player.dragStroke({ handleId: handle.id, at: player.aim()!.point, way: -1 })!;
    player.mouseDown({ back: false, coarse: false });
    player.look({ movedRight: 1.2 * stroke.pull[0], movedDown: 1.2 * stroke.pull[1] });
    player.mouseUp();
    sim.settle(3);
    expect(inputs.map((input) => input.kind)).toEqual(['drag']);
    expect(sim.stop(joint)).toBe(before - 1);
    expect(sim.held()).toBe('boat hook');
  });
});
