//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shutter wheels' quiz: a lamp's beam slants back past the tops of three slotted wheels to a target in a box, all three
// turned one to one from a blue hand wheel (one by a chain, two by leather belts); a steel pin locks the hand wheel at
// first and can hold a wheel by its slot, and a red brake lever sits under the chain wheel. The crux: a held belt wheel
// keeps the travel its belt slips, the chain wheel does not, and the brake only drags. The versions move the chain (and
// the brake) and the slots, so which wheel the lever works and which slot comes up first follow the version.

import { dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { atStart, defineQuiz, play, turned, visiblyMoved, type Motion } from '../quiz.ts';

/** The slotted wheels, left to right as the player faces them. */
const WHEELS = ['left wheel', 'middle wheel', 'right wheel'];
/** The wheels turn about the room's z, towards the player: a positive turn is anticlockwise as the player sees it. */
const TOWARDS_PLAYER: Vec3 = [0, 0, 1];
/** A wheel's slot is cut at its local top, so its turn is how far the slot stands from the top. */
const slotOffTop = ({ sim, wheel }: { sim: Sim; wheel: string }): number =>
  ((turned({ sim, body: wheel, axis: TOWARDS_PLAYER }) % 360) + 540) % 360 - 180;
/** A click turns the crank and every wheel 15 degrees, so a slot within 3 of the top is at the top's stop. */
const slotUp = ({ sim, wheel }: { sim: Sim; wheel: string }): boolean => Math.abs(slotOffTop({ sim, wheel })) < 3;
/** The click of the crank's stops, in degrees. */
const CLICK = 15;

/** Where a player puts the pin into a wheel's hole: through the slot at the wheel's face, 13.5 cm above its axle (the
 * room's pinPut). */
const pinThrough = ({ sim, wheel }: { sim: Sim; wheel: string }): Vec3 => {
  const [x, y, z] = sim.position(wheel);
  return [x, y + 0.135, z];
};

/** The slotted wheel nearest a point across the room, by its axle's x, as an index into WHEELS. */
const wheelNearest = ({ sim, x }: { sim: Sim; x: number }): number => {
  const offsets = WHEELS.map((wheel) => Math.abs(sim.position(wheel)[0] - x));
  return offsets.indexOf(Math.min(...offsets));
};

/** The red lever's shoe (its dark block), where it stands now: under the drum it presses on. */
const shoeAt = ({ sim }: { sim: Sim }): Vec3 => {
  const lever = sim.desc.bodies.find((body) => body.id === 'brake')!;
  const shoe = lever.parts.find((piece) => piece.shape.kind === 'box' && piece.color === '#2c2724' && !piece.visualOnly);
  if (!shoe) throw new Error('the brake has no shoe');
  const [x, y, z] = sim.position('brake'), [dx, dy, dz] = rotate(sim.rotation('brake'), shoe.at);
  return [x + dx, y + dy, z + dz];
};

/** The wheel the lever's shoe stands under, as an index into WHEELS, or -1 where it is under none (more than a drum's
 * radius, 9 cm, from every axle). */
const brakedWheel = ({ sim }: { sim: Sim }): number => {
  const shoe = shoeAt({ sim });
  const wheel = wheelNearest({ sim, x: shoe[0] });
  return Math.abs(sim.position(WHEELS[wheel])[0] - shoe[0]) < 0.09 && shoe[1] < sim.position(WHEELS[wheel])[1] ? wheel : -1;
};

/**
 * Whether a click on the hand wheel by the handle's way (+1) turns it anticlockwise as the player sees it from where it
 * first stands: its spin (Sim.clickMotion's) points back along the line of sight from the spawn at eye height to the
 * hand wheel's hub, near enough along it for the hand wheel to be seen face on (TURN_SQUARE, src/play/push.ts).
 * Anticlockwise as the eye sees it is a turn right-handed about the line from the hand wheel to the eye.
 */
function handWheelAnticlockwiseAsFaced({ sim }: { sim: Sim }): boolean {
  const crank = sim.handle('crank');
  const hub = sim.position(crank.body);
  const spin = sim.clickMotion({ handleId: crank.id, at: hub })?.spin;
  if (!spin) return false;
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(hub, eye);
  return -dot(spin, sight) / (length(spin) * length(sight)) >= TURN_SQUARE;
}

/**
 * Which wheel's slot comes to the top first as the hand wheel is turned anticlockwise as the player faces it (the
 * handle's way, +1, checked by handWheelAnticlockwiseAsFaced) a click at a time, once the pin is out: a fresh room,
 * watched at every stop, as a play's frames follow the clicks (a witness played through to rest keeps only where the
 * slots end). An index into WHEELS, 3 where two or more come up at the same click, -1 where none does within `clicks`
 * or the handle's way is not anticlockwise as faced.
 */
function firstSlotUp({ sim, clicks }: { sim: Sim; clicks: number }): number {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps: [{ take: 'pin' }] });
  if (!handWheelAnticlockwiseAsFaced({ sim: fresh })) return -1;
  for (let click = 1; click <= clicks; click++) {
    if (!fresh.click(fresh.handle('crank').id, 1, 1).ok) return -1;
    fresh.settle(4);
    const up = WHEELS.flatMap((wheel, index) => (slotUp({ sim: fresh, wheel }) ? [index] : []));
    if (up.length) return up.length === 1 ? up[0] : 3;
  }
  return -1;
}

