//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A click on a part with only two stops, at its end that way, works it back to the other, as a switch goes; a part with
// more stops, or one that clicks round without end, does not. Sim.bounces says which, and the player's click works the
// part back by it: the room itself still refuses a click at the end of travel. A click on ahead of a part still on its
// way to its end is refused as on its way, and a part a click sent on that gives up short of its stop says so.

import { beforeAll, describe, expect, it } from 'vitest';
import { defineRoom, describe as build, part, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import type { Vec3 } from '../src/core/math.ts';
import { buildView } from '../src/view/scene.ts';
import { Player } from '../src/play/player.ts';

beforeAll(async () => {
  await initPhysics();
});

const SWITCH_AT: Vec3 = [-0.6, 1, -1], LEVER_AT: Vec3 = [0.6, 1, -1];

/** A two-stop slide (the switch), a three-stop slide (the lever) and a crank that clicks round without end. */
const room = defineRoom({
  id: 'bounce', title: 'bounce', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 1.5], look: [0, 1, -1] },
  build(r: Builder) {
    const slider = (name: string, at: Vec3, stops: number[]) => {
      const body = r.body({ name, at, mass: 1, parts: [part.box([0.2, 0.2, 0.2])] });
      r.slide(r.room, body, { at, axis: [1, 0, 0], stops, handle: { name, at: [0, 0, 0.1], normal: [0, 0, 1] } });
    };
    slider('switch', SWITCH_AT, [0, 0.15]);
    slider('lever', LEVER_AT, [0, 0.1, 0.2]);
    const crank = r.body({ name: 'crank', at: [0, 1, -1.5], mass: 1, parts: [part.cylinder(0.1, 0.05, { rot: [90, 0, 0] })] });
    r.hinge(r.room, crank, { at: [0, 1, -1.5], axis: [0, 0, 1], stops: [0, 1, 2, 3].map((i) => (i * Math.PI) / 2), wrap: true });
    r.goal(() => false);
  },
});

const handleOf = (sim: Sim, name: string) => sim.handle(name).id;
const jointOf = (sim: Sim, name: string) => sim.desc.joints.find((joint) => joint.b === name)!.id;

describe('Sim.bounces', () => {
  it('is true only at the end of a part with two stops, the way it cannot go', () => {
    const sim = new Sim(build(room));
    sim.settle(2);
    const switchHandle = handleOf(sim, 'switch');
    expect(sim.bounces({ handleId: switchHandle, dir: -1, n: 1 })).toBe(true);
    expect(sim.bounces({ handleId: switchHandle, dir: 1, n: 1 })).toBe(false);
    sim.click(switchHandle, 1);
    sim.settle(2);
    expect(sim.bounces({ handleId: switchHandle, dir: 1, n: 1 })).toBe(true);
    expect(sim.bounces({ handleId: switchHandle, dir: -1, n: 1 })).toBe(false);
  });

  it('is never true for a part with more stops, or one that clicks round without end', () => {
    const sim = new Sim(build(room));
    sim.settle(2);
    expect(sim.bounces({ handleId: handleOf(sim, 'lever'), dir: -1, n: 1 })).toBe(false);
    expect(sim.bounces({ handleId: handleOf(sim, 'crank'), dir: -1, n: 1 })).toBe(false);
  });

  it('does nothing and counts nothing', () => {
    const sim = new Sim(build(room));
    sim.settle(2);
    const actions = sim.actions;
    sim.bounces({ handleId: handleOf(sim, 'switch'), dir: -1, n: 1 });
    expect(sim.actions).toBe(actions);
    expect(sim.lastRefusal).toBeNull();
  });
});

/** A player in the room, without a page, as tests/player-puts.test.ts makes one. */
function playerIn({ sim }: { sim: Sim }): { player: Player; sync: () => void } {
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
  // The drawing's world matrices brought up to where the bodies are, as drawing a frame does, so the crosshair finds them there.
  const sync = () => { view.update(sim, 0); view.scene.updateMatrixWorld(true); player.update(0); };
  sync();
  return { player, sync };
}

