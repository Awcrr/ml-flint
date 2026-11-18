//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drop-off shaft's quiz: a platform rides down a glass shaft on a cable from a crank beside it, past two pairs of
// ledges whose gaps narrow, and three bars on a table (teal 1 m, red 66 cm, purple 40 cm) must be left in the shaft where
// their outlines show. The crux is that the ledges catch the bottom-most bar too long for their gap with all that sits on
// it, so the order the bars are stacked in decides where each is left. The versions move only the short bar's outline
// (at the foot, on the middle bar's, on the long bar's), which the goal question follows; no short move tells them apart.

import type { Vec3 } from '../../src/core/math.ts';
import { add, dot, length, rotate, sub } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { SEEN, atStart, defineQuiz } from '../quiz.ts';

/** The bars by their colour in the first view: teal the longest, at the back of the table; purple the shortest, at
 * the front. */
const BAR = { teal: 'long bar', red: 'middle bar', purple: 'short bar' } as const;

/** Half a bar's thickness: a bar resting on a ledge or a deck has its middle this far over it (the beams are 6 cm). */
const BAR_HALF = 0.03;

/** A bar from the table set on the platform at the top, then the crank left-clicked ten stops of its eleven, the
 * platform's deck then a stop short of the shaft's foot, below both pairs of ledges: four actions. */
const rideDownAlone = ({ bar }: { bar: string }): SolutionStep[] => [
  { take: bar },
  { put: bar, on: 'platform' },
  { click: 'crank', times: 10 },
];

/**
 * The tops of the two pairs of ledges, in metres up: found by looking straight down inside the shaft of a fresh room as
 * first found, on the line the bars ride (the platform's), 46 cm out from its middle, where only the upper pair reaches
 * in, and 32 cm out, past the upper pair's edge, where the lower pair stands below.
 */
function ledgeTops({ desc }: { desc: RoomDesc }): { upper: number; lower: number } {
  const sim = atStart({ sim: new Sim(desc) });
  const [middleX, , rideZ] = sim.position('platform');
  const topAt = ({ out }: { out: number }): number => sim.surfaceBelow(middleX + out, rideZ, 1.0)?.[1] ?? Number.NaN;
  return { upper: topAt({ out: 0.46 }), lower: topAt({ out: 0.32 }) };
}

const STOPPED = [
  'The upper pair of ledges',
  'The lower pair of ledges',
  'Nothing: it rides on past both pairs',
  'The shaft\'s walls, above the ledges',
];
/** Which of STOPPED's options a bar ridden down alone shows: left on the upper ledges or the lower, still on the
 * platform below both, or left higher in the shaft than the upper ledges. */
function stoppedOption({ sim, bar }: { sim: Sim; bar: string }): number {
  const { upper, lower } = ledgeTops({ desc: sim.desc });
  const underside = sim.position(bar)[1] - BAR_HALF, deck = sim.position('platform')[1];
  if (Math.abs(underside - deck) < 0.015) return deck < lower - 0.03 ? 2 : -1;
  if (Math.abs(underside - upper) < 0.015) return 0;
  if (Math.abs(underside - lower) < 0.015) return 1;
  return underside > upper + 0.03 ? 3 : -1;
}

/**
 * Whether a click on the crank by the handle's way (+1, as the witnesses click it) turns its wheel clockwise as the
 * player sees it from where it first stands, in the room as first found: its spin then (Sim.clickMotion's, at the middle
 * of the wheel's face) points along the line of sight from the spawn at eye height to that spot, near enough along it
 * for the wheel to be seen face on (TURN_SQUARE, src/play/push.ts). Clockwise as the eye sees it is a turn right-handed
 * about the line from the eye to the wheel.
 */
function crankClockwiseAsFaced({ sim }: { sim: Sim }): boolean {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const crank = fresh.handle('crank');
  const face = add(fresh.position(crank.body), rotate(fresh.rotation(crank.body), crank.at));
  const spin = fresh.clickMotion({ handleId: crank.id, at: face })?.spin;
  if (!spin) return false;
  const eye: Vec3 = [fresh.desc.spawn.at[0], EYE, fresh.desc.spawn.at[1]];
  const sight = sub(face, eye);
  return dot(spin, sight) / (length(spin) * length(sight)) >= TURN_SQUARE;
}

