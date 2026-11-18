//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Light sheet's quiz: a dark booth, a grey plate on a stand that a click raises or lowers a cube's height, a lamp each
// side of it throwing a level sheet of light across it (the left one fixed and yellow, the right one blue, riding a post
// a cube a click, built level with the left), two plaques with shapes of squares on the back board, and a block of ten
// red cubes on a wooden table. The crux is the cross-section: a light cuts only the layer of cubes at its height, not
// the block's outline. The versions change the plaques' shapes, so which layer each lamp's light must cut follows.

import { solutionOf, variantCount } from '../../src/core/builder.ts';
import { rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/light-sheet.ts';
import { atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

/** A cube's height (metres): the block's cubes are 12 cm, and each click moves the plate, or the right lamp, by one. */
const CUBE = 0.12;
/** The sheets of light by the room's ids: the left lamp's (fixed) and the right lamp's (on its carriage). */
const LEFT_LIGHT = 'sheet', RIGHT_LIGHT = 'second sheet';

/** How many of the block's cubes a sheet of light cuts as the room stands now: one lit cut for each cube it meets. */
const cubesCut = ({ sim, sheet }: { sim: Sim; sheet: string }): number => sim.shadows!.sheet({ id: sheet }).cuts.length;

/** The height of a sheet of light now (metres). */
const lightHeight = ({ sim, sheet }: { sim: Sim; sheet: string }): number => sim.shadows!.frame({ id: sheet }).at[1];

/** How far a point stands to the right of the player's first view (metres along its right): the player first stands at
 * the spawn looking at `look`, so the right is the level direction square to that, clockwise from above. */
const rightOfFirstView = ({ sim, at }: { sim: Sim; at: Vec3 }): number => {
  const { at: [spawnX, spawnZ], look } = sim.desc.spawn;
  const facing = [look[0] - spawnX, look[2] - spawnZ], across = Math.hypot(facing[0], facing[1]);
  return ((at[0] - spawnX) * -facing[1] + (at[2] - spawnZ) * facing[0]) / across;
};

/** The hue (degrees) and spread (0 to 1, the largest channel less the smallest) of a colour like '#ffe36e'. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};

/** The block taken from its rack and set on the middle of the plate at a square turn (two actions): [0, 0, 0] is the
 * way up it lay, turned an eighth about the upright from the rack's slant to square with the plate. */
const ontoPlate = ({ sim, rot }: { sim: Sim; rot: Vec3 }): SolutionStep[] => {
  const plate = sim.position('stand');
  return [{ take: 'casting' }, { put: 'casting', at: [plate[0], sim.bounds('stand').max[1], plate[2]], rot }];
};

/** The plate clicked up a step at a time until the left lamp's light meets the block, at most five: how many steps it
 * took, or -1 where it never met it. The sim is left there. */
function raiseUntilLit({ sim }: { sim: Sim }): number {
  for (let steps = 0; steps <= 5; steps++) {
    if (cubesCut({ sim, sheet: LEFT_LIGHT }) > 0) return steps;
    if (steps < 5) play({ sim, steps: [{ click: 'lift', times: 1 }] });
  }
  return -1;
}

/**
 * The solve in this room: of the room's own solutions (one a version: the block taken, set on the plate at a turn, the
 * plate clicked up and the right lamp clicked, four actions), the one that opens it, each tried on a fresh room.
 */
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
  throw new Error('none of the room\'s solutions opens it');
}

/** The heights of the layers of the block's cubes as it stands now, bottom first (metres, each a layer's middle). */
function layerHeights({ sim }: { sim: Sim }): number[] {
  const at = sim.position('casting'), rotation = sim.rotation('casting');
  const heights = sim.desc.bodies.find((body) => body.id === 'casting')!.parts.map((part) => at[1] + rotate(rotation, part.at)[1]);
  const layers: number[] = [];
  for (const height of [...heights].sort((first, second) => first - second)) {
    if (!layers.length || height - layers[layers.length - 1] > CUBE / 2) layers.push(height);
  }
  return layers;
}

// Which layer of the block a lamp's light cuts in the solved room: asked of each lamp in the same words.
const LAYERS = ['The top layer', 'The middle layer', 'The bottom layer', 'None: it passes clear of the block'];
/** Which of LAYERS's options a sheet of light cuts with the room solved: the layer whose cubes' middles stand at its
 * height (within a quarter of a cube), or none; -1 where the room is not solved. */
const layerOption = ({ sim, sheet }: { sim: Sim; sheet: string }): number => {
  if (!goalHolds({ sim })) return -1;
  const layers = layerHeights({ sim }), light = lightHeight({ sim, sheet });
  if (layers.length !== 3) return -1;
  const level = layers.findIndex((height) => Math.abs(height - light) < CUBE / 4);
  // Bottom first: the bottom layer is the third option, the top the first.
  return level < 0 ? 3 : [2, 1, 0][level];
};

export default defineQuiz({
  room: 'light-sheet',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Which light goes with which plaque by the lights' colours, which no other question names, and the plaques by
      // side: told by side alone, pairing each lamp with the plaque on its own side gives the right option. Each
      // pairing names the left plaque first, so that the order of the words pairs neither colour with it. And which way
      // up the block stands, which only the room tells (on its side in every solve, never as it lay or upside down): "at
      // once" against "in turn" is told by the moving lamp and the two layer questions.
      options: [
        'Yellow light cuts the left shape, blue the right, block on its side',
        'Blue light cuts the left shape, yellow the right, block on its side',
        'Yellow light cuts the left shape, blue the right, block upside down',
        'Blue light cuts the left shape, yellow the right, block upside down',
      ],
      answer: 0,
      witness: 'The first view shows the left lamp\'s yellow slit and a yellow bar under the left plaque, a blue one under the right; the solve (the block set on the plate at the one turn, the plate clicked up and the right lamp clicked, four actions) drops the balloons once both sheets cut their plaques\' shapes together, the yellow lit lines in the left plaque\'s shape and the blue in the right\'s, the block on its side in every version (its own +z up in v0, -x in v1, -z in v2), no version\'s answer as it lay or upside down. The goal is "Set the casting so that each sheet of light cuts it in the shape painted on the wall on its lamp\'s side."',
      check: {
        witness: solve,
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          // The yellow sheet, and whether its plaque (the shape the goal holds its cut to) is on the left as first seen.
          const sheets = sim.desc.shadows!.sheets;
          const ofHue = ({ least, most }: { least: number; most: number }) => sheets.filter((sheet) => {
            const { hue, spread } = hueOf({ color: sheet.color });
            return spread > 0.3 && hue >= least && hue <= most;
          });
          const yellow = ofHue({ least: 35, most: 70 }), blue = ofHue({ least: 180, most: 250 });
          if (yellow.length !== 1 || blue.length !== 1) return -1;
          const plaqueSide = ({ sheet }: { sheet: { id: string } }) => rightOfFirstView({ sim, at: sim.shadows!.frame({ id: sheet.id, plaque: true }).at });
          const yellowSide = plaqueSide({ sheet: yellow[0] }), blueSide = plaqueSide({ sheet: blue[0] });
          const pairing = yellowSide < -0.2 && blueSide > 0.2 ? 0 : yellowSide > 0.2 && blueSide < -0.2 ? 1 : -1;
          // Which way up the block stands: its own up (as it lay on its rack) now level, on its side, or pointing down.
          const ownUp = rotate(sim.rotation('casting'), [0, 1, 0])[1];
          const wayUp = Math.abs(ownUp) < 0.1 ? 0 : ownUp < -0.9 ? 2 : -1;
          return pairing < 0 || wayUp < 0 ? -1 : wayUp + pairing;
        },
      },
    },
    {
      id: 'block-place',
      kind: 'perception',
      text: 'Where is the block of cubes when you first see the room?',
      options: ['On a wooden table at the right', 'On a wooden table at the left', 'On the floor at the right', 'On the floor at the left'],
      answer: 0,
      witness: 'The first view, in every version: the block of red cubes sits on a small wooden table on four legs in the room\'s back right corner, at the right of the view; the plate on its stand is in the middle.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // On the rack (a wooden top 70 cm up on four legs) or on the floor; at the right of the first view or the left.
          const onTable = sim.bounds('casting').min[1] > 0.4;
          const right = rightOfFirstView({ sim, at: sim.position('casting') });
          if (Math.abs(right) < 0.3) return -1;
          return (onTable ? 0 : 2) + (right > 0 ? 0 : 1);
        },
      },
    },
    {
      id: 'lamp-travel',
      kind: 'wiring',
      text: 'How many clicks down its post can the lamp at the right go from where it starts?',
      // How far the lamp's bar takes it, not which bar a right click works: the plate's starting at its lowest follows,
      // from the words alone, from a right click's lowering and the light's being met by clicks of the plate.
      options: ['Two', 'Three', 'Four', 'Five'],
      answer: 2,
      witness: 'Right-click the bar on the right lamp\'s carriage until it goes no further (six clicks at most, two actions): the lamp, built level with the left lamp at the middle of its nine stops, slides a cube\'s height down its post at each of the first four, its light with it, and the fifth is refused ("It goes no further that way").',
      check: {
        tolerant: true,
        witness: [{ click: 'lamp', times: -6 }],
        read: ({ motion, refused }) => {
          // The clicks the lamp took before one was refused, by how far it went; none refused, it goes more than five.
          if (!refused.includes(0)) return -1;
          const clicks = Math.round(motion.get('lamp carriage')!.metres / CUBE);
          return ({ 2: 0, 3: 1, 4: 2, 5: 3 } as Record<number, number>)[clicks] ?? -1;
        },
      },
    },
    {
      id: 'steps-to-the-light',
      kind: 'intervention',
      text: 'If you set the block of cubes on the grey plate, how many clicks on the plate\'s bar until the left lamp\'s light first meets it?',
      // No "None" option and no other question saying which way the plate goes: words such as "must the plate rise" or
      // "raise the plate until the light meets it" would say the plate starts low.
      options: ['One', 'Two', 'Three', 'Four', 'Five'],
      answer: 1,
      witness: 'Take the block, turn it square and set it on the plate (two actions; at any square turn it stands three cubes tall), then click the plate up a step at a time: nothing is lit after one click, and after the second the light runs round the top layer\'s cubes (four actions). Built at its lowest, the plate stands the block\'s top a cube and a half under the light.',
      check: {
        witness: ({ sim }) => ontoPlate({ sim, rot: [0, 0, 0] }),
        read: ({ sim }) => {
          if (sim.held() !== null) return -1;
          const steps = raiseUntilLit({ sim });
          return steps >= 1 && steps <= 5 ? steps - 1 : -1;
        },
      },
    },
    {
      id: 'first-cut-as-it-lay',
      kind: 'intervention',
      text: 'If you set the block on the plate the way up it lay, how many cubes does the left lamp\'s light cut where it first meets the block?',
      // One move in the premise, and nothing said of how the light comes to meet the block (see steps-to-the-light).
      options: ['One', 'Two', 'Three', 'Six'],
      answer: 1,
      witness: 'Take the block, turn it an eighth about the upright to square it, set it on the plate, and click the plate up twice (four actions): the light first meets the block\'s top layer, the two cubes on top as it lay, and a lit line runs round each. Its outline from above is six squares; its middle layer is three and its bottom five.',
      check: {
        witness: ({ sim }) => ontoPlate({ sim, rot: [0, 0, 0] }),
        read: ({ sim }) => {
          if (sim.held() !== null || raiseUntilLit({ sim }) < 0) return -1;
          const cut = cubesCut({ sim, sheet: LEFT_LIGHT });
          return ({ 1: 0, 2: 1, 3: 2, 6: 3 } as Record<number, number>)[cut] ?? -1;
        },
      },
    },
    {
      id: 'left-light-layer',
      kind: 'hidden',
      text: 'To solve the room, which layer of the block\'s cubes must the left lamp\'s light cut?',
      options: LAYERS,
      answer: [0, 1, 2],
      witness: 'The solve (four actions: the block taken and set on the plate at the one turn, the plate clicked up, the right lamp clicked): the left plaque\'s shape is a layer of six cubes, which the left lamp\'s light cuts with the plate clicked up two in v0 (the top layer, the block on its side), three in v1 (the middle) and four in v2 (the bottom, the block the other way up from v0).',
      check: { witness: solve, read: ({ sim }) => layerOption({ sim, sheet: LEFT_LIGHT }) },
    },
    {
      id: 'right-light-layer',
      kind: 'hidden',
      text: 'To solve the room, which layer of the block\'s cubes must the right lamp\'s light cut?',
      options: LAYERS,
      answer: [2, 0, 0],
      witness: 'The solve (four actions): the right plaque\'s shape is a layer of three cubes, which the right lamp\'s light cuts at the bottom in v0 (the lamp clicked two steps down, under the left lamp\'s light on the top layer), and at the top in v1 (one step up, over the left\'s on the middle) and v2 (two steps up, the left\'s on the bottom). The right lamp starts level with the left, its light on the same layer, which no version\'s answer is.',
      check: { witness: solve, read: ({ sim }) => layerOption({ sim, sheet: RIGHT_LIGHT }) },
    },
  ],
});
