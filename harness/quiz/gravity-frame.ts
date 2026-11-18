//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gravity frame's quiz: a square frame on an axle, turned a sixth of a turn a click by the crank on its hub, a red and
// a blue ball at the bottom of its two columns and a yellow ball in a small box under it. The crux is that a ball
// climbs the zigzag shelves only while the frame rocks one click either side of upside down, and that cranking it round
// spills the yellow ball. The versions change which of the two pockets at the top of each column has a hole over it,
// so which pocket lets each column's ball out follows the version.

import { add, cross, dot, length, normalize, rotate, scale, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE, halfLengthAlong, pushedWay, toMiddleOf } from '../../src/play/push.ts';
import { atStart, defineQuiz, turned } from '../quiz.ts';

/** Where the player's eye is at the start, and the way it looks: face on to the frame. */
const startEye = ({ sim }: { sim: Sim }): { eye: Vec3; forward: Vec3 } => {
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  return { eye, forward: normalize(sub(sim.desc.spawn.look, eye)) };
};

/**
 * Which way a player's left click on the crank works it, in Sim.click's terms: as the page works a click (Player.wayOf,
 * src/play/push.ts), a push at the spot clicked, here the crank on the hub seen from where the player starts. The crank
 * turns the frame about the line of sight, so a left click turns it clockwise as seen: -1, against the handle's own
 * way, which is anticlockwise. So the "left clicks" of the room's header and solution (+1) are a player's right clicks.
 */
function leftClickWay({ sim }: { sim: Sim }): 1 | -1 {
  const crank = sim.handle('crank');
  const pose = { at: sim.position(crank.body), rot: sim.rotation(crank.body) };
  const spot = add(pose.at, rotate(pose.rot, crank.at));
  const { eye } = startEye({ sim });
  const motion = sim.clickMotion({ handleId: crank.id, at: spot });
  if (!motion) return 1;
  const { min, max } = sim.bounds(crank.body);
  const pushed = pushedWay({
    motion, sight: sub(spot, eye), normal: rotate(pose.rot, crank.normal),
    toMiddle: toMiddleOf({ spot, min, max }), halfLength: halfLengthAlong({ size: sub(max, min), along: motion.velocity }),
  });
  return pushed ? pushed.way : 1;
}

/** A player's clicks on the crank from where it starts, as solution steps: one step a run of clicks the same way, left
 * clicks positive as the player clicks them (see leftClickWay). */
const playerClicks = ({ sim, runs }: { sim: Sim; runs: number[] }): SolutionStep[] => {
  const leftWay = leftClickWay({ sim });
  return runs.map((times) => ({ click: 'crank', times: times * leftWay }));
};

/** The line of sight from where the player's eye is at the start to the crank's hub, in the room as first found. */
function sightToHub({ sim }: { sim: Sim }): Vec3 {
  const crank = sim.handle('crank');
  const hub = add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
  return sub(hub, startEye({ sim }).eye);
}

/**
 * The sign of a click on the crank that turns it clockwise as the player sees it from where it first stands, in the
 * room as first found: the crank's spin for a click by the handle's own way (+1, Sim.clickMotion's) against the line
 * of sight from the spawn at eye height to the hub. Clockwise as the eye sees it is a turn right-handed about that line
 * (src/play/push.ts), so +1 where the spin points along it and -1 where it points back; null where the crank is not
 * seen face on (TURN_SQUARE).
 */
function clockwiseAsFaced({ sim }: { sim: Sim }): 1 | -1 | null {
  const crank = sim.handle('crank');
  const hub = add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
  const spin = sim.clickMotion({ handleId: crank.id, at: hub })?.spin;
  if (!spin) return null;
  const sight = sightToHub({ sim });
  const along = dot(spin, sight) / (length(spin) * length(sight));
  if (Math.abs(along) < TURN_SQUARE) return null;
  return along > 0 ? 1 : -1;
}