/** The slotted wheel the room's chain drives, as an index into WHEELS: the wheel hinged on one of the chain's pulleys. */
const chainWheel = ({ sim }: { sim: Sim }): number => {
  const chain = sim.desc.belts.find((belt) => belt.kind === 'chain');
  if (!chain) throw new Error('the room has no chain');
  const drivenBodies = chain.pulleys.map((pulley) => sim.desc.joints.find((joint) => joint.id === pulley.joint)?.b);
  return WHEELS.findIndex((wheel) => drivenBodies.includes(wheel));
};

/**
 * The pin taken from the hand wheel, the crank clicked round the shorter way to the chain-driven wheel's slot (two or
 * three clicks in every version), and the pin put through it into the hole behind: three actions.
 */
function pinChainSlot({ sim }: { sim: Sim }): SolutionStep[] {
  const chained = WHEELS[chainWheel({ sim })];
  return [
    { take: 'pin' },
    { click: 'crank', times: Math.round(-slotOffTop({ sim, wheel: chained }) / CLICK) },
    { put: 'pin', at: pinThrough({ sim, wheel: chained }) },
  ];
}

const HELD = [
  'The hand wheel and the other two turn; the held one stands',
  'The hand wheel turns, but all three slotted wheels stand still',
  'Nothing turns: the held wheel stops the hand wheel and the rest',
  'All three turn, and the pin is pushed back out of its slot',
];
/** Which of HELD's options the click of the hand wheel after a wheel was pinned left (its motion alone). */
function heldOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  const hole = sim.desc.seats.find((seat) => seat.id.startsWith('hole') && sim.seated(seat.id) === 'pin');
  const crankTurned = visiblyMoved({ motion, body: 'crank' });
  const turnedWheels = WHEELS.filter((wheel) => visiblyMoved({ motion, body: wheel }));
  if (!hole) return turnedWheels.length === 3 ? 3 : -1;
  const held = WHEELS[wheelNearest({ sim, x: hole.at[0] })];
  if (!crankTurned) return turnedWheels.length ? -1 : 2;
  if (!turnedWheels.length) return 1;
  return turnedWheels.length === 2 && !turnedWheels.includes(held) ? 0 : -1;
}

