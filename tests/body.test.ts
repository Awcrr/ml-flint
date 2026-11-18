//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The player's body (body.ts), each thing it does in a tiny room.

import { beforeAll, describe, expect, it } from 'vitest';
import { defineRoom, describe as build, part, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics, DT, type SimCall } from '../src/core/sim.ts';
import { fingerprint, playBack, replay, walkThere, type Recorded } from '../src/core/replay.ts';
import { MASS, WALK } from '../src/core/body.ts';

beforeAll(async () => {
  await initPhysics();
});

/** A room with a body, the player starting at `at` (x, z), and no plants. */
const room = (buildRoom: (r: Builder) => void, at: [number, number] = [0, 2.5]) => defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at, look: [0, 1, 0] }, body: true, dressing: { plants: false }, build: buildRoom,
});
const simOf = (buildRoom: (r: Builder) => void, at?: [number, number]) => new Sim(build(room(buildRoom, at)));
const deg = (d: number) => (d * Math.PI) / 180;
/**
 * A seesaw low enough to step onto at either end: a board 3 m long on a pivot, tipping 5 degrees either way, with
 * `iron` kg welded 1.3 m out on its left.
 */
const seesaw = (iron: number) => (r: Builder) => {
  const pivot = r.box({ at: [0, 0.04, 0], size: [0.2, 0.08, 0.6], fixed: true });
  const board = r.body({ name: 'board', at: [0, 0.13, 0], mass: 4, parts: [part.box([3, 0.06, 0.8])] });
  r.hinge(pivot, board, { at: [0, 0.1, 0], axis: [0, 0, 1], friction: 0.5, limits: [deg(-5), deg(5)] });
  r.weld(board, r.box({ name: 'iron', at: [-1.3, 0.26, 0], size: [0.2, 0.2, 0.2], mass: iron }));
};

