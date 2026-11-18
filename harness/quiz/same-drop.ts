//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two ramps, two cups' quiz: a ball behind a cranked flap on a short steep ramp and one on a long shallow ramp, there on
// a blue frame that steps along it, a cup past each lip, the right one in a tray sloping to its front corner by the tall
// end board. The crux: a ball leaves its lip as fast as its height makes it, whatever the slope, so the right ball lands
// only from the notch level with the left. The versions change the left ball's height and the frame's start (below that
// notch in v0, above in v1 and v2): where the right ball comes down, and how far to set it.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

/** The height of one board of the boarding behind the ramps, as the room builds it: one notch of the frame, one board. */
function boardHeight({ desc }: { desc: RoomDesc }): number {
  const shape = desc.bodies.find((body) => body.id === 'boarding')?.parts[0]?.shape;
  if (shape?.kind !== 'box') throw new Error('no boarding');
  return shape.size[1];
}

/** A ball's radius, as the room builds it. */
function radiusOf({ desc, ball }: { desc: RoomDesc; ball: string }): number {
  const shape = desc.bodies.find((body) => body.id === ball)?.parts[0]?.shape;
  if (shape?.kind !== 'ball') throw new Error(`no ball ${ball}`);
  return shape.radius;
}

/** How many notches the frame must step, up the ramp positive, to bring the right ball level with the left one, by the
 * boards: the room's own solution, read from where the balls rest as first found. */
function stepsToLevel({ sim }: { sim: Sim }): number {
  return Math.round((sim.position('left ball')[1] - sim.position('right ball')[1]) / boardHeight({ desc: sim.desc }));
}

/** The frame stepped level with the left ball, as the solution does (none where it already is). */
const levelSteps = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const steps = stepsToLevel({ sim });
  return steps ? [{ click: 'carriage', times: steps }] : [];
};

/**
 * Where a ball let go as first found comes down, along the room's x (the player's right): its centre's x when it has
 * fallen to a ball's height above its cup's rim, watched step by step on a fresh room, since a witness played through to
 * rest keeps only where the ball ends, and a ball that misses the cup in the tray rolls to the tray's corner whichever
 * way it missed. Null where it never falls so far within 6 s.
 */
function comesDownAt({ desc, crank, ball, cup }: { desc: RoomDesc; crank: string; ball: string; cup: string }): number | null {
  const sim = atStart({ sim: new Sim(desc) });
  const rimHeight = sim.bounds(cup).max[1] + radiusOf({ desc, ball });
  if (!sim.click(sim.handle(crank).id, 1, 1).ok) throw new Error(`the ${crank} refused its click`);
  const clickedAt = sim.time;
  while (sim.time - clickedAt < 6) {
    sim.step();
    const at = sim.position(ball);
    if (at[1] < rimHeight) return at[0];
  }
  return null;
}

const COMES_DOWN = ['Short of the cup in the tray', 'Into the cup in the tray', 'Past the cup in the tray'];
/** Which of COMES_DOWN's options a ball let go as first found gave: in its cup at rest, or else where it came down
 * against the cup's near and far walls, at least SEEN beyond them (the cups stand past each lip, to the player's
 * right). */
function comesDownOption({ sim, crank, ball, cup }: { sim: Sim; crank: string; ball: string; cup: string }): number {
  if (sim.inZone(ball, `${cup} inside`)) return 1;
  const cameDown = comesDownAt({ desc: sim.desc, crank, ball, cup });
  if (cameDown === null) return -1;
  const walls = sim.bounds(cup);
  if (cameDown < walls.min[0] - SEEN.metres) return 0;
  return cameDown > walls.max[0] + SEEN.metres ? 2 : -1;
}

// How much higher or lower than it first rests the right ball must be set, in boards, by option.
const BOARDS = ['Three boards higher', 'Seven boards higher', 'Three boards lower', 'Seven boards lower', 'No boards higher or lower'];
const BOARDS_OPTION = new Map([[3, 0], [7, 1], [-3, 2], [-7, 3], [0, 4]]);

