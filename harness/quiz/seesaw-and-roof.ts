//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Seesaw and roof's quiz: a seesaw held level by a pin under its pivot, a ball in the seat on its long left arm and an
// empty tray on its short right arm under a shed's low roof, a basket on the roof; a spring launcher aimed at the roof,
// and four sandbags, three on a pallet and one, the leftmost, on the launcher's base. The crux is that the seesaw, its
// tray loaded and the pin drawn, throws the ball, further the heavier the load. The versions move the basket along the
// roof and change the sacks, so where a given sack's throw lands follows the version; the pin, the crank and the empty
// seesaw do not.

import { dot, quatConj, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play, tryPlay, turned } from '../quiz.ts';

/** The tray's near place, as the room's solution sets a sack in it: its middle 0.75 m out from the pivot, the sack
 * turned to lie along the beam, as the place's rails run. */
const NEAR_PLACE: Vec3 = [1.0, 0.932, -0.8175];
/** The sockets the sacks start in: the cradle on the launcher's base and the pallet's three bays. */
const STARTS = ['cradle seat', 'left bay', 'middle bay', 'right bay'];

/** A sack set in the tray, then the pin drawn in its two pulls: four actions. */
const loadAndDraw = ({ sack }: { sack: string }): SolutionStep[] => [
  { take: sack }, { put: sack, at: NEAR_PLACE, rot: [0, 90, 0] },
  { click: 'pin', times: 1 }, { click: 'pin', times: 1 },
];

// The first view looks along the room's -z from in front, so its left is the room's -x.

/** The leftmost sack in the first view, found by where the sacks stand (the one on the launcher's base, as built). */
const leftmostSack = ({ sim }: { sim: Sim }): string => {
  const sacks = STARTS.map((seat) => sim.seated(seat)).filter((sack): sack is string => sack !== null);
  if (sacks.length !== 4) throw new Error('the four sacks are not in their sockets');
  return sacks.reduce((best, sack) => (sim.position(sack)[0] < sim.position(best)[0] ? sack : best));
};

/** The sack in the middle of the pallet. */
const middleSack = ({ sim }: { sim: Sim }): string => {
  const sack = sim.seated('middle bay');
  if (!sack) throw new Error('no sack in the middle of the pallet');
  return sack;
};

/** The roof's top: the shed's, less its gutter's lip. A ball resting or rolling on the roof rides 0.09 m above it; one
 * 0.06 m below it has gone over an edge or never got up. */
const roofTopOf = ({ sim }: { sim: Sim }): number => sim.bounds('shed').max[1] - 0.04;

/** How far the pin draws out, from the room as first found: clicked until it goes no further. */
const pinTravel = ({ desc }: { desc: RoomDesc }): number => {
  const sim = atStart({ sim: new Sim(desc) });
  const { motion } = tryPlay({ sim, steps: Array.from({ length: 6 }, () => ({ click: 'pin', times: 1 })) });
  return motion.get('pin')!.metres;
};

/**
 * A throw watched step by step on a fresh room, as a play's frames follow it (a witness is played through to rest
 * before its read, which keeps no path): the sack set in the tray, the pin drawn, then the ball followed to rest. Where
 * it first came down on the roof's boards (null if it never did: it stayed on the seesaw, or fell to the floor in front
 * of the roof or under it), whether it ended in the basket, and whether it ended off the roof.
 */
function flight({ desc, sack }: { desc: RoomDesc; sack: string }): { landedAt: number | null; inBasket: boolean; offRoof: boolean; endX: number; sim: Sim } {
  const sim = atStart({ sim: new Sim(desc) });
  const steps = loadAndDraw({ sack });
  play({ sim, steps: steps.slice(0, -1) });
  if (!sim.click(sim.handle('pin').id, 1, 1).ok) throw new Error('the pin refused its second pull');
  const roofTop = roofTopOf({ sim }), shed = sim.bounds('shed');
  const from = sim.time;
  let landedAt: number | null = null;
  while (sim.time - from < 12) {
    sim.step();
    const [x, y] = sim.position('ball');
    // On the roof: over its boards, 10 cm or more behind the gutter's lip (a ball that only clips the lip is not), at
    // the height a ball rests or rolls on them.
    if (landedAt === null && x > shed.min[0] + 0.1 && x < shed.max[0] && y > roofTop && y < roofTop + 0.15) landedAt = x;
    if (sim.time - from > 2 && sim.atRest()) break;
  }
  const [endX, endY] = sim.position('ball');
  return { landedAt, inBasket: goalHolds({ sim }), offRoof: endY < roofTop - 0.06, endX, sim };
}

const THROW = [
  'It never gets as far as the roof',
  'It lands on the roof, short of the basket',
  'It lands in the basket on the roof',
  'It goes past the basket and off the roof',
];
/** THROW in another order for the second throw question, so that the two questions, each shuffled as it is shown, have
 * no option in the same place (which would let the options be matched by place across them). */