describe("the player's click", () => {
  it('works a two-stop part back from its end, and refuses a part with more stops at its end', () => {
    const sim = new Sim(build(room));
    sim.settle(2);
    const { player, sync } = playerIn({ sim });
    const clickOn = ({ at }: { at: Vec3 }) => {
      player.x = at[0];
      player.z = at[2] + 1.2;
      player.lookAt([at[0], at[1], at[2] + 0.1]);
      // On, the handle's way, by whichever button works it so where the crosshair is on it (see src/play/push.ts).
      const aim = player.aim()!;
      const pushed = player.pushAt({ handleId: aim.handle ?? sim.handlesOn(aim.body!)[0].id, aim });
      const result = player.click(pushed?.way ?? 1, false);
      sim.settle(2);
      sync();
      return result;
    };
    const switchJoint = jointOf(sim, 'switch'), leverJoint = jointOf(sim, 'lever');
    expect(clickOn({ at: SWITCH_AT })?.ok).toBe(true);
    expect(sim.stop(switchJoint)).toBe(1);
    // Again, where it now stands: at its end, the click works it back rather than being refused.
    expect(clickOn({ at: [SWITCH_AT[0] + 0.15, SWITCH_AT[1], SWITCH_AT[2]] })?.ok).toBe(true);
    expect(sim.stop(switchJoint)).toBe(0);
    // The lever, three stops: to its end, then refused there.
    clickOn({ at: LEVER_AT });
    clickOn({ at: [LEVER_AT[0] + 0.1, LEVER_AT[1], LEVER_AT[2]] });
    expect(sim.stop(leverJoint)).toBe(2);
    expect(clickOn({ at: [LEVER_AT[0] + 0.2, LEVER_AT[1], LEVER_AT[2]] })).toEqual(expect.objectContaining({ ok: false, reason: 'end of travel' }));
  });
});

describe('a click on a part still on its way to its end', () => {
  it('is refused as on its way there, not as at its end, until it has arrived', () => {
    // Heave short's windlass, clicked 20 times in 3 s, turns on for 40 s, and a click while it still turns is not to be
    // said to go no further.
    const sim = new Sim(build(room));
    sim.settle(2);
    const lever = handleOf(sim, 'lever');
    expect(sim.click(lever, 1).ok).toBe(true);
    expect(sim.click(lever, 1).ok).toBe(true);
    expect(sim.click(lever, 1)).toEqual(expect.objectContaining({ ok: false, reason: 'on its way' }));
    sim.settle(2);
    expect(sim.stop(jointOf(sim, 'lever'))).toBe(2);
    expect(sim.click(lever, 1)).toEqual(expect.objectContaining({ ok: false, reason: 'end of travel' }));
  });
});

describe('a part a click sent on that something holds back', () => {
  /** A slide with three stops and a fixed block a few centimetres along its way, and one with nothing in its way. */
  const held = defineRoom({
    id: 'held', title: 'held', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
    spawn: { at: [0, 1.5], look: [0, 1, -1] },
    build(r: Builder) {
      const slider = (name: string, at: Vec3) => {
        const body = r.body({ name, at, mass: 1, parts: [part.box([0.2, 0.2, 0.2])] });
        r.slide(r.room, body, { at, axis: [1, 0, 0], stops: [0, 0.2, 0.4], handle: { name, at: [0, 0, 0.1], normal: [0, 0, 1] } });
      };
      slider('stopped', [-1, 1, -1]);
      r.box({ at: [-0.85, 1, -1], size: [0.06, 0.4, 0.4], fixed: true });
      slider('free', [1, 1, -1]);
      r.goal(() => false);
    },
  });

  it('says so once it gives up short of its stop, and a part that gets there says nothing', () => {
    // A part that takes a click and does not move, as Bench jack's pump lever locked by the oil does, says so.
    const sim = new Sim(build(held));
    sim.settle(1);
    expect(sim.takeNotices()).toEqual([]);
    expect(sim.click(handleOf(sim, 'stopped'), 1).ok).toBe(true);
    expect(sim.click(handleOf(sim, 'free'), 1).ok).toBe(true);
    sim.settle(2);
    expect(sim.takeNotices()).toEqual([{ kind: 'held back', body: 'stopped' }]);
    // Asked again, nothing more: each is told once.
    sim.settle(2);
    expect(sim.takeNotices()).toEqual([]);
    expect(sim.stop(jointOf(sim, 'free'))).toBe(1);
  });
});