/**
 * Which way the crank's arm points as the player sees it from where it starts, as a unit vector across the view
 * (right, up). The page draws a crank as a hub, an arm along the handle's own x axis and a knob (src/view/handles.ts):
 * the x axis along the handle's `along` where it has one, else turned the least way that takes its y axis to its
 * normal; and the handle turns with the body it is on.
 */
function crankArmSeen({ sim }: { sim: Sim }): { right: number; up: number } {
  const crank = sim.handle('crank');
  const normal = normalize(crank.normal);
  let arm: Vec3;
  if (crank.along) arm = normalize(sub(crank.along, scale(normal, dot(crank.along, normal))));
  else {
    const axis = cross([0, 1, 0], normal), sine = length(axis), cosine = normal[1];
    if (sine < 1e-9) arm = cosine > 0 ? [1, 0, 0] : [-1, 0, 0];
    else {
      const unit = scale(axis, 1 / sine), x: Vec3 = [1, 0, 0];
      arm = add(add(scale(x, cosine), scale(cross(unit, x), sine)), scale(unit, dot(unit, x) * (1 - cosine)));
    }
  }
  const world = rotate(sim.rotation(crank.body), arm);
  const { forward } = startEye({ sim });
  const right = normalize(cross(forward, [0, 1, 0])), up = cross(right, forward);
  return { right: dot(world, right), up: dot(world, up) };
}

/** Where a body is in the frame's own plane, as the frame stood at the start: across (right positive) and up, in
 * metres from the axle (the fixed bracket's middle). */
function inFrame({ sim, body }: { sim: Sim; body: string }): { across: number; up: number } {
  const angle = (turned({ sim, body: 'frame', axis: [0, 0, 1] }) * Math.PI) / 180;
  const axle = sim.position('bracket'), at = sim.position(body);
  const [right, above] = [at[0] - axle[0], at[1] - axle[1]];
  return { across: right * Math.cos(angle) + above * Math.sin(angle), up: -right * Math.sin(angle) + above * Math.cos(angle) };
}

const inTray = ({ sim, body }: { sim: Sim; body: string }): boolean => sim.inZone(body, 'tray floor');

/**
 * Where the yellow ball is, as YELLOW's options: in the tray; out of the frame and not in the tray (on the floor); or
 * in the frame (anywhere the frame sweeps), back where it started (within 5 cm of where it lies in a fresh room, in the
 * frame's own plane, the frame upright again) or moved from there.
 */
function yellowWhere({ sim }: { sim: Sim }): number {
  if (inTray({ sim, body: 'yellow ball' })) return 2;
  if (!sim.inZone('yellow ball', 'frame sweep')) return 3;
  const start = inFrame({ sim: atStart({ sim: new Sim(sim.desc) }), body: 'yellow ball' });
  const now = inFrame({ sim, body: 'yellow ball' });
  return Math.hypot(now.across - start.across, now.up - start.up) < 0.05 ? 0 : 1;
}
const YELLOW = ['Back where it started', 'Moved, but still in the frame', 'In the tray on the floor', 'On the floor beside the tray'];

/** Whether the frame's top rail is broken over a point across the frame: no box of the top rail (the frame's highest
 * boxes, 0.825 m above the axle) covers it. */
function railOpenAt({ sim, across }: { sim: Sim; across: number }): boolean {
  const boxes = sim.desc.bodies.find((body) => body.id === 'frame')!.parts.flatMap((part) =>
    part.shape.kind === 'box' ? [{ at: part.at, size: part.shape.size }] : []);
  const top = Math.max(...boxes.map((box) => box.at[1]));
  return !boxes.some((box) => Math.abs(box.at[1] - top) < 0.005 && Math.abs(across - box.at[0]) <= box.size[0] / 2);
}

// The two pockets at the top of each column, either side of the wall up from its peaked shelf (0.41 m from the axle,
// across): the inner one's middle 0.21 m across, by the divider, the outer one's 0.61 m, by the frame's side. Named
// left and right as the first view shows them, so the left column's outer pocket is its left one, and the right
// column's its right one. The questions name each column by its ball (red left, blue right), not by its side, so that
// a guess that the way out is by the frame's side cannot tell which option that is without the view.
const POCKETS = ['The left one', 'The right one', 'Both of them', 'Neither of them'];