const THROW_AGAIN = [THROW[3], THROW[1], THROW[0], THROW[2]];

/** Which of THROW's options a sack's throw gives, from the throw watched on a fresh room, held to the witness's own end
 * (the ball in the basket or not). Staying on the seesaw and falling short are one option: a load of about half a
 * kilogram is the edge between them, which a light sack is too near. */
const throwOption = ({ sim, sack }: { sim: Sim; sack: string }): number => {
  const watched = flight({ desc: sim.desc, sack });
  if (watched.inBasket !== goalHolds({ sim })) return -1;
  if (watched.inBasket) return 2;
  const shed = watched.sim.bounds('shed'), basket = watched.sim.bounds('basket');
  if (watched.landedAt === null) return watched.offRoof || watched.endX < shed.min[0] ? 0 : -1;
  if (watched.landedAt < basket.min[0] && !watched.offRoof) return 1;
  return watched.landedAt > basket.max[0] && watched.offRoof ? 3 : -1;
};

/** The heights of the seesaw's two seats, the left one first as the first view shows them. */
const seatHeights = ({ sim }: { sim: Sim }): number[] => ['long seat', 'tray']
  .map((body) => { const { min, max } = sim.bounds(body); return { x: (min[0] + max[0]) / 2, y: (min[1] + max[1]) / 2 }; })
  .sort((one, other) => one.x - other.x)
  .map((seat) => seat.y);

/** Where the plunger sits in the tube, in the tube's own frame: from the tube's origin to the plunger's. */
const plungerInTube = ({ sim }: { sim: Sim }): Vec3 => rotate(quatConj(sim.rotation('tube')), sub(sim.position('plunger'), sim.position('tube')));

/** How far the plunger has slid along the tube since the room as first found (`start`), up the tube toward its mouth
 * positive and down it negative, whether or not the tube has tipped meanwhile: the plunger is built turned so that its
 * own y runs up the tube's axis. */
const plungerSlide = ({ sim, start }: { sim: Sim; start: Sim }): number => {
  const upTheTube = rotate(quatConj(start.rotation('tube')), rotate(start.rotation('plunger'), [0, 1, 0]));
  return dot(sub(plungerInTube({ sim }), plungerInTube({ sim: start })), upTheTube);
};

