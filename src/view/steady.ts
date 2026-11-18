//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Bodies that tremble in place, drawn steady. The engine leaves some bodies trembling where they rest, a millimetre or
// two many times a second (a load held against a stop by its cable, a light piece resting on a motor-held one):
// harmless to the puzzle, but drawn as it is the body shimmers, and a mirror that trembles shakes the whole room in its
// glass. So a body is drawn a little behind where it is while it only goes back and forth, and right where it is as
// soon as it goes one way; and where it has done nothing for a moment but swing quickly back and forth about one
// place, it is drawn still at the middle of its trembling, until it moves off further than it trembled. A swing slower
// than a few times a second, as a pendulum's or a sprung platform's, is drawn as it goes. Only the drawing is
// steadied: the room itself is untouched.

import * as THREE from 'three';
import { boundPoints } from '../core/sim.ts';
import type { Quat, Vec3 } from '../core/math.ts';
import type { RoomDesc } from '../core/types.ts';

/** How many of the room's last steps are looked over for trembling: about a quarter of a second. */
const WINDOW = 16;
/**
 * Trembling: over the window, travelling at least this many times as far as it ever stands from its middle (about
 * three and a half swings either way, so quicker than six or so a second) ...
 */
const SWINGS = 7;
/** ... never further from its middle than this (metres, at its farthest point) ... */
const REACH = 0.03;
/** ... and its middle moving less than this share of that from the window's first half to its second. */
const DRIFT = 0.5;
/** Drawn still, a body is let go once it stands this many times as far from where it is drawn as it trembled, and this far more (metres). */
const RELEASE = 2, RELEASE_MORE = 0.002;
/** How much of the way to the middle of its trembling the still pose goes each step, so it follows a slow creep. */
const FOLLOW = 0.15;
/**
 * How many steps back it is judged whether a body goes one way: by how much of the way it went over them it ended up
 * from where it was. Going one way at least the first share of the way, it is drawn somewhat behind; at least the
 * second, where it is.
 */
const RECENT = 6, BACK_AND_FORTH = 0.3, ONE_WAY = 0.8;
/** Going only back and forth, how much of the way to where it is the drawing goes each step. */
const LAG = 0.08;
/** Further than this in one step (metres, at its farthest point), a body was put somewhere: it is drawn there at once. */
const JUMP = 0.25;
/** More steps than this since a body was last drawn, and what it did between is not known: it starts afresh. */
const GAP = 4;

interface Pose { at: THREE.Vector3; rot: THREE.Quaternion }

interface Track {
  /** How far its farthest point is from its origin, which turns a turn into a distance. */
  radius: number;
  step: number;
  samples: Pose[];
  /** Where it is drawn still, and how far it trembled about there; null while it is not held still. */
  still: (Pose & { reach: number }) | null;
  /** Where it is drawn when not held still: following where it is, behind it while it only goes back and forth. */
  follow: Pose;
  raw: Pose;
  drawn: Pose;
}

export interface Steady {
  /** Where to draw body `id` now, the room at step `step` having it at `at`, turned `rot`. */
  pose(id: string, at: Vec3, rot: Quat, step: number): Pose;
  /** Draw a body where it is from now on, its trembling forgotten: it was taken. */
  forget(id: string): void;
  /** A world point on body `id` where the room has it, moved with the body to where it is drawn. */
  point(id: string | null, p: THREE.Vector3): THREE.Vector3;
}