describe('the body', () => {
  it('stands on the floor where the player starts, and walks to a point', () => {
    const sim = simOf(() => {});
    sim.run(0.5);
    expect(sim.body!.feet()[1]).toBeCloseTo(0, 1);
    expect(walkThere({ sim, at: [1, -1] })).toBeNull();
    const feet = sim.body!.feet();
    expect(Math.hypot(feet[0] - 1, feet[2] + 1)).toBeLessThan(0.03);
    sim.settle(2);
    expect(sim.atRest()).toBe(true);
  });

  it('is held back by a wall, and slides along it', () => {
    const sim = simOf((r) => { r.box({ at: [0, 1, 0], size: [4, 2, 0.2], fixed: true }); });
    expect(walkThere({ sim, at: [0, -2] })).not.toBeNull();
    expect(sim.body!.feet()[2]).toBeGreaterThan(0.2);
    // Walking aslant into it, it slides along.
    sim.walk({ velocity: [2, -2] });
    sim.run(0.5);
    sim.walk({ velocity: [0, 0] });
    expect(sim.body!.feet()[0]).toBeGreaterThan(0.5);
  });

  it('weighs down a seesaw it stands on, by its mass', () => {
    // A low board on a pivot, 20 kg of iron on the far end; the body steps on the near end and walks 1.2 m out.
    const sim = simOf(seesaw(20), [2.5, 0]);
    sim.run(1);
    // Iron down on the left at first.
    const down = sim.position('iron')[1];
    expect(walkThere({ sim, at: [1.2, 0] })).toBeNull();
    sim.settle(3);
    // 60 kg at 1.2 m outweighs 20 kg at 1.3 m: the iron end goes up, and the body rides its end down.
    expect(sim.position('iron')[1]).toBeGreaterThan(down + 0.15);
    expect(sim.standing()!.on).toBe('board');
    expect(sim.body!.feet()[1]).toBeLessThan(0.15);
  });

  it('counts what it carries in its weight', () => {
    // A board balanced on a pivot with 70 kg on its far end: the body alone does not lift it at the same distance.
    const rig = (carry: boolean) => {
      const sim = simOf((r) => {
        seesaw(70)(r);
        r.box({ name: 'crate', at: [2.5, 0.15, 1.5], size: [0.3, 0.3, 0.3], mass: 20, carry: true });
      }, [2.5, 0]);
      sim.run(1);
      if (carry) expect(sim.take('crate').ok).toBe(true);
      const down = sim.position('iron')[1];
      expect(walkThere({ sim, at: [1.2, 0] })).toBeNull();
      sim.settle(3);
      return sim.position('iron')[1] - down;
    };
    // 60 kg at 1.2 m is under 70 kg at 1.3 m; with 20 kg more in its hands it is over.
    expect(rig(false)).toBeLessThan(0.02);
    expect(rig(true)).toBeGreaterThan(0.15);
    expect(MASS).toBe(60);
  });

  it('stops a beam', () => {
    const sim = simOf((r) => {
      r.emitter({ at: [-2.5, 1.2, 0], dir: [1, 0, 0] });
      r.goal(r.receiver({ name: 'target', at: [2.5, 1.2, 0], facing: [-1, 0, 0] }).lit);
    }, [0, 2]);
    sim.run(0.2);
    expect(sim.lit('target')).toBe(true);
    expect(walkThere({ sim, at: [0, 0] })).toBeNull();
    sim.step();
    expect(sim.lit('target')).toBe(false);
  });

  it('steps up onto a low box but not a high one, and rides a lift up', () => {
    const sim = simOf((r) => {
      r.box({ at: [-1.5, 0.12, 0], size: [0.8, 0.24, 0.8], fixed: true });
      r.box({ at: [1.5, 0.25, -1.5], size: [0.8, 0.5, 0.8], fixed: true });
      const lift = r.box({ name: 'lift', at: [1.5, 0.05, 1], size: [1, 0.1, 1], mass: 20 });
      r.slide(r.room, lift, { at: [1.5, 0.05, 1], axis: [0, 1, 0], stops: [0, 0.4, 0.8], start: 0, maxForce: 2000, stiffness: 40000, damping: 4000, handle: { name: 'lift', at: [0.5, 0, 0], normal: [1, 0, 0] } });
    }, [0, 0]);
    expect(walkThere({ sim, at: [-1.5, 0] })).toBeNull();
    expect(sim.body!.feet()[1]).toBeGreaterThan(0.2);
    expect(walkThere({ sim, at: [0, -1.5] })).toBeNull();
    expect(walkThere({ sim, at: [1.5, -1.5] })).not.toBeNull();
    expect(sim.body!.feet()[1]).toBeLessThan(0.05);
    expect(walkThere({ sim, at: [1.5, 1] })).toBeNull();
    const handle = sim.handle('lift').id;
    sim.click(handle, 1); sim.settle(4);
    sim.click(handle, 1); sim.settle(4);
    expect(sim.position('lift')[1]).toBeGreaterThan(0.8);
    expect(sim.body!.feet()[1]).toBeGreaterThan(0.85);
  });

  it('climbs a stair at its walking pace, never a tread at a time, straight up it or aslant', () => {
    // 25 cm rises on 25 cm treads, narrower than the body, as Loft maze's, and 24 cm on 30 cm, as Footbridge's: it goes
    // up at its pace, never a whole tread a step with the eye shaking. Walked up at 45 degrees too, its round foot
    // rolling up each edge aslant: on treads deeper than its foot is round, it is not left on the first edge, sliding
    // along it.
    const rises = 4;
    for (const { rise, tread } of [{ rise: 0.25, tread: 0.25 }, { rise: 0.24, tread: 0.3 }]) {
      for (const aslant of [0, 45]) {
        const sim = simOf((r) => {
          for (let index = 0; index < rises; index++) {
            const high = rise * (index + 1);
            r.box({ at: [1.5 - tread * index - tread / 2, high / 2, 0], size: [tread, high, 5], fixed: true });
          }
        }, [2.5, 1.5]);
        sim.run(0.5);
        const angle = deg(aslant);
        sim.walk({ velocity: [-WALK * Math.cos(angle), -WALK * Math.sin(angle)] });
        let previous = sim.body!.feet(), steps = 0, climbing = 0;
        while (previous[1] < rise * rises && steps < 120) {
          sim.step();
          steps++;
          const feet = sim.body!.feet();
          expect(Math.hypot(feet[0] - previous[0], feet[2] - previous[2])).toBeLessThan(WALK * DT + 1e-3);
          expect(feet[1] - previous[1]).toBeLessThan(rise * 0.6);
          if (previous[1] > 0.02) climbing++;
          previous = feet;
        }
        expect(previous[1]).toBeGreaterThan(rise * rises);
        // At least as long as walking the treads takes.
        expect(climbing).toBeGreaterThan((rises - 1) * tread / (WALK * DT));
      }
    }
  });

  it('pushes a light cart it walks into, but not a heavy crate', () => {
    const sim = simOf((r) => {
      r.box({ name: 'cart', at: [-1, 0.2, 0], size: [0.5, 0.4, 0.5], mass: 10, friction: 0.3 });
      r.box({ name: 'crate', at: [1, 0.3, 0], size: [0.6, 0.6, 0.6], mass: 120, friction: 0.6 });
    }, [-1, 1.5]);
    sim.run(0.5);
    walkThere({ sim, at: [-1, -1.5] });
    sim.settle(3);
    expect(sim.position('cart')[2]).toBeLessThan(-0.8);
    walkThere({ sim, at: [1, 1.5] });
    walkThere({ sim, at: [1, -1.5] });
    sim.settle(3);
    expect(Math.abs(sim.position('crate')[2])).toBeLessThan(0.05);
  });

  it('stops a ball rolling into it', () => {
    const sim = simOf((r) => {
      r.wedge({ at: [-2.4, 0.2, 0], size: [1, 0.4, 0.6], rot: [0, 180, 0], fixed: true });
      r.ball({ name: 'ball', at: [-2.6, 0.5, 0], radius: 0.08, mass: 1 });
    }, [0, 1]);
    expect(walkThere({ sim, at: [0, 0] })).toBeNull();
    sim.run(4);
    expect(sim.position('ball')[0]).toBeLessThan(-0.2);
  });

  it('lets a ball rolled down onto it come to rest against its legs, never climbing onto it', () => {
    // A board falling 2 degrees toward the robot, a ball at its high end: the ball rolls down and stops against it.
    for (const radius of [0.08, 0.1, 0.25]) {
      const sim = simOf((r) => {
        r.box({ at: [-1.5, 0.15, 0], size: [3, 0.1, 1], rot: [0, 0, -2], fixed: true });
        r.ball({ name: 'ball', at: [-2.8, 0.2 + radius + 0.05, 0], radius, mass: 5, restitution: 0 });
      }, [0, 1]);
      expect(walkThere({ sim, at: [-0.2, 0] })).toBeNull();
      const before = sim.body!.feet();
      let mounted = 0;
      for (let step = 0; step < 360; step++) { sim.step(); if (sim.standing()?.on === 'ball') mounted++; }
      expect(mounted).toBe(0);
      const after = sim.body!.feet();
      expect(Math.hypot(after[0] - before[0], after[2] - before[2])).toBeLessThan(0.03);
      expect(sim.position('ball')[0]).toBeLessThan(-0.35);
    }
  });

  it('does not step over a thin wall higher than a step onto a floor within a step behind it', () => {
    // A trough: a floor 30.5 cm up on a solid base, walled 3 cm thick and 11.5 cm higher (42 cm up).
    const sim = simOf((r) => {
      r.box({ at: [0, 0.1525, -1], size: [2, 0.305, 0.6], fixed: true });
      r.box({ at: [0, 0.3625, -0.715], size: [2, 0.115, 0.03], fixed: true });
    }, [0, 1]);
    walkThere({ sim, at: [0, -1] });
    expect(sim.body!.feet()[1]).toBeLessThan(0.05);
  });

  it('pushes a resting ball it walks into, never stepping up onto its crown', () => {
    const sim = simOf((r) => { r.ball({ name: 'ball', at: [0, 0.1, 0], radius: 0.1, mass: 5 }); }, [0, 1.5]);
    sim.run(0.5);
    sim.walk({ velocity: [0, -1.5] });
    let highest = 0;
    for (let step = 0; step < 90; step++) { sim.step(); highest = Math.max(highest, sim.body!.feet()[1]); }
    expect(highest).toBeLessThan(0.05);
    expect(sim.position('ball')[2]).toBeLessThan(-0.3);
  });

  it('keeps to a sprung plate it walks off until clear of it, never holding it down from the floor', () => {
    // A plate 0.7 m square on a sprung slide: the robot stands on it, pressing it to its lower stop, then walks to 20 cm
    // past its front edge. Either it still stands on the edge, its weight on the plate, or it has stepped off and the
    // plate springs back up: never on the floor with the plate held down. Sent 2 cm further, as a walk stops within 2 cm
    // of where it was sent (ARRIVE): stopped short of 20 cm, its round foot is still over the edge the plate springs up
    // to, on the floor or not.
    const sim = simOf((r) => {
      const plate = r.body({ name: 'plate', at: [0, 0.1, 0], mass: 5, parts: [part.box([0.7, 0.05, 0.7])] });
      r.slide(r.room, plate, { at: [0, 0.1, 0], axis: [0, 1, 0], limits: [-0.08, 0], friction: 5 });
      r.spring(r.room, plate, { anchorA: [0, -0.5, 0], anchorB: [0, 0.1, 0], stiffness: 4000, rest: 0.7 });
    }, [0, 1.5]);
    expect(walkThere({ sim, at: [0, 0] })).toBeNull();
    sim.run(1);
    expect(sim.standing()!.on).toBe('plate');
    walkThere({ sim, at: [0, 0.57] });
    expect(sim.body!.feet()[2]).toBeGreaterThanOrEqual(0.55);
    sim.run(2);
    const onPlate = sim.standing()!.on === 'plate';
    const plateY = sim.position('plate')[1];
    if (!onPlate) expect(plateY).toBeGreaterThan(0.08);
    else expect(sim.body!.feet()[1]).toBeGreaterThan(plateY);
  });

  it('walks out of a beam it is caught in, but never through a wall beside it, nor up the wall', () => {
    // Caught in a fixed beam at waist height (as a capstan's bar tip by a wall), walking on toward a 45 cm wall: it
    // walks out of the beam and stops at the wall, its feet on the floor.
    const sim = simOf((r) => {
      r.box({ at: [0, 0.225, -0.44], size: [3, 0.45, 0.08], fixed: true });
      r.box({ at: [-0.36, 0.9, 0.1], size: [0.08, 0.07, 0.6], fixed: true });
    }, [-0.6, 1.5]);
    sim.body!.teleport({ at: [-0.6, 0] });
    sim.step();
    sim.walkTo({ at: [-0.2, -3.2] });
    let highest = 0;
    for (let step = 0; step < 120; step++) { sim.step(); highest = Math.max(highest, sim.body!.feet()[1]); }
    expect(highest).toBeLessThan(0.05);
    expect(sim.body!.feet()[2]).toBeGreaterThan(-0.2);
  });

  it('never walks into a round post it is held against', () => {
    // Splitter and shade's plinth: walking straight at a round post's middle and holding on, it stays outside it.
    const sim = simOf((r) => {
      r.body({ name: 'post', at: [0, 0.5, 0], fixed: true, parts: [part.cylinder(0.3, 1.0)] });
    }, [-2, 0]);
    sim.walk({ velocity: [3.1, 0] });
    let deepest = 0;
    const capsule = sim.body!.collider;
    for (let step = 0; step < 150; step++) {
      sim.step();
      sim.world.intersectionsWithShape(sim.body!.rigid.translation(), sim.body!.rigid.rotation(), capsule.shape, (other) => {
        const contact = other.handle === capsule.handle ? null : capsule.contactCollider(other, 0);
        if (contact && contact.distance < deepest) deepest = contact.distance;
        return true;
      });
    }
    expect(deepest).toBeGreaterThan(-0.01);
    expect(sim.body!.feet()[0]).toBeLessThan(-0.5);
  });

  it('walks out of a kerb it is caught in along the floor, never up it', () => {
    // Put half inside a kerb higher than a step, it walks out along the floor: never trapped, and never lifted onto the
    // kerb.
    const sim = simOf((r) => { r.box({ at: [0, 0.225, 0], size: [2, 0.45, 0.2], fixed: true }); }, [0, 2]);
    sim.body!.teleport({ at: [0.5, 0.2] });
    sim.step();
    let highest = 0;
    sim.walk({ velocity: [1, 0] });
    for (let step = 0; step < 120; step++) { sim.step(); highest = Math.max(highest, sim.body!.feet()[1]); }
    expect(highest).toBeLessThan(0.05);
    expect(sim.body!.feet()[0]).toBeGreaterThan(1.5);
  });

  it('is not carried off by a crate sliding into it', () => {
    const sim = simOf((r) => {
      r.box({ name: 'crate', at: [-2, 0.3, 0], size: [0.6, 0.6, 0.6], mass: 40, friction: 0.05 });
    }, [0, 0]);
    sim.run(0.2);
    const engine = (sim as unknown as { bodies: Map<string, { setLinvel(v: { x: number; y: number; z: number }, wake: boolean): void }> }).bodies.get('crate')!;
    engine.setLinvel({ x: 3, y: 0, z: 0 }, true);
    sim.run(2);
    const feet = sim.body!.feet();
    expect(Math.hypot(feet[0], feet[2])).toBeLessThan(0.03);
    expect(sim.position('crate')[0]).toBeLessThan(-0.5);
  });

  it('will not take the piece it stands on', () => {
    const sim = simOf((r) => {
      r.box({ name: 'step', at: [0, 0.1, 0], size: [0.8, 0.2, 0.8], mass: 8, carry: true });
    }, [0, 1.5]);
    expect(walkThere({ sim, at: [0, 0] })).toBeNull();
    expect(sim.take('step').ok).toBe(false);
    expect(walkThere({ sim, at: [0, 1.5] })).toBeNull();
    expect(sim.take('step').ok).toBe(true);
  });

  it('walks a solution to where it must stand', () => {
    const file = defineRoom({
      ...room((r) => {
        r.emitter({ at: [-2.5, 1.2, 1], dir: [1, 0, 0] });
        const glass = r.receiver({ name: 'glass', at: [2.5, 1.2, 1], facing: [-1, 0, 0] });
        r.goal(() => true);
        r.goal((s) => !s.lit(glass.id));
      }),
      solution: [{ walk: [0, 1] }],
    });
    const sim = new Sim(build(file));
    replay(sim, file.solution as never);
    expect(sim.solved).toBe(true);
  });

  it('goes back where it started with the reset, standing still', () => {
    const sim = simOf((r) => { seesaw(20)(r); }, [2.5, 0]);
    expect(walkThere({ sim, at: [1.2, 0] })).toBeNull();
    sim.walk({ velocity: [1, 0] });
    sim.reset();
    sim.run(0.5);
    const feet = sim.body!.feet();
    expect(Math.hypot(feet[0] - 2.5, feet[2])).toBeLessThan(0.01);
    expect(sim.body!.walking).toEqual([0, 0]);
  });

  it('plays a recording of its walking again exactly', () => {
    const buildRoom = (r: Builder) => {
      const pivot = r.box({ at: [0, 0.15, 0], size: [0.2, 0.3, 0.6], fixed: true });
      const board = r.body({ name: 'board', at: [0, 0.34, 0], mass: 4, parts: [part.box([3, 0.06, 0.8])] });
      r.hinge(pivot, board, { at: [0, 0.31, 0], axis: [0, 0, 1], friction: 0.5, limits: [deg(-12), deg(12)] });
      r.ball({ name: 'ball', at: [-1, 0.6, 0], radius: 0.1, mass: 2 });
    };
    const first = simOf(buildRoom, [2.5, 0]);
    const recorded: Recorded[] = [];
    first.onAct = (call: SimCall) => recorded.push({ step: first.steps, call });
    first.run(0.3);
    first.walk({ velocity: [-2, 0] });
    first.run(0.6);
    first.walk({ velocity: [0, 1] });
    first.run(0.2);
    first.walk({ velocity: [0, 0] });
    first.run(2);
    const again = simOf(buildRoom, [2.5, 0]);
    playBack(again, recorded);
    while (again.steps < first.steps) again.step();
    expect(fingerprint(again)).toBe(fingerprint(first));
  });
});

