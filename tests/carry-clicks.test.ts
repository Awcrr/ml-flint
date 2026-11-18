//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Carrying a piece, a click puts it down, unless it is on a part's handle, which it grabs, to be dragged. With empty
// hands a press a little off a handle, or on a part worked by it, grabs the part too (see Player.target), and carrying,
// a press that would put the piece nowhere grabs the part an empty-handed press would, and a drag works it, so that it
// is not taken for a put and refused (a winch's drum and stand clicked with a weight in hand); one that would put it
// somewhere still puts it.

import { beforeAll, describe, expect, it } from 'vitest';
import { describe as build } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { add, rotate, type Vec3 } from '../src/core/math.ts';
import { buildView } from '../src/view/scene.ts';
import { Player, type InputEvent } from '../src/play/player.ts';
import counterweightFirst from '../src/rooms/counterweight-first.ts';

beforeAll(async () => {
  await initPhysics();
});

/** A player in the room without a page, and the inputs it reports; `sync` moves the meshes to where the room has them. */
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
  player.paused = false;
  const inputs: InputEvent[] = [];
  player.onInput = (input) => inputs.push(input);
  const sync = () => {
    view.update(sim, 0);
    player.update(0);
  };
  sync();
  return { player, inputs, sync };
}

describe('carrying, a press just off a handle', () => {
  it("in Lift and weight box drags the winch where the weight would go nowhere, and puts the weight where it would go", () => {
    const sim = new Sim(build(counterweightFirst, 0));
    sim.settle(2);
    const handle = sim.handle('winch');
    const joint = sim.desc.joints.find((candidate) => candidate.id === handle.joint)!.id;
    const crank = add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));
    sim.take('weight 6');
    const { player, inputs, sync } = playerIn({ sim });
    // Standing 1.2 m in front of the crank, looking 6 cm to its side: on the winch, not its handle.
    const look = ({ at }: { at: Vec3 }) => {
      [player.x, player.z] = [crank[0], crank[2] + 1.2];
      player.lookAt(at);
      sync();
    };
    look({ at: add(crank, [0.06, 0, 0]) });
    expect(player.aim()?.handle).toBeUndefined();
    expect(player.drop(player.aim())).toBeNull();
    const before = sim.stop(joint);
    // Pressed there, it grabs the winch by its crank, nearby (see Player.target), the weight still in hand; dragged one
    // way and another, as a person tries it, it winds on the way its crank goes, and goes no further back than it starts.
    player.mouseDown({ back: false, coarse: false });
    expect(player.grabbing).toBe(true);
    for (const [right, down] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      for (let step = 0; step < 100 && sim.stop(joint, true) === before; step++) player.look({ movedRight: 4 * right, movedDown: 4 * down });
      if (sim.stop(joint, true) !== before) break;
    }
    player.mouseUp();
    sim.settle(3);
    expect(new Set(inputs.map((input) => input.kind))).toEqual(new Set(['drag']));
    const wound = sim.stop(joint);
    expect(wound).toBeGreaterThan(before);
    expect(sim.held()).toBe('weight 6');
    // On the floor in front of the winch, where it would go, the weight is put down.
    look({ at: [crank[0] + 0.3, 0, crank[2] + 0.6] });
    expect(player.drop(player.aim())).not.toBeNull();
    player.mouseDown({ back: false, coarse: false });
    expect(inputs.at(-1)?.kind).toBe('put');
    expect(sim.held()).toBeNull();
    expect(sim.stop(joint)).toBe(wound);
  });
});
