//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Millstone windlass's quiz: three barrels on one shaft, turned by a weak crank; the millstone's rope comes off the middle
// barrel, round a block on the stone and up to a hook in a yellow ring, and the hook hangs on either outer barrel too,
// which then pays rope out as the middle one winds it in. The crux is that the stone rises by half the difference: the
// ring and a much thinner barrel hold the crank back, a twin of the middle one turns freely, and one a little thinner or
// fatter raises the stone. The versions change the barrels' sizes, so what each barrel does, and the way up, follow.

import { length, sub } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

// The crank's ways, in Sim.click's terms: +1 turns the shaft so the barrels' fronts rise and their tops roll away from
// the player (the rope comes down off the middle barrel's front, so this way winds it on); -1 rolls them toward the
// player. A player's click goes either way, by the spot it pushes (a barrel's top or the crank's hub winds on, the
// crank's handle hanging below pays out), so the questions name the way by what the middle barrel does, never by the
// mouse button.
const AWAY = 1, TOWARD = -1;
type Way = typeof AWAY | typeof TOWARD;
type Place = 'ring' | 'left' | 'right';

/** The moves that hang the hook on an outer barrel: taken from its ring and set on the barrel's latch, behind the yellow
 * catch over the barrel's crown (two actions). None for the ring, where it hangs as first found. */
const hangOn = ({ place }: { place: Place }): SolutionStep[] =>
  place === 'ring' ? [] : [{ take: 'hook' }, { put: 'hook', on: `${place} latch` }];

/** So many clicks of the crank one way (one action for up to five). */
const crankWay = ({ way, clicks }: { way: Way; clicks: number }): SolutionStep => ({ click: 'crank', times: way * clicks });

/** How far the shaft has turned from the start, in degrees, signed as Sim.click's ways (positive is AWAY). */
const crankAngle = ({ sim }: { sim: Sim }): number => (sim.jointPosition(sim.handle('crank').joint) * 180) / Math.PI;

/** The millstone's height, metres. */
const stoneHeight = ({ sim }: { sim: Sim }): number => sim.position('millstone')[1];

/** The room as first found, for what a read compares with: the shaft's angle and the stone's height there. */
function firstFound({ desc }: { desc: RoomDesc }): { angle: number; height: number } {
  const fresh = atStart({ sim: new Sim(desc) });
  return { angle: crankAngle({ sim: fresh }), height: stoneHeight({ sim: fresh }) };
}

/** How much longer the rope is than the path it runs along, metres: next to none while it is taut, and as much as an
 * outer barrel or the middle one has paid out while the stone lies on the floor, the rope then drawn sagging. */
function slackOf({ sim }: { sim: Sim }): number {
  const path = sim.cablePath('rope');
  const pathLength = path.slice(1).reduce((sum, point, index) => sum + length(sub(point, path[index])), 0);
  return sim.cableLength('rope') - pathLength;
}

// What five clicks of the crank one way come to, as a frame shows it: the stone up (12 cm), the crank turning with the
// rope as taut as it was (an outer barrel the middle one's size pays out what it winds in), turning with the rope
// paid out and sagging (24 cm of it, or 63 off the middle barrel in the ring), or held back and not turning at all.
const OUTCOME = [
  'The crank turns, and the millstone rises',
  'The crank turns, the rope taut, the millstone still down',
  'The crank turns, the rope slack, the millstone still down',
  'The crank is held back, the millstone still down',
];
/** Which of OUTCOME's options the room shows, compared with the room as first found; -1 for a rope neither plainly taut
 * nor plainly slack. */
function outcomeOption({ sim }: { sim: Sim }): number {
  const start = firstFound({ desc: sim.desc });
  if (Math.abs(crankAngle({ sim }) - start.angle) < SEEN.degrees) return 3;
  if (stoneHeight({ sim }) - start.height >= SEEN.metres) return 0;
  const slack = slackOf({ sim });
  if (slack < 0.03) return 1;
  return slack > 0.08 ? 2 : -1;
}

/** Whether the hook hangs where the witness hung it, so that a read is of the barrel the question asks about. */
const hangsOn = ({ sim, place }: { sim: Sim; place: Place }): boolean =>
  sim.seated(place === 'ring' ? 'eye' : `${place} barrel`) === 'hook';

/** Where the hook hangs, and which way the crank turns, for five clicks to raise the stone, each of the six tried on a
 * fresh room: the room's answer, found in the room. Null where none does, or more than one, which would leave the
 * question raising-move two right options. */
function raisingMove({ desc }: { desc: RoomDesc }): { place: Place; way: Way } | null {
  const start = firstFound({ desc });
  const raising: { place: Place; way: Way }[] = [];
  for (const place of ['ring', 'left', 'right'] as const) {
    for (const way of [AWAY, TOWARD] as const) {
      const sim = atStart({ sim: new Sim(desc) });
      play({ sim, steps: [...hangOn({ place }), crankWay({ way, clicks: 5 })] });
      if (stoneHeight({ sim }) - start.height >= SEEN.metres) raising.push({ place, way });
    }
  }
  return raising.length === 1 ? raising[0] : null;
}

