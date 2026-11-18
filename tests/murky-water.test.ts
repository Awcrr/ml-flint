//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Murky water, in a tiny room: a stone cistern of brown water with a crate on its floor, and a pole. Nothing under the
// surface shows or can be clicked or taken, but a thrust of the pole goes in and stops on the crate, higher than on the
// floor beside it. Then what it means for a click a solution makes, a hint, an agent's frames and a stream of it.

import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { defineRoom, describe as build, part, solutionOf, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { ReplayError, fingerprint, playBack, replay, type Recorded } from '../src/core/replay.ts';
import { add, rotate, sub, type Vec3 } from '../src/core/math.ts';
import { EYE } from '../src/core/tools.ts';
import type { PartDef, SolutionStep } from '../src/core/types.ts';
import { buildView } from '../src/view/scene.ts';
import { buildWater } from '../src/view/water.ts';
import { runOn } from '../src/play/agent.ts';
import { Player, type InputEvent } from '../src/play/player.ts';
import { hint, playSolution, standingOf } from '../src/play/solution.ts';

beforeAll(async () => {
  await initPhysics();
});

/** The cistern's hollow: 1 m across, 0.6 m deep, 0.8 m wide, its floor 4 cm up; and 400 litres in it, 50 cm deep. */
const HOLLOW: Vec3 = [1, 0.6, 0.8], AT: Vec3 = [0, 0.04 + 0.3, 0], WALL = 0.04;
/** Where the player stands to work it, at its near side, and what a stroke there is aimed at: the crate's top. */
const STAND: [number, number] = [0, 0.75], CRATE_TOP: Vec3 = [0, 0.24, 0];
/** Where the stone lies on the cistern's floor. */
const STONE: Vec3 = [-0.3, 0.04 + 0.04, 0.1];

/** A floor and four walls of stone, `WALL` thick, round the hollow, as parts of a body at its middle. */
function stoneWalls(): PartDef[] {
  const [w, h, d] = HOLLOW, t = WALL;
  return [
    part.box([w + 2 * t, t, d + 2 * t], { at: [0, -h / 2 - t / 2, 0] }),
    part.box([t, h, d + 2 * t], { at: [-(w + t) / 2, 0, 0] }),
    part.box([t, h, d + 2 * t], { at: [(w + t) / 2, 0, 0] }),
    part.box([w, h, t], { at: [0, 0, -(d + t) / 2] }),
    part.box([w, h, t], { at: [0, 0, (d + t) / 2] }),
  ];
}

/**
 * The room: the cistern, its water murky or clear, a crate of 20 kg (it sinks) on its floor unless left `out` on the
 * room's floor, a stone 8 cm across on its floor to one side, and a pole 1.6 m long lying by the wall, held 0.3 m from
 * its back end. Its solution is one thrust of the pole at the crate's top, from the cistern's near side.
 */
const cisternRoom = ({ murky, out = false }: { murky: boolean; out?: boolean }) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'harbour', size: [6, 3, 6],
  spawn: { at: [0, 1.5], look: [0, 0.4, 0] },
  build: (r: Builder) => {
    r.body({ name: 'cistern', at: AT, fixed: true, parts: stoneWalls() });
    r.tank({ name: 'water', at: AT, size: HOLLOW, water: 400, murky });
    r.box({ name: 'crate', at: out ? [1.5, 0.1, 1.5] : [0, 0.04 + 0.1, 0], size: [0.2, 0.2, 0.2], mass: 20, carry: true });
    r.box({ name: 'stone', at: STONE, size: [0.08, 0.08, 0.08], mass: 1.5, carry: true });
    r.body({ name: 'pole', at: [2, 0.02, 2], mass: 0.6, tool: true, parts: [part.box([1.6, 0.04, 0.04], { at: [0.5, 0, 0] })] });
    r.goal(() => false);
  },
  solution: () => [{ take: 'pole' }, { jab: 'pole', stand: STAND, at: CRATE_TOP }] as SolutionStep[],
});

const settled = (o: { murky: boolean; out?: boolean }) => { const s = new Sim(build(cisternRoom(o))); s.settle(3); return s; };

/** A player in the room, without a page, as tests/tool-clicks.test.ts makes one, standing at `at` looking at `look`. */
function playerIn({ sim, at, look }: { sim: Sim; at: [number, number]; look: Vec3 }): { player: Player; inputs: InputEvent[]; sync: () => void } {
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
  [player.x, player.z] = at;
  player.lookAt(look);
  sync();
  return { player, inputs, sync };
}

