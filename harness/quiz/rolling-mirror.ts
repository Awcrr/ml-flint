//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Mirror carriage's quiz: a carriage on a floor track carries an upright plate, silvered on its back only, between two
// sets of three slotted gates; a lamp shines along the track at it, and a hole in the screen behind hides the target. The
// crux is that the plate turns by the carriage's travel along a sliding toothed bar, so the carriage alone turns it into
// the gates, and the two moved together carry it unturned. v1 mirrors the hole's side and the gear train, so the goal's
// side, which way the bar turns the plate, and so where the beam goes, follow the version.

import { dot, normalize, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, turned, visiblyMoved } from '../quiz.ts';

/** How far the plate stands turned from in line with the track, in degrees (the mirror body is built unturned). */
const plateTurn = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'mirror', axis: [0, 1, 0] });

/** Whether the plate's right end (its +x end, as the player first faces the room) has swung towards the screen at the
 * back: the player faces -z, so the screen is the -z side. */
const rightEndToScreen = ({ sim }: { sim: Sim }): boolean => rotate(sim.rotation('mirror'), [1, 0, 0])[2] < 0;

/** How far the carriage stands along the track from where it was first found, in metres (left, away from the lamp,
 * negative). */
const carriageAlong = ({ sim }: { sim: Sim }): number =>
  sim.position('carriage')[0] - atStart({ sim: new Sim(sim.desc) }).position('carriage')[0];

/** Which way a click sends the carriage towards the hole in the screen, from where it was first found: 1 to the left
 * (the room's -x, a left click's way), -1 to the right. The target behind the hole is fixed, so it says where the hole
 * is. */
const holeWay = ({ sim }: { sim: Sim }): 1 | -1 =>
  sim.position('target')[0] < atStart({ sim: new Sim(sim.desc) }).position('carriage')[0] ? 1 : -1;

/** Where the gates stand along the track: the x of each, from their thin, tall panels, a pair to a gate. */
const gateXs = ({ sim }: { sim: Sim }): number[] => {
  const gates = sim.desc.bodies.find((body) => body.id === 'gates')!;
  return [...new Set(gates.parts.flatMap((panel) => (panel.shape.kind === 'box' && panel.shape.size[0] < 0.03 && panel.shape.size[1] > 0.3
    ? [Math.round(panel.at[0] * 100) / 100] : [])))];
};

/** A colour's hue in degrees, its lightness and its spread (0 for a grey), from a CSS hex colour. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2, spread };
};

/**
 * Where the lamp's beam goes, as an option of BEAM's: thrown off the plate's face towards the screen (0) or the room's
 * front (1); ending on the plate (2), as it does on its front face, or on its edge as first found, whence it comes
 * straight back along its line to the lamp, which a frame cannot tell from ending there; or on past it along the track
 * (3).
 */
function beamOption({ sim }: { sim: Sim }): number {
  const path: Vec3[] = sim.beams[0];
  const way = normalize(sub(path[1], path[0]));
  const plate = sim.position('mirror');
  const meets = sub(path[1], plate);
  if (Math.hypot(meets[0], meets[2]) > 0.3) return dot(meets, way) > 0 ? 3 : -1;
  if (path.length < 3) return 2;
  const out = normalize(sub(path[2], path[1]));
  if (Math.abs(out[2]) < 0.5) return dot(out, way) < -0.9 ? 2 : -1;
  // Onto the screen, 0.85 m behind the track, not a gate beside the plate.
  if (out[2] < 0) return plate[2] - path[2][2] > 0.6 ? 0 : -1;
  return 1;
}

// Where the beam goes after the bar is slid three stops, either way, the plate turned 45 degrees where it stands: asked
// of both ways in the same words, so that neither marks itself.
const BEAM = [
  'It is thrown off the plate onto the screen at the back',
  'It is thrown off the plate towards the front of the room',
  'It still ends on the plate, going no further',
  'It runs on past the plate along the track',
];

const BAR = 'the long bar beside the track';

