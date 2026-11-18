//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cart and crate's quiz: a blue cart on a track, its buffers at a heavy crate, a crank on one of its three feet, and an
// iron weight (a squat cylinder) on a stool. The crux is that the cranked foot is a rubber tyre that grips only as hard
// as it is pressed: bare, it turns in place, and only the weight in the tray right over it lets the crank shove the
// crate; over a skid it does nothing. The versions change which foot is the tyre, so which foot the crank turns, which
// tray works, and what the weight does in the back tray or the near front tray all follow the version.

import type { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { add, dot, normalize, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, defineQuiz, turned, visiblyMoved, type Motion } from '../quiz.ts';

/** The clicks the crank is given after the weight goes in a tray: three stops (one action), 16 cm of crate where the
 * tyre grips, where one stop moves it only 4 cm. */
const CLICKS = 3;

/** Two trays, from the cart's middle along the track and across it (the room's CORNERS), the same in every version:
 * the one at the back, away from the crate, and the one by the crate on the near side (more z). */
const BACK_TRAY: [number, number] = [-0.25, 0];
const NEAR_TRAY: [number, number] = [0.3, 0.14];

/** The weight taken from its stool and set in the tray at so far from the cart's middle, then the crank worked three
 * stops `way` (1, the handle's own way, which clockwiseWay finds clockwise as the player first faces the crank; or -1):
 * three actions. */
const weightInTray = ({ offset, way = 1 }: { offset: [number, number]; way?: 1 | -1 }): SolutionStep[] => [
  { take: 'weight' }, { put: 'weight', on: 'cart', offset }, { click: 'crank', times: way * CLICKS },
];

/** The line of sight from where the player first stands (the room's spawn, at eye height) to the crank's handle, on the
 * axle's near end, as a unit vector. */
const sightToCrank = ({ sim }: { sim: Sim }): Vec3 => {
  const crank = sim.handle('crank');
  const handleSpot = add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  return normalize(sub(handleSpot, eye));
};

/**
 * The way of a click on the crank, in Sim.click's terms (1, the handle's own way, or -1), that turns it clockwise as the
 * player sees it from where it first stands, face on to it: by the crank's spin for a click by the handle's way
 * (Sim.clickMotion) against the line of sight, a turn right-handed about which is clockwise as seen (src/play/push.ts).
 */
function clockwiseWay({ sim }: { sim: Sim }): 1 | -1 {
  const crank = sim.handle('crank');
  const handleSpot = add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
  const spin = sim.clickMotion({ handleId: crank.id, at: handleSpot })?.spin;
  if (!spin) throw new Error('the crank has no turn to read');
  const along = dot(normalize(spin), sightToCrank({ sim }));
  // Face on, as push.ts's clockwise rule asks, or its way would not be plain to see.
  if (Math.abs(along) < TURN_SQUARE) throw new Error('the crank is not seen face on from the start');
  return along > 0 ? 1 : -1;
}

/**
 * Which of the cart's three corners a point on it is at, as the player first faces it (looking along the room's -z,
 * the crate to the right, at more x): 0 at the back, away from the crate; 1 by the crate on the near side (more z);
 * 2 by the crate on the far side. The options of the questions on feet and trays are in this order.
 */
const cornerOf = ({ sim, at }: { sim: Sim; at: number[] }): number => {
  const [cartX, , cartZ] = sim.position('cart');
  if (at[0] < cartX) return 0;
  return at[2] > cartZ ? 1 : 2;
};
const CORNERS = [
  'The one at its back, away from the crate',
  'The one by the crate, on the side nearer you',
  'The one by the crate, on the side away from you',
];

// What three clicks of the crank do with the weight in a tray, asked of two trays in the same words, so that neither
// question marks its tray as the trap. A failure is told by the foot that turns in place, so that each version has a
// right option of its own: "it fails" is not right two versions in three, as it would be with one option for it. In
// each question the option of the foot under the weight is never right (over the tyre it grips, a skid never turns).
const CRANKED = [
  'The cart moves and shoves the crate along the track',
  'The foot at the back turns; the cart stays put',
  'The foot by the crate, nearer you, turns; the cart stays put',
  'The foot by the crate, away from you, turns; the cart stays put',
];
/** Which of CRANKED's options the clicks left: the crate shoved; or the cart where it stood and the tyre turned through
 * its three stops (67.5 degrees), the option of the corner it is at. A crank stalled short of them, or a cart that
 * moves without the crate, is none. */
function crankedOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  if (visiblyMoved({ motion, body: 'crate' })) return 0;
  if (visiblyMoved({ motion, body: 'cart' })) return -1;
  if (motion.get('axle')!.degrees < 45 || motion.get('wheel')!.degrees < 45) return -1;
  return 1 + cornerOf({ sim, at: sim.position('wheel') });
}

