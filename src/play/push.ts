//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Which way a click works a part: as if the hand pushed the part at the spot clicked (a left click) or pulled it there
// (a right click). One fixed way for each button would be a convention nothing on the part shows (which way Cable
// reel's crank turns, or which way Shunting yard's blocks slide), and no arrow or word may go on a part to show it. On
// the tilt tables, too, a click on an edge tips that edge down. So, for a left click, the first of these that says
// which way:
//
// - Toward or away: a spot that moves toward the eye or away from it, as the part goes one way or the other, is pushed
//   away: the top of a crank seen from its side, a lever's end seen from above, a block sliding along the line of sight.
// - From the side: a spot that moves across the line of sight goes the way a push from its side of the part would send
//   it, toward its middle: the left end of a block sliding left and right pushes it right, and its right end left.
// - Into the face: failing both, the face clicked is pushed into.
// - Clockwise: a part turning about the line of sight (a wheel or a crank seen face on), which none of those three can
//   say, turns clockwise as the eye sees it.
// - Failing all four, the handle's way.
//
// A right click always works a part the other way from a left click on the same spot.

import { dot, length, scale, sub, type Vec3 } from '../core/math.ts';

/** How far from square to the line of sight a spot's motion must be for a click to push it away or pull it near (cos). */
export const SIGHT_SQUARE = 0.35;
/**
 * How far from the part's middle, along the way the spot moves, a spot must be clicked for a click to push it from that
 * side: a share of the part's half length that way, and at least SIDE_LEAST.
 */
export const SIDE_SHARE = 0.25, SIDE_LEAST = 0.01;
/** How far from square to the face clicked a spot's motion must be for a click to push into the face (cos). */
export const FACE_SQUARE = 0.5;
/** How near the line of sight a hinge's axis must lie for a click to turn it clockwise as seen (cos). */
export const TURN_SQUARE = 0.6;

/** Which of the rules decided a push (see pushedWay). */
export type PushRule = 'sight' | 'side' | 'face' | 'turn';

/**
 * The way a left click at a spot on a part works it, as a push there (see the header): 1, the way the spot moves for a
 * click by the handle's way (`motion`, from Sim.clickMotion: the spot's velocity, and a hinge's axis that way, `spin`),
 * or -1, the other; with the rule that decided it and how plainly (`margin`, how far past its threshold it was, from 0);
 * or null, where none of the rules does and the handle's way stands. `sight` is the line of sight to the spot, `normal`
 * the face clicked, outward (null for a part found near the crosshair rather than on it, whose face is not known),
 * `toMiddle` from the spot to the middle of the part, and `halfLength` how far the part reaches from its middle along
 * the way the spot moves.
 */
export function pushedWay({ motion, sight, normal, toMiddle, halfLength }: {
  motion: { velocity: Vec3; spin: Vec3 | null } | null; sight: Vec3; normal: Vec3 | null; toMiddle: Vec3; halfLength: number;
}): { way: 1 | -1; rule: PushRule; margin: number } | null {
  if (!motion) return null;
  const sightLength = length(sight) || 1;
  const speed = length(motion.velocity);
  if (speed > 1e-9) {
    const along = scale(motion.velocity, 1 / speed);
    const toward = dot(along, sight) / sightLength;
    if (Math.abs(toward) >= SIGHT_SQUARE) return { way: toward > 0 ? 1 : -1, rule: 'sight', margin: Math.abs(toward) - SIGHT_SQUARE };
    const side = dot(toMiddle, along), least = Math.max(SIDE_LEAST, SIDE_SHARE * halfLength);
    if (Math.abs(side) >= least) return { way: side > 0 ? 1 : -1, rule: 'side', margin: Math.abs(side) / least - 1 };
    if (normal) {
      const into = -dot(along, normal) / (length(normal) || 1);
      if (Math.abs(into) >= FACE_SQUARE) return { way: into > 0 ? 1 : -1, rule: 'face', margin: Math.abs(into) - FACE_SQUARE };
    }
  }
  // Clockwise as the eye sees it, looking along the line of sight, is a turn about that line, right-handed.
  if (motion.spin) {
    const along = dot(motion.spin, sight) / ((length(motion.spin) || 1) * sightLength);
    if (Math.abs(along) >= TURN_SQUARE) return { way: along > 0 ? 1 : -1, rule: 'turn', margin: Math.abs(along) - TURN_SQUARE };
  }
  return null;
}

/** How far a box reaches from its middle along a direction: half its extent projected onto it. */
export function halfLengthAlong({ size, along }: { size: Vec3; along: Vec3 }): number {
  const unit = scale(along, 1 / (length(along) || 1));
  return 0.5 * (Math.abs(unit[0]) * size[0] + Math.abs(unit[1]) * size[1] + Math.abs(unit[2]) * size[2]);
}

/** From a spot to a box's middle. */
export const toMiddleOf = ({ spot, min, max }: { spot: Vec3; min: Vec3; max: Vec3 }): Vec3 =>
  sub([(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], spot);
