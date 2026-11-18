//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Service lift's quiz: a hand-cranked lift whose car stands at the foot of its shaft, the drive from the crank to the
// cable drum broken twice in plain view: the upright shaft beside the crank stands bare, its gear one of three on the
// table at the right, and the chain to the drum hangs slack under a jockey arm propped up on a peg. The crux is that only
// the gear whose teeth reach the crank's meshes, and that the chain drives only once the peg is out. The versions change
// the crank's gear and how far it stands from the bare shaft, so which gear goes on, and which the crank turns, follow it.

import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, tryPlay, turned, visiblyMoved } from '../quiz.ts';

/** The three gears on the table, by their names in the room. */
const GEARS = ['twenty', 'thirty', 'forty'];
const CRANK = 'crank';
/** How many stops the crank is clicked to show what it turns: one action, the crank a quarter turn round. */
const CLICKS = 2;

/** Where a gear goes on the bare shaft: the axle's seat, the same in every version. */
const axleOf = ({ desc }: { desc: RoomDesc }): Vec3 => desc.seats.find((seat) => seat.id === 'axle')!.at;

/**
 * The table's gears nearest the crank first, by how far each lies from it across the floor as first found. The
 * questions name them so, not by size, so that a blind reader cannot pick the middle-sized one as the one that fits.
 */
function gearsFromCrank({ desc }: { desc: RoomDesc }): string[] {
  const sim = atStart({ sim: new Sim(desc) });
  const crankAt = sim.position(CRANK);
  const away = (gear: string): number => { const at = sim.position(gear); return Math.hypot(at[0] - crankAt[0], at[2] - crankAt[2]); };
  return [...GEARS].sort((first, second) => away(first) - away(second));
}

/** A gear taken from the table and set on the bare shaft, then the crank clicked: three actions. */
const gearThenCrank = ({ desc, gear, times = CLICKS }: { desc: RoomDesc; gear: string; times?: number }): SolutionStep[] => [
  { take: gear }, { put: gear, at: axleOf({ desc }) }, { click: CRANK, times },
];

/**
 * The gears the crank turns once set on the bare shaft, each tried on a fresh room as first found: set on, then the
 * crank clicked, and the upright shaft under the gear seen to turn. The room decides; the quiz holds that one does.
 */
function meshingGears({ desc }: { desc: RoomDesc }): string[] {
  return GEARS.filter((gear) => {
    const sim = atStart({ sim: new Sim(desc) });
    const { motion, refused } = tryPlay({ sim, steps: gearThenCrank({ desc, gear }) });
    return refused.length === 0 && sim.seated('axle') === gear && visiblyMoved({ motion, body: 'upright shaft' });
  });
}

/** The gear the crank turns set on the bare shaft, then the crank clicked so many stops: three actions. */
const meshingThenCrank = ({ sim, times }: { sim: Sim; times: number }): SolutionStep[] =>
  gearThenCrank({ desc: sim.desc, gear: meshingGears({ desc: sim.desc })[0] ?? 'thirty', times });

// What a gear does set on the bare shaft, as the frame after the put shows it: refused (its pale copy red at the
// shaft), on with its teeth in the crank's gear's, on with a plain gap to it, or on askew against it (which the seat,
// laying every gear flat, never gives).
const ONTO_SHAFT = [
  'It will not go on: the shaft refuses it',
  'It goes on, its teeth in the crank gear\'s teeth',
  'It goes on, with a gap left to the crank\'s gear',
  'It goes on tilted, propped on the crank\'s gear',
];
const ontoShaftCheck = ({ place }: { place: 0 | 1 | 2 }) => ({
  witness: ({ sim }: { sim: Sim }): SolutionStep[] => {
    const gear = gearsFromCrank({ desc: sim.desc })[place];
    return [{ take: gear }, { put: gear, at: axleOf({ desc: sim.desc }) }];
  },
  tolerant: true,
  read: ({ sim, refused }: { sim: Sim; refused: number[] }): number => {
    if (refused.includes(0)) return -1;
    if (refused.includes(1)) return 0;
    if (sim.seated('axle') !== gearsFromCrank({ desc: sim.desc })[place]) return -1;
    // Whether its teeth meet the crank's, as a click of the crank (a third action) shows: it turns with it or stays.
    const motion = play({ sim, steps: [{ click: CRANK, times: CLICKS }] });
    if (!visiblyMoved({ motion, body: CRANK })) return -1;
    return visiblyMoved({ motion, body: 'upright shaft' }) ? 1 : 2;
  },
});

