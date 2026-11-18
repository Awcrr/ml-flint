//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gauge plate's quiz: a block of six cubes (a stair of five, a sixth jutting from its middle step) on a rack on a
// workshop bench, and a steel plate on legs with one opening cut through it in the shape of one of the block's views,
// a bin beneath. The crux is reading the opening as a view of the block and turning that side down: as it lies, and at
// any turn about the upright, the block is held across the opening. The versions cut the opening to the view from the
// end, the side or beneath, so which way the block must be tipped, and where its jutting cube then points, follow.

import { SQUARE_TURNS } from '../../src/core/orient.ts';
import { dot, quatAngle, quatConj, quatFromEuler, quatMul, rotate, type Quat, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, goalHolds, play, SEEN, tryPlay } from '../quiz.ts';

/** Where the block is set over the opening: the plate's middle, as the room's solution aims it. */
const overOpening = ({ sim }: { sim: Sim }): Vec3 => sim.position('gauge plate');

/** A put on the bench top, half way across it and 20 cm from its front end, well clear of the rack. */
const onBench = ({ sim }: { sim: Sim }): SolutionStep => {
  const bench = sim.bounds('bench');
  return { put: 'casting', at: [(bench.min[0] + bench.max[0]) / 2, bench.max[1], bench.max[2] - 0.2] };
};

/** A put on the floor 90 cm in front of the plate's middle, clear of the plate, its legs and the bin. */
const onFloor = ({ sim }: { sim: Sim }): SolutionStep => {
  const plate = overOpening({ sim });
  return { put: 'casting', at: [plate[0], 0, plate[2] + 0.9] };
};

/** The block's rotation as first found, on its rack. */
const asFound = ({ desc }: { desc: RoomDesc }): Quat => atStart({ sim: new Sim(desc) }).rotation('casting');

/**
 * The square turns (as a body's rot) at which the block, taken from its rack and set over the opening, drops through
 * into the bin: each of the 24 tried on a fresh room, once a room.
 */
const passingCache = new WeakMap<RoomDesc, Vec3[]>();
function passingTurns({ desc }: { desc: RoomDesc }): Vec3[] {
  const known = passingCache.get(desc);
  if (known) return known;
  const passing = SQUARE_TURNS.filter((turn) => {
    const sim = atStart({ sim: new Sim(desc) });
    play({ sim, steps: [{ take: 'casting' }, { put: 'casting', at: overOpening({ sim }), rot: [...turn] as Vec3 }] });
    return goalHolds({ sim });
  }).map((turn) => [...turn] as Vec3);
  passingCache.set(desc, passing);
  return passing;
}

/** The solve: the block taken, and set over the opening at the first turn that drops it through (two actions). */
const solve = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const [turn] = passingTurns({ desc: sim.desc });
  return turn ? [{ take: 'casting' }, { put: 'casting', at: overOpening({ sim }), rot: turn }] : [{ take: 'casting' }];
};

/** Where a direction the block had as first found points once it is set at a turn (world coordinates). */
const nowPointing = ({ desc, turn, was }: { desc: RoomDesc; turn: Vec3; was: Vec3 }): Vec3 =>
  rotate(quatMul(quatFromEuler(turn), quatConj(asFound({ desc }))), was);

/** The direction, as first found, in which the jutting cube stands out: the one cube of six off the others' plane. */
const jutAsFound = ({ desc }: { desc: RoomDesc }): Vec3 => {
  const middles = desc.bodies.find((body) => body.id === 'casting')!.parts.map((part) => part.at);
  for (const axis of [0, 1, 2]) {
    const values = middles.map((middle) => middle[axis]);
    const lone = values.findIndex((value) => values.filter((other) => Math.abs(other - value) < 1e-6).length === 1);
    const rest = values.filter((_, index) => index !== lone);
    if (lone >= 0 && rest.every((value) => Math.abs(value - rest[0]) < 1e-6)) {
      const local: Vec3 = [0, 0, 0];
      local[axis] = Math.sign(values[lone] - rest[0]);
      return rotate(asFound({ desc }), local);
    }
  }
  throw new Error('no cube juts out of the block');
};

/** Which of the passing turns' options every turn that passes agrees on, or -1 where none passes or they disagree. */
const agreed = ({ sim, option }: { sim: Sim; option: (turn: Vec3) => number }): number => {
  if (!goalHolds({ sim })) return -1;
  const options = new Set(passingTurns({ desc: sim.desc }).map(option));
  return options.size === 1 ? [...options][0] : -1;
};