/** Where a bar's outline is drawn, as the room gives it: the height of its middle. */
const outlineHeight = ({ sim, bar }: { sim: Sim; bar: string }): number => {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === bar);
  if (!outline) throw new Error(`no outline for ${bar}`);
  return outline.at[1];
};

export default defineQuiz({
  room: 'drop-off-shaft',
  fewerFollowVersion: 'The versions move only the short bar\'s outline (at the foot, on the middle bar\'s, on the long '
    + 'bar\'s), which the first view shows and the goal question asks, and with it the order the bars must ride in. The '
    + 'bars, ledges, crank and shutter are the same in all three, so every move of four actions or fewer (one bar set on '
    + 'the platform and cranked down ten stops, at most) does the same in each. What the order changes shows only with '
    + 'two bars stacked on the platform and cranked down, six actions at the least, and the short bar ridden alone into '
    + 'its v0 outline takes all eleven stops, five actions.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Leave each bar in its outline, the short one at the shaft\'s foot',
        'Leave each bar in its outline, the short one on the middle bar',
        'Leave each bar in its outline, the short one on the long bar',
        'Leave each bar in its outline, the short one at the shaft\'s top',
      ],
      answer: [0, 1, 2],
      witness: 'The first view shows three orange outlines of bars in the shaft: the long one on the upper ledges and the middle one on the lower in every version, the short one under the middle one\'s at the foot (v0), on it (v1) or on the long one\'s (v2). The solve: the bars stacked in that order, bottom first (short, middle, long; middle, short, long; middle, long, short), and cranked all the way down. The goal is "Leave the long, middle and short bars in the shaft, each where its outline shows."',
      check: {
        witness: [],
        read: ({ sim }) => {
          const short = outlineHeight({ sim, bar: BAR.purple }), middle = outlineHeight({ sim, bar: BAR.red }), long = outlineHeight({ sim, bar: BAR.teal });
          // A bar on another stands 8.5 cm over it (the beam and the saddle's socket); the two pairs of ledges are 30 cm
          // apart, and the foot 14 cm under the lower pair's bar, so each outline is on, under or apart from another by
          // more than the margins.
          if (short > long + 0.15) return 3;
          if (short < middle - 0.05) return 0;
          if (short > middle + 0.05 && short < middle + 0.15) return 1;
          return short > long + 0.05 && short < long + 0.15 ? 2 : -1;
        },
      },
    },
    {
      id: 'table-side',
      kind: 'perception',
      text: 'Where is the table with the bars on it, as you first face the shaft?',
      options: ['On the shaft\'s left', 'On the shaft\'s right', 'Between you and the shaft', 'Behind the shaft, by the wall'],
      answer: 0,
      witness: 'The first view, in every version: the wooden table with its three bars stands to the left of the glass shaft, the crank on its post to the right.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The player faces the room's -z, so the right is more x and nearer is more z.
          const bars = Object.values(BAR).map((bar) => sim.position(bar)), shaft = sim.position('platform');
          const tableX = bars.reduce((sum, at) => sum + at[0], 0) / bars.length, tableZ = bars.reduce((sum, at) => sum + at[2], 0) / bars.length;
          const across = tableX - shaft[0], nearer = tableZ - shaft[2];
          if (Math.abs(across) > 0.8) return across < 0 ? 0 : 1;
          return nearer > 0 ? 2 : 3;
        },
      },
    },
    {
      id: 'crank-five-clicks',
      kind: 'wiring',
      text: 'If you turn the crank five stops clockwise, as you face it, what happens to the platform and to the opening high in the shaft\'s front?',
      // The platform's way and the panel crossed, so that knowing the platform starts at the top (the bars go in high and
      // are caught going down) leaves three options, not one; and the panel told apart by what it is, which the frames
      // show (the glass's reflections over the opening, no bars). The other is a grille, named as closely as the glass
      // and as see-through, so neither the more specific words nor "you can still watch" picks the glass.
      options: [
        'The platform goes down, and a glass panel comes down over the opening',
        'The platform goes down, and a metal grille comes down over the opening',
        'The platform goes down, and nothing comes down over the opening',
        'The platform stays put, and nothing comes down over the opening',
      ],
      answer: 0,
      witness: 'The crank turned five stops clockwise as faced from the start, a Shift-click (one action): the platform goes down 42 cm from the top, where it starts against its stop (the other way, as first found, is refused), and the glass shutter that its rods held up in the opaque head above the opening (the room\'s window) comes down with it, 38 cm, onto its stops: the opening shows the glass\'s reflections, and the platform is below it. A single click already brings the shutter\'s dark bottom edge 8 cm down into the opening. The way is checked in the simulator: the wheel\'s spin for a click by the handle\'s own way (+1, the witness\'s, Sim.clickMotion at the middle of its face) points along the line of sight from the spawn at eye height to the wheel, face on (cos 0.91), so clockwise as seen. A click\'s way depends on where on the wheel it is made: from the start a click at its top turns it clockwise, at its bottom anticlockwise.',
      check: {
        witness: [{ click: 'crank', times: 5 }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (!crankClockwiseAsFaced({ sim })) return -1;
          const fell = ({ body }: { body: string }): number => sim.desc.bodies.find((built) => built.id === body)!.at[1] - sim.position(body)[1];
          const platformDrop = fell({ body: 'platform' }), shutterFall = fell({ body: 'shutter' });
          const panelStill = Math.abs(shutterFall) < SEEN.metres;
          if (refused.length || Math.abs(platformDrop) < SEEN.metres) return panelStill ? 3 : -1;
          if (platformDrop < 0) return -1;
          if (panelStill) return 2;
          // Down over most of the opening's 36 cm, and glass or not (the grille) by what most of the panel's height is
          // built of.
          if (shutterFall < 0.3) return -1;
          const shutter = sim.desc.bodies.find((built) => built.id === 'shutter')!;
          const heightOf = ({ clear }: { clear: boolean }): number => shutter.parts
            .filter((panelPart) => Boolean(panelPart.clear) === clear && panelPart.shape.kind === 'box')
            .reduce((sum, panelPart) => sum + (panelPart.shape.kind === 'box' ? panelPart.shape.size[1] : 0), 0);
          return heightOf({ clear: true }) > heightOf({ clear: false }) ? 0 : 1;
        },
      },
    },
    {
      id: 'teal-bar-stopped',
      kind: 'hidden',
      text: 'What stops the teal bar when the platform carries it through the shaft with no other bar?',
      options: STOPPED,
      answer: 0,
      witness: 'Take the teal bar, set it on the platform, and left-click the crank ten times, two Shift-clicks (four actions): six stops down its ends come onto the upper ledges, whose gap (80 cm) is shorter than it (1 m), and the platform goes on down without it.',
      check: { witness: rideDownAlone({ bar: BAR.teal }), read: ({ sim }) => stoppedOption({ sim, bar: BAR.teal }) },
    },
    {
      id: 'red-bar-stopped',
      kind: 'hidden',
      text: 'What stops the red bar when the platform carries it through the shaft with no other bar?',
      options: STOPPED,
      answer: 1,
      witness: 'Take the red bar, set it on the platform, and left-click the crank ten times (four actions): it passes between the upper ledges (80 cm apart, the bar 66 cm), and ten stops down its ends come onto the lower ledges (50 cm apart); the platform goes on down without it.',
      check: { witness: rideDownAlone({ bar: BAR.red }), read: ({ sim }) => stoppedOption({ sim, bar: BAR.red }) },
    },
    {
      id: 'purple-bar-stopped',
      kind: 'hidden',
      text: 'What stops the purple bar when the platform carries it through the shaft with no other bar?',
      options: STOPPED,
      answer: 2,
      witness: 'Take the purple bar, set it on the platform, and left-click the crank ten times (four actions): at 40 cm it passes between both pairs of ledges and rides on down on the platform, a stop short of the foot after ten clicks, at the foot after eleven. In v1 and v2 its outline is up on another bar\'s, which it passes on the way.',
      check: { witness: rideDownAlone({ bar: BAR.purple }), read: ({ sim }) => stoppedOption({ sim, bar: BAR.purple }) },
    },
  ],
});
