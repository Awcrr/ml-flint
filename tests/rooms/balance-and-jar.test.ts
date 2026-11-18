//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { beforeAll, describe, expect, it } from 'vitest';
import room from '../../src/rooms/balance-and-jar.ts';
import { describe as build, solutionOf, variantCount } from '../../src/core/builder.ts';
import { Sim, initPhysics } from '../../src/core/sim.ts';
import { replay } from '../../src/core/replay.ts';
import { rotate, type Vec3 } from '../../src/core/math.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { buildView } from '../../src/view/scene.ts';
import { Player } from '../../src/play/player.ts';
import { runOn } from '../../src/play/agent.ts';
import { roomTests } from '../room-tests.ts';

roomTests(room);

beforeAll(async () => {
  await initPhysics();
});

/** A player in the room without a page, as tests/player-puts.test.ts makes one: the window and document stood in for. */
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

describe('the stand in balance-and-jar', () => {
  // The trap is a stone set into the jar and taken out again. With the stand low on the jar's floor, a piece set on it
  // from in front could be taken back only from behind the balance: from in front the front glass and the rim band hid
  // it. Standing as near the jar's front as a player gets, every piece goes onto the stand and comes back off it.
  it('takes each piece set into the jar from close in front, and gives it back there', () => {
    for (let variant = 0; variant < variantCount(room); variant++) {
      for (const piece of ['iron weight', 'granite block', 'sandstone block']) {
        const sim = new Sim(build(room, variant));
        const { player, sync } = playerIn(sim);
        sim.settle(4);
        sim.take(piece);
        runOn(sim, () => '');
        sync();
        [player.x, player.z] = [0.15, -0.75];
        player.lookAt([0.101, 0.93, -1.27]);
        expect(player.drop(player.aim())?.pose.seat).toBe(`stand: ${piece}`);
        expect(player.click(-1, false)?.ok).toBe(true);
        sim.settle(6);
        sync();
        expect(sim.held()).toBe(null);
        player.lookAt(sim.position(piece));
        expect(player.aim()?.body).toBe(piece);
        expect(player.click(1, false)?.ok).toBe(true);
        expect(sim.held()).toBe(piece);
      }
    }
  });
});

const PIECES = ['iron weight', 'granite block', 'sandstone block'];
/** The beam's tilt, degrees, the jar's side down. */
const tilt = (sim: Sim) => (Math.asin(rotate(sim.rotation('beam'), [1, 0, 0])[1]) * 180) / Math.PI;
/** A piece hung on the hook and lowered into the jar, and taken straight back out to the peg it came from. */
const tried = (variant: number, piece: string, peg: Vec3): SolutionStep[] => {
  const hook = (solutionOf(room, variant)[3] as { at: Vec3 }).at;
  return [
    { click: 'collar', times: 1 }, { click: 'bracket', times: 1 }, { take: piece }, { put: piece, at: hook },
    // Taken off the hook over the jar, it comes away a quarter turn from its peg, and is turned back to hang there.
    { click: 'bracket', times: -1 }, { click: 'collar', times: -1 }, { take: piece }, { put: piece, at: peg, rot: [0, 0, 0] },
  ];
};

