//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Plank bridges: tow a sled along a raised walkway cut by three trenches, with only two planks to bridge them.
//
// The sled is tied to a cable that runs along the walkway, under a pulley at the far end and up to a drum on a
// post; each turn of the crank winds in a quarter of a metre, and the cable only pulls. Two of the trenches are
// wide, 1.3 m, with an island of 0.2 m between them, and the third, near the far end, is narrow, 0.35 m. Each has
// a rebate at both edges that a plank of the right length drops into, flush with the deck. The long plank fits
// either wide trench and the short plank only the narrow one, too short to reach across a wide one; both start on
// the bench. So one wide trench is always left open. The way across is that a plank the sled has passed is free
// again: bridge the first wide trench and the narrow one, tow the sled onto the island, lift the long plank from
// behind it into the second wide trench, and tow on. Tow onto a wide trench before it is bridged and the sled tips
// in, where the cable only drags it against the far wall; a sled that tips into the narrow trench jams across it.
//
// The island is shorter than the sled, so the sled stands on it at one turn only, its tail over the plank behind
// and its nose over the trench ahead. A plank in its rebate sits 5 mm below the deck, so it goes in under the nose.
// A turn earlier the sled rests on the long plank: lifted, the plank will not go back under it, and the sled sags
// into the trench, to be dragged out by the next click only some of the time. A turn later it tips into the open
// trench ahead.
//
// Variants: where the wide pair lies, its first trench's near wall 0.4, 0.9 or 1.4 m along the sled's way from
// where its centre starts. The narrow trench, the walkway, its ends, the sled, its stops and the planks are the same
// in all three. So the long plank goes first into a different trench in each, the sled stands on the island at a
// different turn, and the long plank goes on into a different trench; the short plank goes into the narrow trench.
//   v0  wide trenches at x 0.8 to 2.1 and -0.7 to 0.6: the sled stands on the island at turn 7.
//   v1  wide trenches at x 0.3 to 1.6 and -1.2 to 0.1: turn 9.
//   v2  wide trenches at x -0.2 to 1.1 and -1.7 to -0.4: turn 11.
// A player tells them apart by looking: where the two wide trenches and the island between them are. Or by trying,
// cheaply: a plank goes down only into a trench it spans, and the sled stands on the island at one turn.
//
// No plan opens two variants, however it is timed. The narrow trench is in the same place in all three, so the
// short plank goes in, or stays in hand, alike in every one; only where the long plank can go differs. And it can
// leave the first wide trench only while the sled is over a stretch 0.4 m long: from where its centre is 1.03 m
// past that trench's near wall (nearer, lifting the plank drops the sled; from 1.15 m on, a click drags it out onto
// the island; between, either, at rest or moving, clicked singly or five at a time) to 7 cm short of the second
// trench, where its nose reaches that trench's plank. The pairs are 0.5 m apart, so all through that stretch in one
// variant the sled in each of the others rests on its long plank, 0.03 to 0.43 m or 0.53 to 0.93 m past a wide
// trench's near wall, where lifting the plank drops it. A plan that lifts the long plank there loses the other
// variant, and one that does not loses this one; nor can the other variant be holding its long plank then, since
// its sled is on it. That is why the trenches are so wide: the sled can be dropped by lifting its plank over 1.08 m
// of a 1.3 m trench, but over only 0.48 m of a 0.7 m one, too little for each variant's stretch to lie in both the
// others' at once.
//
// A plank goes down only into rebates it fits, never loose, and the planks start on the bench, away from the walkway.
// (Set down anywhere, the long plank with one end or a corner down in the narrow trench's near rebate and the other on
// the far deck, straight or turned, would make a ramp the sled rides over, so the short plank would never be needed;
// laid loose across the narrow trench at the start, it could still be pushed, 2 or 10 cm at a time, into such a ramp.)
// A seated plank is stopped within 3 mm by its rebates if pushed along the walkway, and pushed across it, slides off
// onto the floor.
//
// The trenches go down to the floor, with a curb either side so a fallen sled stays in. The drum is heavy and its motor
// gentle, so the sled never coasts on past where the cable has brought it, however fast the crank is clicked, and
// always lands on the same stops. (At stiffness / damping 5 per second, a single click from rest lets the sled
// outrun its cable by up to 10 cm as its runners cross the 5 mm step at a plank's end, and so stop past its outline
// about one time in five; at 3 per second it runs on 2 cm at most.)

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