describe('the body in hints and an agent\'s steps', () => {
  // Stand in the beam's way, then turn the mirror: the beam must reach the glass target only by the mirror.
  const file = defineRoom({
    id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
    spawn: { at: [-2, 2], look: [0, 1, 0] }, body: true, dressing: { plants: false },
    build(r) {
      r.emitter({ at: [-2.8, 1.2, 0], dir: [1, 0, 0] });
      const glass = r.receiver({ name: 'glass', at: [2.8, 1.2, 0], facing: [-1, 0, 0] });
      const lever = r.box({ name: 'lever', at: [0, 0.5, -2.5], size: [0.1, 0.8, 0.1], mass: 1 });
      const pin = r.hinge(r.room, lever, { at: [0, 0.1, -2.5], axis: [1, 0, 0], stops: [0, 0.3], start: 0, handle: { name: 'lever', at: [0, 0.3, 0.05], normal: [0, 0, 1] } });
      r.goal((s) => !s.lit(glass.id) && s.jointPosition(pin.id) > 0.2);
    },
    solution: [{ walk: [0, 0] }, { click: 'lever', times: 1 }],
  });

  it('lights where to stand, then what to work there', async () => {
    const { playSolution, hint, standingOf } = await import('../src/play/solution.ts');
    const desc = build(file);
    const sol = playSolution(desc, file.solution as never);
    expect(sol.solved).not.toBeNull();
    const sim = new Sim(desc);
    sim.settle(4);
    const first = hint(sol, desc, standingOf(sim, true));
    expect(first.say).toBe('Walk to the lit ring.');
    expect(first.lit?.stand?.[0]).toBeCloseTo(0, 5);
    expect(walkThere({ sim, at: [0, 0] })).toBeNull();
    sim.settle(4);
    expect(hint(sol, desc, standingOf(sim, true)).say).toBe('Click the lit part.');
    // Gone from the ring, it says to go back first.
    expect(walkThere({ sim, at: [1.5, 1.5] })).toBeNull();
    sim.settle(4);
    expect(hint(sol, desc, standingOf(sim, true)).say).toBe('Walk to the lit ring.');
  });

  it('walks an agent\'s step through the room, and says when it is held back', async () => {
    const { walkBody } = await import('../src/play/agent.ts');
    const sim = new Sim(build(file));
    sim.settle(2);
    expect(walkBody({ sim, by: [0.6, 0] })).toBe(true);
    expect(sim.body!.feet()[0]).toBeCloseTo(-1.4, 1);
    // Up against the wall behind it.
    expect(walkBody({ sim, by: [0, 2] })).toBe(true);
    expect(walkBody({ sim, by: [0, 0.6] })).toBe(false);
  });
});

