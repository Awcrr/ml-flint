//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Replaying a recorded solution headlessly, step by step, as the tests do; and playing back what a person did.

import { add, deg, quatFromEuler, type Vec3 } from './math.ts';
import { trig } from './exact-math.ts';
import { turnBetween } from './orient.ts';
import type { ActResult, Sim, SimCall } from './sim.ts';
import { EYE } from './tools.ts';
import type { SolutionStep } from './types.ts';

export class ReplayError extends Error {}

/**
 * Play a solution's steps on a room. A step the room refuses fails the replay, unless `tolerant`: then it is skipped
 * and the rest played, as when one variant's solution is tried on another, whose parts may differ. A refusal must not
 * pass for an unmet goal there, so the replay goes on to see whether what remains meets it.
 */
export function replay(sim: Sim, steps: SolutionStep[], log?: (line: string) => void, { tolerant = false }: { tolerant?: boolean } = {}): void {
  steps.forEach((s, i) => {
    const fail = (why: string) => { throw new ReplayError(`step ${i + 1} ${JSON.stringify(s)}: ${why}`); };
    try {
      play(s, fail);
    } catch (e) {
      if (!tolerant) throw e;
      log?.(`${i + 1}: skipped: ${(e as Error).message}`);
      return;
    }
    log?.(`${i + 1}: ${JSON.stringify(s)} t=${sim.time.toFixed(1)}`);
  });
  // Give the room time to come to rest and the goal time to hold: some rooms creep the last centimetres.
  sim.settle(10);
  sim.run(1.5);
  for (let t = 0; t < 5 && !sim.solved; t += 1 / 60) sim.step();

  function play(s: SolutionStep, fail: (why: string) => never): void {
    if ('click' in s) {
      const h = sim.handle(s.click);
      // Nothing under murky water is clicked or taken: no person's crosshair reaches it (see TankDef.murky). A part any
      // of which shows is clicked where it shows.
      if (sim.handleHiddenInWater({ handleId: h.id })) fail('under murky water');
      const dir = s.times > 0 ? 1 : -1;
      for (let k = 0; k < Math.abs(s.times); k++) {
        const r = sim.click(h.id, dir, 1);
        if (!r.ok) fail(r.reason ?? 'refused');
        sim.settle(4);
      }
    } else if ('take' in s) {
      if (sim.hiddenInWater({ body: s.take })) fail('under murky water');
      const r = sim.take(s.take);
      if (!r.ok) fail(r.reason ?? 'refused');
      // The room comes to rest after a take too: what rested on the piece, or hung on its cable, moves once it is lifted.
      sim.settle(6);
    } else if ('put' in s) {
      if (sim.held() !== s.put) fail(`holding ${sim.held()}`);
      // Turned to `rot` in one turn about whatever axis takes it there, as a recording keeps a tilt.
      const to = s.rot && turnBetween(sim.carriedRotation(), quatFromEuler(s.rot));
      if (to && to.radians) sim.turnCarried(to.radians, to.axis);
      if (s.yaw) sim.turnCarried(deg(s.yaw));
      let at: Vec3 | null;
      if ('on' in s) {
        // Looking down from just over the body's top, so a tall body with its origin at its foot is put on, not under.
        const c = sim.position(s.on);
        at = sim.surfaceBelow(c[0] + (s.offset?.[0] ?? 0), c[2] + (s.offset?.[1] ?? 0), sim.bounds(s.on).max[1] + 0.05);
        if (!at) fail('no surface');
      } else at = s.at;
      const r = sim.place(at!);
      if (!r.ok) fail(r.reason ?? 'refused');
      sim.settle(6);
    } else if ('nudge' in s) {
      if (sim.hiddenInWater({ body: s.nudge })) fail('under murky water');
      const r = sim.nudge(s.nudge, s.by);
      if (!r.ok) fail(r.reason ?? 'refused');
      sim.settle(4);
    } else if ('walk' in s) {
      const failure = walkThere({ sim, at: s.walk });
      if (failure) fail(failure);
      sim.settle(4);
    } else if ('jab' in s || 'hook' in s) {
      // Standing there and facing the point, as a person aiming at it would; the stroke runs to its end in the settle.
      const tool = 'jab' in s ? s.jab : s.hook;
      if (sim.held() !== tool || !sim.tools) fail(`holding ${sim.held()}`);
      const eye = strokeEye({ sim, stand: s.stand });
      const { from, dir } = sim.tools!.line(eye, trig.atan2(eye[0] - s.at[0], eye[2] - s.at[2]), s.at);
      const r = sim.stroke('jab' in s ? 'push' : 'pull', from, dir, s.long ?? false);
      if (!r.ok) fail(r.reason ?? 'refused');
      sim.settle(6);
    } else {
      sim.run(s.wait);
    }
  }
}

