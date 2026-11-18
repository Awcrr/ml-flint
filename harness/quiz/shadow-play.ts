//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shadow play's quiz: a bare lamp at the left shines along a table of four glass stands onto a screen at the right with
// a shape of squares painted on it, and a block of six purple cubes lies on a small table at the front. Set in a stand,
// the block casts its shadow; the crux is that the shadow is the block seen from the lamp, enlarged, the more the nearer
// the lamp. The versions change which of the block's views the shape is and how big it is painted, so what a stand's
// shadow is beside the shape, in size and in shape, follows the version.

import { solutionOf, variantCount } from '../../src/core/builder.ts';
import { add, cross, dot, eulerOf, length, quatAngle, quatAxisAngle, quatMul, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { signedArea } from '../../src/core/shadows.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/shadow-play.ts';
import { paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

type Point = [number, number];

/** The room's one screen. */
const screenOf = ({ desc }: { desc: RoomDesc }) => desc.shadows!.screens[0];
/** Where the lamp's bulb is. */
const lampOf = ({ sim }: { sim: Sim }): Vec3 => sim.shadows!.lampAt({ id: screenOf({ desc: sim.desc }).lamp });

/** The glass stands on the table, the one nearest the lamp first. */
function standsOf({ sim }: { sim: Sim }): string[] {
  const lamp = lampOf({ sim });
  const fromLamp = ({ stand }: { stand: string }) => length(sub(sim.position(stand), lamp));
  return sim.desc.bodies.filter((body) => body.id.startsWith('cradle')).map((body) => body.id)
    .sort((first, second) => fromLamp({ stand: first }) - fromLamp({ stand: second }));
}

/** The block taken from its small table and set, just as it lay there, in a stand: two actions. */
const setAsItLies = ({ stand }: { stand: string }): SolutionStep[] => [{ take: 'block' }, { put: 'block', on: stand }];

/** Where the middles of the block's cubes are now, in the room. */
function cubeMiddles({ sim }: { sim: Sim }): Vec3[] {
  const block = sim.desc.bodies.find((body) => body.id === 'block')!;
  return block.parts.map((part) => add(sim.position('block'), rotate(sim.rotation('block'), part.at ?? [0, 0, 0])));
}

/** The one cube that stands furthest out along a way (a cube's width clear of the rest), by its index, or -1 where
 * none stands out alone. */
function cubeOut({ sim, way }: { sim: Sim; way: Vec3 }): number {
  const along = cubeMiddles({ sim }).map((middle) => dot(middle, way));
  const most = Math.max(...along);
  return along.filter((value) => value > most - 0.05).length === 1 ? along.indexOf(most) : -1;
}

const median = ({ values }: { values: number[] }): number => {
  const sorted = [...values].sort((first, second) => first - second);
  return sorted[Math.floor(sorted.length / 2)];
};
const middleOf = ({ polygon }: { polygon: Point[] }): Point =>
  [polygon.reduce((sum, corner) => sum + corner[0], 0) / polygon.length, polygon.reduce((sum, corner) => sum + corner[1], 0) / polygon.length];
const sideOf = ({ polygon }: { polygon: Point[] }): number => Math.sqrt(Math.abs(signedArea({ polygon })));

/** Squares on the screen as places on their grid, [right, up] in squares from the point under the lamp, to the nearest
 * half: each polygon's middle, by a square's side. */
function placesOf({ sim, polygons, side }: { sim: Sim; polygons: Point[][]; side: number }): Point[] {
  const screen = screenOf({ desc: sim.desc }), frame = sim.shadows!.frame({ id: screen.id });
  const fromScreen = sub(lampOf({ sim }), frame.at);
  const underLamp: Point = [dot(fromScreen, frame.right), dot(fromScreen, frame.up)];
  const keys = new Set(polygons.map((polygon) => {
    const [right, up] = middleOf({ polygon });
    return `${Math.round(((right - underLamp[0]) / side) * 2) / 2},${Math.round(((up - underLamp[1]) / side) * 2) / 2}`;
  }));
  return [...keys].map((key) => key.split(',').map(Number) as Point);
}

/**
 * The block's shadow on the screen as the room stands now: its squares, as places on their grid, and how big they are
 * against the painted shape's (1 the same). Each cube casts one square; a cube behind another casts on the same one.
 */
function shadowSquares({ sim }: { sim: Sim }): { squares: Point[]; sizeRatio: number } {
  const screen = screenOf({ desc: sim.desc });
  const cast = sim.shadows!.screen({ id: screen.id }).shadow as Point[][];
  if (!cast.length) return { squares: [], sizeRatio: 0 };
  const side = median({ values: cast.map((polygon) => sideOf({ polygon })) });
  const paintedSide = median({ values: screen.target.map((polygon) => sideOf({ polygon: polygon as Point[] })) });
  return { squares: placesOf({ sim, polygons: cast, side }), sizeRatio: side / paintedSide };
}

/** The painted shape's squares, as places on their grid. */
function paintedSquares({ sim }: { sim: Sim }): Point[] {
  const target = screenOf({ desc: sim.desc }).target as Point[][];
  return placesOf({ sim, polygons: target, side: median({ values: target.map((polygon) => sideOf({ polygon })) }) });
}

const SIZE = ['Larger than the painted squares', 'The same size as the painted squares', 'Smaller than the painted squares'];
/** Which of SIZE's options a shadow's squares are, against the painted ones: the same within 8 to 10 percent (a stand
 * nearer or farther than the shape's own casts 17 percent or more larger or smaller, at any turn). */
const sizeOption = ({ sizeRatio }: { sizeRatio: number }): number => {
  if (sizeRatio <= 0) return -1;
  if (sizeRatio > 1.1) return 0;
  return sizeRatio >= 0.92 ? 1 : 2;
};

/** The stand the block is set in now, by its place from the lamp (0 the nearest), or -1 where it is in none. */
function standHolding({ sim }: { sim: Sim }): number {
  const block = sim.position('block');
  return standsOf({ sim }).findIndex((stand) => {
    const at = sim.position(stand);
    return Math.hypot(block[0] - at[0], block[2] - at[2]) < 0.1 && block[1] > at[1];
  });
}

/**
 * The block taken and set as it lies in the second stand from the lamp, the one straight ahead as first found; then,
 * where its shadow's squares are not the painted ones' size, taken again and set in the stand where they are (each
 * stand tried on a fresh room): two actions, or four.
 */
function toShapeSize({ sim }: { sim: Sim }): SolutionStep[] {
  const stands = standsOf({ sim });
  const offBy = stands.map((stand) => {
    const trial = atStart({ sim: new Sim(sim.desc) });
    play({ sim: trial, steps: setAsItLies({ stand }) });
    return Math.abs(Math.log(shadowSquares({ sim: trial }).sizeRatio));
  });
  const nearest = stands[offBy.indexOf(Math.min(...offBy))];
  const first = setAsItLies({ stand: stands[1] });
  return nearest === stands[1] ? first : [...first, { take: 'block' }, { put: 'block', on: nearest }];
}

/** The level way from the stands toward the lamp, along the light: the world axis nearest it. */
function towardLamp({ sim }: { sim: Sim }): Vec3 {
  const fromStand = sub(lampOf({ sim }), sim.position(standsOf({ sim })[1]));
  return Math.abs(fromStand[0]) >= Math.abs(fromStand[2]) ? [Math.sign(fromStand[0]), 0, 0] : [0, 0, Math.sign(fromStand[2])];
}

/**
 * The block taken, tipped a quarter turn toward the lamp (its top as first found, where one cube sits up on the rest, to
 * the lamp), and set in the stand straight ahead: three actions as the room counts them (a take, a quarter turn, a put).
 */
function tippedToLamp({ sim }: { sim: Sim }): SolutionStep[] {
  const toLamp = towardLamp({ sim });
  // A quarter turn about the level line square to the light takes what faced up to face the lamp.
  const turn = quatMul(quatAxisAngle(cross([0, 1, 0], toLamp), Math.PI / 2), sim.rotation('block'));
  return [{ take: 'block' }, { put: 'block', on: standsOf({ sim })[1], rot: eulerOf({ turn }) }];
}

/** How a shadow's squares stand to the painted shape's: 0 the same way up, 1 rotated in the screen's plane, 2 its
 * mirror image (rotated or not), 3 another shape. */
function likeness({ cast, painted }: { cast: Point[]; painted: Point[] }): number {
  const keysOf = ({ places }: { places: Point[] }): Set<string> => {
    const left = Math.min(...places.map(([right]) => right)), low = Math.min(...places.map(([, up]) => up));
    return new Set(places.map(([right, up]) => `${right - left},${up - low}`));
  };
  const castKeys = keysOf({ places: cast });
  const matches = ({ places }: { places: Point[] }) => {
    const keys = keysOf({ places });
    return keys.size === castKeys.size && [...keys].every((key) => castKeys.has(key));
  };
  const quarterTurned = ({ places }: { places: Point[] }): Point[] => places.map(([right, up]) => [-up, right]);
  let turned = painted;
  for (let quarters = 0; quarters < 4; quarters++) {
    if (matches({ places: turned })) return quarters === 0 ? 0 : 1;
    turned = quarterTurned({ places: turned });
  }
  let flipped: Point[] = painted.map(([right, up]) => [-right, up]);
  for (let quarters = 0; quarters < 4; quarters++) {
    if (matches({ places: flipped })) return 2;
    flipped = quarterTurned({ places: flipped });
  }
  return 3;
}

/** The solve in this room: of the room's own solutions (one a version: the block taken and set at its turn in its
 * stand, two steps; four or five actions as the room counts them, since each quarter turn of a carried piece is one),
 * the one that meets this room's goal, each tried on a fresh room. */
const solveCache = new WeakMap<RoomDesc, SolutionStep[]>();
function solve({ sim }: { sim: Sim }): SolutionStep[] {
  const known = solveCache.get(sim.desc);
  if (known) return known;
  for (let variant = 0; variant < variantCount(room); variant++) {
    const steps = solutionOf(room, variant), trial = atStart({ sim: new Sim(sim.desc) });
    try { play({ sim: trial, steps }); } catch { continue; }
    if (goalHolds({ sim: trial })) {
      solveCache.set(sim.desc, steps);
      return steps;
    }
  }
  throw new Error('none of the room\'s solutions meets its goal');
}

/** How many cubes tall the block stands now: its cubes' middles' spread up and down, by a cube's width (10 cm), and one. */
function cubesTall({ sim }: { sim: Sim }): number {
  const heights = cubeMiddles({ sim }).map((middle) => middle[1]);
  return Math.round((Math.max(...heights) - Math.min(...heights)) / 0.1) + 1;
}

/**
 * Which of the goal question's conditions the room, solved, shows: its shadow a square for each of the block's cubes
 * (1), the block unturned from how it lay (2), or turned over, the cube that sat on top now alone at the bottom (3);
 * else the block on its side, standing taller than it lay (three cubes where two) (0). -1 where the goal does not
 * hold, or none of them does.
 */
function goalOption({ sim }: { sim: Sim }): number {
  if (!goalHolds({ sim })) return -1;
  const startSim = atStart({ sim: new Sim(sim.desc) });
  if (shadowSquares({ sim }).squares.length === cubeMiddles({ sim }).length) return 1;
  if (quatAngle(sim.rotation('block'), startSim.rotation('block')) < 0.05) return 2;
  const onTop = cubeOut({ sim: startSim, way: [0, 1, 0] });
  if (onTop >= 0 && cubeOut({ sim, way: [0, -1, 0] }) === onTop) return 3;
  return cubesTall({ sim }) > cubesTall({ sim: startSim }) ? 0 : -1;
}

/** The hue of a colour like '#4fa8b8', in degrees (-1 for a grey). */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'shadow-play',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option the shadow filling the painted shape, which the other questions' comparing of the shadow with the
      // painted shape points to (an option alone in saying so would be picked for that). They differ in a condition
      // only the room tells: the block turned on its side in every solve, so neither as it lay nor turned over (both lie
      // flat, two cubes tall, and every shape is three), and its six cubes cast five squares or four, some behind others.
      // The right one adds a condition as the others do, so that none reads as the plain goal against three that each
      // add one.
      options: [
        'Fill the painted shape with the block\'s shadow, the block on its side',
        'Fill the painted shape with the block\'s shadow, one square per cube',
        'Fill the painted shape with the block\'s shadow, the block as it lies',
        'Fill the painted shape with the block\'s shadow, the block upside down',
      ],
      answer: 0,
      witness: 'The solve (the block taken, turned two quarter turns in v0 and v2 or three in v1, and set on its side in its one stand: four or five actions as the room counts them): the block stands on its side, three cubes tall where it lay two, its shadow fills the painted shape, five squares (four in v1) from its six cubes, and balloons fall. The goal is "Set the block in a cradle so that its shadow fills the shape on the screen." As it lies, or upside down, the block is flat, two cubes tall, and casts no shape three squares tall.',
      check: { witness: solve, read: goalOption },
    },
    {
      id: 'shape-colour',
      kind: 'perception',
      text: 'What colour is the shape painted on the screen?',
      // Every option a colour of two names, so the right one is not the only specific one, which would pick it out,
      // and no dark one to be told from a shadow by.
      options: ['Blue-green', 'Red-purple', 'Yellow-green', 'Orange-brown'],
      answer: 0,
      witness: 'The first view, in every version: the shape on the white screen at the right is painted a pale blue-green (the sherbet palette\'s goal colour, #4fa8b8); the block on the small table is purple.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const hue = hueOf({ color: paletteById(sim.desc.palette).goal });
          if (hue >= 160 && hue <= 210) return 0;
          if (hue >= 290 && hue <= 340) return 1;
          if (hue >= 65 && hue <= 110) return 2;
          return hue >= 15 && hue <= 45 ? 3 : -1;
        },
      },
    },
    {
      id: 'as-it-lies-squares',
      kind: 'intervention',
      text: 'If you set the block in a glass stand just as it lies on its small table, how many squares does its shadow show?',
      options: ['Three', 'Four', 'Five', 'Six'],
      answer: 1,
      witness: 'Take the block and set it, unturned, in the stand straight ahead (two actions): the lamp sees the flat block from its side, so the shadow is a row of three squares with a fourth above one end, an L of four lying down (from above, as the player sees it, it shows five; it has six cubes). The same in every stand and every version.',
      check: {
        witness: ({ sim }) => setAsItLies({ stand: standsOf({ sim })[1] }),
        read: ({ sim }) => {
          const { squares } = shadowSquares({ sim });
          return squares.length >= 3 && squares.length <= 6 ? squares.length - 3 : -1;
        },
      },
    },
    {
      id: 'second-stand-size',
      kind: 'intervention',
      text: 'If you set the block in the second glass stand from the lamp, how big are its shadow\'s squares beside the painted shape\'s?',
      options: SIZE,
      answer: [1, 0, 2],
      witness: 'Take the block and set it in the second stand from the lamp, straight ahead as first found (two actions): its shadow is 1.8 times the block, the painted shape\'s size in v0, larger than v1\'s (painted 1.29 times, the farthest stand\'s) and smaller than v2\'s (2.25 times, the nearest stand\'s). Any turn casts squares that size there.',
      check: { witness: ({ sim }) => setAsItLies({ stand: standsOf({ sim })[1] }), read: ({ sim }) => sizeOption(shadowSquares({ sim })) },
    },
    {
      id: 'stand-for-size',
      kind: 'hidden',
      text: 'In which glass stand does the block cast shadow squares the same size as the painted shape\'s?',
      options: ['The one nearest the lamp', 'The second from the lamp', 'The third from the lamp', 'The one nearest the screen'],
      answer: [1, 3, 0],
      witness: 'Take the block and set it in the second stand (two actions): its shadow\'s squares are the painted ones\' size in v0; larger in v1, so a stand farther from the lamp, the one nearest the screen; smaller in v2, so the one nearest the lamp. Taken and set there (four actions), they match. The shadow is the block enlarged by the lamp, the more the nearer it.',
      check: {
        witness: toShapeSize,
        read: ({ sim }) => (sizeOption(shadowSquares({ sim })) === 1 ? standHolding({ sim }) : -1),
      },
    },
    {
      id: 'tipped-to-lamp',
      kind: 'intervention',
      text: 'If you tip the block a quarter turn toward the lamp, then set it in a glass stand, what shape is its shadow?',
      options: ['The painted shape, the same way up', 'The painted shape, but rotated', 'The painted shape\'s mirror image', 'A different shape from the painted one'],
      answer: [2, 3, 1],
      witness: 'Take the block, tip it a quarter turn toward the lamp (its top, with the one cube that sits up on it, to the lamp), and set it in the stand straight ahead (three actions as the room counts them): the lamp sees the flat side with the odd cube, the F turned over. In v0, whose shape is the F, that is its mirror image; in v1, whose shape is an L of four, a shape of five; in v2, whose shape is the F turned over, the shape rotated a quarter turn.',
      check: {
        witness: tippedToLamp,
        read: ({ sim }) => {
          // The cube that stood on top as first found now stands out alone toward the lamp.
          const startSim = atStart({ sim: new Sim(sim.desc) });
          const onTop = cubeOut({ sim: startSim, way: [0, 1, 0] });
          if (onTop < 0 || cubeOut({ sim, way: towardLamp({ sim }) }) !== onTop || standHolding({ sim }) !== 1) return -1;
          return likeness({ cast: shadowSquares({ sim }).squares, painted: paintedSquares({ sim }) });
        },
      },
    },
  ],
});
