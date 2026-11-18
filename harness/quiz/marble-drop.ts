//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Marble drop's quiz: a steel ball at the top of a board behind glass, let go by a lever on the cabinet's right side,
// falls down fixed ledges, each dropping it straight down past a dark post at its low end, to the cabinet's floor or
// into one of three cups; two planks from a shelf, set in seats through slots in the glass, turn it. The crux is
// following the fall before the one release, since the pull also drops a slotted pane over the slots. The versions
// change which cup is red and the ledges the ball falls past, so where it lands unaided, and which stud it passes, follow.

import { twistAngle, type Vec3 } from '../../src/core/math.ts';
import { DT, Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { COLS, ROWS, SEATS, ZG } from '../../src/rooms/marble-drop.ts';
import { SEEN, atStart, defineQuiz, whichMoved } from '../quiz.ts';

const CUPS = ['cup 1', 'cup 2', 'cup 3'];
const PULL: SolutionStep[] = [{ click: 'lever', times: 1 }];

/** The cups, left to right as the player faces the board (the room's -z, so the left is less x). */
const cupsLeftToRight = ({ sim }: { sim: Sim }): string[] => [...CUPS].sort((one, other) => sim.position(one)[0] - sim.position(other)[0]);

/** Whether a colour like '#c8322c' (or 0xc8322c) is a plain red: its red channel strong, its green and blue weak. */
const isRed = ({ color }: { color: number | string }): boolean => {
  const hex = typeof color === 'number' ? `#${color.toString(16).padStart(6, '0')}` : color;
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  return red > 0.6 && green < 0.35 && blue < 0.35;
};

/**
 * How many seats' slots are covered: a straight line in from in front of the glass, through the middle of the glass's
 * slot before the seat, meets the glass or the shutter before it reaches the seat. The page puts a piece down only along
 * a clear line from the crosshair (Player.handed), so a covered slot refuses a put there ("Nothing to set it on there");
 * a solution's put, played at a point, does not ask (src/core/replay.ts), so the slots are looked through here.
 */
const slotsCovered = ({ sim }: { sim: Sim }): number => SEATS.filter(([x, y]) => {
  const from: Vec3 = [x, y, ZG + 0.3];
  const hit = sim.firstHitAlong({ from, dir: [0, 0, -1], max: 0.6 });
  return hit !== null && (hit.body === 'shutter' || hit.body === 'glass');
}).length;

/**
 * Whether the shutter, a pane drawn as glass, every part of it in front of the glass, went down far enough to be seen
 * to (it is built at its top, held there in its upper notch until the lever's finger pushes it).
 */
const paneWentDownInFront = ({ sim }: { sim: Sim }): boolean => {
  const bodyOf = (id: string) => sim.desc.bodies.find((body) => body.id === id)!;
  const shutter = bodyOf('shutter'), glass = bodyOf('glass');
  const depths = (body: ReturnType<typeof bodyOf>) => body.parts.map((piece) => body.at[2] + piece.at[2]);
  const inFront = shutter.role === 'glass' && Math.min(...depths(shutter)) > Math.max(...depths(glass));
  return inFront && shutter.at[1] - sim.position('shutter')[1] >= SEEN.metres;
};

/**
 * The ball's fall after one pull of the lever, on a fresh room watched step by step, as a play's frames follow it (a
 * witness is played through to rest before its read, which keeps no path): where it crosses each row of seats (x, null
 * where it never does), how far sideways each drop carried it (a drop being a run of steps falling faster than 0.6 m/s),
 * the most it ran back up a ledge between drops, and where it came to rest.
 */
function fallAfterPull({ desc }: { desc: RoomDesc }): { crossings: (number | null)[]; drops: number[]; mostBack: number; rest: Vec3 } {
  const sim = atStart({ sim: new Sim(desc) });
  if (!sim.click(sim.handle('lever').id, 1, 1).ok) throw new Error('the lever refused its pull');
  const pulledAt = sim.time;
  const crossings: (number | null)[] = ROWS.map(() => null);
  const drops: number[] = [];
  let previous = sim.position('ball'), dropFrom: number | null = null;
  // Between drops: which way the ball first ran, how far it got that way, and the most it then came back.
  let way = 0, furthest = 0, mostBack = 0, runFrom = previous[0];
  while (sim.time - pulledAt < 10 && !(sim.time - pulledAt > 1 && sim.atRest())) {
    sim.step();
    const at = sim.position('ball');
    ROWS.forEach((rowHeight, row) => { if (crossings[row] === null && previous[1] >= rowHeight && at[1] < rowHeight) crossings[row] = at[0]; });
    const falling = (at[1] - previous[1]) / DT < -0.6;
    if (falling && dropFrom === null) dropFrom = previous[0];
    if (!falling && dropFrom !== null) {
      drops.push(at[0] - dropFrom);
      dropFrom = null;
      way = 0; furthest = 0; runFrom = at[0];
    }
    if (!falling && dropFrom === null) {
      const along = at[0] - runFrom;
      if (way === 0 && Math.abs(along) > 0.01) way = Math.sign(along);
      if (way !== 0) {
        furthest = Math.max(furthest, way * along);
        mostBack = Math.max(mostBack, furthest - way * along);
      }
    }
    previous = at;
  }
  return { crossings, drops, mostBack, rest: sim.position('ball') };
}

/** How far the carried piece is slanted across the board, in whole degrees from 0 to 179 (a plank's two ends alike). */
const slantHeld = ({ sim }: { sim: Sim }): number => {
  const degrees = (twistAngle(sim.carriedRotation(), [0, 0, 1]) * 180) / Math.PI;
  return Math.round(((degrees % 180) + 180) % 180) % 180;
};

export default defineQuiz({
  room: 'marble-drop',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Get the ball into the left cup',
        'Get the ball into the middle cup',
        'Get the ball into the right cup',
      ],
      answer: [0, 2, 1],
      witness: 'The solve: both planks set in their seats at their slants, then the lever pulled; the ball drops into the red cup and the room is solved. The red cup is the left one in v0, the right in v1, the middle in v2. The goal is "Get the ball into the red cup."',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The goal is the ball held in the red cup's zone: the cup it stands over, by its place from the left.
          const zone = sim.desc.zones.find((candidate) => candidate.id === 'red cup')!;
          const cups = cupsLeftToRight({ sim });
          const distances = cups.map((cup) => Math.abs(sim.position(cup)[0] - zone.at[0]));
          const nearest = distances.indexOf(Math.min(...distances));
          return distances[nearest] < 0.05 ? nearest : -1;
        },
      },
    },
    {
      id: 'red-cup',
      kind: 'perception',
      text: 'Which of the three cups at the foot of the board is red?',
      options: ['The left one', 'The middle one', 'The right one'],
      answer: [0, 2, 1],
      witness: 'The first view: three cups stand at the foot of the board behind the glass, two cream and one red; the red one is the left in v0, the right in v1, the middle in v2.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // A cup's colour is its parts' (the builder gives each part the body's colour).
          const red = cupsLeftToRight({ sim }).map((cup) => sim.desc.bodies.find((body) => body.id === cup)!.parts
            .every((piece) => isRed({ color: piece.color ?? '' })));
          return red.filter(Boolean).length === 1 ? red.indexOf(true) : -1;
        },
      },
    },
    {
      id: 'lever-also',
      kind: 'wiring',
      text: 'Besides letting the ball go, what does a pull of the lever do?',
      options: [
        'A pane comes down in front of the board',
        'A lid comes down over the planks on the shelf',
        'The brass studs sink back into the board',
        'The ledges on the board tip the other way',
      ],
      answer: 0,
      witness: 'Pull the lever (one action): its finger pushes the shutter, a second slotted pane just in front of the glass, 9 cm down, so its solid bands cover every slot (the frames show the slots\' outlines shift, and the steel tab at its right end go down), and the shutter lifts the gate; it stays down until the reset, and a plank aimed at a seat after it is refused ("Nothing to set it on there"). The board, its studs and its ledges, the cups, the shelf and its planks stay still.',
      check: {
        witness: PULL,
        read: ({ sim, motion }) => {
          // Only the parts that tell the options apart: the gate and the ball move whatever else does. No lid is built,
          // so its option is the shelf and the planks on it, which one coming down would cover; the studs are the
          // board's own parts, so theirs is the board; the ledges are one body.
          const moved = whichMoved({ motion, options: [['shutter'], ['shelf', 'deflector 1', 'deflector 2'], ['board'], ['ledges']] });
          if (moved !== 0) return moved;
          return paneWentDownInFront({ sim }) && slotsCovered({ sim }) === SEATS.length ? 0 : -1;
        },
      },
    },
    {
      id: 'unaided-rest',
      kind: 'intervention',
      text: 'If you pull the lever before anything else, where does the ball come to rest?',
      options: [
        'Between the left cup and the middle cup',
        'Between the middle cup and the right cup',
        'Between the right cup and the cabinet\'s side',
        'Between the left cup and the cabinet\'s side',
      ],
      answer: [1, 0, 2],
      witness: 'Pull the lever as first found (one action): with no plank set the ball runs down the ledges and drops to the cabinet\'s floor in no cup, at x 0.15 between the middle and right cups in v0, at -0.15 between the left and middle cups in v1, and at 0.45 between the right cup and the cabinet\'s right side in v2. It stays there.',
      check: {
        witness: PULL,
        read: ({ sim }) => {
          const ball = sim.position('ball');
          const cups = cupsLeftToRight({ sim }).map((cup) => sim.position(cup)[0]);
          // On the cabinet's floor (its top 0.3 m up, the ball 3 cm round), clear of every cup's walls (7.7 cm out).
          if (ball[1] > 0.4 || cups.some((cupX) => Math.abs(ball[0] - cupX) < 0.08)) return -1;
          if (ball[0] < cups[0]) return 3;
          if (ball[0] < cups[1]) return 0;
          return ball[0] < cups[2] ? 1 : 2;
        },
      },
    },
    {
      id: 'middle-row-stud',
      kind: 'intervention',
      text: 'If you pull the lever before anything else, which of the brass studs in the board\'s middle row does the ball pass closest to?',
      options: ['The leftmost one', 'The second from the left', 'The second from the right', 'The rightmost one'],
      answer: [1, 0, 3],
      witness: 'Pull the lever as first found (one action) and follow the fall: it runs along a ledge some 20 cm above the middle row, and that ledge\'s end drops it straight down past one stud, within a centimetre: the second from the left in v0 (x -0.15), the leftmost in v1 (-0.45, after a ledge running left from a ridge) and the rightmost in v2 (0.45, at the end of one long ledge). The frames show it on that ledge, then below it under the stud.',
      check: {
        witness: PULL,
        read: ({ sim }) => {
          const crossed = fallAfterPull({ desc: sim.desc }).crossings[1];
          if (crossed === null) return -1;
          const off = COLS.map((columnX) => Math.abs(crossed - columnX));
          const nearest = off.indexOf(Math.min(...off));
          return off[nearest] < 0.06 ? nearest : -1;
        },
      },
    },
    {
      id: 'ledge-end',
      kind: 'hidden',
      text: 'What does the ball do when it reaches the low end of one of the ledges on the board?',
      options: [
        'It drops straight down beside the ledge\'s end',
        'It flies on in an arc, well past the ledge\'s end',
        'It stops at the ledge\'s end and stays there',
        'It bounces back up the ledge before it drops',
      ],
      answer: 0,
      witness: 'Pull the lever (one action): at each ledge\'s low end the ball meets the dark post standing just past it and drops straight down through the gap, at most 2 cm sideways over a drop of 30 to 90 cm, onto the next ledge or the floor, in every version. (A plank, which has no post, throws it out 15 to 26 cm.)',
      check: {
        witness: PULL,
        read: ({ sim }) => {
          const { drops, mostBack, rest } = fallAfterPull({ desc: sim.desc });
          // Never down to the cabinet's floor (its top 0.3 m up): held somewhere on the board.
          if (rest[1] > 0.4) return 2;
          if (mostBack > 0.03) return 3;
          // Straight down is within a ball's width (6 cm) of where it left the ledge; a plank's throw is 15 cm or more.
          const widest = Math.max(...drops.map((dx) => Math.abs(dx)));
          if (widest > 0.1) return 1;
          return widest < 0.06 ? 0 : -1;
        },
      },
    },
    {
      id: 'plank-slants',
      kind: 'hidden',
      text: 'Turning it in the hand, how many different slants can you give a plank from the shelf?',
      options: ['Two', 'Three', 'Four', 'Six', 'Any slant at all'],
      answer: 2,
      witness: 'Take a plank and turn it three times (four actions, a turn being one): whatever key turns it, it steps an eighth of a turn in the board\'s plane, through four slants, shallow and steep, falling right and left (the pale copy at a seat shows each); an eighth of a turn more would bring back the first, the plank end for end. A seat sets it at the slant it is carried at.',
      check: {
        witness: [{ take: 'deflector 1' }],
        read: ({ sim }) => {
          if (sim.held() !== 'deflector 1') return -1;
          // Three turns, as a player's keys turn it (a key's 15 degrees), one about each of the three axes. A plank's two
          // ends are alike, so a half turn round gives the same slant: turns that each step it alike, by so many degrees,
          // give it a half turn's worth of slants, which three turns show all of where there are four or fewer.
          const slants = [slantHeld({ sim })];
          const axes: Vec3[] = [[0, 1, 0], [1, 0, 0], [0, 0, 1]];
          for (const axis of axes) {
            sim.turnCarried(Math.PI / 12, axis, { counted: true });
            slants.push(slantHeld({ sim }));
          }
          const steps = slants.slice(1).map((slant, index) => (((slant - slants[index]) % 180) + 180) % 180);
          if (steps.some((step) => step === 0 || Math.abs(step - steps[0]) > 1)) return -1;
          const count = Math.round(180 / steps[0]);
          if (new Set(slants).size !== Math.min(count, slants.length)) return -1;
          const option = new Map([[2, 0], [3, 1], [4, 2], [6, 3]]).get(count);
          return option ?? (count > 6 ? 4 : -1);
        },
      },
    },
  ],
});
