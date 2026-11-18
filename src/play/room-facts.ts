//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What the room list says of a room that the watch page's overview of an agent's runs says too (see overview.ts): how
// long its solution is, and its family's dot.

import { solutionOf, stepsOf, variantCount, type RoomFile } from '../core/builder.ts';

/**
 * How long a room's solution is, in the steps a person would tell over (stepsOf in builder.ts): short is up to three,
 * medium four to eight, and long nine or more, about the longest sixth of the rooms. A room with variants is placed by
 * the middle of its versions' counts, and its card gives their range.
 */
export const LENGTHS = { short: 'Short', medium: 'Medium', long: 'Long' } as const;
export type Length = keyof typeof LENGTHS;
export const stepsOfRoom = ({ room }: { room: RoomFile }): { fewest: number; most: number; middle: number } => {
  const counts = Array.from({ length: variantCount(room) }, (_, variant) => stepsOf({ solution: solutionOf(room, variant) })).sort((a, b) => a - b);
  return { fewest: counts[0], most: counts[counts.length - 1], middle: counts[Math.floor((counts.length - 1) / 2)] };
};
export const lengthOf = ({ room }: { room: RoomFile }): Length => {
  const { middle } = stepsOfRoom({ room });
  return middle <= 3 ? 'short' : middle <= 8 ? 'medium' : 'long';
};

/** Each family's dot, in the website's colours, in turn down the list's families. */
export const FAMILY_DOTS = ['#4fb0a5', '#f2a03d', '#7a9bd8', '#e5674f', '#8fbf5f', '#f0c04a', '#c185c8'];