export default defineQuiz({
  room: 'same-drop',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option lands both balls, so that "a room of two balls wants both landed" picks none out, and the cups are
      // named as they stand (no other question says "its cup"), so that no words pair a ball with its cup.
      options: [
        'Land each ball in the cup past its ramp',
        'Land each ball in the cup past the other ramp',
        'Land both balls in the cup in the tray',
        'Land both balls in the cup on the floor',
      ],
      answer: 0,
      witness: 'The solve: the left ball let go lands in the cup on the floor, the frame stepped level with it and the right ball let go lands in the cup in the tray, and balloons fall. The goal is "Land each ball in the cup past its ramp."',
      check: {
        witness: ({ sim }) => [{ click: 'left flap', times: 1 }, ...levelSteps({ sim }), { click: 'right flap', times: 1 }],
        read: ({ sim }) => (goalHolds({ sim }) && sim.inZone('left ball', 'left cup inside') && sim.inZone('right ball', 'right cup inside') ? 0 : -1),
      },
    },
    {
      id: 'ramps-slope',
      kind: 'perception',
      text: 'Which way do the two ramps slope down, as you first face them?',
      options: ['Both down to the right', 'Both down to the left', 'Down towards each other', 'Down away from each other'],
      answer: 0,
      witness: 'The first view, in every version: both ramps stand high on the left and fall to their lips on the right, a cup past each.',
      // The player faces the room's -z, so the right is more x; each ramp falls from its ball towards its cup.
      check: {
        witness: [],
        read: ({ sim }) => {
          const fallsLeft = ({ ball, cup }: { ball: string; cup: string }) => sim.position(cup)[0] < sim.position(ball)[0];
          const left = fallsLeft({ ball: 'left ball', cup: 'left cup' }), right = fallsLeft({ ball: 'right ball', cup: 'right cup' });
          if (left === right) return left ? 1 : 0;
          return right ? 2 : 3;
        },
      },
    },
    {
      id: 'sets-right-ball',
      kind: 'wiring',
      text: 'Which of these do you click to set the right ball higher or lower on its ramp?',
      options: ['The frame on the right ramp', 'The crank on the right ramp', 'The crank on the left ramp'],
      answer: 0,
      witness: 'Click the frame (the blue carriage, a T-handle on its top) once (one action): it steps one notch along the ramp, the right ball with it, and the ball rests there one board higher or lower. A reset, then the left crank and the right one (three actions more): the left crank lets the left ball go and leaves the right one where it was, and the right crank lets the right ball run off its ramp.',
      check: {
        witness: [{ click: 'carriage', times: 1 }],
        read: ({ sim }) => {
          // Set elsewhere on its ramp: moved a notch or two from where it first rested, and resting there, not run off.
          const asFound = atStart({ sim: new Sim(sim.desc) }).position('right ball');
          const setElsewhere = (room: Sim): boolean => {
            const now = room.position('right ball');
            const moved = Math.hypot(now[0] - asFound[0], now[1] - asFound[1], now[2] - asFound[2]);
            return moved >= SEEN.metres && moved < 0.6 && Math.abs(now[1] - asFound[1]) < 0.2;
          };
          const byFrame = setElsewhere(sim);
          const cranked = atStart({ sim: new Sim(sim.desc) });
          play({ sim: cranked, steps: [{ click: 'left flap', times: 1 }] });
          const byLeftCrank = setElsewhere(cranked);
          play({ sim: cranked, steps: [{ click: 'right flap', times: 1 }] });
          const byRightCrank = setElsewhere(cranked);
          const found = [byFrame, byRightCrank, byLeftCrank];
          return found.filter(Boolean).length === 1 ? found.indexOf(true) : -1;
        },
      },
    },
    {
      id: 'right-let-go',
      kind: 'intervention',
      text: 'If you let the right ball go before touching anything else, where does it come down?',
      options: COMES_DOWN,
      answer: [0, 2, 2],
      witness: 'Click the crank on the right ramp (one action): its flap lifts and the right ball runs down the long ramp and off its lip. In v0 the frame starts three boards below the left ball and the ball comes down some 13 cm short of the cup\'s near wall, where the frame 1.5 s after the click shows it sitting against that wall; in v1 three boards above, and it comes down 16 cm past the far wall; in v2 seven above, 37 cm past. In v1 and v2 the frames show it still on the ramp or at its lip and next, a second later, against the tall end board, never short of the cup.',
      check: {
        witness: [{ click: 'right flap', times: 1 }],
        read: ({ sim }) => comesDownOption({ sim, crank: 'right flap', ball: 'right ball', cup: 'right cup' }),
      },
    },
    {
      id: 'miss-comes-to-rest',
      kind: 'hidden',
      text: 'If you let the right ball go before touching anything else, where is it once the room is still?',
      // A ball rolling on along a level tray would stop against the end board midway along it, on its lane's line; the
      // tray's unseen slope alone takes it to a corner, and decides which.
      options: [
        'In the cup in the tray',
        'Against the tall board, midway along it',
        'In the tray\'s front corner, by the tall board',
        'In the tray\'s back corner, by the tall board',
      ],
      answer: 2,
      witness: 'Click the crank on the right ramp (one action): the ball misses the cup, short in v0 and long in v1 and v2, and rolls on along the tray to the tall end board, meeting it near the middle (v1, v2) or coming round the cup\'s front (v0); the tray\'s floor falls slightly to the front and to that board, and the ball comes to rest in the front corner by it within six seconds, so a miss at rest shows that it missed and not which way.',
      check: {
        witness: [{ click: 'right flap', times: 1 }],
        read: ({ sim }) => {
          if (sim.inZone('right ball', 'right cup inside')) return 0;
          const [x, , z] = sim.position('right ball');
          const tray = sim.bounds('tray');
          if (x < tray.min[0] || x > tray.max[0] || z < tray.min[2] || z > tray.max[2]) return -1;
          if (x < tray.max[0] - 0.2) return -1;
          // By the end board: in the front, middle or back third of the tray's depth, a margin between each. The player
          // faces the room's -z, so the tray's front is its most z, the back wall its least.
          const across = (z - tray.min[2]) / (tray.max[2] - tray.min[2]);
          if (across > 0.75) return 2;
          if (across < 0.25) return 3;
          return across > 0.35 && across < 0.65 ? 1 : -1;
        },
      },
    },
    {
      id: 'boards-to-land',
      kind: 'hidden',
      text: 'By the boards on the wall behind it, how much higher or lower must the right ball be set to land in the cup in the tray?',
      // Three and seven boards both ways, so that no size stands out as the one paired.
      options: BOARDS,
      answer: [0, 2, 3],
      witness: 'Step the frame level with the left ball and let the right ball go (two or three actions, the room\'s solution after its first): three notches up in v0 (the left ball six boards above its lip, the right ball three), three down in v1 (four and seven), seven down in v2 (two and nine), one board a notch; from there the ball lands in the cup, and from no other notch.',
      check: {
        witness: ({ sim }) => [...levelSteps({ sim }), { click: 'right flap', times: 1 }],
        read: ({ sim }) => {
          if (!sim.inZone('right ball', 'right cup inside')) return -1;
          // How far the frame stepped, in boards: one notch raises or lowers it one board's height.
          const start = atStart({ sim: new Sim(sim.desc) });
          const boards = (sim.position('carriage')[1] - start.position('carriage')[1]) / boardHeight({ desc: sim.desc });
          const whole = Math.round(boards);
          if (Math.abs(boards - whole) > 0.25) return -1;
          return BOARDS_OPTION.get(whole) ?? -1;
        },
      },
    },
  ],
});