// No option has the braked wheel fall behind the others, which would say the drives slip, and so that a pinned wheel
// stands while the rest turn (pinned-wheel's answer). Two options have the brake fail to hold, by the lever staying on
// or thrown off, so that a decoy's failing (a puzzle's habit) picks neither.
const BRAKED = [
  'It turns with the other two, the lever still on it',
  'It turns with the other two, the lever thrown off it',
  'It stands still while the other two turn',
  'It stops the hand wheel, and all three stand',
];
/** Which of BRAKED's options a click of the hand wheel left the braked wheel in: turned with the others (within 2
 * degrees of them, of a 15-degree click), the lever still tipped on (3 degrees or more of its 6) or back off; stood; or
 * held them all. A wheel that turned but fell behind is none of them. */
function brakedOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  const braked = brakedWheel({ sim });
  if (braked < 0) return -1;
  const others = WHEELS.filter((_, index) => index !== braked);
  const othersTurned = others.every((wheel) => visiblyMoved({ motion, body: wheel }));
  const brakedTurned = visiblyMoved({ motion, body: WHEELS[braked] });
  if (!othersTurned) return brakedTurned ? -1 : 3;
  if (!brakedTurned) return 2;
  const behind = Math.min(...others.map((wheel) => motion.get(wheel)!.degrees)) - motion.get(WHEELS[braked])!.degrees;
  if (behind >= 2) return -1;
  return motion.get('brake')!.degrees >= 3 ? 0 : 1;
}

/** The hue (degrees) and lightness (0 to 1) of a colour like '#d8b44a'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2, spread };
};

/** The colour most of a wheel's parts are: its band's twelve sectors. */
const bandColour = ({ sim, wheel }: { sim: Sim; wheel: string }): string => {
  const counts = new Map<string, number>();
  for (const piece of sim.desc.bodies.find((body) => body.id === wheel)!.parts) {
    if (typeof piece.color === 'string') counts.set(piece.color, (counts.get(piece.color) ?? 0) + 1);
  }
  return [...counts.entries()].sort((one, other) => other[1] - one[1])[0][0];
};

