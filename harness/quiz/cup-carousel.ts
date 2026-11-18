//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cup carousel's quiz: ten tin cups hang in pairs from bars under five red arms over a round counter, a ball in sight
// under one, a crank at the counter's front right, and a handle at its front edge that slides a plate out from under the
// front cup, so the ball, if there, drops down a chute to the tray, and locks the crank till the reset. The crux is
// following the ball's cup: the first click lets the cups down for good, and every two clicks each cup goes a place round
// and changes ends of its bar. The versions change where the ball starts, so where two clicks take it follows the version.

import type { Vec3 } from '../../src/core/math.ts';
import { add, dot, length, rotate, sub } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { PartDef } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { SEEN, atStart, defineQuiz, tryPlay, turned, visiblyMoved } from '../quiz.ts';

const BARS = ['bar 1', 'bar 2', 'bar 3', 'bar 4', 'bar 5'];
const UP: Vec3 = [0, 1, 0];

/** Whether a part is one of the drawn tin cups: a cylinder 7 cm in radius and 12 cm tall (the knob, the rim and the
 * shaft are smaller, the planet gear is a gear). */
const isCup = ({ part }: { part: PartDef }): boolean =>
  part.shape.kind === 'cylinder' && Math.abs(part.shape.radius - 0.07) < 0.005 && Math.abs(part.shape.height - 0.12) < 0.01;

/** Every tin cup's middle where it stands now, in the room, with the bar it hangs from. */
function cupMiddles({ sim }: { sim: Sim }): { bar: string; at: Vec3 }[] {
  return sim.desc.bodies.filter((body) => BARS.includes(body.id)).flatMap((body) => {
    const barAt = sim.position(body.id), barTurn = sim.rotation(body.id);
    return body.parts.filter((part) => isCup({ part })).map((part) => ({ bar: body.id, at: add(barAt, rotate(barTurn, part.at)) }));
  });
}

/** How far the ball stands, over the counter, from the middle of the nearest cup (metres): within a few centimetres it
 * is under that cup, the cup's hidden walls keeping it within 1.1 cm of its middle. */
function ballFromNearestCup({ sim }: { sim: Sim }): number {
  const ball = sim.position('ball');
  return Math.min(...cupMiddles({ sim }).map(({ at }) => Math.hypot(at[0] - ball[0], at[2] - ball[2])));
}

/** How far a point stands in front of (+, nearer the player) or behind (-) the post, along the player's first line of
 * sight from the spawn. */
function inFrontOfPost({ sim, at }: { sim: Sim; at: Vec3 }): number {
  const { at: [spawnX, spawnZ], look } = sim.desc.spawn;
  const facing = [look[0] - spawnX, look[2] - spawnZ], facingLength = Math.hypot(facing[0], facing[1]);
  const fromPost = sub(at, sim.position('post'));
  return -(fromPost[0] * facing[0] + fromPost[2] * facing[1]) / facingLength;
}

/**
 * Whether a click on the crank by the handle's way (+1) turns it anticlockwise as the player sees it from where it first
 * stands, in the room as first found: its spin then (Sim.clickMotion's) points back along the line of sight from the
 * spawn at eye height to the crank, near enough along it for the crank to be seen face on (TURN_SQUARE,
 * src/play/push.ts). Anticlockwise as the eye sees it is a turn right-handed about the line from the crank to the eye.
 */
function crankAnticlockwiseAsFaced({ sim }: { sim: Sim }): boolean {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const crank = fresh.handle('crank');
  const hub = fresh.position(crank.body);
  const spin = fresh.clickMotion({ handleId: crank.id, at: hub })?.spin;
  if (!spin) return false;
  const eye: Vec3 = [fresh.desc.spawn.at[0], EYE, fresh.desc.spawn.at[1]];
  const sight = sub(hub, eye);
  return -dot(spin, sight) / (length(spin) * length(sight)) >= TURN_SQUARE;
}

// Where the ball is after a witness: whether it still lies on the counter (its middle 87 cm up there, lower once it has
// dropped through), whether under a cup (within 4 cm of a cup's middle), and how far out from the post. The cups near
// the post stand 35 cm out, those near the edge 69 cm, and a bar lying across its arm holds both its cups 55 cm out.
const ON_COUNTER_ABOVE = 0.85;
const UNDER_CUP_WITHIN = 0.04;