export default defineQuiz({
  room: 'rolling-mirror',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two goals by two sides, so that reading the hole as a light puzzle's target leaves two goals, not one: the side
      // is the hole's, as the first view shows it, and no other question's move goes only one way. The other goal runs
      // the carriage through a set of gates, as the gates seem to ask.
      options: [
        'Shine the lamp\'s beam into the hole, the plate past the left gates',
        'Shine the lamp\'s beam into the hole, the plate past the right gates',
        'Run the carriage to the end of the track, through the left gates',
        'Run the carriage to the end of the track, through the right gates',
      ],
      answer: [0, 1, 0],
      witness: 'The first view shows the hole, left of the carriage past the left gates (v0, v2) or right of it past the right gates (v1). The solve: the plate carried through the gates on the hole\'s side with the bar stepped stop for stop, then turned there; the beam runs down the tunnel behind the hole and the target lights. The goal is "Light the target behind the screen."',
      // The target, at the end of the tunnel behind the hole, lies past one set of gates or the other.
      check: {
        witness: [],
        read: ({ sim }) => {
          const xs = gateXs({ sim }), targetX = sim.position('target')[0];
          if (targetX < Math.min(...xs) - 0.1) return 0;
          return targetX > Math.max(...xs) + 0.1 ? 1 : -1;
        },
      },
    },
    {
      id: 'lamp-colour',
      kind: 'perception',
      text: 'What colour is the lamp?',
      options: ['Blue', 'Red', 'Yellow', 'White'],
      answer: 0,
      witness: 'The first view, in every version: the lamp, a blue drum on a pale post at the track\'s right end, its red beam running left along the track to the plate (the palette\'s first accent, #7f9fd8).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const lamp = sim.desc.bodies.find((body) => body.id === 'lamp')!;
          const drum = lamp.parts.find((piece) => piece.shape.kind === 'cylinder');
          if (!drum || drum.color === undefined) return -1;
          const { hue, lightness, spread } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: drum.color }) });
          if (spread < 0.1) return lightness > 0.8 ? 3 : -1;
          if (hue >= 180 && hue <= 250) return 0;
          if (hue < 20 || hue > 340) return 1;
          return hue >= 40 && hue <= 65 ? 2 : -1;
        },
      },
    },
    {
      id: 'bar-turns-plate',
      kind: 'wiring',
      text: `If you slide ${BAR} three stops to the right, what does the plate on the carriage do?`,
      // The plate turns in every option, so that reading the bar as a rack and pinion leaves four, not two: whether
      // the carriage holds or rides with the bar, and which way, are the room's to show.
      options: [
        'It turns where it stands, its right end towards the screen',
        'It turns where it stands, its right end away from the screen',
        'It turns as it rides right, its right end towards the screen',
        'It turns as it rides right, its right end away from the screen',
      ],
      answer: [1, 0, 1],
      witness: 'The bar (the rack) clicked three stops right, towards the lamp (one action): the carriage stays put and the plate turns 45 degrees where it stands, its right end forward, away from the screen, with the gear train in front of the track (v0, v2), back towards it with the train behind (v1).',
      check: {
        witness: [{ click: 'rack', times: -3 }],
        read: ({ sim, motion }) => {
          if (Math.abs(plateTurn({ sim })) < SEEN.degrees) return -1;
          const way = rightEndToScreen({ sim }) ? 0 : 1;
          if (!visiblyMoved({ motion, body: 'carriage' })) return way;
          // Rode right, towards the lamp, the bar's way.
          return carriageAlong({ sim }) >= SEEN.metres ? 2 + way : -1;
        },
      },
    },
    {
      id: 'bar-right-beam',
      kind: 'intervention',
      text: `If you slide ${BAR} three stops to the right, where does the lamp's beam go?`,
      options: BEAM,
      answer: [0, 2, 0],
      witness: 'The bar (the rack) clicked three stops right (one action) turns the plate 45 degrees: in v0 and v2 its silvered back turns to the lamp, and the beam is thrown straight back onto the screen; in v1 its plain blue front does and the beam ends on it. Only the back is silvered.',
      check: { witness: [{ click: 'rack', times: -3 }], read: beamOption },
    },
    {
      id: 'bar-left-beam',
      kind: 'intervention',
      text: `If you slide ${BAR} three stops to the left, where does the lamp's beam go?`,
      options: BEAM,
      answer: [2, 0, 2],
      witness: 'The bar (the rack) clicked three stops left (one action) turns the plate 45 degrees: in v0 and v2 its plain blue front turns to the lamp and the beam ends on it; in v1 the silvered back does, and the beam is thrown straight back onto the screen. Only the back is silvered.',
      check: { witness: [{ click: 'rack', times: 3 }], read: beamOption },
    },
    {
      id: 'carriage-alone',
      kind: 'hidden',
      text: 'If you send the carriage three stops towards the hole in the screen, what happens?',
      options: [
        'It stalls partway, its plate\'s right end towards the screen',
        'It stalls partway, its plate\'s right end away from the screen',
        'It goes all three stops, its plate\'s right end towards the screen',
        'It goes all three stops, its plate\'s right end away from the screen',
        'It goes all three stops, its plate in line with the track',
      ],
      answer: 1,
      witness: 'The obvious first try, and the trap: the carriage clicked three stops towards the hole, left in v0 and v2, right in v1 (one action; a Shift-click of five does the same). Its pinion rolls along the bar and turns the plate as it goes, and 1.6 stops on, the plate 24 degrees round, the plate\'s end catches on a gate and the carriage stalls ("Something is holding it back"): what holds it back is the turned plate in the gates\' slots. v1\'s train and hole are both mirrored, so in every version the plate\'s right end swings forward, away from the screen.',
      check: {
        witness: ({ sim }) => [{ click: 'carriage', times: 3 * holeWay({ sim }) }],
        read: ({ sim }) => {
          const onwards = -holeWay({ sim }) * carriageAlong({ sim }), turnedRound = Math.abs(plateTurn({ sim }));
          const way = rightEndToScreen({ sim }) ? 0 : 1;
          if (onwards >= 0.5) return turnedRound >= SEEN.degrees ? 2 + way : 4;
          // Stopped short of its three stops, visibly on its way and the plate visibly turned.
          if (onwards < SEEN.metres || turnedRound < SEEN.degrees) return -1;
          return way;
        },
      },
    },
  ],
});
