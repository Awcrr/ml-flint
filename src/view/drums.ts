//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cable wound on a drum, drawn as turns that build up as the drum takes the cable in and come off as it pays out, so a
// click on a winch shows on the drum even while it only takes in slack, which the cable's sag, kept gentle (see SAG in
// scene.ts), stops showing past a few centimetres: in Cable reel 13 of the winch's 14 clicks, and in Lead block the
// first 9, would change nothing to be seen but the crank.
//
// Each drum a cable winds on (CableDef.drums) is the turning part of its hinge, drawn as a cylinder about the hinge's
// axis of about the radius it winds at; one drawn otherwise (a lid's cord, a reel rolled by two cables of its flange's
// radius) is left bare. The turns lie along the drum from the end nearest where the cable leaves it, in layers, and
// wind the way that keeps the turn being laid where the cable leaves, as the drum turns under it. A drum winding two
// cables gives each its share of its length. One turn always stays on, the cable's end made fast to the drum.
//
// Where the cable is drawn leaving the drum is not where the room ties it on, but the side the drum's turning takes it
// in from: the point on the drum's rim where the cable from its next point meets it square, on the side whose rim runs
// away from that point as the drum winds in. A room ties the cable at a fixed point on the drum's frame, and drawn from
// there a drum would turn backward wherever that point is on the wrong side: in Sledge and winch, winding in while the
// hook is still in the crate behind the winch, the drum's top would roll toward the crate as it comes in; and in
// eight rooms on every turn (Cable reel's boom, Electric jib, Heave short, Hopper barge, Magnet crane, Rope swing loft,
// Turn the barge's near hawser, Hatch and hoist). Only the drawing moves: the simulation pulls where the room ties it.
// The turns on the drum are turned round its axis to end where the cable is drawn leaving.

import * as THREE from 'three';
import type { Sim } from '../core/sim.ts';
import type { BodyDef, CableDef, JointDef, RoomDesc } from '../core/types.ts';
import { cross, dot, normalize, quatConj, quatFromEuler, rotate, scale, sub, type Vec3 } from '../core/math.ts';

/** How many straight pieces a turn is drawn in, and how many sides the cable's cross section has. */
const PIECES_A_TURN = 20, SIDES = 6;
/** The most turns drawn on a drum: past them it is drawn as full. */
const MOST_TURNS = 120;
/** On a drum whose hinge turns without end, how many turns there are to pay out before the last. */
const UNBOUNDED_TURNS = 3;
/** A rope's radius as drawn, before a cord's thinner width (see cordWidth in breaking.ts). */
const ROPE_RADIUS = 0.01;

export interface DrumCoilsView {
  /**
   * Move the end of a cable's drawn path (its points as drawn, one for each of the cable's points) that leaves a drum
   * to where the drum's turning takes it in from; and give how much longer that makes the path, which the cable's slack
   * is not, so that a taut cable is not drawn sagging.
   */
  leave({ cable, path }: { cable: string; path: THREE.Vector3[] }): number;
  /** Lay each drum's turns as its hinge now stands. */
  update(sim: Sim): void;
}

/** A path through points, measured along its length: t is the share of its length (a TubeGeometry samples it so). */
class Wound extends THREE.Curve<THREE.Vector3> {
  private readonly points: THREE.Vector3[];
  private readonly lengths: number[];

  constructor({ points, lengths }: { points: THREE.Vector3[]; lengths: number[] }) {
    super();
    this.points = points;
    this.lengths = lengths;
  }

  override getPoint(t: number, target = new THREE.Vector3()): THREE.Vector3 {
    const s = THREE.MathUtils.clamp(t, 0, 1) * this.lengths[this.lengths.length - 1];
    let low = 0, high = this.lengths.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (this.lengths[middle] <= s) low = middle; else high = middle;
    }
    const span = this.lengths[high] - this.lengths[low];
    return target.copy(this.points[low]).lerp(this.points[high], span > 0 ? (s - this.lengths[low]) / span : 0);
  }

  // Measured along its length already, so u, the share of its length, is t.
  override getUtoTmapping(u: number): number {
    return u;
  }
}

interface Drum { joint: JointDef; body: BodyDef; partIndex: number; radius: number; height: number; middle: Vec3; axis: Vec3; hingeAxis: Vec3; leaves: Vec3; leavesIndex: number }