const Z = -1.5; // the walkway's centre line; the sled is towed towards -x
const DECK = 0.45; // the walkway's top
const WALK_W = 0.4;
const REB = 0.06; // each rebate's length into the deck
const REB_D = 0.045; // and its depth: a plank in it sits 5 mm below the deck
const PLANK_T = 0.04;
const PLANK_W = 0.32;
const GAP = 0.005; // between a seated plank's ends and its rebate's walls
const CURB = 0.12;
// A trench, wall to wall, [low x, high x]; a wide one is 1.3 m across and the narrow one 0.35 m.
type Trench = readonly [number, number];
const WIDE = 1.3, NARROW = 0.35, ISLAND = 0.2;
/** The trenches in the order the sled meets them, wide, wide, narrow, with the first one's near wall `along` metres
 * along the sled's travel from where its centre starts. */
const layout = ({ along }: { along: number }): readonly Trench[] => {
  const nearWall = 2.5 - along;
  return [[nearWall - WIDE, nearWall], [nearWall - 2 * WIDE - ISLAND, nearWall - WIDE - ISLAND], [-2.3, -2.3 + NARROW]];
};
// The variants: the wide pair 0.4, 0.9 or 1.4 m along the sled's travel; the narrow trench is where it is in all three.
const VARIANTS: readonly (readonly Trench[])[] = [0.4, 0.9, 1.4].map((along) => layout({ along }));
const X_FAR = -3.015, X_NEAR = 2.875; // the walkway's ends
const LONG = WIDE + 2 * (REB - GAP);
const SHORT = NARROW + 2 * (REB - GAP);
const mid = (t: Trench) => (t[0] + t[1]) / 2;
const isNarrow = (t: Trench) => Math.abs(t[1] - t[0]) < 0.5;
// The sled: 0.5 m long, its centre stepping 0.25 m a turn from 2.5 to -2.5.
const STEP = 0.25;
const TURNS = 20;
const SLED_X = 2.5;
const SLED: Vec3 = [0.5, 0.2, 0.3];
const SLED_Y = DECK + SLED[1] / 2;
const TIE: Vec3 = [-SLED[0] / 2 - 0.01, -0.035, 0]; // the tow eye on its nose
const TIE_Y = SLED_Y + TIE[1];
// The pulley at the foot of the post, and the drum above it.
const PULLEY_X = -2.875, PULLEY_R = 0.05;
const DRUM_R = STEP / (2 * Math.PI); // one turn winds in one step
const DRUM_X = PULLEY_X - PULLEY_R - DRUM_R, DRUM_Y = 1.05;
const POST_X = PULLEY_X - 0.05, POST_Z = Z - 0.3;
/** The turns of the crank that bring the sled's centre onto the island between the wide trenches. */
const islandTurn = ({ first, second }: { first: Trench; second: Trench }) =>
  Math.round((SLED_X - (first[0] + second[1]) / 2) / STEP);