export default defineQuiz({
  room: 'shutter-wheels',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two outcomes by two conditions, so that a target beside slotted wheels read as "light it" (a light puzzle's
      // habit) leaves two options, not one, and neither is the plainest: alone in lighting the target, the right option
      // would read as the plainest goal for slots. The right one's condition always holds when the target is lit: the
      // hand wheel's lock takes the pin only with the hand wheel where it starts, and there the chain wheel's slot
      // (which no move retimes) is never at the top.
      options: [
        'Light the round target, the pin left out of the hand wheel',
        'Light the round target, the pin put back in the hand wheel',
        'Turn the three slots to the bottom, the pin left out of the hand wheel',
        'Turn the three slots to the bottom, the pin put back in the hand wheel',
      ],
      answer: 0,
      witness: 'The solve: each belt wheel pinned with its slot at the top while the hand wheel brings the chain wheel\'s slot up, then the pin pulled; all three slots stand at the top together and the lamp\'s beam reaches the target in the box at the back right, the pin in the player\'s hand and the hand wheel two or three stops from its lock. The goal is "Light the target beyond the wheels."',
    },
    {
      id: 'band-colour',
      kind: 'perception',
      text: 'What colour is the band round the rim of each slotted wheel?',
      // No colour another question names (the red lever, the steel pin), so that none is ruled out as that part's, and
      // no brass part named elsewhere points to yellow.
      options: ['Yellow', 'Green', 'Blue', 'Black'],
      answer: 0,
      witness: 'The first view, in every version: three wheels on posts, each a pale disc in a mustard-yellow band (#d8b44a) with a slot cut through it.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const hues = WHEELS.map((wheel) => hueOf({ color: bandColour({ sim, wheel }) }));
          if (hues.some(({ hue }) => hue !== hues[0].hue)) return -1;
          const { hue, lightness, spread } = hues[0];
          if (lightness < 0.2) return 3;
          if (spread < 0.1) return -1;
          if (hue >= 35 && hue <= 65 && lightness > 0.3) return 0;
          if (hue >= 80 && hue <= 160) return 1;
          return hue >= 190 && hue <= 250 ? 2 : -1;
        },
      },
    },
    {
      id: 'lever-wheel',
      kind: 'wiring',
      text: 'Which slotted wheel does the red lever press on when you click it?',
      options: ['The left wheel', 'The middle wheel', 'The right wheel'],
      answer: [0, 1, 2],
      witness: 'One click of the red lever (one action): its iron weight drops and it tips 6 degrees, pressing its shoe up into the drum on the hub of the wheel above it, the one the chain drives: the left in v0, the middle in v1, the right in v2.',
      check: {
        witness: [{ click: 'brake', times: 1 }],
        read: ({ motion, sim }) => (motion.get('brake')!.degrees >= 3 ? brakedWheel({ sim }) : -1),
      },
    },
    {
      id: 'first-slot-up',
      kind: 'intervention',
      text: 'If you take the steel pin from the hand wheel and turn the hand wheel anticlockwise as you face it, a stop at a time, which wheel\'s slot comes to the top first?',
      options: ['The left wheel\'s', 'The middle wheel\'s', 'The right wheel\'s', 'All three at the same click'],
      answer: [1, 1, 0],
      witness: 'Take the pin from the hand wheel\'s rim, then turn the hand wheel anticlockwise as faced, each click turning all three wheels 15 degrees anticlockwise together (the take and up to eight clicks, three actions as the room counts them): the middle wheel\'s slot comes to the top at the second click in v0 and the third in v1; in v2 the left wheel\'s comes up at the eighth, and the beam passes it. No two come up at one click. The way is checked in the simulator: the hand wheel\'s spin for a click by the handle\'s own way (+1, Sim.clickMotion) points back along the line of sight from the spawn at eye height to its hub, face on, so anticlockwise as seen; turned clockwise, the left wheel\'s slot comes up first in v0 and v1 and the right\'s in v2.',
      check: {
        witness: [{ take: 'pin' }, { click: 'crank', times: 8 }],
        read: ({ sim }) => firstSlotUp({ sim, clicks: 8 }),
      },
    },
    {
      id: 'pinned-wheel',
      kind: 'hidden',
      // The chain-driven wheel, not any wheel: a pin through any slot reads as there to hold that wheel while the rest,
      // their drives slipping, turn on (a slot puzzle's habit). A chain does not slip, so that reasoning does not reach
      // the right option, and school physics points at the jammed drive instead.
      text: 'If you hold the chain-driven wheel with the steel pin through its slot, what does the next click of the hand wheel do?',
      options: HELD,
      answer: 0,
      witness: 'Take the pin, click the hand wheel two or three stops round to the chain-driven wheel\'s slot (the left wheel in v0, the middle in v1, the right in v2), put the pin through it into the hole behind, and click the hand wheel once more (four actions): the hand wheel and the two belt wheels turn 15 degrees, and the chain wheel stands under the pin, which stays in, straining a tenth of a degree, its chain drawn running past it.',
      check: {
        witness: pinChainSlot,
        read: ({ sim }) => heldOption({ sim, motion: play({ sim, steps: [{ click: 'crank', times: 1 }] }) }),
      },
    },
    {
      id: 'lever-on-crank',
      kind: 'hidden',
      text: 'With the red lever clicked on and the pin out of the hand wheel, what does the wheel over the lever do as the hand wheel turns?',
      options: BRAKED,
      answer: 0,
      witness: 'Click the red lever, take the pin from the hand wheel and click the hand wheel once (three actions): the wheel over the lever turns its 15 degrees with the other two, within a fiftieth of a degree of them, the chain carrying it round under the shoe, which only drags; the lever stays tipped on, its weight down, 6 degrees off its stop.',
      check: {
        witness: [{ click: 'brake', times: 1 }, { take: 'pin' }, { click: 'crank', times: 1 }],
        read: brakedOption,
      },
    },
  ],
});