// Where the hook hangs and which way the middle barrel's top rolls, as raising-move's options give them, by index.
const RAISING_MOVE: { place: Place; way: Way }[] = [
  { place: 'left', way: AWAY }, { place: 'left', way: TOWARD }, { place: 'right', way: AWAY }, { place: 'right', way: TOWARD },
];

/** The hue of a colour like '#3f8fc4', in degrees, and its lightness, 0 to 1. */
function hueOf({ color }: { color: string }): { hue: number; lightness: number } {
  const value = parseInt(color.replace('#', ''), 16);
  const [red, green, blue] = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => channel / 255);
  const highest = Math.max(red, green, blue), lowest = Math.min(red, green, blue), spread = highest - lowest;
  const lightness = (highest + lowest) / 2;
  if (spread === 0) return { hue: 0, lightness };
  const sector = highest === red ? ((green - blue) / spread) % 6 : highest === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness };
}

// The colours barrel-colour's options name, by index, as hues a drawn barrel would show.
const BARREL_COLOUR = ['blue', 'red', 'yellow', 'brown'] as const;
/** Which of BARREL_COLOUR a colour is, or null for none of them. */
function colourName({ color }: { color: string }): (typeof BARREL_COLOUR)[number] | null {
  const { hue, lightness } = hueOf({ color });
  if (hue >= 190 && hue < 250) return 'blue';
  if (hue >= 335 || hue < 15) return 'red';
  if (hue >= 40 && hue < 70 && lightness > 0.45) return 'yellow';
  return hue >= 15 && hue < 45 && lightness <= 0.45 ? 'brown' : null;
}

/** The colours the left and right barrels are drawn in: the shaft's two barrel-long cylinders away from its middle,
 * each in its own colour if it has one, or else in the palette's colour for the parts a player works, as the view
 * draws them (src/view/scene.ts). */
function outerBarrelColours({ sim }: { sim: Sim }): string[] {
  const shaft = sim.desc.bodies.find((body) => body.id === 'shaft')!;
  const palette = paletteById(sim.desc.palette);
  const outer = shaft.parts.filter((shaftPart) => shaftPart.shape.kind === 'cylinder' && shaftPart.shape.height > 0.1
    && shaftPart.shape.height < 0.3 && Math.abs(shaftPart.at[0]) > 0.15);
  return outer.map((barrel) => {
    if (barrel.metal) return '#808080'; // drawn in its metal's grey, none of the options' colours
    if (barrel.color !== undefined) return colourIn({ palette, colour: barrel.color });
    return shaft.role === 'worked' ? palette.worked : palette.fixed;
  });
}