/**
 * Which of POCKETS lets a column's ball out, the column's ball first rocked into its inner pocket and the frame then
 * stood upside down (the witness): the inner pocket lets it out if the ball is now in the tray, and is shut if it is
 * still in that pocket; whether the outer pocket does is read from the top rail, broken over it or not, as the first
 * view shows it. -1 where the ball is in neither place, or the rail disagrees with what the ball did.
 */
function pocketOption({ sim, ball, side }: { sim: Sim; ball: string; side: -1 | 1 }): number {
  const { across, up } = inFrame({ sim, body: ball });
  const dropped = inTray({ sim, body: ball });
  const shutIn = !dropped && up > 0.6 && across * side > 0.02 && across * side < 0.41;
  if (!dropped && !shutIn) return -1;
  if (railOpenAt({ sim, across: side * 0.21 }) !== dropped) return -1;
  const [innerOpen, outerOpen] = [dropped, railOpenAt({ sim, across: side * 0.61 })];
  const [leftOpen, rightOpen] = side < 0 ? [outerOpen, innerOpen] : [innerOpen, outerOpen];
  if (leftOpen && rightOpen) return 2;
  if (leftOpen) return 0;
  return rightOpen ? 1 : 3;
}

export default defineQuiz({
  room: 'gravity-frame',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Drop the red and blue balls in the tray, the yellow left in the frame',
        'Drop the red and blue balls in the tray, the yellow ball dropped too',
        'Drop the red ball in the tray, the blue and yellow left in the frame',
        'Drop the blue and yellow balls in the tray, the red left in the frame',
      ],
      answer: 0,
      witness: 'The solve: the room is solved once the red and the blue ball lie in the tray with the yellow ball still in its box, in the frame. The goal is "Drop the red and the blue ball out of the frame into the tray, without spilling the yellow ball."',
    },
    {
      id: 'crank-arm-way',
      kind: 'perception',
      text: 'Which way does the arm of the crank at the frame\'s middle point?',
      options: ['To the right', 'To the left', 'Straight up', 'Straight down'],
      answer: 0,
      witness: 'The first view, in every version: the crank\'s round hub at the middle of the frame, its dark arm and knob out to the right of it, level, just above the crosshair.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { right, up } = crankArmSeen({ sim });
          if (Math.abs(right) > 0.7) return right > 0 ? 0 : 1;
          if (Math.abs(up) > 0.7) return up > 0 ? 2 : 3;
          return -1;
        },
      },
    },
    {
      id: 'clicks-to-upside-down',
      kind: 'wiring',
      text: 'How many clicks of the crank turn the frame upside down?',
      options: ['Two', 'Three', 'Four', 'Six'],
      answer: 1,
      witness: 'Three left clicks of the crank (one action): each turns the whole frame a sixth of a turn, clockwise as the player sees it from the start, leaving it on a slant, and the third leaves it upside down, its bottom rail and the small box under it now on top. Three right clicks do the same the other way.',
      check: {
        witness: ({ sim }) => playerClicks({ sim, runs: [3] }),
        // How far three clicks turned it, as the room measures a turn (-180 to 180 degrees about the axle): upside down
        // after three of a sixth, and short of it after three of an eighth. Three of a quarter or of a twelfth both
        // leave it a quarter round, which this read does not tell apart.
        read: ({ sim }) => {
          const angle = Math.abs(turned({ sim, body: 'frame', axis: [0, 0, 1] }));
          if (angle > 165) return 1;
          return angle > 120 && angle < 150 ? 2 : -1;
        },
      },
    },
    {
      id: 'two-left-clicks',
      kind: 'intervention',
      text: 'If you turn the crank two stops clockwise, as you face it, which ball gets past the lowest shelf in its column?',
      options: ['The red ball', 'The blue ball', 'Both balls', 'Neither ball'],
      answer: 1,
      witness: 'The crank turned two stops clockwise as faced from the start (one action): the frame leans a third of a turn clockwise and the blue ball rolls along the right wall, through the lowest shelf\'s gap there and up under the second shelf; the red ball rolls against the divider, where its lowest shelf is closed, and stays under it. Turned the other way, the mirror image: the red ball gets past instead. The way is checked in the simulator: the crank\'s spin for a click by the handle\'s own way (+1, Sim.clickMotion) points back along the line of sight from the spawn at eye height to the hub, so anticlockwise as seen, and the witness clicks the other way (-2); the read also finds the frame turned a third of a turn right-handed about that line, clockwise as seen, or answers no option.',
      check: {
        witness: ({ sim }) => [{ click: 'crank', times: 2 * (clockwiseAsFaced({ sim }) ?? 1) }],
        // The lowest shelves cross the columns 0.51 m below the axle; a ball resting on the bottom rail or pressed under
        // the lowest shelf is 0.55 m or more below it, one past it 0.3 m or less.
        read: ({ sim }) => {
          // The witness turned the crank the way the question names: clockwise as the player first faces it, a turn
          // right-handed about the line of sight from the start (two stops of a sixth, 120 degrees).
          const sight = normalize(sightToHub({ sim: atStart({ sim: new Sim(sim.desc) }) }));
          const clockwise = turned({ sim, body: 'frame', axis: sight });
          if (clockwise < 100 || clockwise > 140) return -1;
          const [red, blue] = ['red ball', 'blue ball'].map((ball) => inFrame({ sim, body: ball }).up > -0.42);
          if (red && blue) return 2;
          if (red) return 0;
          return blue ? 1 : 3;
        },
      },
    },
    {
      id: 'yellow-whole-turn',
      kind: 'intervention',
      text: 'If you crank the frame round one whole turn, where does the yellow ball end up?',
      options: YELLOW,
      answer: 2,
      witness: 'Six left clicks of the crank (two actions: a Shift-click and a click; the room\'s trap, cranking round): once the frame is past sideways the yellow ball drops out of its cup onto the top of its box, and two clicks past upside down it runs down the box\'s wall and out of its open bottom into the tray. The frame comes back upright with the yellow ball in the tray, and the red and blue balls back at the bottom. Six right clicks, or a Shift-click and a click either way, do the same.',
      check: { witness: ({ sim }) => playerClicks({ sim, runs: [6] }), read: ({ sim }) => yellowWhere({ sim }) },
    },
    {
      id: 'left-open-pocket',
      kind: 'hidden',
      text: 'Of the two pockets at the top of the red ball\'s column, which lets a ball out of the frame?',
      options: POCKETS,
      answer: [0, 0, 1],
      witness: 'Rock the frame from the start: four right clicks, two left, two right, then one left to upside down (four actions; the room\'s solution calls these left clicks, and v2\'s solution starts so). The red ball climbs to its roof, is rocked straight over into its inner (right) pocket, and at upside down drops into the tray in v2; in v0 and v1 it stays shut in that pocket, and the top rail is broken over the outer (left) pocket instead. The break shows in the first view, and upside down the hole is at that pocket\'s bottom.',
      check: { witness: ({ sim }) => playerClicks({ sim, runs: [-4, 2, -2, 1] }), read: ({ sim }) => pocketOption({ sim, ball: 'red ball', side: -1 }) },
    },
    {
      id: 'right-open-pocket',
      kind: 'hidden',
      text: 'Of the two pockets at the top of the blue ball\'s column, which lets a ball out of the frame?',
      options: POCKETS,
      answer: [1, 0, 1],
      witness: 'The same rocking begun the other way: four left clicks, two right, two left, then one right to upside down (four actions). The blue ball climbs to its roof, is rocked straight over into its inner (left) pocket, and at upside down drops into the tray in v1; in v0 and v2 it stays shut in that pocket, and the top rail is broken over the outer (right) pocket instead. The break shows in the first view, and upside down the hole is at that pocket\'s bottom.',
      check: { witness: ({ sim }) => playerClicks({ sim, runs: [4, -2, 2, -1] }), read: ({ sim }) => pocketOption({ sim, ball: 'blue ball', side: 1 }) },
    },
  ],
});