/**
 * The drawn cylinder on a hinge's turning body that a cable winds on, about the hinge's axis, in the body's own frame,
 * with where the cable leaves it; or null if there is none.
 */
function drumOf({ desc, cable, drum }: { desc: RoomDesc; cable: CableDef; drum: CableDef['drums'][number] }): Drum | null {
  const joint = desc.joints.find((j) => j.id === drum.joint);
  if (!joint || joint.kind !== 'hinge') return null;
  const body = desc.bodies.find((b) => b.id === joint.b)!;
  const unturn = quatConj(quatFromEuler(body.rot));
  const hingeAxis = rotate(unturn, joint.axis);
  const winds = Math.abs(drum.radius);
  // The cylinders about the hinge's axis of about the radius it winds at: the drum, a flange, rope drawn wound on it.
  const candidates = body.parts.flatMap((p, partIndex) => {
    if (p.shape.kind !== 'cylinder' || p.shape.height <= 0.02) return [];
    const axis = normalize(rotate(quatFromEuler(p.rot), [0, 1, 0]));
    if (Math.abs(dot(axis, hingeAxis)) < 0.99 || Math.abs(p.shape.radius - winds) > 0.25 * winds + 0.01) return [];
    return [{ partIndex, radius: p.shape.radius, height: p.shape.height, middle: p.at, axis }];
  });
  if (!candidates.length) return null;
  // The outermost of those running most of the drum's length: rope a room draws wound on its drum (Cable reel's), not
  // the drum under it, which would hide the turns; never a flange, which is short.
  const longest = Math.max(...candidates.map((c) => c.height));
  const best = candidates.filter((c) => c.height >= 0.6 * longest).reduce((outer, c) => (c.radius > outer.radius ? c : outer));
  // Where the cable leaves the drum: of its points, the one nearest the drum's axis.
  const toBody = (at: Vec3) => rotate(unturn, sub(at, body.at));
  const { middle, axis } = best;
  const offAxis = (at: Vec3) => {
    const offset = sub(toBody(at), middle);
    const across = sub(offset, scale(axis, dot(offset, axis)));
    return Math.hypot(...across);
  };
  const leavesIndex = cable.points.reduce((nearest, p, index) => (offAxis(p.at) < offAxis(cable.points[nearest].at) ? index : nearest), 0);
  const leaves = toBody(cable.points[leavesIndex].at);
  return { joint, body, hingeAxis, leaves, leavesIndex, ...best };
}

/**
 * Where a cable is drawn leaving its drum (see the top): in the room, and in the drum's own frame, out from its axis
 * (where its turns are to end): with `path` the cable's points as drawn, and `group` the drum's body as drawn. Null where it
 * is drawn where it is tied: tied at neither end on the drum, tied off the drum's rim (on its axis, say), or running to
 * a next point within the rim.
 */
function drawnLeaving({ on, drum, group, path }: {
  on: Drum;
  drum: CableDef['drums'][number];
  group: THREE.Object3D;
  path: THREE.Vector3[];
}): { at: THREE.Vector3; across: THREE.Vector3 } | null {
  const last = path.length - 1;
  if (on.leavesIndex !== 0 && on.leavesIndex !== last) return null;
  // In the drum's own frame, from its middle.
  const middle = new THREE.Vector3(...on.middle), axis = new THREE.Vector3(...on.axis);
  const unturn = group.quaternion.clone().invert();
  const inDrum = (point: THREE.Vector3) => point.clone().sub(group.position).applyQuaternion(unturn).sub(middle);
  const tied = inDrum(path[on.leavesIndex]);
  const next = inDrum(path[on.leavesIndex === 0 ? 1 : last - 1]);
  const along = tied.dot(axis);
  const tiedAcross = tied.clone().addScaledVector(axis, -along);
  const rim = tiedAcross.length(), winds = Math.abs(drum.radius);
  if (Math.abs(rim - winds) > 0.25 * winds + 0.01) return null;
  const nextAcross = next.clone().addScaledVector(axis, -next.dot(axis));
  const reach = nextAcross.length();
  if (reach <= rim * 1.001) return null;
  // Of the two points on the rim where the line from the next point meets it square, the one whose rim runs away from
  // the next point as the drum winds in (its hinge turning forward, for a drum of positive radius).
  const toward = nextAcross.divideScalar(reach), aside = new THREE.Vector3().crossVectors(axis, toward);
  const side = Math.sign(dot(on.hingeAxis, on.axis)) * Math.sign(drum.radius);
  const angle = Math.acos(rim / reach);
  const leavingAcross = toward.clone().multiplyScalar(rim * Math.cos(angle)).addScaledVector(aside, side * rim * Math.sin(angle));
  const at = leavingAcross.clone().addScaledVector(axis, along).add(middle).applyQuaternion(group.quaternion).add(group.position);
  return { at, across: leavingAcross };
}