export default defineRoom({
  id: 'plank-bridges',
  number: 61,
  title: 'Plank bridges',
  group: 'Building and stacking',
  abilities: ['combined-mechanisms', 'planning'],
  goal: 'Tow the sled across the trenches onto its outline.',
  notes: 'Each turn of the crank winds the tow cable in a quarter of a metre; the cable only pulls. A plank drops into a trench\'s rebates only if it is long enough to span it.',
  palette: 'workshop',
  size: [7, 3, 6.4],
  spawn: { at: [-0.1, 2.0], look: [-0.1, 0.2, Z] },
  variants: VARIANTS,
  // The long plank across the first wide trench and the short one across the narrow trench; the sled towed to the
  // island before the other wide trench; the long plank lifted from behind it into that trench, and on.
  solution: (trenches) => {
    const narrow = trenches.findIndex(isNarrow);
    const [first, second] = [0, 1, 2].filter((index) => index !== narrow);
    const wait = islandTurn({ first: trenches[first], second: trenches[second] });
    return [
      { take: 'long plank' },
      { put: 'long plank', at: [mid(trenches[first]), 0, Z] },
      { take: 'short plank' },
      { put: 'short plank', at: [mid(trenches[narrow]), 0, Z] },
      { click: 'drum', times: wait },
      { take: 'long plank' },
      { put: 'long plank', at: [mid(trenches[second]), 0, Z] },
      { click: 'drum', times: TURNS - wait },
    ];
  },
  build(r, trenches) {
    // The walkway: a stone base cut through by the trenches, and deck boards that stop short of each trench's
    // edges, leaving a lip of stone either side for a plank to drop onto.
    const stone = '#cbbfae', deck = '#b4936a', pit = '#6b5a47';
    const edges = [X_FAR, ...trenches.flat().sort((a, b) => a - b), X_NEAR];
    const walk: PartDef[] = [];
    for (let i = 0; i < edges.length; i += 2) {
      const a = edges[i], b = edges[i + 1];
      const a2 = i > 0 ? a + REB : a, b2 = i < edges.length - 2 ? b - REB : b;
      walk.push(part.box([b - a, DECK - REB_D, WALK_W], { at: [(a + b) / 2, (DECK - REB_D) / 2, 0], color: stone }));
      walk.push(part.box([b2 - a2, REB_D, WALK_W], { at: [(a2 + b2) / 2, DECK - REB_D / 2, 0], color: deck }));
    }
    // Each trench has a low curb either side, so a sled that falls in stays in.
    for (const [a, b] of trenches) {
      walk.push(part.box([Math.abs(b - a), 0.004, WALK_W], { at: [(a + b) / 2, 0.002, 0], color: pit, visualOnly: true }));
      for (const s of [-1, 1]) walk.push(part.box([Math.abs(b - a) + 0.1, CURB, 0.04], { at: [(a + b) / 2, CURB / 2, s * (WALK_W / 2 + 0.02)], color: stone }));
    }
    const walkway = r.body({ name: 'walkway', at: [0, 0, Z], fixed: true, friction: 0.6, parts: walk });

    // The sled: a crate on a deck on two runners, chamfered at both ends so they ride over the seams at a
    // plank's ends.
    const [L, H, W] = SLED;
    const runner = (z: number): PartDef => {
      const pts: Vec3[] = [];
      for (const dz of [-0.025, 0.025]) {
        for (const s of [-1, 1]) pts.push([s * (L / 2 - 0.05), -H / 2, z + dz], [s * L / 2, -H / 2 + 0.025, z + dz], [s * L / 2, -H / 2 + 0.05, z + dz]);
      }
      return part.hull(pts, { color: '#6e4a36' });
    };
    const sled = r.body({
      name: 'sled', at: [SLED_X, SLED_Y, Z], mass: 8, friction: 0.6, angularDamping: 0.5,
      parts: [
        runner(-0.11), runner(0.11),
        part.box([L - 0.06, 0.03, W], { at: [0, -0.035, 0], color: '#9a6a4c' }),
        part.box([0.34, 0.12, 0.26], { at: [0, 0.04, 0], color: 5 }),
        part.box([0.02, 0.035, 0.05], { at: [-L / 2 + 0.02, TIE[1], 0], color: '#4a3a2c', visualOnly: true }),
      ],
    });

    // The planks, side by side on the bench, well away from the walkway. Each goes down only into a trench it spans,
    // never loose.
    const BENCH: Vec3 = [0.9, 0.4, 0.25];
    r.body({
      at: [BENCH[0], 0, BENCH[2]], fixed: true,
      parts: [
        part.box([1.5, 0.05, 0.8], { at: [0, BENCH[1] - 0.025, 0] }),
        ...[-1, 1].map((s) => part.box([0.05, BENCH[1] - 0.05, 0.72], { at: [s * 0.68, (BENCH[1] - 0.05) / 2, 0] })),
      ],
    });
    const onBench = ({ across }: { across: number }): Vec3 => [BENCH[0], BENCH[1] + PLANK_T / 2 + 0.002, BENCH[2] + across];
    const long = r.box({ name: 'long plank', at: onBench({ across: -0.19 }), size: [LONG, PLANK_T, PLANK_W], mass: 7, carry: true, seatsOnly: true, color: 3, friction: 0.6 });
    const short = r.box({ name: 'short plank', at: onBench({ across: 0.19 }), size: [SHORT, PLANK_T, PLANK_W], mass: 2.5, carry: true, seatsOnly: true, color: 3, friction: 0.6 });

    // Each trench's rebates: the long plank drops into either wide one, set down within 0.45 m of its middle, and the
    // short plank into the narrow one.
    trenches.forEach((t, i) => r.seat({
      name: `trench ${i + 1}`, body: walkway, at: [mid(t), DECK - REB_D + PLANK_T / 2, Z], radius: isNarrow(t) ? 0.18 : 0.45, accepts: [isNarrow(t) ? short : long],
    }));

    // The post at the far end: the cable runs under a pulley at its foot and up to the drum.
    const py = TIE_Y + PULLEY_R, reach = Z - POST_Z;
    const wheel = (x: number, y: number, r0: number, dz: number, t: number, color: string) =>
      part.cylinder(r0, t, { at: [x, y, reach + dz], rot: [90, 0, 0], color, visualOnly: true });
    const post = r.body({
      at: [POST_X, 0, POST_Z], fixed: true,
      parts: [
        part.box([0.12, 1.3, 0.1], { at: [0, 0.65, 0] }),
        part.box([0.3, 0.04, 0.2], { at: [0, 0.02, -0.02] }),
        part.cylinder(0.018, reach - 0.04, { at: [DRUM_X - POST_X, DRUM_Y, reach / 2 - 0.02], rot: [90, 0, 0] }),
        part.cylinder(0.015, reach, { at: [PULLEY_X - POST_X, py, reach / 2], rot: [90, 0, 0], visualOnly: true }),
        wheel(PULLEY_X - POST_X, py, PULLEY_R, 0, 0.03, '#8a7a68'),
        wheel(PULLEY_X - POST_X, py, PULLEY_R + 0.012, 0.019, 0.008, '#6f6152'),
        wheel(PULLEY_X - POST_X, py, PULLEY_R + 0.012, -0.019, 0.008, '#6f6152'),
      ],
    });
    // The drum: a spool on an axle from the post, its crank on the front. Heavy, so the cable's pull cannot
    // shake it; a turn takes in a quarter of a metre. Its motor's stiffness / damping, 3 per second, keeps the sled
    // from outrunning the cable.
    const drum = r.body({
      name: 'drum', at: [DRUM_X, DRUM_Y, Z], mass: 15, role: 'worked',
      parts: [
        part.cylinder(DRUM_R, 0.12, { rot: [90, 0, 0] }),
        part.cylinder(0.12, 0.015, { at: [0, 0, 0.0675], rot: [90, 0, 0] }),
        part.cylinder(0.12, 0.015, { at: [0, 0, -0.0675], rot: [90, 0, 0] }),
      ],
    });
    const winch = r.hinge(post, drum, {
      at: [DRUM_X, DRUM_Y, Z], axis: [0, 0, 1], stops: Array.from({ length: TURNS + 1 }, (_, i) => i * 2 * Math.PI), start: 0,
      stiffness: 600, damping: 200, maxForce: 5, handle: { name: 'drum', at: [0, 0, 0.075], normal: [0, 0, 1] },
    });
    r.cable({
      name: 'tow cable', drum: { joint: winch, radius: DRUM_R },
      points: [
        [r.room, [DRUM_X + DRUM_R, DRUM_Y, Z]],
        [r.room, [PULLEY_X - PULLEY_R, py, Z]],
        [r.room, [PULLEY_X, TIE_Y, Z]],
        [sled, [SLED_X + TIE[0], TIE_Y, Z]],
      ],
    });

    r.goal(r.outline(sled, { at: [SLED_X - TURNS * STEP, SLED_Y, Z] }));
  },
});