describe('the balance in balance-and-jar after other pieces were tried', () => {
  // The jar hangs plumb whatever the last swing left, so the beam reads true and an answer tried after another piece
  // does not miss: each version opens with its answer hung after the other two have been hung, lowered and taken out,
  // in either order.
  it('opens on each version with its answer hung after the other two were tried', () => {
    for (let variant = 0; variant < variantCount(room); variant++) {
      const answer = solutionOf(room, variant)[2] as { take: string };
      const others = PIECES.filter((p) => p !== answer.take);
      for (const order of [others, [...others].reverse()]) {
        const sim = new Sim(build(room, variant));
        const pegs = new Map(PIECES.map((p) => [p, sim.position(p)]));
        replay(sim, [...order.flatMap((p) => tried(variant, p, pegs.get(p)!)), ...solutionOf(room, variant)]);
        expect(sim.solved).toBe(true);
        sim.run(15);
        expect(Math.abs(tilt(sim))).toBeLessThan(0.05);
      }
    }
  });

  // In v2, the granite hung while out and taken back, then the sandstone hung, lowered and taken out, leave the beam
  // more than 2 degrees up on the empty jar's side, so the room stays shut with nothing hung.
  it('keeps v2 shut with the granite and the sandstone tried and the jar emptied', () => {
    const sim = new Sim(build(room, 2));
    const pegs = new Map(PIECES.map((p) => [p, sim.position(p)]));
    const hook = (solutionOf(room, 2)[3] as { at: Vec3 }).at;
    replay(sim, [
      { click: 'collar', times: 1 }, { click: 'bracket', times: 1 }, { take: 'granite block' }, { put: 'granite block', at: hook },
      { take: 'granite block' }, { put: 'granite block', at: pegs.get('granite block')! }, { take: 'sandstone block' },
      { put: 'sandstone block', at: hook }, { click: 'bracket', times: -1 }, { click: 'collar', times: -1 }, { take: 'sandstone block' },
    ]);
    expect(sim.solved).toBe(false);
    expect(tilt(sim)).toBeLessThan(-2);
  });

  // With the collar down the bracket's arm meets the fin on the post at once, so it cannot carry a hung piece into the
  // stand and push the jar down and the beam over.
  it('lets the bracket swing hardly at all with its collar down', () => {
    for (const piece of [null, ...PIECES]) {
      const sim = new Sim(build(room, 0));
      if (piece) replay(sim, tried(0, piece, sim.position(piece)).slice(0, 6));
      sim.run(15);
      const handle = sim.handle('bracket');
      const before = tilt(sim);
      let most = 0, lurch = 0;
      sim.click(handle.id, 1, 1);
      for (let k = 0; k < 240; k++) {
        sim.step();
        most = Math.max(most, Math.abs(sim.jointPosition(handle.joint)));
        lurch = Math.max(lurch, Math.abs(tilt(sim) - before));
      }
      expect((most * 180) / Math.PI).toBeLessThan(3);
      expect(lurch).toBeLessThan(0.1);
    }
  });
});

describe('the balance in balance-and-jar at the core\'s rest', () => {
  const STAND: Vec3 = [0.1, 1.0, -1.21];
  // The core counts the room at rest while the beam turns under 0.06 radians a second, which a beam swinging past level
  // and back can do while still outside the goal. Damped near critically, the beam comes straight to its rest: each
  // answer has opened by the core's rest, whether the jar is lowered or a stone is taken off the stand.
  it('has opened on each answer by the time the core calls the room at rest', () => {
    for (let variant = 0; variant < variantCount(room); variant++) {
      const solution = solutionOf(room, variant);
      const answer = (solution[2] as { take: string }).take;
      const lowered = new Sim(build(room, variant));
      replay(lowered, solution.slice(0, -1));
      lowered.click(lowered.handle('collar').id, -1, 1);
      lowered.settle(8);
      expect(lowered.solved).toBe(true);
      for (const stood of PIECES.filter((p) => p !== answer)) {
        const sim = new Sim(build(room, variant));
        replay(sim, [{ take: stood }, { put: stood, at: STAND }, ...solution]);
        expect(sim.solved).toBe(false);
        sim.take(stood);
        sim.settle(8);
        expect(sim.solved).toBe(true);
      }
    }
  });

  // And off the answers the beam is all but at its rest when the core calls the room at rest, so a reading taken then
  // is the reading a player who waits sees: each piece hung and lowered, or set on the stand.
  it('reads each piece hung or stood, at the core\'s rest, within 0.4 degrees of its rest', () => {
    for (let variant = 0; variant < variantCount(room); variant++) {
      const hook = (solutionOf(room, variant)[3] as { at: Vec3 }).at;
      for (const piece of PIECES) {
        for (const stood of [false, true]) {
          const sim = new Sim(build(room, variant));
          replay(sim, stood ? [{ take: piece }] : [
            { click: 'collar', times: 1 }, { click: 'bracket', times: 1 }, { take: piece }, { put: piece, at: hook }, { click: 'bracket', times: -1 },
          ]);
          if (stood) sim.place(STAND);
          else sim.click(sim.handle('collar').id, -1, 1);
          sim.settle(8);
          const atRest = tilt(sim);
          sim.run(15);
          expect(Math.abs(atRest - tilt(sim))).toBeLessThan(0.4);
        }
      }
    }
  });
});