export default defineQuiz({
  room: 'differential-windlass',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Raise the millstone halfway up to the barrels',
        'Raise the millstone up level with the yellow ring',
        'Raise the millstone until its block meets the middle barrel',
        'Raise the millstone just clear of the floor',
      ],
      answer: 0,
      // Not "into the outline": the only option naming a mark, where the player is asked for a visually indicated solved
      // state, it would be the right one blind. The outline is plain in the first view, about halfway from the stone up
      // to the barrels (the stone's top in it 47% of the way from where it rests to the barrels' undersides).
      witness: 'The solve: the hook hung on the outer barrel that raises the stone, the crank turned that way nineteen clicks; the millstone comes up 46 cm into the pale outline above it, about halfway to the barrels, and the room is solved. The goal is "Raise the millstone into its outline."',
    },
    {
      id: 'barrel-colour',
      kind: 'perception',
      // Not where the crank is (the right end of the shaft): blind, it would be put there because a right-handed crank
      // goes there.
      text: 'What colour are the left and right barrels on the shaft?',
      options: ['Blue', 'Red', 'Yellow', 'Brown'],
      answer: 0,
      witness: 'The first view, in every version: the two outer barrels are bright blue between dark iron rims, small or large; the middle one is blue too under its brown rope, and a small yellow catch stands over each outer one.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const names = outerBarrelColours({ sim }).map((color) => colourName({ color }));
          if (names.length !== 2 || names[0] !== names[1] || names[0] === null) return -1;
          return BARREL_COLOUR.indexOf(names[0]);
        },
      },
    },
    {
      id: 'ring-ways',
      // What a click on the room's one control does as first found. No question asks which way winds the rope on: a
      // reader who has not seen the room takes the rope to come off the barrel's front, as it does, and would be right
      // blind.
      kind: 'wiring',
      text: 'As first found, with the hook in its yellow ring, which way will the crank turn the middle barrel?',
      options: [
        'Either way, its top rolling away or toward you',
        'Only with its top rolling away from you',
        'Only with its top rolling toward you',
        'Neither way: something holds it fast',
      ],
      answer: 2,
      witness: 'A click each way as first found (two actions): the top away from you, winding on, and the crank is held back ("Something is holding it back"), since on the plain two-fall tackle the stone asks 48 or 60 N·m of a crank that gives 30; the top toward you, paying out, and it turns, the rope sagging.',
      check: {
        witness: [crankWay({ way: AWAY, clicks: 1 }), crankWay({ way: TOWARD, clicks: 1 })],
        read: ({ sim }) => {
          const start = firstFound({ desc: sim.desc });
          // The first click alone, played again on a fresh room, for where the crank stood between the two.
          const between = atStart({ sim: new Sim(sim.desc) });
          play({ sim: between, steps: [crankWay({ way: AWAY, clicks: 1 })] });
          const afterAway = crankAngle({ sim: between });
          const turnsAway = afterAway - start.angle >= SEEN.degrees;
          const turnsToward = afterAway - crankAngle({ sim }) >= SEEN.degrees;
          if (turnsAway && turnsToward) return 0;
          if (turnsAway) return 1;
          return turnsToward ? 2 : 3;
        },
      },
    },
    {
      id: 'left-barrel-away',
      kind: 'intervention',
      text: 'If you hang the hook on the left barrel, then turn the crank five clicks, the middle barrel\'s top rolling away from you, what happens?',
      options: OUTCOME,
      answer: [0, 1, 3],
      witness: 'The hook taken from its ring and set on the left barrel\'s yellow catch, then five clicks winding on (three actions). v0, the left barrel 6 cm thinner than the middle one: it pays out less than the middle one winds in, and the stone rises 12 cm. v1, the middle one\'s twin: it pays out as fast, the crank turns and nothing moves. v2, 14 cm thinner: the crank is held back.',
      check: {
        witness: [...hangOn({ place: 'left' }), crankWay({ way: AWAY, clicks: 5 })],
        read: ({ sim }) => (hangsOn({ sim, place: 'left' }) ? outcomeOption({ sim }) : -1),
      },
    },
    {
      id: 'right-barrel-toward',
      kind: 'intervention',
      text: 'If you hang the hook on the right barrel, then turn the crank five clicks, the middle barrel\'s top rolling toward you, what happens?',
      options: OUTCOME,
      answer: [1, 0, 2],
      witness: 'The hook set on the right barrel\'s yellow catch, then five clicks paying out (three actions). v0, the middle one\'s twin: the crank turns and nothing moves. v1, 6 cm fatter: it winds in more than the middle one pays out, and the stone rises 12 cm. v2, 6 cm thinner: it winds in less, the rope pays out 24 cm and sags, the stone on the floor.',
      check: {
        witness: [...hangOn({ place: 'right' }), crankWay({ way: TOWARD, clicks: 5 })],
        read: ({ sim }) => (hangsOn({ sim, place: 'right' }) ? outcomeOption({ sim }) : -1),
      },
    },
    {
      id: 'raising-move',
      kind: 'hidden',
      text: 'To raise the millstone, where must the hook hang, and which way must the middle barrel\'s top roll?',
      // Each barrel each way, and not the ring: blind, its one option (the ring, the top away) would read as the plain
      // first try, so that the top away winding the rope on would be picked out by it.
      options: [
        'On the left barrel, rolling away from you',
        'On the left barrel, rolling toward you',
        'On the right barrel, rolling away from you',
        'On the right barrel, rolling toward you',
      ],
      answer: [0, 3, 2],
      witness: 'The solve\'s first moves (three actions): the hook on the outer barrel a little thinner or fatter than the middle one, five clicks the way that takes in more rope than it pays out, and the stone rises 12 cm. On v0\'s thinner left barrel and v2\'s thinner right one, the top rolling away from you; on v1\'s fatter right one, toward you, where the middle barrel pays rope out as the stone rises. Each other place and way, the ring too, leaves the stone down.',
      check: {
        witness: ({ sim }) => {
          const found = raisingMove({ desc: sim.desc });
          return found ? [...hangOn({ place: found.place }), crankWay({ way: found.way, clicks: 5 })] : [];
        },
        read: ({ sim }) => {
          const start = firstFound({ desc: sim.desc });
          if (stoneHeight({ sim }) - start.height < SEEN.metres) return -1;
          const turned = crankAngle({ sim }) - start.angle;
          if (Math.abs(turned) < SEEN.degrees) return -1;
          const way: Way = turned > 0 ? AWAY : TOWARD;
          const place = (['ring', 'left', 'right'] as const).find((candidate) => hangsOn({ sim, place: candidate }));
          return RAISING_MOVE.findIndex((option) => option.place === place && option.way === way);
        },
      },
    },
  ],
});
