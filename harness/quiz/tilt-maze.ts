//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tilt maze's quiz: a ball in a walled maze on a square table hung in a gimbal, a grip at each edge that tips that edge
// down a stop a click, one way at a time and only from level, and a cup in the middle whose walled lane is entered only
// through a one-way pink flap. A tipped ball rolls until a wall stops it, so a route is a list of tilts. The versions
// are three mazes, each with its own walls, cup mouth, flap and starting corner, so what a first tilt does to the ball
// follows the version; which grips swing the outer frame, and that the table tips one way at a time, do not.

import { quatConj, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

// The table as the room builds it: five cells of 0.3 m inside the rim, 0.75 m from the middle to the rim's inner face
// and 0.8 m to its outer, walls 4 cm thick on the lines between cells, a ball of 4 cm radius; the outer frame's left bar
// 0.955 m left of the gimbal's middle, its ends 0.93 m before and behind it.
const HALF = 0.75, EDGE = 0.8, BALL = 0.04, WALL = 0.04, FRAME_BAR = 0.955, FRAME_END = 0.93;
const CELL_LINES = [-0.45, -0.15, 0.15, 0.45];

type Edge = 'near' | 'far' | 'left' | 'right';
/** Each edge's way from the table's middle, in the table's own frame: the player faces -z, so the near edge is +z and
 * the right +x. */
const TOWARD: Record<Edge, Vec3> = { near: [0, 0, 1], far: [0, 0, -1], left: [-1, 0, 0], right: [1, 0, 0] };

/** Where the ball lies on the table, in the table's own frame, so that the table's tilt does not count as the ball
 * moving: a tilt of 4 degrees lifts or drops a ball near the rim 5 cm with the table, without its rolling at all. */
const ballOnTable = ({ sim }: { sim: Sim }): Vec3 =>
  rotate(quatConj(sim.rotation('table')), sub(sim.position('ball'), sim.position('table')));

/** How far an edge of the table stands below its middle, in metres: 5.6 cm at one stop, less than nothing raised. */
const dipOf = ({ sim, edge }: { sim: Sim; edge: Edge }): number => {
  const [x, , z] = TOWARD[edge];
  return -rotate(sim.rotation('table'), [x * EDGE, 0, z * EDGE])[1];
};

/** Whether the outer frame's left bar, the long bar outside the table's left rim, stands off level: either end of it
 * 3 cm or more above or below where it started. */
const barMoved = ({ sim }: { sim: Sim }): boolean =>
  [-FRAME_END, FRAME_END].some((z) => Math.abs(rotate(sim.rotation('frame'), [-FRAME_BAR, 0, z])[1]) >= SEEN.metres);

/** A fresh room as first found, with these steps played on it. */
function playedFresh({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): Sim {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps });
  return fresh;
}

/** bar-grips' witness, worked `times` stops: a click on the right edge's grip, then one on the far edge's. The handle's
 * way, +1, tips each edge down. */
const barClicks = ({ times }: { times: 1 | -1 }): SolutionStep[] => [{ click: 'right edge', times }, { click: 'far edge', times }];

/**
 * Which of bar-grips' options the room says, with barClicks worked `times` stops played on `sim`: whether the bar stands
 * off level after the right edge's click (played again on a fresh room, the frame the player saw before the second) and
 * after both; -1 where a click did not tip the table, or opposite grips work different hinges.
 */
function barOption({ sim, times }: { sim: Sim; times: 1 | -1 }): number {
  const afterRight = playedFresh({ sim, steps: barClicks({ times }).slice(0, 1) });
  if (Math.abs(dipOf({ sim: afterRight, edge: 'right' })) < SEEN.metres || Math.abs(dipOf({ sim, edge: 'far' })) < SEEN.metres) return -1;
  // Each pair of opposite grips works one hinge, so what one does to the bar its opposite does too.
  const hingeOf = (name: string) => sim.desc.handles.find((handle) => handle.name === name)?.joint;
  if (hingeOf('near edge') !== hingeOf('far edge') || hingeOf('left edge') !== hingeOf('right edge')) return -1;
  const nearAndFar = barMoved({ sim }), sides = barMoved({ sim: afterRight });
  if (nearAndFar) return sides ? 2 : 0;
  return sides ? 1 : 3;
}

/** The hue of a colour like '#6fa8d0', in degrees, or -1 for a grey. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread < 0.15) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

// What the ball does as a grip is pushed down one stop, from where it starts, asked in the same words of all four grips, so
// that no question marks one outcome and none is left out to say where the ball lies. No first tilt reaches the flap in
// any version (the room's header: the flap is most of the way round each maze), but a player who has not looked cannot
// know that.
const BALL_OPTIONS = [
  'It stays just where it was',
  'It rolls until the rim at that edge stops it',
  'It rolls until a wall inside the rim stops it',
  'It rolls until the pink flap stops it',
];
/**
 * Which of BALL_OPTIONS a click on an edge's grip left: the ball moved on the table less than SEEN; or else resting
 * against the flap (its centre within 10 cm of the flap's middle across the table: 6 to 9 cm pressed on it, 12 beside
 * it), the rim at that edge (its centre within 2 cm of a ball's width from the rim's face), or a wall on a line between
 * cells (its centre half a wall and a ball short of the line, within 3 cm); -1 for a ball come to rest on the open
 * floor, which a tipped ball never does, and where the edge did not go down, the way the questions name.
 */
