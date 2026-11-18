//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pipe tangle's quiz: five tanks on a gantry, each with a ball-topped lever (its tap) and a spout hanging between two
// funnels, and ten pipes weaving from the funnels to five basins, the green and the red to be filled to their marks and
// the rest left dry. The crux is reading the tangle (a funnel's pipe seldom ends in the basin under its tank); and a tap,
// once clicked, falls over to the left and stays down, emptying its tank whole wherever its spout hangs, onto the shelf
// as first found. The versions change how the pipes run and which basins are green and red, so which basin a funnel's
// pipe ends in follows the version.

import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, defineQuiz, goalHolds, turned } from '../quiz.ts';

/** Litres under which a basin counts as dry, as the room's goal judges its plain basins. */
const DRY = 0.05;

/** The room's tanks of one kind ('tank', 'funnel' or 'basin'), left to right as the player faces them. */
const leftToRight = ({ sim, kind }: { sim: Sim; kind: string }): { id: string; x: number }[] =>
  (sim.desc.water?.tanks ?? [])
    .filter((tank) => tank.id.startsWith(`${kind} `))
    .map((tank) => ({ id: tank.id, x: tank.at[0] }))
    .sort((first, second) => first.x - second.x);

/** The header tank at a place along the gantry, counted from 0 at the left, and the parts that work it: its tap (the
 * ball-topped lever) and its spout, by the names the room gives them ('tap 3', 'spout 3' for the third tank). */
const tankAt = ({ sim, place }: { sim: Sim; place: number }): { tank: string; tap: string; spout: string; x: number } => {
  const { id, x } = leftToRight({ sim, kind: 'tank' })[place];
  const number = id.slice('tank '.length);
  return { tank: id, tap: `tap ${number}`, spout: `spout ${number}`, x };
};

/** The spout under a tank swung over its left or right funnel (a Sim click of -1 or +1: the handle's way is right),
 * then the tap above it clicked: two actions. A player's click works it as a push where it lands (src/play/push.ts),
 * so which button swings it which way depends on the spot and the viewpoint (square on, a left click low on the arm
 * swings it left, but one on the left of its hub swings it right): the questions name the funnel, never the button. */
const pourDown = ({ sim, place, side }: { sim: Sim; place: number; side: 'left' | 'right' }): SolutionStep[] => {
  const { tap, spout } = tankAt({ sim, place });
  return [{ click: spout, times: side === 'left' ? -1 : 1 }, { click: tap, times: 1 }];
};

/** Which way a tank's spout hangs now: over its left funnel, its right, or straight down between them. */
const spoutHangs = ({ sim, place }: { sim: Sim; place: number }): 'left' | 'right' | 'down' => {
  // The spout hangs down from its pivot, turning about the room's z axis: a positive turn swings its tip to the right.
  const angle = turned({ sim, body: tankAt({ sim, place }).spout, axis: [0, 0, 1] });
  if (angle >= SEEN.degrees) return 'right';
  return angle <= -SEEN.degrees ? 'left' : 'down';
};

/** The basins holding water now, by their place from the left (0 to 4). */
const wetBasins = ({ sim }: { sim: Sim }): number[] =>
  leftToRight({ sim, kind: 'basin' }).flatMap((basin, place) => (sim.litres(basin.id) > DRY ? [place] : []));

/** The one basin, by its place from the left, that holds most of a tank's water (over half its 10 litres) with every
 * other dry; -1 where none or more than one is wet. */
const basinFilled = ({ sim }: { sim: Sim }): number => {
  const wet = wetBasins({ sim });
  if (wet.length !== 1) return -1;
  return sim.litres(leftToRight({ sim, kind: 'basin' })[wet[0]].id) > 5 ? wet[0] : -1;
};

/** The funnels' pipes, as the room lays them: for each funnel, the tank over it, which side of that tank's middle it
 * stands, and the basin (its place from the left) its pipe ends in. */
const funnelPipes = ({ sim }: { sim: Sim }): { funnel: string; tankPlace: number; side: 'left' | 'right'; basin: number }[] => {
  const tanks = leftToRight({ sim, kind: 'tank' }), basins = leftToRight({ sim, kind: 'basin' });
  return leftToRight({ sim, kind: 'funnel' }).map((funnel) => {
    const pipe = sim.desc.water!.pipes.find((candidate) => candidate.from.tank === funnel.id)!;
    const endsIn = 'tank' in pipe.to ? pipe.to.tank : null;
    const tankPlace = tanks.reduce((best, tank, place) => (Math.abs(tank.x - funnel.x) < Math.abs(tanks[best].x - funnel.x) ? place : best), 0);
    return { funnel: funnel.id, tankPlace, side: funnel.x < tanks[tankPlace].x ? 'left' : 'right', basin: basins.findIndex((basin) => basin.id === endsIn) };
  });
};