/** Where the pole's tip is now: 1.3 m ahead of where it is held. */
const tip = (s: Sim): Vec3 => add(s.position('pole'), rotate(s.rotation('pole'), [1.3, 0, 0]));

describe('a murky tank', () => {
  it('is asked for per tank: a clear one is described the same', () => {
    expect(build(cisternRoom({ murky: true })).water!.tanks[0].murky).toBe(true);
    expect('murky' in build(cisternRoom({ murky: false })).water!.tanks[0]).toBe(false);
  });

  it('is drawn opaque, where clear water is see-through', () => {
    for (const murky of [true, false]) {
      const s = settled({ murky });
      const water = buildWater(s.desc)!;
      water.update(s);
      // The water's sides and its surface: shaded, where the lines along its edges are flat.
      const drawn = water.group.children.filter((o): o is THREE.Mesh => (o as THREE.Mesh).isMesh && o.visible);
      const materials = [...new Set(drawn.map((m) => m.material as THREE.Material))].filter((m) => m instanceof THREE.MeshToonMaterial);
      expect(materials.length).toBe(2);
      expect(materials.every((m) => m.transparent === !murky && m.depthWrite === murky)).toBe(true);
      // What the crosshair stops at: the murky water's sides and surface, and nothing of clear water.
      expect(water.surfaces.length).toBe(murky ? 2 : 0);
    }
  });

  it('hides what lies wholly under its surface, so a solution may not take it', () => {
    const s = settled({ murky: true });
    expect(s.hiddenInWater({ body: 'crate' })).toBe(true);
    expect(s.water!.murkyAt({ point: CRATE_TOP })).toBe(true);
    expect(s.water!.murkyAt({ point: [0, s.waterLevel('water') + 0.01, 0] })).toBe(false);
    expect(() => replay(settled({ murky: true }), [{ take: 'crate' }])).toThrow(ReplayError);
    expect(() => replay(settled({ murky: true }), [{ take: 'crate' }])).toThrow(/under murky water/);
    // Clear water hides nothing.
    expect(settled({ murky: false }).hiddenInWater({ body: 'crate' })).toBe(false);
    expect(() => replay(settled({ murky: false }), [{ take: 'crate' }])).not.toThrow();
  });

  it('stops the crosshair at its surface, so nothing under it is clicked or taken', () => {
    const s = settled({ murky: true });
    const { player, inputs } = playerIn({ sim: s, at: STAND, look: CRATE_TOP });
    const aim = player.aim()!;
    expect(aim.body).toBeUndefined();
    expect(aim.point[1]).toBeCloseTo(s.waterLevel('water'), 3);
    // An upward face, as the floor is: a piece put there goes into the water.
    expect(aim.normal[1]).toBeGreaterThan(0.99);
    player.mouseDown({ back: false, coarse: false });
    player.mouseUp();
    expect(s.held()).toBeNull();
    expect(inputs.map((input) => input.result?.ok ?? null)).toEqual([null]);
    // In clear water the same click takes the crate.
    const clear = settled({ murky: false });
    const sees = playerIn({ sim: clear, at: STAND, look: CRATE_TOP }).player;
    expect(sees.aim()!.body).toBe('crate');
    sees.mouseDown({ back: false, coarse: false });
    expect(clear.held()).toBe('crate');
  });

  it('keeps what is under it out of plain view for the search a click falls back on', () => {
    // Aimed at the cistern's floor 7 cm to the side of the stone's middle, off the stone but near enough that, in clear
    // water, the click finds it.
    const beside: Vec3 = [STONE[0] + 0.07, 0.04, STONE[2]];
    const clear = settled({ murky: false });
    const sees = playerIn({ sim: clear, at: STAND, look: beside }).player;
    expect(sees.aim()!.body).toBe('cistern');
    sees.mouseDown({ back: false, coarse: false });
    expect(clear.held()).toBe('stone');
    const s = settled({ murky: true });
    const { player } = playerIn({ sim: s, at: STAND, look: beside });
    player.mouseDown({ back: false, coarse: false });
    expect(s.held()).toBeNull();
  });

  it('lets a pole thrust in, stopping on the crate higher than on the floor beside it', () => {
    /**
     * How low the pole's tip goes on a thrust with the crosshair on the surface where the line from the hand to the
     * crate's top goes into the water (where a hint lights it, see below). The pole goes in where the crosshair is.
     */
    const deepest = ({ out }: { out: boolean }) => {
      const s = settled({ murky: true, out });
      s.take('pole');
      s.settle(1);
      const eye: Vec3 = [STAND[0], EYE, STAND[1]];
      const line = s.tools!.line(eye, Math.atan2(eye[0] - CRATE_TOP[0], eye[2] - CRATE_TOP[2]), CRATE_TOP);
      const intoWater = s.water!.intoMurk({ ...line, max: 3 })!;
      expect(intoWater[1]).toBeCloseTo(s.waterLevel('water'), 6);
      const { player, inputs } = playerIn({ sim: s, at: STAND, look: intoWater });
      // The crosshair is on the surface, and the thrust goes in all the same.
      expect(player.aim()!.body).toBeUndefined();
      player.mouseDown({ back: false, coarse: false });
      player.mouseUp();
      expect(inputs.map((input) => [input.kind, input.result?.ok])).toEqual([['push', true]]);
      let lowest = Infinity, backEnd = Infinity;
      while (s.tools!.out) {
        s.step();
        lowest = Math.min(lowest, tip(s)[1]);
        backEnd = Math.min(backEnd, add(s.position('pole'), rotate(s.rotation('pole'), [-0.3, 0, 0]))[1]);
      }
      // Its back end stays out of the water, so how far it went in shows.
      expect(backEnd).toBeGreaterThan(s.waterLevel('water') + 0.3);
      return lowest;
    };
    const onCrate = deepest({ out: false }), onFloor = deepest({ out: true });
    // The crate's top is 24 cm up, the cistern's floor 4 cm; the pole is 4 cm thick.
    expect(onCrate).toBeGreaterThan(0.24);
    expect(onCrate).toBeLessThan(0.3);
    expect(onFloor).toBeLessThan(0.1);
  });

  it('takes a piece put at its surface, which sinks out of sight', () => {
    const s = settled({ murky: true, out: true });
    s.take('crate');
    s.settle(1);
    const { player } = playerIn({ sim: s, at: STAND, look: CRATE_TOP });
    player.mouseDown({ back: true, coarse: false });
    expect(s.held()).toBeNull();
    s.settle(4);
    expect(s.position('crate')[1]).toBeCloseTo(0.04 + 0.1, 2);
    expect(s.hiddenInWater({ body: 'crate' })).toBe(true);
  });

  it('hints a thrust at what it hides by where to stand and where the pole goes in', () => {
    const desc = build(cisternRoom({ murky: true }));
    const solution = playSolution(desc, solutionOf(cisternRoom({ murky: true })));
    const s = new Sim(desc);
    s.settle(3);
    s.take('pole');
    s.settle(1);
    const { lit, say } = hint(solution, desc, standingOf(s));
    // Not the crate, which is not seen.
    expect(lit?.body).toBeUndefined();
    expect(lit?.stand).toEqual([STAND[0], 0, STAND[1]]);
    // On the surface, on the line from the hand to the crate's top.
    expect(lit?.intoWater?.[1]).toBeCloseTo(s.waterLevel('water'), 2);
    expect(Math.abs(lit!.intoWater![0])).toBeLessThan(0.2);
    expect(say).toBe('Stand in the lit ring on the floor and click to thrust what you carry into the water where it is lit.');
    // In clear water, the crate itself is lit, with where to stand and where to aim, as for any stroke.
    const clearDesc = build(cisternRoom({ murky: false }));
    const clearHint = hint(playSolution(clearDesc, solutionOf(cisternRoom({ murky: false }))), clearDesc, standingOf(s));
    expect(clearHint.lit).toEqual({ body: 'crate', stand: [STAND[0], 0, STAND[1]], aim: CRATE_TOP });
    expect(clearHint.say).toBe('Stand in the lit ring, put the crosshair on the lit mark and click to thrust what you carry.');
  });

  it('plays a thrust into it back from its record to the same place', () => {
    const s = new Sim(build(cisternRoom({ murky: true })));
    const recorded: (Recorded & { print: string })[] = [];
    s.onAct = (call) => recorded.push({ step: s.steps, call, print: fingerprint(s) });
    replay(s, solutionOf(cisternRoom({ murky: true })));
    expect(recorded.map((r) => r.call.act)).toEqual(['take', 'stroke']);
    const again = new Sim(s.desc);
    playBack(again, recorded, (r) => expect(fingerprint(again)).toBe((r as (typeof recorded)[number]).print));
    while (again.steps < s.steps) again.step();
    expect(fingerprint(again)).toBe(fingerprint(s));
  });
});