describe('a light cell', () => {
  // A lamp shines across the room onto a light cell, wired with a cell to an electromagnet whose pole faces down onto an
  // iron catch hanging on a hinge: lit, the magnet holds the catch up; the robot standing in the beam lets it drop.
  const latch = () => simOf((r) => {
    r.emitter({ at: [-2.8, 1.0, 0], dir: [1, 0, 0] });
    const eye = r.photocell({ name: 'eye', at: [2.7, 0.91, 0], rot: [0, -90, 0] });
    r.box({ at: [2.7, 0.455, 0], size: [0.2, 0.91, 0.2], fixed: true });
    const coil = r.electromagnet({ name: 'coil', at: [1.5, 1.4, -1.5], rot: [180, 0, 0] });
    const pivot: [number, number, number] = [1.38, coil.pole[1] - 0.012, coil.pole[2]];
    const catchBar = r.body({ name: 'catch', at: pivot, mass: 0.2, parts: [part.box([0.24, 0.01, 0.04], { at: [0.12, 0, 0], metal: 'iron' })] });
    r.hinge(r.room, catchBar, { at: pivot, axis: [0, 0, 1], limits: [deg(-60), 0], friction: 0.05 });
    const cell = r.battery({ at: [1.5, 0.045, -2] });
    r.wire({ from: cell.plus, to: eye.a, length: 4 });
    r.wire({ from: eye.b, to: coil.a, length: 4 });
    r.wire({ from: coil.b, to: cell.minus, length: 4 });
    r.goal(eye.lit);
  }, [0, 2]);

  it('holds a magnet on while a beam lights it, and lets it go in the body\'s shadow', () => {
    const sim = latch();
    const hinge = sim.desc.joints[0].id;
    sim.run(1);
    expect(sim.lit('eye')).toBe(true);
    expect(sim.jointPosition(hinge)).toBeGreaterThan(-0.05);
    expect(walkThere({ sim, at: [0, 0] })).toBeNull();
    sim.run(1);
    expect(sim.lit('eye')).toBe(false);
    expect(sim.jointPosition(hinge)).toBeLessThan(-0.5);
  });
});