export default defineQuiz({
  room: 'cup-carousel',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two goals that take the ball off the counter and two that place it under a cup, so that a handle at the front
      // edge, which the other questions name, points no more to the tray than to the floor.
      options: [
        'Get the ball into the tray',
        'Get the ball onto the floor',
        'Get the ball under the dented cup',
        'Get the ball under the front cup',
      ],
      answer: 0,
      witness: 'The solve: the crank clicked 16, 14 or 18 times (by the version) brings the ball\'s cup over the plate, the handle at the counter\'s front edge slides the plate out, and the ball drops down the chute into the tray. The goal is "Get the ball into the tray." (The tray stands on a post a third of a metre up, so the ball never reaches the floor.)',
    },
    {
      id: 'cup-count',
      kind: 'perception',
      text: 'How many tin cups hang over the counter?',
      options: ['Five', 'Six', 'Eight', 'Ten'],
      answer: 3,
      witness: 'The first view, in every version: five red arms, each with a bar under it and a tin cup at either end of the bar, ten in all, five near the post and five near the counter\'s edge.',
      check: {
        witness: [],
        read: ({ sim }) => ({ 5: 0, 6: 1, 8: 2, 10: 3 } as Record<number, number>)[cupMiddles({ sim }).length] ?? -1,
      },
    },
    {
      id: 'front-handle',
      kind: 'wiring',
      text: 'What does a click on the dark red handle at the counter\'s front edge do?',
      options: [
        'It slides out a plate from under the front cup',
        'It lifts the front cup and its bar up off the counter',
        'It tips the front of the counter down toward you',
        'It swings the front cup\'s bar out over the edge',
      ],
      answer: 0,
      witness: 'Click the handle (one action): the plate let into the counter slides 13 cm out toward the player, over the chute, and leaves a hole under the front cup (the outer cup of the bar at the front); nothing falls, since the ball is elsewhere, and nothing else moves: the counter is fixed, the cups stay raised, the arms and bars still. (The bolt it drops into the crank\'s wheel, under the counter, shows when the crank is clicked: see crank-after-handle.)',
      check: {
        witness: [{ click: 'trap', times: 1 }],
        read: ({ sim, motion }) => {
          if (visiblyMoved({ motion, body: 'counter' })) return 2;
          if (BARS.some((bar) => motion.get(bar)!.degrees >= SEEN.degrees)) return 3;
          if (visiblyMoved({ motion, body: 'table' })) return -1;
          // A bar lifted: higher than it was built (raised, as the player first finds it).
          const lifted = sim.desc.bodies.filter((body) => BARS.includes(body.id)).some((body) => sim.position(body.id)[1] - body.at[1] >= SEEN.metres);
          if (lifted) return 1;
          if (motion.get('trap')!.metres < SEEN.metres) return -1;
          // The hole the plate leaves: the slot in the counter, from the plate's inner end as built to its inner end now.
          const plate = sim.desc.bodies.find((body) => body.id === 'trap')!;
          const plateHalfLength = (plate.parts[0].shape as { size: Vec3 }).size[2] / 2;
          const holeFrom = plate.at[2] - plateHalfLength, holeTo = sim.position('trap')[2] - plateHalfLength;
          // The front cup: of all the cups, the one nearest the counter's front edge.
          const frontCup = cupMiddles({ sim }).reduce((frontmost, cup) => (cup.at[2] > frontmost.at[2] ? cup : frontmost));
          const overHole = Math.abs(frontCup.at[0]) < 0.03 && frontCup.at[2] > holeFrom && frontCup.at[2] < holeTo;
          return overHole ? 0 : -1;
        },
      },
    },
    {
      id: 'crank-after-handle',
      kind: 'hidden',
      text: 'After you click the dark red handle at the counter\'s front edge, when does a click on the crank turn it?',
      // An interlock's habit points to the handle clicked back, puzzles' one-try habit to the reset: neither is a cue.
      options: [
        'Straight away, the next time it is clicked',
        'Not until the handle has been clicked back',
        'Not until the room has been reset',
      ],
      answer: 2,
      witness: 'Four actions: the handle slides the plate out and drops a bolt into a slot of the crank\'s iron wheel; a click on the crank then turns neither it nor the arms (the cups sink 2.6 cm on the crank\'s play in the slot, of the 9 cm they stand raised, and the ball stays in sight); a right-click on the handle slides the plate back in, and the crank clicked again still turns nothing, since the bolt stays down until the reset.',
      check: {
        witness: [{ click: 'trap', times: 1 }, { click: 'crank', times: 1 }],
        // A click the room refuses is a part that will not move, which the player's screen says.
        tolerant: true,
        read: ({ sim, refused }) => {
          const plate = sim.desc.bodies.find((body) => body.id === 'trap')!;
          const plateOut = () => sim.position('trap')[2] - plate.at[2];
          if (refused.includes(0) || plateOut() < 0.1) return -1;
          // A click of the crank turns the arms a tenth of a turn, 36 degrees.
          const armsTurned = () => Math.abs(turned({ sim, body: 'table', axis: UP }));
          if (armsTurned() >= 18) return 0;
          if (armsTurned() >= SEEN.degrees) return -1;
          // Then the handle clicked back, the plate in flush with the counter, and the crank clicked again.
          const after = tryPlay({ sim, steps: [{ click: 'trap', times: -1 }, { click: 'crank', times: 1 }] });
          if (after.refused.includes(0) || plateOut() >= SEEN.metres) return -1;
          if (armsTurned() >= 18) return 1;
          return armsTurned() < SEEN.degrees ? 2 : -1;
        },
      },
    },
    {
      id: 'click-and-back',
      kind: 'hidden',
      text: 'If you turn the crank one stop anticlockwise, as you face it, then one stop back, where do the cups end up?',
      // Relative to the first view, so that a reader who does not know the cups start raised cannot take the undo for
      // the right one: the undo is its own option, and lower and higher pair off.
      options: [
        'Back where they were at first, at the same height',
        'Back where they were at first, but lower down',
        'Back where they were at first, but higher up',
        'One step round, where the first click left them',
      ],
      answer: 1,
      witness: 'Two actions: the crank turned a stop anticlockwise as faced from the start lets the cups 9 cm down onto the counter over the ball and turns the arms a tenth of a turn; turned a stop back, it turns them back where they started, but the collar\'s slide lets it only down (a ratchet), so the cups stay down and the ball stays hidden. The way is checked in the simulator: the crank\'s spin for the first click, the handle\'s own way (+1, Sim.clickMotion), points back along the line of sight from the spawn at eye height to the crank, face on, so anticlockwise as seen; the other way is refused at the start, the crank at its first stop.',
      check: {
        witness: [{ click: 'crank', times: 1 }, { click: 'crank', times: -1 }],
        read: ({ sim }) => {
          // The witness's first click is the way the question names: anticlockwise as the player first faces the crank.
          if (!crankAnticlockwiseAsFaced({ sim })) return -1;
          // A click turns the arms a tenth of a turn, 36 degrees, the front going right.
          const armsTurned = turned({ sim, body: 'table', axis: UP });
          if (armsTurned >= 18 && armsTurned < 54) return 3;
          if (Math.abs(armsTurned) >= SEEN.degrees) return -1;
          // The collar carries the arms, the bars and the cups: 9 cm down from where it was built (raised) when they
          // come down onto the counter.
          const collar = sim.desc.bodies.find((body) => body.id === 'collar')!;
          const rose = sim.position('collar')[1] - collar.at[1];
          if (rose <= -0.06) return 1;
          if (rose >= SEEN.metres) return 2;
          return Math.abs(rose) < SEEN.metres ? 0 : -1;
        },
      },
    },
    {
      id: 'two-clicks-ring',
      kind: 'intervention',
      text: 'If you click the crank twice, where is the ball then?',
      options: [
        'Under a cup near the post',
        'Under a cup near the counter\'s edge',
        'Under a cup halfway between the post and the edge',
        'Out on the counter, under none of the cups',
      ],
      answer: [0, 1, 1],
      witness: 'Click the crank twice (one action) and follow the ball\'s cup: the arms turn a fifth and every bar a half turn, so the ball\'s cup stands in the next place round with its bar\'s ends changed. The ball starts under a cup near the edge in v0, so ends near the post; near the post in v1 and v2, so ends near the edge.',
      check: {
        witness: [{ click: 'crank', times: 2 }],
        read: ({ sim }) => {
          const ball = sim.position('ball');
          if (ball[1] < ON_COUNTER_ABOVE) return -1;
          if (ballFromNearestCup({ sim }) > UNDER_CUP_WITHIN) return 3;
          const post = sim.position('post');
          const outFromPost = Math.hypot(ball[0] - post[0], ball[2] - post[2]);
          if (outFromPost < 0.45) return 0;
          return outFromPost > 0.62 ? 1 : 2;
        },
      },
    },
    {
      id: 'two-clicks-side',
      kind: 'intervention',
      text: 'If you click the crank twice, is the ball then in front of the post or behind it, as you first face the counter?',
      // Front and back, not left and right, so that a habit of which way a carousel turns does not pick the answer.
      options: ['In front of the post, nearer you', 'Behind the post, further from you', 'Level with the post, to its left or right'],
      answer: [1, 0, 1],
      witness: 'Click the crank twice (one action) and follow the ball\'s cup: a left click turns the arms so the front of the carousel goes right and the back goes left, a fifth for two clicks. v0\'s ball, at the back right, comes to the back left (24 cm behind the post); v1\'s, at the back left, comes round to the front left (33 cm in front); v2\'s, on the right, goes round to the back right (63 cm behind).',
      check: {
        witness: [{ click: 'crank', times: 2 }],
        read: ({ sim }) => {
          if (sim.position('ball')[1] < ON_COUNTER_ABOVE || ballFromNearestCup({ sim }) > UNDER_CUP_WITHIN) return -1;
          const inFront = inFrontOfPost({ sim, at: sim.position('ball') });
          if (inFront > 0.1) return 0;
          return inFront < -0.1 ? 1 : 2;
        },
      },
    },
  ],
});