/**
 * Where a solution's stroke (a `jab` or a `hook` step) is made from: the eye, EYE above the room's floor at the step's
 * stand; in a room with a body, EYE above the robot's feet where it stands, on a deck or a crate, as a person's is (a
 * solution walks it to the stand first).
 */
export function strokeEye({ sim, stand }: { sim: Sim; stand: [number, number] }): Vec3 {
  return sim.body ? add(sim.body.feet(), [0, EYE, 0]) : [stand[0], EYE, stand[1]];
}

/**
 * Walk the body straight to the point (x, z), stepping the room until it stands there: a solution's walk. Why not, if
 * the room has no body or it is held back short of the point, coming no closer for a second (it then stands still).
 */
export function walkThere({ sim, at }: { sim: Sim; at: [number, number] }): string | null {
  if (!sim.body) return 'the room has no body';
  sim.walkTo({ at });
  let nearest = Infinity, since = 0;
  while (sim.body.heading) {
    sim.step();
    const feet = sim.body.feet(), off = trig.hypot(feet[0] - at[0], feet[2] - at[1]);
    if (off < nearest - 0.005) { nearest = off; since = 0; }
    else if (++since > 60) {
      sim.walk({ velocity: [0, 0] });
      return `held back ${off.toFixed(2)} m short`;
    }
  }
  return null;
}

/**
 * An action as a recording keeps it: the step play had run to when it came (Sim.ran, which an undo does not take back,
 * so with no undo it is `steps`), and the call.
 */
export interface Recorded { step: number; call: SimCall }

export function apply(sim: Sim, call: SimCall): ActResult | undefined {
  switch (call.act) {
    case 'click': return sim.click(call.handle, call.dir, call.n);
    case 'take': return sim.take(call.body);
    case 'place': return sim.place(call.at);
    case 'nudge': return sim.nudge(call.body, call.by);
    case 'turn': sim.turnCarried(call.radians, call.axis, { counted: call.counted === true }); return undefined;
    case 'stroke': return sim.stroke(call.kind, call.from, call.dir, call.long);
    case 'walk': sim.walk({ velocity: call.velocity }); return undefined;
    case 'walkTo': sim.walkTo({ at: call.at }); return undefined;
    case 'reset': sim.reset(); return undefined;
    case 'undo': return sim.undo();
  }
}

/**
 * Play recorded actions on a room as it was built: run it to each one's step and apply it. The room steps at a fixed
 * rate and moves only through these, so the same build plays it again as it went, to the step.
 */
export function playBack(sim: Sim, recorded: Recorded[], after?: (r: Recorded, result: ActResult | undefined) => void): void {
  for (const r of recorded) {
    while (sim.ran < r.step) sim.step();
    // Applied whether or not anyone is told: an optional call would skip working out its arguments.
    const result = apply(sim, r.call);
    after?.(r, result);
  }
}

/**
 * Where every body is, to a tenth of a millimetre, and what has caught fire, as a short digest: a room played back as
 * it went has the same.
 */
export function fingerprint(sim: Sim): string {
  let h = 0x811c9dc5;
  for (const b of sim.desc.bodies) {
    for (const v of sim.position(b.id)) h = Math.imul(h ^ Math.round(v * 1e4), 0x01000193);
  }
  // And where the player's body stands, in a room that has one.
  for (const v of sim.body?.feet() ?? []) h = Math.imul(h ^ Math.round(v * 1e4), 0x01000193);
  // And every tank's water, to a tenth of a millilitre, in a room that has any.
  for (const v of sim.water?.volumes() ?? []) h = Math.imul(h ^ Math.round(v * 1e4), 0x01000193);
  // And what has caught fire, when, and how far each fuse has burnt (see fire.ts).
  for (const v of sim.fire?.digest() ?? []) h = Math.imul(h ^ v, 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
}
