//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Rocker and flap's quiz: three balls, one red and two blue, wait in a row behind glass; a rocker lets the front one
// out at each tip, and a flap sends it down the left or right slope. The left slope ends in a cup on a counterweighted
// beam whose post stands up through the right slope as a gate. The crux is that the gate drops only under two balls,
// so both blue ones are spent as keys and the red one sent right. The versions change where the red ball waits in the
// row, so which ball a click lets out first, and when the red one comes out, follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, massOf, play, turned } from '../quiz.ts';

const BALLS = ['red ball', 'blue ball 1', 'blue ball 2'];

/** The rocker's two moves, in Sim.click's terms: tipped to let the front ball out, and back to bring the next one up.
 * A player's click on either part, which has two stops, tips it to the other one, whichever button. */
const RELEASE: SolutionStep = { click: 'rocker', times: 1 };
const RELOAD: SolutionStep = { click: 'rocker', times: -1 };
/** The flap, tipped from the right (as first found) to the left. */
const FLAP_LEFT: SolutionStep = { click: 'flap', times: 1 };

/** The balls still in the row (at the top left, beside the rocker's handle): the row's floor is 1.8 m up, the flap's
 * pivot 1.51 m. */
const inRow = ({ sim }: { sim: Sim }): string[] => BALLS.filter((ball) => sim.position(ball)[1] > 1.7);
const outOfRow = ({ sim }: { sim: Sim }): string[] => BALLS.filter((ball) => sim.position(ball)[1] <= 1.7);

/** Which of first-out's options the one ball just out of the row is: the red ball (0), or the blue ball that stood
 * further from the rocker's handle (at the row's left end) as first found (1), or closer to it (2). */
const firstOutOption = ({ sim, balls }: { sim: Sim; balls: string[] }): number => {
  if (balls.length !== 1) return -1;
  if (balls[0] === 'red ball') return 0;
  const start = atStart({ sim: new Sim(sim.desc) });
  const otherBlue = BALLS.find((ball) => ball !== 'red ball' && ball !== balls[0])!;
  const [handleX, handleY] = start.position('rocker');
  const fromHandle = ({ ball }: { ball: string }): number => {
    const [ballX, ballY] = start.position(ball);
    return Math.hypot(ballX - handleX, ballY - handleY);
  };
  return fromHandle({ ball: balls[0] }) > fromHandle({ ball: otherBlue }) ? 1 : 2;
};

// Where a ball out of the row comes to rest, as REST's options: in the cup at the left end of the track (on the beam,
// below the track), in the goal cup at its right end, on the track partway down either slope, or held on the flap.
const REST = [
  'In the cup at the left end of the track',
  'In the cup at the right end of the track',
  'Partway down the left slope',
  'Partway down the right slope',
  'On the tilted bar in the middle',
];
const restOption = ({ sim, ball }: { sim: Sim; ball: string }): number => {
  const [x, y] = sim.position(ball);
  const [flapX, flapY] = sim.position('flap');
  if (sim.inZone(ball, 'goal cup')) return 1;
  // The track's floor runs 5 to 8 cm under the flap's pivot, so a ball on it stands 1 to 4 cm under the pivot, and a
  // ball in either cup 18 cm or more.
  if (y < flapY - 0.12) return x < flapX ? 0 : -1;
  if (y < flapY - 0.08) return -1;
  // The flap reaches 12 cm either side of its pivot.
  if (Math.abs(x - flapX) > 0.15) return x < flapX ? 2 : 3;
  return 4;
};

/** The beam carrying the cup turns about the room's z: its cup end down is a positive turn, on its stop at 7.5 degrees,
 * resting at 0 against the other with the gate up. */
const beamTipped = ({ sim }: { sim: Sim }): boolean | null => {
  const angle = turned({ sim, body: 'seesaw', axis: [0, 0, 1] });
  if (angle >= SEEN.degrees) return true;
  return angle < 1 ? false : null;
};