function ballOption({ sim, edge }: { sim: Sim; edge: Edge }): number {
  if (dipOf({ sim, edge }) < SEEN.metres) return -1;
  const before = ballOnTable({ sim: atStart({ sim: new Sim(sim.desc) }) }), after = ballOnTable({ sim });
  if (Math.hypot(after[0] - before[0], after[2] - before[2]) < SEEN.metres) return 0;
  const ball = sim.position('ball'), flap = sim.position('flap');
  if (Math.hypot(ball[0] - flap[0], ball[2] - flap[2]) < 0.1) return 3;
  const [x, , z] = TOWARD[edge];
  const along = after[0] * x + after[2] * z;
  if (along >= HALF - BALL - 0.02) return 1;
  return CELL_LINES.some((line) => Math.abs(along + WALL / 2 + BALL - line) < 0.03) ? 2 : -1;
}

export default defineQuiz({
  room: 'tilt-maze',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // No distractor says the ball starts in a corner, which would tell the ball questions that it lies against two rims.
      options: [
        'Roll the ball into the square in the middle of the table',
        'Roll the ball under the pink flap into the lane behind it',
        'Roll the ball to the far right corner of the table',
        'Roll the ball round the rim and back to where it started',
      ],
      answer: 0,
      witness: 'The solve: the ball tipped round the maze, through the flap into the lane, back against the flap and into the cup, the sunken square in the middle painted green, where the balloons fall. The goal is "Roll the ball into the cup in the middle of the table."',
    },
    {
      // The ball's colour, not its corner: a corner question says the ball lies against two rims, and the other
      // questions' words (which grips they ask about) would hint which.
      id: 'ball-colour',
      kind: 'perception',
      text: 'What colour is the ball on the table?',
      options: ['Blue', 'Red', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: a blue ball (#6fa8d0, accent 3 of the sunroom palette) in a corner of the table, against the rim.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colour = sim.desc.bodies.find((body) => body.id === 'ball')?.parts[0]?.color;
          if (colour === undefined) return -1;
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          if (hue < 0) return -1;
          if (hue >= 190 && hue < 260) return 0;
          if (hue >= 340 || hue < 15) return 1;
          if (hue >= 40 && hue < 70) return 2;
          return hue >= 90 && hue < 160 ? 3 : -1;
        },
      },
    },
    {
      // The outer frame is named by where it lies, not as a frame round the table, which would say there is a gimbal.
      // Asked of the grips together: asked of the near grip alone, a bar by the near edge sinking with that edge would
      // say that it dips, and asked of a side grip alone, a bar taken to stand on the floor would stay. A bar taken to
      // be fixed, or to be part of the table, picks a wrong option. Asked of the frame's left bar, not its near bar: of
      // the bar between you and the table, the reasoning that a bar on the near side rises and falls as the table tips
      // toward or away would be right; of a bar at the left side the same reasoning says the left and right grips, and
      // only which way the unseen frame swings, on posts it does not name, says otherwise.
      id: 'bar-grips',
      kind: 'wiring',
      text: 'Which grips, clicked once, move the long bar outside the table\'s left rim?',
      options: [
        'Only the grips at the near and far edges',
        'Only the grips at the left and right edges',
        'All four of the grips, at every edge',
        'None of the grips, at any edge',
      ],
      answer: 0,
      witness: 'A click on the right edge\'s grip, then one on the far edge\'s, either way (two actions; pushed down, v0\'s first two route moves; the read plays them the other way too, each edge pulled up, on a fresh room, and finds the same): the long orange bar outside the table\'s left rim, beyond the left edge\'s grip, is the outer frame\'s left bar. The right grip\'s click tips the table inside the frame, its left rim rising beside the bar, and the bar stays still; the far grip\'s brings the table level, then the frame swings on its posts at the left and right, tipping the table away from the player (toward the player, pulled up), and the bar tips with it on its post, its far end sinking and its near end rising 6.5 cm (the other way round, pulled up). The near edge\'s grip works the frame\'s hinge as the far edge\'s does, and the left edge\'s the table\'s as the right edge\'s does. In every version.',
      check: {
        witness: barClicks({ times: 1 }),
        // The witness's way on the room it was played on, and the other way on a fresh one: the answer only if they agree.
        read: ({ sim }) => {
          const pushedDown = barOption({ sim, times: 1 });
          const pulledUp = barOption({ sim: playedFresh({ sim, steps: barClicks({ times: -1 }) }), times: -1 });
          return pushedDown === pulledUp ? pushedDown : -1;
        },
      },
    },
    {
      id: 'near-grip-once',
      kind: 'intervention',
      text: 'If you push the grip at the table\'s near edge down one stop, what does the ball do?',
      options: BALL_OPTIONS,
      answer: [0, 2, 0],
      witness: 'The near edge\'s grip pushed down one stop (one action, v1\'s first route move; times +1, which the read confirms by finding that edge 5.6 cm down after it) tips the table toward the player. In v0 and v2 the ball starts in a near corner against the rim and stays; in v1 it rolls 50 cm from the far left corner into the next cell toward the player, to the long wall across the left half of the maze.',
      check: { witness: [{ click: 'near edge', times: 1 }], read: ({ sim }) => ballOption({ sim, edge: 'near' }) },
    },
    {
      id: 'right-grip-once',
      kind: 'intervention',
      text: 'If you push the grip at the table\'s right edge down one stop, what does the ball do?',
      options: BALL_OPTIONS,
      answer: [1, 2, 0],
      witness: 'The right edge\'s grip pushed down one stop (one action, v0\'s first route move; times +1, which the read confirms by finding that edge 5.6 cm down after it) tips the table to the right. In v0 the ball runs from the near left corner along the open near row to the right rim; in v1 it rolls 20 cm across its corner cell to the short wall beside it; in v2 it starts against the right rim and stays.',
      check: { witness: [{ click: 'right edge', times: 1 }], read: ({ sim }) => ballOption({ sim, edge: 'right' }) },
    },
    {
      id: 'far-grip-once',
      kind: 'intervention',
      text: 'If you push the grip at the table\'s far edge down one stop, what does the ball do?',
      options: BALL_OPTIONS,
      answer: [2, 0, 2],
      witness: 'The far edge\'s grip pushed down one stop (one action, v2\'s first route move; times +1, which the read confirms by finding that edge 5.6 cm down after it) tips the table away from the player. In v0 the ball rolls 50 cm from the near left corner into the next cell up the left side, to the long wall across it; in v1 it starts against the far rim and stays; in v2 it rolls 80 cm from the near right corner two cells up the right side, to the long wall across it.',
      check: { witness: [{ click: 'far edge', times: 1 }], read: ({ sim }) => ballOption({ sim, edge: 'far' }) },
    },
    {
      // Asked so that every grip is asked about: with one left out, its absence says the ball lies against that rim.
      id: 'left-grip-once',
      kind: 'intervention',
      text: 'If you push the grip at the table\'s left edge down one stop, what does the ball do?',
      options: BALL_OPTIONS,
      answer: [0, 0, 2],
      witness: 'The left edge\'s grip pushed down one stop (one action, v2\'s second route move; times +1, which the read confirms by finding that edge 5.6 cm down after it) tips the table to the left. In v0 and v1 the ball starts in a left corner against the left rim and stays; in v2 it rolls 50 cm from the near right corner along the near row into the next cell, to the short wall across it.',
      check: { witness: [{ click: 'left edge', times: 1 }], read: ({ sim }) => ballOption({ sim, edge: 'left' }) },
    },
    {
      // One premise, not two clicks. Three options keep to one tilt at a time, so that a guess that the table tips one
      // way at a time, the last grip clicked setting the tilt, picks out neither the click that takes over in one
      // click nor the one that takes two; asked of two clicks, the end that guess gives, the table tipped by the near
      // edge's grip alone, is right.
      id: 'two-grips',
      kind: 'hidden',
      text: 'While one grip has the table tipped, what does a click pushing another grip down do?',
      options: [
        'It tips the table that grip\'s way too, keeping the first tilt',
        'It brings the table level, then tips it that grip\'s way',
        'It brings the table level; a second click tips it that way',
        'It does nothing until the first grip brings the table level',
      ],
      answer: 1,
      witness: 'The right edge\'s grip pushed down one stop, then the near edge\'s (two actions; times +1 each, which the read confirms by finding the near edge 5.6 cm down after them): a peg under the near edge runs in a cross-shaped slot, so the second click brings the table level from the right tilt and in the same click tips the near edge down, and the table ends tipped toward the player only, in every version. The opposite edge\'s grip does the same, through level to its own edge down in one click.',
      check: {
        witness: [{ click: 'right edge', times: 1 }, { click: 'near edge', times: 1 }],
        read: ({ sim }) => {
          // The near edge down, the way the question names, or not tipped that way at all (an edge gone up says the
          // witness worked it the other way); the right edge tipped either way, down or up.
          const nearDip = dipOf({ sim, edge: 'near' });
          if (nearDip <= -SEEN.metres) return -1;
          const near = nearDip >= SEEN.metres;
          const right = Math.abs(dipOf({ sim, edge: 'right' })) >= SEEN.metres;
          if (near && right) return 0;
          if (near) return 1;
          return right ? 3 : 2;
        },
      },
    },
  ],
});