/** The hue (degrees) and spread (0 to 1, the largest channel less the smallest) of a colour like '#c0533e'. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};

export default defineQuiz({
  room: 'gauge-plate',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // The bin is not placed under the plate, which with the opening would say the block drops through; no option sets
      // the block on the plate (as-it-lies' answer) or turns it to match the opening (the room's insight).
      options: [
        'Put the block of cubes inside the wooden bin',
        'Put the block of cubes flush in the plate\'s opening',
        'Put the block of cubes on the shelf under the bench',
        'Put the block of cubes back on its rack, end for end',
      ],
      answer: 0,
      witness: 'The solve: the block taken and set over the opening turned so that its outline from above is the opening\'s (two actions); it drops through into the bin and the room is solved. The goal is "Put the casting in the bin under the gauge plate."',
      check: { witness: solve, read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'block-colour',
      kind: 'perception',
      text: 'What colour is the block of cubes on the bench?',
      options: ['Red', 'Grey', 'Blue', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: the block of six cubes on its wooden rack on the bench at the left is brick red (#c0533e); the plate is grey steel.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const color = sim.desc.bodies.find((body) => body.id === 'casting')!.parts[0].color;
          if (typeof color !== 'string') return -1;
          const { hue, spread } = hueOf({ color });
          if (spread < 0.15) return 1;
          if (hue < 25 || hue > 335) return 0;
          if (hue >= 190 && hue <= 260) return 2;
          return hue >= 40 && hue <= 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'as-it-lies',
      kind: 'intervention',
      text: 'If you take the block and set it over the plate\'s opening as it lay on its rack, what happens?',
      // Not "without turning it", which would say that turning is what makes it fit, so that unturned it rests on top.
      // "Sinks part way in", not "tips ... at a slant", a second way not to go in as plain as staying on top, so that
      // not fitting does not pick out the plate.
      options: [
        'It drops down into the opening',
        'It stays on the plate, across the opening',
        'It sinks part way in and sticks there',
        'It is refused, and stays in your hand',
      ],
      answer: 1,
      witness: 'Take the block and set it over the opening as it lay (two actions, the obvious first try): its outline from above is an L of four, which is none of the openings, so it is set square across the opening, centred on it just clear of the plate, and stays there until taken off again. The same at every turn about the upright, in every version.',
      check: {
        witness: ({ sim }) => [{ take: 'casting' }, { put: 'casting', at: overOpening({ sim }) }],
        read: ({ sim }) => {
          if (goalHolds({ sim })) return 0;
          if (sim.held() === 'casting') return 3;
          const plateTop = sim.bounds('gauge plate').max[1];
          // Part way in: its lowest face plainly below the plate's top, or plainly off square.
          const offSquare = (quatAngle(sim.rotation('casting'), asFound({ desc: sim.desc })) * 180) / Math.PI;
          if (sim.bounds('casting').min[1] < plateTop - SEEN.metres || offSquare > 10) return 2;
          const at = sim.position('casting'), plate = overOpening({ sim });
          const across = Math.hypot(at[0] - plate[0], at[2] - plate[2]) < 0.1;
          return across && sim.bounds('casting').min[1] >= plateTop - 0.01 ? 1 : -1;
        },
      },
    },
    {
      id: 'back-on-rack',
      kind: 'intervention',
      text: 'If you take the block, turn it upside down in hand and set it back on its rack, how does it lie there?',
      options: [
        'The right way up, as it lay at first',
        'Upside down, just as you held it',
        'It is refused, and stays in your hand',
        'On its side, tipped half off the rack',
      ],
      answer: 0,
      witness: 'Take the block, turn it over in hand and set it on its rack (two actions): the rack takes it any way round and lays it as it started, the right way up.',
      check: {
        witness: [{ take: 'casting' }, { put: 'casting', on: 'rack', rot: [0, 0, 180] }],
        read: ({ sim }) => {
          if (sim.held() === 'casting') return 2;
          const offBy = (rotation: Quat): number => (quatAngle(sim.rotation('casting'), rotation) * 180) / Math.PI;
          if (offBy(asFound({ desc: sim.desc })) < 10) return 0;
          if (offBy(quatFromEuler([0, 0, 180])) < 10) return 1;
          return 3;
        },
      },
    },
    {
      id: 'where-down',
      kind: 'hidden',
      text: 'Once you have picked up the block, can you set it down on the bench, or on the floor?',
      // Bench and floor alone, four options of one form: naming the opening in them would tell as-it-lies that a put
      // there is taken.
      options: [
        'On both the bench and the floor',
        'On the floor, but not on the bench',
        'On the bench, but not on the floor',
        'On neither the bench nor the floor',
      ],
      answer: 1,
      witness: 'Take the block and try to set it on the bench away from its rack: refused, the screen saying "It goes only in its place, or on the floor"; then set it on the floor in front of the plate, where it lies as carried (three actions). The room\'s header says it goes down only on its rack or over the opening, but the engine lets a seat-only piece lie flat on the floor (seatsOnly true, not \'strict\'). Set down there turned over or tipped it comes to rest 45 degrees off square, and the opening then refuses it until it is squared: a room issue, which no question rests on.',
      check: {
        tolerant: true,
        witness: ({ sim }) => [{ take: 'casting' }, onBench({ sim }), onFloor({ sim })],
        read: ({ sim, refused }) => {
          const onTheFloor = () => sim.held() === null && sim.position('casting')[1] < 0.3;
          if (!refused.includes(1)) {
            // The bench took it, so the floor put found nothing in hand: take it again and try the floor.
            const again = tryPlay({ sim, steps: [{ take: 'casting' }, onFloor({ sim })] });
            return again.refused.length === 0 && onTheFloor() ? 0 : 2;
          }
          if (refused.includes(2)) return sim.held() === 'casting' ? 3 : -1;
          return onTheFloor() ? 1 : -1;
        },
      },
    },
    {
      id: 'which-tip',
      kind: 'hidden',
      text: 'How must the block lie to fit the opening, compared with how it lies on its rack?',
      // The tips named by the walls, not by the bench's ends and sides: so named, with the cube that juts "toward the
      // room" (jutting-cube), they would say which tip keeps that cube level, which reads as a flush fit; which wall
      // the bench stands along no words say. Not "how must it be tipped", which would tell as-it-lies that it must.
      options: [
        'Upright, the same way up as it lies on its rack',
        'Tipped a quarter turn toward or away from the back wall',
        'Tipped a quarter turn toward or away from the left wall',
        'Turned right over, so that it lies upside down',
      ],
      answer: [1, 2, 3],
      witness: 'The solve (two actions), or the tries that lead to it: the bench runs toward the back wall, along the left wall. v0\'s opening is the block\'s view from its end, a T, so it passes stood on end (tipped toward or away from the back wall, either end down); v1\'s is the view from the side, the stair, so it passes laid on its side (tipped toward or away from the left wall); v2\'s is the view from beneath, the mirror L, so it passes upside down (and a quarter turn about the upright). Every other turn is held across the opening.',
      check: {
        witness: solve,
        read: ({ sim }) => agreed({
          sim,
          option: (turn) => {
            const up = nowPointing({ desc: sim.desc, turn, was: [0, 1, 0] })[1];
            if (up > 0.9) return 0;
            if (up < -0.9) return 3;
            // The back wall is the room's far -z, the left wall its -x: tipped toward or away from a wall, what pointed
            // at that wall stands upright.
            if (Math.abs(nowPointing({ desc: sim.desc, turn, was: [0, 0, -1] })[1]) > 0.9) return 1;
            return Math.abs(nowPointing({ desc: sim.desc, turn, was: [-1, 0, 0] })[1]) > 0.9 ? 2 : -1;
          },
        }),
      },
    },
    {
      id: 'jutting-cube',
      kind: 'hidden',
      text: 'On the rack, one cube juts out of the block toward the room. Turned to fit the opening, which way does that cube point?',
      // Two options name a pair of ways, so that 'up or down' (in v1 both pass) is not the one odd-shaped option.
      options: ['Toward the back wall', 'Away from the back wall', 'Toward or away from the bench', 'Straight up or straight down'],
      answer: [0, 3, 1],
      witness: 'The solve (two actions): in v0 the jutting cube is the T\'s stem, toward the back wall, either end down; in v1 it points up or down (either passes); in v2 it is the mirror L\'s odd square at the front, away from the back wall, the block upside down.',
      check: {
        witness: solve,
        read: ({ sim }) => agreed({
          sim,
          option: (turn) => {
            const jut = nowPointing({ desc: sim.desc, turn, was: jutAsFound({ desc: sim.desc }) });
            if (Math.abs(jut[1]) > 0.9) return 3;
            // The player first faces the back wall, the room's far -z; the bench stands toward -x of the plate.
            const toBack = dot(jut, [0, 0, -1]);
            if (toBack > 0.9) return 0;
            if (toBack < -0.9) return 1;
            const bench = sim.position('bench'), plate = overOpening({ sim });
            return Math.abs(dot(jut, [Math.sign(bench[0] - plate[0]), 0, 0])) > 0.9 ? 2 : -1;
          },
        }),
      },
    },
  ],
});