export default defineQuiz({
  room: 'ball-key',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Get the red ball into the cup at the right end of the track',
        'Get the red ball into the cup at the left end of the track',
        'Get a blue ball into the cup at the right end of the track',
        'Get a blue ball into the cup at the left end of the track',
      ],
      answer: 0,
      witness: 'The solve: both blue balls let out down the left slope into the beam\'s cup, which drops the post, and the red one down the right slope; balloons fall as it rolls into the red-trimmed cup at the right end. A blue ball there (the trap\'s end in v0 and v2) solves nothing, and a blue ball in the left cup only weighs the beam down. The goal is "Get the red ball into the goal cup."',
    },
    {
      id: 'red-place',
      kind: 'perception',
      text: 'Where in the row of balls does the red ball wait?',
      options: ['At the row\'s right end', 'In the middle of the row', 'At the row\'s left end'],
      answer: [1, 0, 2],
      witness: 'The first view: the row of three balls behind the glass, sloping down to the right; the red one in the middle in v0, at the right end (in front) in v1, at the left end in v2.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // Places from the right, the row's lower end: 0 the right end, 1 the middle, 2 the left end.
          const fromRight = [...BALLS].sort((a, b) => sim.position(b)[0] - sim.position(a)[0]);
          return inRow({ sim }).length === 3 ? fromRight.indexOf('red ball') : -1;
        },
      },
    },
    {
      id: 'first-out',
      kind: 'wiring',
      text: 'If you click the handle beside the row of balls once, which ball leaves the row?',
      options: ['The red ball', 'The blue ball further from the handle', 'The blue ball closer to the handle'],
      answer: [1, 0, 1],
      witness: 'One click on the rocker\'s handle (one action): the rocker tips, its front pins drop and its back pins come down behind the front ball, so the front one, at the row\'s right (lower) end, furthest from the handle at its left end, alone rolls out: the blue ball further from the handle in v0 (at the right end, the other at the left) and v2 (at the right end, the other in the middle), the red one in v1, where it waits in front.',
      check: {
        witness: [RELEASE],
        read: ({ sim }) => firstOutOption({ sim, balls: outOfRow({ sim }) }),
      },
    },
    {
      id: 'before-red',
      kind: 'wiring',
      text: 'As the handle beside the row of balls lets them out, when does the red one come out?',
      options: ['First', 'Second', 'Third'],
      answer: [1, 0, 2],
      witness: 'Up to three clicks on the rocker\'s handle (three actions): the first lets the front ball out, the second tips the rocker back and the row rolls up one place, the third lets the next out. The red ball comes out first in v1 (in front), second in v0, and is still in the row after two blue ones in v2, so third.',
      check: {
        witness: [RELEASE],
        read: ({ sim }) => {
          // Each ball out by itself, one at a time, until the red one is out or two are: the red one third if two blue ones
          // are out and it is still in the row.
          const first = outOfRow({ sim });
          if (first.length !== 1) return -1;
          if (first[0] === 'red ball') return 0;
          play({ sim, steps: [RELOAD, RELEASE] });
          const out = outOfRow({ sim });
          if (out.length !== 2) return -1;
          if (out.includes('red ball')) return 1;
          return inRow({ sim }).includes('red ball') ? 2 : -1;
        },
      },
    },
    {
      id: 'first-ball-rest',
      kind: 'intervention',
      text: 'If you let a ball out of the row, where does it come to rest?',
      options: REST,
      answer: 3,
      witness: 'One click on the rocker\'s handle (one action): the flap starts tipped right, so the ball runs down the right slope and stops against the yellow post that stands up through it, 35 cm short of the cup. The trap in v0 and v2, where it is a blue ball.',
      check: {
        witness: [RELEASE],
        read: ({ sim }) => {
          const out = outOfRow({ sim });
          return out.length === 1 ? restOption({ sim, ball: out[0] }) : -1;
        },
      },
    },
    {
      id: 'flap-click',
      kind: 'wiring',
      text: 'If you click the handle on the tilted bar in the middle once, which way does the next ball let out run?',
      options: ['Down the left slope', 'Down the right slope', 'Neither: it stays on the bar'],
      answer: 0,
      witness: 'One click on the flap\'s handle, then one on the rocker\'s (two actions): the flap tips 30 degrees over to the left, and the ball let out runs down the left slope into the cup on the beam.',
      check: {
        witness: [FLAP_LEFT, RELEASE],
        read: ({ sim }) => {
          const out = outOfRow({ sim });
          if (out.length !== 1) return -1;
          // Which way it ran, from where it came to rest: either cup or partway down a slope, or held on the flap.
          const rest = restOption({ sim, ball: out[0] });
          if (rest === 0 || rest === 2) return 0;
          if (rest === 1 || rest === 3) return 1;
          return rest === 4 ? 2 : -1;
        },
      },
    },
    {
      id: 'beam-tips',
      kind: 'hidden',
      text: 'What must sit in the cup on the long yellow beam for the beam to tip?',
      options: ['Any one ball', 'The red ball alone', 'Any two balls', 'All three balls'],
      answer: 2,
      witness: 'The flap clicked over, then a ball let out (two actions): it drops into the beam\'s cup, and the beam flicks 2 degrees between the player\'s frames and settles back on its stop within 0.7 s (every frame shows it under half a degree), the post still up. Two clicks more on the rocker (four actions) send a second ball after it, and the beam tips 7.5 degrees and stays, the post dropped below the track: the 9.7 kg counterweight outweighs one ball by half a ball. The balls weigh the same (0.4 kg), so the red one alone does no more than a blue: in v1 the first ball into the cup is the red one, and the beam stays.',
      check: {
        witness: [FLAP_LEFT, RELEASE],
        read: ({ sim }) => {
          const oneIn = outOfRow({ sim }).filter((ball) => restOption({ sim, ball }) === 0);
          if (oneIn.length !== 1) return -1;
          // The red ball alone does as a blue one does unless it is heavier, which no ball here is.
          const redHeavier = massOf({ sim, body: 'red ball' }) > 1.01 * massOf({ sim, body: BALLS.find((ball) => ball !== 'red ball')! });
          const afterOne = beamTipped({ sim });
          if (afterOne === null) return -1;
          if (afterOne) return oneIn[0] === 'red ball' && redHeavier ? 1 : 0;
          if (redHeavier && oneIn[0] !== 'red ball') return -1;
          play({ sim, steps: [RELOAD, RELEASE] });
          const twoIn = outOfRow({ sim }).filter((ball) => restOption({ sim, ball }) === 0);
          if (twoIn.length !== 2) return -1;
          const afterTwo = beamTipped({ sim });
          if (afterTwo === null) return -1;
          return afterTwo ? 2 : 3;
        },
      },
    },
  ],
});