export function buildSteady(desc: RoomDesc): Steady {
  const tracks = new Map<string, Track>();
  const radii = new Map(desc.bodies.map((b) => [b.id, Math.max(0.01, ...b.parts.map((p) =>
    Math.hypot(...p.at) + Math.max(...boundPoints(p.shape).map((c) => Math.hypot(...c)))))]));
  // Drawn where they are: a fixed body, and a block that tips, which the core sets where it is each step (tipping.ts).
  const fixed = new Set(desc.bodies.filter((b) => b.fixed || b.tips !== undefined).map((b) => b.id));
  const apart = (a: Pose, b: Pose, radius: number) => a.at.distanceTo(b.at) + radius * a.rot.angleTo(b.rot);
  const copy = (p: Pose): Pose => ({ at: p.at.clone(), rot: p.rot.clone() });
  /** The middle of some poses near one another. */
  const middle = (poses: Pose[]): Pose => {
    const at = new THREE.Vector3(), q = new THREE.Vector4();
    const first = poses[0].rot;
    for (const p of poses) {
      at.add(p.at);
      const sign = first.dot(p.rot) < 0 ? -1 : 1;
      q.x += sign * p.rot.x; q.y += sign * p.rot.y; q.z += sign * p.rot.z; q.w += sign * p.rot.w;
    }
    return { at: at.divideScalar(poses.length), rot: new THREE.Quaternion(q.x, q.y, q.z, q.w).normalize() };
  };
  const afresh = (t: Track, raw: Pose, step: number) => {
    t.samples = [copy(raw)];
    t.still = null;
    t.follow = copy(raw);
    t.step = step;
  };

  return {
    pose(id, at, rot, step) {
      const raw: Pose = { at: new THREE.Vector3(...at), rot: new THREE.Quaternion(...rot) };
      if (fixed.has(id)) return raw;
      let t = tracks.get(id);
      if (!t) {
        t = { radius: radii.get(id) ?? 0.1, step, samples: [copy(raw)], still: null, follow: copy(raw), raw: copy(raw), drawn: copy(raw) };
        tracks.set(id, t);
        return t.drawn;
      }
      if (step === t.step) return t.drawn;
      const r = t.radius, steps = step - t.step;
      // Started afresh (the room went back, as watching a solution again or a step back does, or was not drawn for a
      // while, or the body was put somewhere): drawn where it is, with nothing to follow it from.
      const fresh = steps < 0 || steps > GAP || apart(raw, t.raw, r) > JUMP;
      if (fresh) afresh(t, raw, step);
      else {
        t.step = step;
        t.samples.push(copy(raw));
        if (t.samples.length > WINDOW) t.samples.shift();
      }
      t.raw = copy(raw);
      const samples = t.samples, n = samples.length;

      // Following where it is: right there while it goes one way, behind it while it only goes back and forth.
      const back = samples.slice(-RECENT - 1);
      const went = back.slice(1).reduce((sum, s, i) => sum + apart(s, back[i], r), 0);
      const oneWay = went > 1e-6 ? apart(back[back.length - 1], back[0], r) / went : 1;
      const u = THREE.MathUtils.clamp((oneWay - BACK_AND_FORTH) / (ONE_WAY - BACK_AND_FORTH), 0, 1);
      const k = fresh ? 1 : 1 - (1 - (LAG + (1 - LAG) * u * u * (3 - 2 * u))) ** steps;
      t.follow.at.lerp(raw.at, k);
      t.follow.rot.slerp(raw.rot, k);

      if (n === WINDOW) {
        const mid = middle(samples);
        const reach = Math.max(...samples.map((s) => apart(s, mid, r)));
        const travel = samples.slice(1).reduce((sum, s, i) => sum + apart(s, samples[i], r), 0);
        const half = WINDOW / 2, drift = apart(middle(samples.slice(0, half)), middle(samples.slice(half)), r);
        const trembling = reach > 1e-5 && reach < REACH && travel >= SWINGS * reach && drift <= DRIFT * reach;
        if (t.still) {
          if (apart(raw, t.still, r) > RELEASE * t.still.reach + RELEASE_MORE) {
            // Off: followed again from where it was held, catching up as it goes one way.
            t.follow = copy(t.still);
            t.still = null;
            t.samples = [copy(raw)];
          } else {
            t.still.at.lerp(mid.at, FOLLOW);
            t.still.rot.slerp(mid.rot, FOLLOW);
            if (trembling) t.still.reach = Math.max(t.still.reach, reach);
          }
        } else if (trembling) t.still = { ...mid, reach };
      }

      t.drawn = copy(t.still ?? t.follow);
      return t.drawn;
    },

    forget(id) {
      const t = tracks.get(id);
      if (t) { afresh(t, t.raw, t.step); t.drawn = copy(t.raw); }
    },

    point(id, p) {
      const t = id === null ? undefined : tracks.get(id);
      if (!t) return p;
      return p.sub(t.raw.at).applyQuaternion(t.raw.rot.clone().invert()).applyQuaternion(t.drawn.rot).add(t.drawn.at);
    },
  };
}