/** crankedOption, for clicks that turned the crank clockwise as the player first faces it: right-handed about the line
 * of sight from the spawn's eye to its handle, visibly (three stops are 53 degrees about it). Turned the other way, -1. */
function crankedClockwise({ sim, motion }: { sim: Sim; motion: Motion }): number {
  if (turned({ sim, body: sim.handle('crank').body, axis: sightToCrank({ sim }) }) < SEEN.degrees) return -1;
  return crankedOption({ sim, motion });
}

/** The hue of a colour like '#7f9fd0', in degrees. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

export default defineQuiz({
  room: 'load-the-drivers',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four about where the cart pushes the crate, and none naming the outline, which would mark its option as the
      // goal: they differ in where the crate goes.
      options: [
        'Push the crate with the cart to the other end of the track',
        'Push the crate with the cart off the other end of the track',
        'Push the crate with the cart as far as the stool by the track',
        'Push the crate with the cart halfway along the track',
      ],
      answer: 0,
      witness: 'The first view shows a translucent outline of the crate\'s size at the track\'s right-hand end, against the buffer stop, past the stool and the track\'s middle; the solve: balloons fall when the cart has shoved the crate into it. The goal is "Push the crate onto its outline with the cart."',
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines[0];
          if (outline.body !== 'crate') return -1;
          // The cart starts at the track's low-x end; how far along the track from there the outline stands, or past it.
          const { min, max } = sim.bounds('bed');
          if (outline.at[0] > max[0]) return 1;
          if (Math.abs(outline.at[0] - sim.position('stool')[0]) < 0.2) return 2;
          const along = (outline.at[0] - min[0]) / (max[0] - min[0]);
          if (along > 0.8) return 0;
          return along > 0.35 && along < 0.65 ? 3 : -1;
        },
      },
    },
    {
      id: 'cart-colour',
      kind: 'perception',
      text: 'What colour is the cart?',
      options: ['Blue', 'Red', 'Green', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: a pale blue cart under a dark slate roof, its crank red (the room\'s sherbet palette, accent 3, #7f9fd0).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const cart = sim.desc.bodies.find((body) => body.id === 'cart')!;
          const colour = cart.parts[0].color;
          if (colour === undefined) return -1;
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          if (hue >= 190 && hue < 260) return 0;
          if (hue < 20 || hue >= 340) return 1;
          if (hue >= 90 && hue < 160) return 2;
          return hue >= 40 && hue < 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'crank-turns',
      kind: 'wiring',
      text: 'As you first face the cart, which of its three feet does the crank turn?',
      options: CORNERS,
      answer: [0, 2, 1],
      witness: 'One click of the crank (one action): the rubber tyre on its axle turns 22.5 degrees, spokes and chalk mark, slipping in place, at the back in v0, by the crate on the far side in v1 (behind the crank, whose handle is always on the near side), by the crate on the near side in v2; the other two feet are skids and do not turn.',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        // The tyre is the only foot that is a body of its own; the skids are of the cart's body.
        read: ({ sim, motion }) => (motion.get('wheel')!.degrees >= 15 ? cornerOf({ sim, at: sim.position('wheel') }) : -1),
      },
    },
    {
      id: 'weight-in-back-tray',
      kind: 'intervention',
      text: 'If you set the iron cylinder in the tray at the cart\'s back, away from the crate, then turn the crank three stops clockwise as you face it, what happens?',
      options: CRANKED,
      answer: [0, 3, 2],
      witness: 'Take the weight from its stool, set it in the back tray, turn the crank three stops clockwise as the player first faces it (three actions). The way is checked in the simulator: for the handle\'s own way (+1) the crank\'s spin (Sim.clickMotion) points along the line of sight from the spawn\'s eye to its handle (cos 0.75, face on), so clockwise as seen, and the read finds the crank turned 53 degrees clockwise about that line. In v0 that tray is over the tyre, which now grips, and the cart shoves the crate 16 cm along; in v1 and v2 it is over a skid, the tyre still bears only 15 N, and it turns 67 degrees in place, by the crate on the far side in v1 and on the near side in v2. Turned the other way, the gripping tyre in v0 backs the cart 9 cm onto its stop block and the crate stays put, so the question names the way.',
      check: { witness: ({ sim }) => weightInTray({ offset: BACK_TRAY, way: clockwiseWay({ sim }) }), read: crankedClockwise },
    },
    {
      id: 'weight-in-near-tray',
      kind: 'intervention',
      text: 'If you set the iron cylinder in the tray by the crate, on the side nearer you, then turn the crank three stops clockwise as you face it, what happens?',
      options: CRANKED,
      answer: [1, 3, 0],
      witness: 'Take the weight from its stool, set it in the front tray on the near side, turn the crank three stops clockwise as the player first faces it (three actions; the way checked as in weight-in-back-tray, by Sim.clickMotion against the line of sight from the spawn\'s eye to the crank\'s handle, cos 0.74, and by the crank\'s turn about that line). In v2 that tray is over the tyre and the cart shoves the crate 16 cm along; in v0 and v1 it is over a skid and the tyre turns 67 degrees in place, at the back in v0 and by the crate on the far side in v1. Turned the other way, the gripping tyre in v2 backs the cart 12 cm away from the crate, which stays put, so the question names the way.',
      check: { witness: ({ sim }) => weightInTray({ offset: NEAR_TRAY, way: clockwiseWay({ sim }) }), read: crankedClockwise },
    },
    {
      id: 'which-tray',
      kind: 'hidden',
      // Not "must sit ... for the crank to shove": that would tell that the bare crank and the other trays fail.
      text: 'As you first face the cart, with the iron cylinder in which of its trays does the crank shove the crate?',
      options: CORNERS,
      answer: [0, 2, 1],
      witness: 'The solution\'s start: the weight set in the tray over the foot the crank turns, and the crank left-clicked three stops (three actions): the cart shoves the crate 16 cm. That is the back tray in v0, the far tray by the crate in v1 and the near one in v2; in either other tray the tyre still turns in place (the two tray questions show two of them).',
      check: {
        // The tray over the tyre, found in the room: its offset from the cart's middle.
        witness: ({ sim }) => {
          const [wheelX, , wheelZ] = sim.position('wheel'), [cartX, , cartZ] = sim.position('cart');
          return weightInTray({ offset: [wheelX - cartX, wheelZ - cartZ] });
        },
        read: ({ sim, motion }) => {
          if (!visiblyMoved({ motion, body: 'crate' }) || sim.held() !== null) return -1;
          // The weight rides in a tray on the cart: within the cart's half-length of its middle.
          const at = sim.position('weight'), [cartX, , cartZ] = sim.position('cart');
          if (Math.hypot(at[0] - cartX, at[2] - cartZ) > 0.45) return -1;
          return cornerOf({ sim, at });
        },
      },
    },
  ],
});