/**
 * The cistern with, on its floor, a flap on a worked hinge, wholly under the water; and beside it a murky pail on a
 * worked axle, its handle's point under its own water and its rim above it.
 */
const leverRoom = defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'harbour', size: [6, 3, 6],
  spawn: { at: [0, 1.5], look: [0, 0.4, 0] },
  build: (r: Builder) => {
    r.body({ name: 'cistern', at: AT, fixed: true, parts: stoneWalls() });
    r.tank({ name: 'water', at: AT, size: HOLLOW, water: 400, murky: true });
    const worked = { stiffness: 2000, damping: 300, maxForce: 400 };
    const flap = r.body({ name: 'flap', at: [0, 0.06, 0], mass: 1, role: 'worked', parts: [part.box([0.3, 0.04, 0.3])] });
    r.hinge(r.room, flap, { at: [0, 0.06, -0.15], axis: [1, 0, 0], stops: [0, -0.3], ...worked, handle: { at: [0, 0.02, 0.1] } });
    const pailAt: Vec3 = [-1.8, 1.2, 0], side = 0.3, wall = 0.02;
    const pail = r.body({ name: 'bucket', at: pailAt, mass: 2, role: 'worked', parts: [
      part.box([side + 2 * wall, wall, side + 2 * wall], { at: [0, -side / 2 - wall / 2, 0] }),
      part.box([wall, side, side + 2 * wall], { at: [-(side + wall) / 2, 0, 0] }),
      part.box([wall, side, side + 2 * wall], { at: [(side + wall) / 2, 0, 0] }),
      part.box([side, side, wall], { at: [0, 0, -(side + wall) / 2] }),
      part.box([side, side, wall], { at: [0, 0, (side + wall) / 2] }),
    ] });
    r.hinge(r.room, pail, { at: pailAt, axis: [0, 0, 1], stops: [0, -0.35, -0.7], ...worked, handle: { at: [0, -0.05, 0] } });
    r.tank({ name: 'pail', body: pail, at: pailAt, size: [side, side, side], water: 20, murky: true });
    r.goal(() => false);
  },
});