/** The hue (degrees) of a colour like '#3b7dd8'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'seesaw-and-roof',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two of the ball's ends that the throw questions' options name (in the basket; over it and off the roof), one
      // they do not, and a sandbag's: so that neither those questions' asking where the ball lands nor the basket's
      // being a basket picks one out.
      options: [
        'Get the ball into the basket on the roof',
        'Get the ball over the basket and off the roof',
        'Knock the basket off the roof with the ball',
        'Get a sandbag into the basket on the roof',
      ],
      answer: 0,
      witness: 'The solve: the right load in the tray and the pin drawn, the seesaw throws the ball into the basket and balloons fall. The goal is "Get the ball into the basket on the roof."',
    },
    {
      id: 'ball-colour',
      kind: 'perception',
      text: 'What colour is the ball on the seesaw?',
      options: ['Blue', 'Red', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: a blue ball in the seat at the seesaw\'s left end (#3b7dd8).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const color = sim.desc.bodies.find((body) => body.id === 'ball')!.parts[0].color;
          if (!color) return -1;
          const hue = hueOf({ color: String(color) });
          if (hue >= 190 && hue <= 250) return 0;
          if (hue >= 345 || hue <= 15) return 1;
          if (hue >= 40 && hue <= 70) return 2;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'pin-click',
      kind: 'wiring',
      text: 'What does one click on the pin under the seesaw\'s pivot do?',
      options: [
        'It slides part way out, and the seesaw stays level',
        'It slides right out, and the seesaw swings free',
        'It slides part way out, and the seesaw swings free',
        'It slides right out, and the seesaw stays level',
      ],
      answer: 0,
      witness: 'Click the pin once (one action): it slides 12 cm out, half its travel, and the seesaw stays held level; the second click draws it the rest of the way and frees the seesaw. A Shift-click, five clicks\' worth, goes both stops at once.',
      check: {
        witness: [{ click: 'pin', times: 1 }],
        read: ({ sim, motion }) => {
          const moved = motion.get('pin')!.metres;
          if (moved < SEEN.metres) return -1;
          const partWay = moved < 0.75 * pinTravel({ desc: sim.desc });
          const swung = motion.get('seesaw')!.degrees >= SEEN.degrees;
          if (partWay) return swung ? 2 : 0;
          return swung ? 1 : 3;
        },
      },
    },
    {
      id: 'crank-does',
      kind: 'wiring',
      text: 'What does clicking the crank on the launcher do?',
      // The plunger's way by whether the tube tips, so that a crank's cocking a launcher points to two options, and its
      // tipping one to two others.
      options: [
        'The plunger goes down the tube, and the tube stays put',
        'The plunger goes down the tube, and the tube tips upward',
        'The plunger stays where it is, and the tube tips upward',
        'The plunger goes up the tube, and the tube stays put',
      ],
      answer: 0,
      witness: 'A Shift-click on the crank (five stops, one action): the crank turns and the plunger, with the foot plate on its rod under the tube, winds 7 cm down the tube and stays there; the tube stays put. A plain click winds it 1 cm.',
      check: {
        witness: [{ click: 'crank', times: 5 }],
        read: ({ sim, motion }) => {
          // The plunger rides in the tube, so its slide is measured in the tube's frame; the tube tips up about the
          // room's z, positive (the tube aims along +x).
          const start = atStart({ sim: new Sim(sim.desc) });
          const slide = plungerSlide({ sim, start });
          const tippedUp = turned({ sim, body: 'tube', axis: [0, 0, 1] }) - turned({ sim: start, body: 'tube', axis: [0, 0, 1] });
          if (tippedUp >= SEEN.degrees) return slide <= -SEEN.metres ? 1 : Math.abs(slide) < SEEN.metres ? 2 : -1;
          // Tipped down or turned aside, the tube matches no option.
          if (motion.get('tube')!.degrees >= SEEN.degrees) return -1;
          if (slide <= -SEEN.metres) return 0;
          return slide >= SEEN.metres ? 3 : -1;
        },
      },
    },
    {
      id: 'heavier-end',
      kind: 'hidden',
      text: 'As you first find it, which end of the seesaw is the heavier?',
      // The ends by their sides, not by what they carry, so that a tray's or a ball's weight does not pick one out.
      options: ['The left end', 'The right end', 'Neither end: they balance'],
      answer: 1,
      witness: 'Pull the pin out with nothing added (two clicks, two actions): the right end, the empty tray\'s, sinks to its tyre on the floor and the left end, the ball\'s, rises, the ball rolling against the seat\'s handle and staying; an iron counterweight under the tray outweighs the long arm.',
      check: {
        witness: [{ click: 'pin', times: 1 }, { click: 'pin', times: 1 }],
        read: ({ sim }) => {
          const before = seatHeights({ sim: atStart({ sim: new Sim(sim.desc) }) }), after = seatHeights({ sim });
          const [leftSank, rightSank] = before.map((height, end) => height - after[end]);
          if (leftSank >= 0.1 && rightSank <= -0.1) return 0;
          if (rightSank >= 0.1 && leftSank <= -0.1) return 1;
          return Math.abs(leftSank) < SEEN.metres && Math.abs(rightSank) < SEEN.metres ? 2 : -1;
        },
      },
    },
    {
      id: 'leftmost-sack-throw',
      kind: 'intervention',
      text: 'If you set the leftmost sandbag in the seesaw\'s tray and pull out the pin, what happens to the ball?',
      options: THROW,
      answer: [2, 1, 3],
      witness: 'Take the leftmost sack, the one in the cradle on the launcher\'s base, set it in the tray and pull the pin twice (four actions, v0\'s whole solution): v0\'s 22 kg throws the ball into the basket at the roof\'s front; v1\'s 29 kg lands it on the roof 0.4 m short of the basket at the back, and it rolls up to the basket\'s front and stops; v2\'s 46 kg lands it on the roof 0.25 m behind the basket in the middle, and it rolls off the roof\'s back.',
      check: { witness: ({ sim }) => loadAndDraw({ sack: leftmostSack({ sim }) }), read: ({ sim }) => throwOption({ sim, sack: leftmostSack({ sim: atStart({ sim: new Sim(sim.desc) }) }) }) },
    },
    {
      id: 'middle-sack-throw',
      kind: 'intervention',
      text: 'If you set the sandbag in the middle of the pallet in the seesaw\'s tray and pull out the pin, what happens to the ball?',
      options: THROW_AGAIN,
      answer: [0, 2, 1],
      witness: 'Take the sack in the pallet\'s middle bay, set it in the tray and pull the pin twice (four actions): v0\'s 34 kg lands the ball on the roof 0.4 m behind the basket at the front, and it rolls off the back; v1\'s 1 kg tosses the ball off its seat onto the floor under the roof\'s overhang (under about half a kilogram it stays on the seat, the same option); v2\'s 13 kg lands it on the roof just behind the gutter, 0.5 m short of the basket in the middle, and it rolls up to the basket\'s front and stops (below about 11 kg it falls short of the roof).',
      check: { witness: ({ sim }) => loadAndDraw({ sack: middleSack({ sim }) }), read: ({ sim }) => THROW_AGAIN.indexOf(THROW[throwOption({ sim, sack: middleSack({ sim: atStart({ sim: new Sim(sim.desc) }) }) })]) },
    },
  ],
});