/** The hue (degrees) and saturation (0 to 1) of a colour like '#d0402e'. */
const hueOf = ({ color }: { color: string }): { hue: number; saturation: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / most };
};

/** Each basin's colour as drawn (its floor, the first of its parts), left to right: red, green or plain (grey). */
const basinColours = ({ sim }: { sim: Sim }): ('red' | 'green' | 'plain')[] =>
  leftToRight({ sim, kind: 'basin' }).map((basin) => {
    const drawn = sim.desc.bodies.find((body) => body.id === basin.id)?.parts[0]?.color;
    // A colour given as a number (0xd0402e) or a string ('#d0402e'); the room gives its basins strings.
    const color = typeof drawn === 'number' ? `#${drawn.toString(16).padStart(6, '0')}` : drawn;
    if (!color || !color.startsWith('#')) return 'plain';
    const { hue, saturation } = hueOf({ color });
    if (saturation < 0.3) return 'plain';
    if (hue < 25 || hue > 335) return 'red';
    return hue > 90 && hue < 160 ? 'green' : 'plain';
  });

/** The room's answer, worked out from its pipes: for the green basin and the red, a funnel whose pipe ends in it, under
 * two different tanks (a tank empties whole down one funnel), each spout swung over its funnel, then both taps. */
const fillGreenAndRed = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const colours = basinColours({ sim }), pipes = funnelPipes({ sim });
  const into = (colour: 'green' | 'red') => pipes.filter((pipe) => colours[pipe.basin] === colour);
  for (const green of into('green')) {
    for (const red of into('red')) {
      if (green.tankPlace === red.tankPlace) continue;
      const greenTank = tankAt({ sim, place: green.tankPlace }), redTank = tankAt({ sim, place: red.tankPlace });
      return [
        { click: greenTank.spout, times: green.side === 'left' ? -1 : 1 },
        { click: redTank.spout, times: red.side === 'left' ? -1 : 1 },
        { click: greenTank.tap, times: 1 },
        { click: redTank.tap, times: 1 },
      ];
    }
  }
  throw new Error('no two tanks fill the green basin and the red');
};

const LEFTMOST = 0, MIDDLE = 2, RIGHTMOST = 4;

const BASINS = [
  'The leftmost basin',
  'The second basin from the left',
  'The middle basin',
  'The second basin from the right',
  'The rightmost basin',
];

/** The basin a pipe ends in, as one of BASINS: the spout swung over the asked funnel and the tap clicked (pourDown),
 * the spout seen to hang over that funnel, and one basin filled, the rest dry. */
const pipeEndsIn = ({ place, side }: { place: number; side: 'left' | 'right' }) => ({
  witness: ({ sim }: { sim: Sim }) => pourDown({ sim, place, side }),
  read: ({ sim }: { sim: Sim }) => (spoutHangs({ sim, place }) === side ? basinFilled({ sim }) : -1),
});