/** How far the jockey arm has tilted, in degrees: it is built level and turns about the room's z axis, so a positive
 * tilt leaves its left end the lower (its pivot is at its right end, so that is the end that drops), a negative its
 * right. */
const armTilt = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'arm', axis: [0, 0, 1] });

/** The hue (degrees) and lightness (0 to 1) of a colour like '#6fa8d0'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
};

export default defineQuiz({
  room: 'service-lift',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option raises the car to the top landing, so that a lift's usual goal picks none out; they differ in what
      // goes with it, each something the room's parts could ask: the peg as a pin to hold the car, the arm as a lock on
      // it, a trip back down. Read as a pawl that keeps the car up once raised, the arm points to the car left there;
      // the arm's lock, that reading as an option of its own, takes that reason off the right one.
      options: [
        'Raise the lift car to the top landing and leave it there',
        'Raise the lift car to the top landing, then lower it again',
        'Raise the lift car to the top landing and lock it with the arm',
        'Raise the lift car to the top landing and pin it with the peg',
      ],
      answer: 0,
      witness: 'The first view shows the car\'s green outline level with the top landing; the solve (the gear that meshes on the bare shaft, the peg out of its upper slot, forty clicks) winds the car up into it, where the drum stops and holds it, and the room is solved. The goal is "Bring the lift car up to the top landing in its outline."',
    },
    {
      id: 'car-colour',
      kind: 'perception',
      text: 'What colour is the lift car at the foot of its shaft?',
      options: ['Blue', 'Green', 'Orange', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: a pale blue open box at the foot of the shaft between the two dark guides, its green outline up by the landing.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The car's colour is its box's, the commonest among its parts (its bail is iron).
          const colours = sim.desc.bodies.find((body) => body.id === 'car')!.parts.map((part) => part.color ?? '');
          const commonest = colours.reduce((best, colour) => (colours.filter((other) => other === colour).length > colours.filter((other) => other === best).length ? colour : best));
          const { hue, lightness } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: commonest }) });
          if (lightness > 0.92) return -1;
          if (hue >= 185 && hue <= 260) return 0;
          if (hue >= 90 && hue <= 160) return 1;
          if (hue >= 12 && hue < 40) return 2;
          return hue >= 40 && hue <= 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'nearest-gear-turns',
      kind: 'wiring',
      text: 'If you take the gear nearest the crank off the table and set it on the bare shaft left of the crank, what does a click of the crank turn?',
      // Of one gear, not "which gear": named by place in their row, the three would leave a middle one, in v0 the one
      // that fits, to be picked as the gear that is just right. The one nearest the crank (the smallest, as the first
      // view shows) goes on in every version, and a reader who takes it for the wrong size is left three ways for it
      // not to turn with the crank, not one.
      options: [
        'Both gears, the one set on turning with the crank\'s',
        'The crank\'s gear alone; the one set on stays still',
        'The crank\'s gear a little way, until it jams',
        'Neither gear: the crank is jammed and will not move',
      ],
      answer: [1, 0, 1],
      witness: 'The gear nearest the crank, the smallest (20 teeth), taken from the table and set on the bare shaft, then the crank clicked two stops (three actions). In v0 and v2 it sits with a plain gap to the crank\'s gear (5 cm in v0, 10 cm in v2) and the crank\'s gear turns alone. In v1 it reaches the crank\'s 12-tooth gear exactly and turns with it, the upright shaft and bevel gears with it.',
      check: {
        witness: ({ sim }) => gearThenCrank({ desc: sim.desc, gear: gearsFromCrank({ desc: sim.desc })[0] }),
        read: ({ sim, motion }) => {
          if (sim.seated('axle') !== gearsFromCrank({ desc: sim.desc })[0]) return -1;
          // How far the crank went of the quarter turn its two stops make: most of it, a part, or none.
          const crankDegrees = motion.get(CRANK)!.degrees;
          if (visiblyMoved({ motion, body: 'upright shaft' })) return crankDegrees >= 60 ? 0 : -1;
          if (crankDegrees >= 60) return 1;
          return crankDegrees >= SEEN.degrees ? 2 : 3;
        },
      },
    },
    {
      id: 'largest-on-shaft',
      kind: 'intervention',
      // By where it lies, not "the largest", which would tell from the words alone that it overlaps the crank's gear.
      text: 'If you take the gear farthest from the crank off the table and set it on the bare shaft, what happens?',
      options: ONTO_SHAFT,
      answer: [0, 0, 1],
      witness: 'The gear farthest from the crank, the largest (40 teeth), taken and set on the bare shaft (two actions), and a click of the crank (a third) to see whether their teeth meet. In v0 and v1 it would overlap the crank\'s gear: its pale copy is red at the shaft and it will not go on. In v2 it reaches the crank\'s 24-tooth gear exactly: it goes on, its teeth in the pinion\'s, and turns with the crank.',
      check: ontoShaftCheck({ place: 2 }),
    },
    {
      id: 'peg-out',
      kind: 'intervention',
      text: 'If you take the yellow peg out of the bracket on the back wall, what does the arm above it do?',
      // Which end drops, crossed with how far: the arm's pivot is at its right end, which its words do not say, so that
      // an arm coming to rest on something below it leaves two options standing, not one.
      options: [
        'Its left end drops partway, then it stops',
        'Its left end drops until the arm hangs straight down',
        'Its right end drops partway, then it stops',
        'Its right end drops until the arm hangs straight down',
      ],
      answer: 0,
      witness: 'Take the peg (one action): the arm, propped on it, swings its left end down 23 degrees about its pivot at the right until the small sprocket under that end has pressed the chain\'s upper run 15 cm out of line and drawn it taut, and stops there, held by the chain.',
      check: {
        witness: [{ take: 'peg' }],
        read: ({ sim }) => {
          if (sim.held() !== 'peg') return -1;
          const tilt = armTilt({ sim });
          const end = tilt > 0 ? 0 : 2;
          if (Math.abs(tilt) >= 60) return end + 1;
          return Math.abs(tilt) >= 10 && Math.abs(tilt) <= 45 ? end : -1;
        },
      },
    },
    {
      id: 'drive-reach',
      kind: 'hidden',
      text: 'Once a gear set on the bare shaft turns with the crank, how far along the machine does a click of the crank turn things?',
      // Each option names where the turning stops, so that none stands out by naming a part the others do not.
      options: [
        'As far as the bevel gears below it, but no further',
        'As far as the big sprocket, but not the drum',
        'As far as the drum, but the lift car stays where it is',
        'All the way: the drum turns and the lift car rises',
      ],
      answer: 1,
      witness: 'The gear that meshes set on the bare shaft, then the crank clicked five stops (three actions): the upright shaft, the bevel gears and the cross shaft with its big sprocket at the back wall turn, but the chain hangs slack round that sprocket, which turns inside it, and the drum and the car stay still, in every version.',
      check: {
        witness: ({ sim }) => meshingThenCrank({ sim, times: 5 }),
        read: ({ sim, motion }) => {
          if (!sim.seated('axle')) return -1;
          const carRose = sim.position('car')[1] - atStart({ sim: new Sim(sim.desc) }).position('car')[1] >= SEEN.metres;
          if (visiblyMoved({ motion, body: 'drum' })) return carRose ? 3 : 2;
          if (carRose) return -1;
          if (visiblyMoved({ motion, body: 'cross shaft' })) return 1;
          return visiblyMoved({ motion, body: 'upright shaft' }) ? 0 : -1;
        },
      },
    },
  ],
});