/**
 * The wound turns of every cable on every drum it winds on, each a tube along all the turns it could ever have, drawn
 * up to as many as are on now: built once, and each frame only how much of it is drawn changes.
 */
export function buildDrumCoils({ desc, groups, material, widthOf }: {
  desc: RoomDesc;
  groups: Map<string, THREE.Group>;
  material: THREE.Material;
  widthOf: (cable: CableDef) => number;
}): DrumCoilsView | null {
  const wound = desc.cables.flatMap((cable) => cable.drums.flatMap((drum) => {
    const on = drumOf({ desc, cable, drum });
    return on ? [{ cable, drum, on }] : [];
  }));
  if (!wound.length) return null;

  const coils = wound.map((entry) => {
    const { cable, drum, on } = entry;
    const ropeRadius = ROPE_RADIUS * widthOf(cable), pitch = 2 * ropeRadius;
    const square = normalize(cross(on.axis, Math.abs(on.axis[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));
    const square2 = cross(on.axis, square);
    // Its share of the drum's length, with any other cable it winds.
    const sharing = wound.filter((other) => other.on.body.id === on.body.id && other.on.partIndex === on.partIndex);
    const share = sharing.indexOf(entry);
    const from = -on.height / 2 + (on.height * share) / sharing.length + ropeRadius;
    const to = -on.height / 2 + (on.height * (share + 1)) / sharing.length - ropeRadius;
    // What winds it on: its own hinge, and any hinge of the cable's that the drum rides on, as a drum on a shaft that a
    // crank turns (Portcullis bucket's, which turns on the crank's shaft as well). How much they have wound in, with
    // their angles radians from where the room built them, and the least and most they can.
    const riding = new Set<string>();
    for (let carrier: string | null = on.body.id; carrier !== null && riding.size < desc.joints.length;) {
      const hinge = desc.joints.find((j) => j.b === carrier && j.kind === 'hinge');
      if (!hinge) break;
      riding.add(hinge.id);
      carrier = hinge.a;
    }
    const winders = cable.drums.filter((d) => riding.has(d.joint)).map((d) => {
      const hinge = desc.joints.find((j) => j.id === d.joint)!;
      const travel = hinge.stops?.length && !hinge.wrap ? [Math.min(...hinge.stops), Math.max(...hinge.stops)] : hinge.limits ?? null;
      return { joint: d.joint, radius: d.radius, travel };
    });
    const firstRadius = on.radius + ropeRadius, turn = 2 * Math.PI * firstRadius;
    const least = winders.reduce((sum, w) => sum + (w.travel ? Math.min(w.radius * w.travel[0], w.radius * w.travel[1]) : -UNBOUNDED_TURNS * turn), 0);
    const most = winders.reduce((sum, w) => sum + (w.travel ? Math.max(w.radius * w.travel[0], w.radius * w.travel[1]) : cable.length), 0);
    const woundNow = (sim: Sim) => winders.reduce((sum, w) => sum + w.radius * sim.jointPosition(w.joint), 0);
    // A drum turning one way about its axis as it winds in lays its turns the other way round, seen from the drum, so
    // the turn being laid stays where the cable leaves.
    const laying = -(Math.sign(dot(on.hingeAxis, on.axis)) * Math.sign(drum.radius) || 1);
    // Its turns from the end nearest where the cable leaves, a piece at a time: the angle round, how far along the
    // axis, how far out from it, and the length of cable up to each.
    const leavesOffset = sub(on.leaves, on.middle);
    const leavesAlong = dot(leavesOffset, on.axis);
    const leavesAcross = sub(leavesOffset, scale(on.axis, leavesAlong));
    let along = THREE.MathUtils.clamp(leavesAlong, from, to), way = along > (from + to) / 2 ? -1 : 1, layer = 0, round = 0, length = 0;
    const laid = [{ round, along, out: firstRadius }];
    const lengths = [0];
    for (let piece = 0; length < turn + (most - least) && piece < MOST_TURNS * PIECES_A_TURN; piece++) {
      along += (way * pitch) / PIECES_A_TURN;
      if (along > to || along < from) {
        along = THREE.MathUtils.clamp(along, from, to);
        way = -way;
        layer++;
      }
      const out = firstRadius + layer * pitch;
      round += (laying * 2 * Math.PI) / PIECES_A_TURN;
      length += Math.hypot((out * 2 * Math.PI) / PIECES_A_TURN, pitch / PIECES_A_TURN);
      laid.push({ round, along, out });
      lengths.push(length);
    }
    // Turned so that the turn being laid as the room starts ends where the cable leaves.
    const startLength = THREE.MathUtils.clamp(turn - least, 0, length);
    const startPiece = Math.max(0, lengths.findIndex((l) => l >= startLength));
    const turnBy = Math.atan2(dot(leavesAcross, square2), dot(leavesAcross, square)) - laid[startPiece].round;
    const points = laid.map(({ round: r, along: a, out }) => new THREE.Vector3(...on.middle)
      .addScaledVector(new THREE.Vector3(...on.axis), a)
      .addScaledVector(new THREE.Vector3(...square), Math.cos(r + turnBy) * out)
      .addScaledVector(new THREE.Vector3(...square2), Math.sin(r + turnBy) * out));
    const pieces = points.length - 1;
    const curve = new Wound({ points, lengths });
    const geometry = new THREE.TubeGeometry(curve, pieces, ropeRadius, SIDES, false);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.raycast = () => {};
    groups.get(on.body.id)!.add(mesh);
    return { cable, drum, on, mesh, curve, least, turn, length, pieces, geometry, woundNow, drawn: -1, leaving: null as THREE.Vector3 | null };
  });

  return {
    leave({ cable, path }: { cable: string; path: THREE.Vector3[] }): number {
      // Each drum's from the path as the cable is tied, before any end is moved; an end two drums wind (a drum riding
      // on a crank's shaft, both winding) moved for the first.
      const leavings = coils.filter((coil) => coil.cable.id === cable).map((coil) => ({
        coil, leaving: drawnLeaving({ on: coil.on, drum: coil.drum, group: groups.get(coil.on.body.id)!, path }),
      }));
      const moved = new Set<number>();
      let longer = 0;
      for (const { coil, leaving } of leavings) {
        coil.leaving = leaving?.across ?? null;
        const end = coil.on.leavesIndex;
        if (!leaving || moved.has(end)) continue;
        moved.add(end);
        const next = path[end === 0 ? 1 : end - 1];
        longer += leaving.at.distanceTo(next) - path[end].distanceTo(next);
        path[end].copy(leaving.at);
      }
      return longer;
    },
    update(sim: Sim): void {
      for (const coil of coils) {
        const on = THREE.MathUtils.clamp(coil.turn + coil.woundNow(sim) - coil.least, 0, coil.length);
        const drawnPieces = Math.round((on / coil.length) * coil.pieces), drawn = drawnPieces * SIDES * 6;
        if (drawn !== coil.drawn) {
          coil.geometry.setDrawRange(0, drawn);
          coil.drawn = drawn;
        }
        // Turned round the drum's axis, about its middle, so that the turn being laid ends where the cable is drawn
        // leaving. Laid at the drawn drum's radius, a little more than the one it winds at, and wider again on each
        // layer, its end would otherwise wander round the drum as it winds. The tube is drawn in pieces of equal length
        // along it, so its end is that share of the way along.
        if (!coil.leaving) continue;
        const middle = new THREE.Vector3(...coil.on.middle), axis = new THREE.Vector3(...coil.on.axis);
        const end = coil.curve.getPoint(drawnPieces / coil.pieces).sub(middle);
        const endAcross = end.addScaledVector(axis, -end.dot(axis));
        const turnBy = Math.atan2(new THREE.Vector3().crossVectors(endAcross, coil.leaving).dot(axis), endAcross.dot(coil.leaving));
        coil.mesh.quaternion.setFromAxisAngle(axis, turnBy);
        coil.mesh.position.copy(middle).sub(middle.applyQuaternion(coil.mesh.quaternion));
      }
    },
  };
}
