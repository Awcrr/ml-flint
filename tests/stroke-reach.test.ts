//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A player's stroke of a pole or hook aimed at something its tip cannot get to. A stroke goes out from the hand along
// the line to the crosshair as far as the tool's stroke (twice with Shift), so its tip gets as far as that and the
// tool's length ahead of where it is held: a pole's 2 m, and 2.5 with Shift, in the rooms that have one. Such a stroke,
// which would touch nothing, and say nothing, is refused as too far and not made; one that would meet something on its
// way goes as it does. A thrust aimed at the room's own wall past its reach is refused too, past the 5 cm dog in Rope
// swing and loft: it would touch nothing. A
// pull at the wall still goes, as it may hook something nearer, drawn back below the line.

import { beforeAll, describe, expect, it } from 'vitest';
import { defineRoom, describe as build, part, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { add, dot, rotate, sub, type Vec3 } from '../src/core/math.ts';
import { EYE, HAND } from '../src/core/tools.ts';
import { buildView } from '../src/view/scene.ts';
import { Player } from '../src/play/player.ts';

beforeAll(async () => {
  await initPhysics();
});

/** Where the player stands, facing down the room (−z), and where the hand that holds a tool is then. */
const STAND: [number, number] = [0, 2.5];
const HAND_AT: Vec3 = [STAND[0] + HAND[0], EYE + HAND[1], STAND[1] - HAND[2]];
/** The pole's tip, 1.3 m ahead of where it is held: with its 0.5 m stroke, 1.8 m from the hand, 2.3 with Shift. */
const TIP = 1.3;

/**
 * A room 8 m long with a pole, and a block 20 cm across at the hand's height straight ahead, its near face `ahead`
 * metres beyond the hand (none if not given); and, if `across`, a bar across the pole's line (but not the line of sight)
 * a metre out from the hand.
 */
function roomWith({ ahead, across = false }: { ahead?: number; across?: boolean }): Sim {
  const file = defineRoom({
    id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 8],
    spawn: { at: STAND, look: [0, 1.28, 0] },
    build: (r: Builder) => {
      r.body({ name: 'pole', at: [2, 0.02, 2], mass: 0.6, tool: true, parts: [part.box([1.6, 0.04, 0.04], { at: [0.5, 0, 0] })] });
      if (ahead !== undefined) r.body({ name: 'block', at: [0, HAND_AT[1], HAND_AT[2] - ahead - 0.1], fixed: true, parts: [part.box([0.2, 0.2, 0.2])] });
      if (across) r.body({ name: 'bar', at: [0.15, HAND_AT[1], HAND_AT[2] - 1], fixed: true, parts: [part.box([0.14, 0.08, 0.04])] });
      r.goal(() => false);
    },
  });
  const sim = new Sim(build(file));
  sim.take('pole');
  return sim;
}

/** A player in the room, without a page, standing at STAND and looking at `at`, the meshes where the room has them. */
function playerLookingAt({ sim, at }: { sim: Sim; at: Vec3 }): Player {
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
  [player.x, player.z] = STAND;
  player.lookAt(at);
  return player;
}

/** The middle of the block's near face. */
const face = ({ ahead }: { ahead: number }): Vec3 => [0, HAND_AT[1], HAND_AT[2] - ahead];

describe('a stroke of a pole', () => {
  it("takes the tip out as far as Tools.tipReach says, a stroke's length and the pole's ahead of the hand", () => {
    for (const long of [false, true]) {
      const sim = roomWith({});
      const { from, dir } = sim.tools!.line([STAND[0], EYE, STAND[1]], 0, [0, HAND_AT[1], -3.9]);
      expect(sim.tools!.meets({ id: 'pole', from, dir, long })).toBe(false);
      expect(sim.stroke('push', from, dir, long).ok).toBe(true);
      let furthest = -Infinity;
      for (let step = 0; step < 400 && sim.tools!.out; step++) {
        sim.step();
        furthest = Math.max(furthest, dot(sub(add(sim.position('pole'), rotate(sim.rotation('pole'), [TIP, 0, 0])), from), dir));
      }
      expect(sim.tools!.tipReach({ id: 'pole', long })).toBeCloseTo(long ? 2.3 : 1.8, 6);
      expect(furthest).toBeGreaterThan(sim.tools!.tipReach({ id: 'pole', long }) - 0.01);
      expect(furthest).toBeLessThanOrEqual(sim.tools!.tipReach({ id: 'pole', long }) + 1e-6);
    }
  });

  it('aimed at a part out of its reach is refused as too far, and nothing is done; with Shift, or nearer, it goes', () => {
    const far = roomWith({ ahead: 2 });
    const player = playerLookingAt({ sim: far, at: face({ ahead: 2 }) });
    expect(player.aim()?.body).toBe('block');
    const actions = far.actions;
    expect(player.stroke(1, false)).toEqual({ ok: false, reason: 'too far' });
    expect(player.stroke(-1, false)).toEqual({ ok: false, reason: 'too far' });
    expect(far.actions).toBe(actions);
    expect(far.tools!.out).toBeNull();
    // Shift's stroke is twice as long: 2.3 m reaches the block 2 m out.
    expect(player.stroke(1, true)?.ok).toBe(true);
    const near = roomWith({ ahead: 1.5 });
    expect(playerLookingAt({ sim: near, at: face({ ahead: 1.5 }) }).stroke(1, false)?.ok).toBe(true);
  });

  it("aimed at the room's own wall past its reach refuses a thrust but makes a pull; with something on the way out to meet, goes", () => {
    const empty = roomWith({});
    const atWall = playerLookingAt({ sim: empty, at: [0, HAND_AT[1], -4] });
    expect(atWall.aim()?.body).toBeUndefined();
    expect(atWall.stroke(1, false)).toEqual({ ok: false, reason: 'too far' });
    expect(atWall.stroke(-1, false)?.ok).toBe(true);
    // The bar is on the pole's line a metre out, not on the line of sight to the block 3 m out.
    const barred = roomWith({ ahead: 3, across: true });
    const atBlock = playerLookingAt({ sim: barred, at: face({ ahead: 3 }) });
    expect(atBlock.aim()?.body).toBe('block');
    expect(atBlock.stroke(1, false)?.ok).toBe(true);
  });
});