describe('a part that holds where it is held back', () => {
  /** Two slides with three stops, each with a fixed block 25 cm along its way: one gives up, one holds where held. */
  const holding = defineRoom({
    id: 'holding', title: 'holding', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
    spawn: { at: [0, 1.5], look: [0, 1, -1] },
    build(r: Builder) {
      const slider = ({ name, at, holdsWhereHeld }: { name: string; at: Vec3; holdsWhereHeld: boolean }) => {
        const body = r.body({ name, at, mass: 1, parts: [part.box([0.2, 0.2, 0.2])] });
        r.slide(r.room, body, { at, axis: [1, 0, 0], stops: [0, 0.2, 0.4], holdsWhereHeld, handle: { name, at: [0, 0, 0.1], normal: [0, 0, 1] } });
        r.box({ at: [at[0] + 0.38, at[1], at[2]], size: [0.06, 0.4, 0.4], fixed: true });
      };
      slider({ name: 'gives up', at: [-1.5, 1, -1], holdsWhereHeld: false });
      slider({ name: 'holds', at: [0.5, 1, -1], holdsWhereHeld: true });
      r.goal(() => false);
    },
  });

  it('stays where it was held, says so, and steps on from there to the next stop either way', () => {
    // As Own height's posts, closed on the robot standing off their middle, hold where held rather than give up to the
    // stop wider and spring back.
    const sim = new Sim(build(holding));
    sim.settle(1);
    const [givesUp, holds] = [jointOf(sim, 'gives up'), jointOf(sim, 'holds')];
    for (const name of ['gives up', 'holds']) {
      expect(sim.click(handleOf(sim, name), 1).ok).toBe(true);
      expect(sim.click(handleOf(sim, name), 1).ok).toBe(true);
    }
    sim.settle(2);
    // Held 25 cm along, short of 40: the one gives up to the nearest stop, 20, the other holds at 25.
    expect(sim.jointPosition(givesUp)).toBeCloseTo(0.2, 2);
    const heldAt = sim.jointPosition(holds);
    expect(heldAt).toBeGreaterThan(0.24);
    expect(heldAt).toBeLessThan(0.255);
    expect(sim.takeNotices()).toEqual([{ kind: 'held back', body: 'gives up' }, { kind: 'held back', body: 'holds' }]);
    // It stays there, not pushing on.
    sim.settle(2);
    expect(Math.abs(sim.jointPosition(holds) - heldAt)).toBeLessThan(0.002);
    // A click back goes to the stop behind it, 20, not on past it to 0; a click on goes to the block again.
    expect(sim.click(handleOf(sim, 'holds'), -1).ok).toBe(true);
    sim.settle(2);
    expect(sim.jointPosition(holds)).toBeCloseTo(0.2, 2);
    expect(sim.click(handleOf(sim, 'holds'), 1).ok).toBe(true);
    sim.settle(2);
    expect(Math.abs(sim.jointPosition(holds) - heldAt)).toBeLessThan(0.005);
    expect(sim.takeNotices()).toEqual([{ kind: 'held back', body: 'holds' }]);
  });

  it('is for a clicked joint that does not wrap, and joints that step together hold alike', () => {
    const roomOf = (parts: (r: Builder) => void) => defineRoom({
      id: 'holding-checked', title: 'holding', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
      spawn: { at: [0, 1.5], look: [0, 1, -1] }, build: parts,
    });
    expect(() => build(roomOf((r) => {
      const wheel = r.body({ name: 'wheel', at: [0, 1, -1], mass: 1, parts: [part.cylinder(0.1, 0.05)] });
      r.hinge(r.room, wheel, { at: [0, 1, -1], axis: [0, 0, 1], stops: [0, Math.PI / 2], wrap: true, holdsWhereHeld: true });
    }))).toThrow(/holds where it is held/);
    expect(() => build(roomOf((r) => {
      const left = r.body({ name: 'left', at: [-0.5, 1, -1], mass: 1, parts: [part.box([0.2, 0.2, 0.2])] });
      const right = r.body({ name: 'right', at: [0.5, 1, -1], mass: 1, parts: [part.box([0.2, 0.2, 0.2])] });
      const lead = r.slide(r.room, right, { at: [0.5, 1, -1], axis: [1, 0, 0], stops: [0, 0.2], holdsWhereHeld: true });
      r.slide(r.room, left, { at: [-0.5, 1, -1], axis: [-1, 0, 0], stops: [0, 0.2], with: lead });
    }))).toThrow(/holds where it is held/);
  });
});