export default defineQuiz({
  room: 'pipe-tangle',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Fill the green and red basins to their marks, the others left dry',
        'Fill the green basin to its mark, the red and the others left dry',
        'Fill the red basin to its mark, the green and the others left dry',
        'Fill all five basins to the marks\' level, none of them left dry',
      ],
      answer: 0,
      witness: 'The solve: the spouts of the two tanks whose pipes reach the green and the red basin swung over those funnels, then both taps (four actions); both basins stand at their marks, the plain basins dry, their lamps green. The goal is "Bring the water in the green basin and the red basin to their marks and leave the others dry."',
      check: { witness: fillGreenAndRed, read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'red-basin',
      kind: 'perception',
      text: 'Which of the basins on the floor is red?',
      options: BASINS,
      answer: [4, 0, 2],
      witness: 'The first view: the red basin is the rightmost in v0, the leftmost in v1 and the middle one in v2 (the green the second from the left, the second from the right and the leftmost).',
      check: { witness: [], read: ({ sim }) => { const red = basinColours({ sim }).flatMap((colour, place) => (colour === 'red' ? [place] : [])); return red.length === 1 ? red[0] : -1; } },
    },
    {
      id: 'leftmost-left-pipe',
      kind: 'wiring',
      text: 'Which basin does the pipe from the left funnel under the leftmost tank end in?',
      options: BASINS,
      answer: [3, 4, 2],
      witness: 'Swing the leftmost tank\'s spout over its left funnel (one click: which button swings it which way depends on where it is clicked and from where, as a push there) and click the ball-topped lever above it (two actions): the tank\'s 10 litres run across the tangle into the second basin from the right in v0, the rightmost in v1 and the middle one (the red) in v2; never the leftmost basin under the tank. The pipe can also be followed by eye.',
      check: pipeEndsIn({ place: LEFTMOST, side: 'left' }),
    },
    {
      id: 'leftmost-right-pipe',
      kind: 'wiring',
      text: 'Which basin does the pipe from the right funnel under the leftmost tank end in?',
      options: BASINS,
      answer: [2, 1, 3],
      witness: 'Swing the leftmost tank\'s spout over its right funnel and click its lever (two actions): the water runs into the middle basin in v0, the second from the left in v1 and the second from the right in v2.',
      check: pipeEndsIn({ place: LEFTMOST, side: 'right' }),
    },
    {
      id: 'rightmost-right-pipe',
      kind: 'wiring',
      text: 'Which basin does the pipe from the right funnel under the rightmost tank end in?',
      options: BASINS,
      answer: [2, 0, 3],
      witness: 'Swing the rightmost tank\'s spout over its right funnel and click its lever (two actions): the water runs back across the tangle into the middle basin in v0, the leftmost (the red) in v1 and the second from the right in v2; never the rightmost basin under the tank.',
      check: pipeEndsIn({ place: RIGHTMOST, side: 'right' }),
    },
    {
      id: 'lever-first',
      kind: 'intervention',
      text: 'If you click the ball-topped lever under the middle tank, where does that tank\'s water go?',
      options: [
        'Into neither funnel, onto the shelf',
        'Into its left funnel, down its pipe',
        'Into its right funnel, down its pipe',
        'Into both its funnels, half each',
      ],
      answer: 0,
      witness: 'Click the middle tank\'s lever as first found (one action): it topples and the tank runs out from the spout, which hangs straight down between the two funnels, onto the shelf over its drain; every basin stays dry, in every version.',
      check: {
        witness: ({ sim }) => [{ click: tankAt({ sim, place: MIDDLE }).tap, times: 1 }],
        read: ({ sim }) => {
          if (sim.litres(tankAt({ sim, place: MIDDLE }).tank) > 1) return -1;
          const wet = wetBasins({ sim });
          if (!wet.length) return 0;
          // Which of the middle tank's funnels the wet basins' pipes leave from.
          const sides = new Set(funnelPipes({ sim }).filter((pipe) => pipe.tankPlace === MIDDLE && wet.includes(pipe.basin)).map((pipe) => pipe.side));
          if (sides.size === 2) return 3;
          if (sides.has('left')) return 1;
          return sides.has('right') ? 2 : -1;
        },
      },
    },
    {
      id: 'lever-falls',
      kind: 'hidden',
      // Two options fall and stay, one each way, so "a thrown lever stays thrown" or "a ball on top is top-heavy" picks
      // no one option; only which way it fell, seen, does.
      text: 'If you click the ball-topped lever under a tank, what does that lever do?',
      options: [
        'Falls over to the left and stays there',
        'Falls over to the right and stays there',
        'Tips over, then swings back upright',
        'Turns a little way, then stops there',
      ],
      answer: 0,
      witness: 'Click the middle tank\'s lever (one action, the obvious first try; which button tips it depends on where the click lands, and the other is refused): it topples 90 degrees to the left as seen from the front, onto its rest, and stays down, too heavy at its ball for its spindle\'s motor to lift back, so the tap stays open and the tank runs out whole. Every lever falls that way; a click on a fallen one lifts nothing ("Something is holding it back").',
      check: {
        witness: ({ sim }) => [{ click: tankAt({ sim, place: MIDDLE }).tap, times: 1 }],
        read: ({ sim }) => {
          const { tap, tank, x } = tankAt({ sim, place: MIDDLE });
          const over = Math.abs(turned({ sim, body: tap, axis: [0, 0, 1] }));
          // The lever's origin is its ball, 13 cm over the spindle: which side of the tank's middle the ball lies on.
          const side = sim.position(tap)[0] - x;
          if (over >= 60) {
            if (Math.abs(side) < 0.05) return -1;
            return side < 0 ? 0 : 1;
          }
          if (over < 15) return sim.litres(tank) < 1 ? 2 : -1;
          return 3;
        },
      },
    },
  ],
});