/** The cistern, its water murky or clear, running out of a pipe low in its side to a spout in the open. */
const spoutRoom = ({ murky }: { murky: boolean }) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'harbour', size: [6, 3, 6],
  spawn: { at: [0, 1.5], look: [0, 0.4, 0] },
  build: (r: Builder) => {
    r.body({ name: 'cistern', at: AT, fixed: true, parts: stoneWalls() });
    const water = r.tank({ name: 'water', at: AT, size: HOLLOW, water: 400, murky });
    r.pipe({ from: [water, [HOLLOW[0] / 2, 0.1, 0]], spout: [r.room, [1.2, 0.3, 0]] });
    r.goal(() => false);
  },
});

describe('what a murky tank hides, and how a person and an agent are helped', () => {
  it('refuses a solution\'s click only on a part wholly under it: a pail whose handle is under its own water still tips', () => {
    const s = new Sim(build(leverRoom));
    s.settle(3);
    expect(s.handleHiddenInWater({ handleId: s.handle('flap').id })).toBe(true);
    const bucket = s.handle('bucket');
    expect(s.water!.murkyAt({ point: add(s.position('bucket'), bucket.at) })).toBe(true);
    expect(s.handleHiddenInWater({ handleId: bucket.id })).toBe(false);
    expect(() => replay(new Sim(build(leverRoom)), [{ click: 'flap', times: 1 }])).toThrow(/under murky water/);
    const tipped = new Sim(build(leverRoom));
    replay(tipped, [{ click: 'bucket', times: 1 }]);
    expect(tipped.stop(bucket.joint)).toBe(1);
  });

  it('does not draw what lies wholly under it, so nothing of it shows through the surface seen edge on', () => {
    for (const murky of [true, false]) {
      const s = settled({ murky });
      const view = buildView(s.desc);
      view.update(s, 0);
      const crate = view.pickables.filter((mesh) => mesh.userData.body === 'crate');
      expect(crate.length).toBeGreaterThan(0);
      expect(crate.every((mesh) => mesh.parent!.visible)).toBe(!murky);
    }
  });

  it('hints a hook into it that meets only its floor by where to stand and where it goes in, lighting no part', () => {
    const desc = build(cisternRoom({ murky: true }));
    const solution = playSolution(desc, [{ take: 'pole' }, { hook: 'pole', stand: STAND, at: [0.3, 0.045, -0.2] }]);
    const stroke = solution.played.find((played) => played.call.act === 'stroke')!;
    expect(stroke.reaches).toBe('cistern');
    expect(stroke.lit?.body).toBeUndefined();
    expect(stroke.lit?.stand).toEqual([STAND[0], 0, STAND[1]]);
    expect(stroke.lit?.intoWater?.[1]).toBeCloseTo(settled({ murky: true }).waterLevel('water'), 2);
  });

  it('hints a piece shoved off the solution\'s way under it by the stroke that reaches it, else the reset', () => {
    const desc = build(cisternRoom({ murky: true }));
    const solution = playSolution(desc, solutionOf(cisternRoom({ murky: true })));
    const stroke = solution.played.find((played) => played.call.act === 'stroke')!;
    const call = stroke.call as { from: Vec3; dir: Vec3 };
    const level = Math.hypot(call.dir[0], call.dir[2]), away: Vec3 = [0.17 * call.dir[0] / level, 0, 0.17 * call.dir[2] / level];
    /** The room with the pole taken or not, and the crate shoved along the floor by `by`, as a probe shoves it. */
    const shoved = ({ by, holding }: { by: Vec3; holding: boolean }) => {
      const s = settled({ murky: true });
      expect(s.nudge('crate', by).ok).toBe(true);
      if (holding) s.take('pole');
      s.settle(3);
      expect(s.hiddenInWater({ body: 'crate' })).toBe(true);
      return s;
    };
    // Shoved 17 cm away along the stroke's line: off the solution's way, but the line still passes within 15 cm of it.
    const along = shoved({ by: away, holding: true });
    expect(Math.hypot(...sub(along.position('crate'), stroke.before.pieces.crate.at))).toBeGreaterThan(0.15);
    const toCrate = sub(along.position('crate'), call.from), past = toCrate[0] * call.dir[0] + toCrate[1] * call.dir[1] + toCrate[2] * call.dir[2];
    expect(Math.hypot(...sub(toCrate, [call.dir[0] * past, call.dir[1] * past, call.dir[2] * past]))).toBeLessThan(0.15);
    expect(hint(solution, desc, standingOf(along))).toEqual({
      lit: stroke.lit, say: 'Stand in the lit ring on the floor and click to thrust what you carry into the water where it is lit.',
    });
    // Without the pole, it is taken first.
    expect(hint(solution, desc, standingOf(shoved({ by: away, holding: false })))).toEqual({ lit: { body: 'pole' }, say: 'Take the lit piece.' });
    // Shoved 30 cm aside, clear of the line: no lit piece under the water, and no copy of it there, but the reset.
    expect(hint(solution, desc, standingOf(shoved({ by: [0.3, 0, 0], holding: true })))).toEqual({ lit: null, say: 'Hold R to start the room again.' });
  });

  it('gives an agent a frame at the far end of a stroke into it, the room running the same steps', () => {
    /** The steps and the pole's tip at each frame an agent is given after a thrust onto the crate, and the steps run. */
    const framesOfThrust = ({ murky }: { murky: boolean }) => {
      const s = settled({ murky });
      s.take('pole');
      s.settle(1);
      const eye: Vec3 = [STAND[0], EYE, STAND[1]];
      const { from, dir } = s.tools!.line(eye, Math.atan2(eye[0] - CRATE_TOP[0], eye[2] - CRATE_TOP[2]), CRATE_TOP);
      expect(s.stroke('push', from, dir).ok).toBe(true);
      const frames: { step: number; out: boolean; tipHeight: number }[] = [];
      runOn(s, () => { frames.push({ step: s.steps, out: s.tools!.out !== null, tipHeight: tip(s)[1] }); return ''; });
      return { frames, steps: s.steps };
    };
    const murky = framesOfThrust({ murky: true }), clear = framesOfThrust({ murky: false });
    expect(murky.steps).toBe(clear.steps);
    expect(murky.frames.length).toBe(clear.frames.length + 1);
    const farEnd = murky.frames.find((frame) => !clear.frames.some((other) => other.step === frame.step))!;
    // The pole still out, stopped on the crate's top, 24 cm up.
    expect(farEnd.out).toBe(true);
    expect(farEnd.tipHeight).toBeGreaterThan(0.24);
    expect(farEnd.tipHeight).toBeLessThan(0.3);
  });

  it('draws a stream of its water as murky as it is', () => {
    for (const murky of [true, false]) {
      const s = new Sim(build(spoutRoom({ murky })));
      s.run(1);
      expect(s.water!.streams.some((stream) => !stream.hidden && stream.murky === murky)).toBe(true);
      const water = buildWater(s.desc)!;
      water.update(s);
      const colours = new Set<string>();
      water.group.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh && mesh.visible && mesh.material instanceof THREE.MeshToonMaterial) colours.add(mesh.material.color.getHexString());
      });
      // The murky stream's brown, or the clear one's pale blue.
      expect(colours.has('8a7149')).toBe(murky);
      expect(colours.has('b4e3fa')).toBe(!murky);
    }
  });
});
