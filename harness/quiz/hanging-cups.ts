//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lift wheel's quiz: a wheel cranked an eighth of a turn a click carries two yellow cups fixed in sockets and two teal
// dishes hung on pins; a trough feeds the ball to whatever is at the bottom, and a bar at the top tips one dish over the
// way it goes, toward a tray and chute to a cup in a glass case. The crux: a fixed cup turns with the wheel and pours
// the ball into the pit a quarter turn up, so only a dish lifts it to the top. The versions change which dish the bar
// catches (v0 the lower right, v1 and v2 the upper left) and the tray's side (left in v1): so where a dish takes the ball.

import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import room from '../../src/rooms/hanging-cups.ts';
import { atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

/** The ball set in the trough, where the room's own solution sets it: a take and its put. */
const TROUGH_PUT = solutionOf(room, 0).find((step) => 'put' in step)!;
const BALL_IN_TROUGH: SolutionStep[] = [{ take: 'steel ball' }, TROUGH_PUT];

/** The wheel's four carriers: the teal dishes hang on pins, the yellow cups stand fixed in sockets. */
const CUPS = ['deep cup', 'second deep cup'] as const, DISHES = ['inner dish', 'outer dish'] as const;
type Carrier = typeof CUPS[number] | typeof DISHES[number];
/** The clicks that bring each carrier from where it is first found to the bottom of the wheel. In a solution's steps a
 * click of +1 (the room file's "left click") turns the wheel anticlockwise as the player faces it, its hinge's axis
 * pointing out at the player; which way a player's own click turns it depends on the spot clicked (src/play/push.ts),
 * so the witnesses below say clockwise and anticlockwise, never left and right. */
const TO_BOTTOM: Record<Carrier, number> = { 'outer dish': 3, 'deep cup': -3, 'second deep cup': 1, 'inner dish': -1 };
/** A click of -1 turns the wheel clockwise as the player faces it, its top running to the right. */
const CLOCKWISE = -1;

/** Where a carrier stands round the axle, as a clock's hand from six o'clock, in degrees: 0 at the bottom, +90 at
 * three o'clock, -90 at nine, +-180 at the top. A dish's origin is its pin, a cup's its foot, both on its bracket. */
const clockAngle = ({ sim, carrier }: { sim: Sim; carrier: Carrier }): number => {
  const where = sim.position(carrier), axle = sim.position('axle');
  return (Math.atan2(where[0] - axle[0], -(where[1] - axle[1])) * 180) / Math.PI;
};

/** Whether the ball lies within a carrier's bounds, with 2 cm to spare. */
const ballIn = ({ sim, carrier }: { sim: Sim; carrier: string }): boolean => {
  const bounds = sim.bounds(carrier), ball = sim.position('steel ball'), spare = 0.02;
  return [0, 1, 2].every((axis) => ball[axis] >= bounds.min[axis] - spare && ball[axis] <= bounds.max[axis] + spare);
};

/** Whether the ball has fallen into the pit under the wheel (and rolled out to the basin at its front): below the
 * pit's walls, 42 cm up. */
const ballInPit = ({ sim }: { sim: Sim }): boolean => sim.position('steel ball')[1] < 0.45;

/** How far out the cabinet's front glass stands (its outer face, in z) where it crosses `x`: the panes thin from front
 * to back, as the room builds them in place (the cabinet is built at the origin, unturned), the frontmost of them. */
const frontPaneAt = ({ sim, x }: { sim: Sim; x: number }): number => {
  const cabinet = sim.desc.bodies.find((body) => body.id === 'cabinet')!;
  const faces = cabinet.parts.flatMap((pane) => {
    if (pane.shape.kind !== 'box' || pane.shape.size[2] > 0.02) return [];
    const [width, , thickness] = pane.shape.size;
    return Math.abs(x - pane.at[0]) <= width / 2 ? [pane.at[2] + thickness / 2] : [];
  });
  return Math.max(...faces);
};

/** A carrier brought to the bottom, the ball fed into it from the trough, and five clicks clockwise that carry it up
 * the wheel's left side and over the top: four actions. */
const carryClockwise = ({ carrier }: { carrier: Carrier }): SolutionStep[] => [
  { click: 'crank', times: TO_BOTTOM[carrier] }, ...BALL_IN_TROUGH, { click: 'crank', times: 5 * CLOCKWISE },
];

// One verb for every letting go, so that none reads as a cup's ("pours") or a hung dish's ("tips").
const CARRY = [
  'Over the top and down again, the ball still in it',
  'Up to the top, where it drops the ball onto the tray',
  'Up to the top, where it drops the ball into the pit',
  'Halfway up, where it drops the ball into the pit',
];

/**
 * Which of CARRY's options a carry gave, watched on a fresh room as a play's frames follow it (a check's witness is
 * played through to rest before its read, which keeps no order of events): the carrier brought to the bottom and fed
 * the ball, then clicked clockwise five times as the replay clicks (each click, then the room let come to rest), noting
 * where round the wheel it stood when the ball left it. Left at the hub's height or below (a cup on its side), it poured
 * the ball halfway up; left within 30 degrees of the top, it was tipped there, onto the tray (the ball ran on down the
 * chute to the case's cup) or into the pit; never left, and past the top, it carried the ball over.
 */
function carryOption({ desc, carrier }: { desc: RoomDesc; carrier: Carrier }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const [bringDown, ...feed] = carryClockwise({ carrier });
  play({ sim, steps: [bringDown, ...feed.slice(0, 2)] });
  if (!ballIn({ sim, carrier })) return -1;
  const crank = sim.handle('crank').id;
  let leftAt: number | null = null, highest = 0;
  for (let click = 0; click < 5; click++) {
    if (!sim.click(crank, CLOCKWISE, 1).ok) return -1;
    // As settle(4) does, watching every step.
    let calm = 0;
    for (let stepCount = 0; stepCount < 240 && calm < 30; stepCount++) {
      sim.step();
      const angle = Math.abs(clockAngle({ sim, carrier }));
      if (leftAt === null && !ballIn({ sim, carrier })) leftAt = angle;
      if (leftAt === null) highest = Math.max(highest, angle);
      calm = sim.atRest() ? calm + 1 : 0;
    }
  }
  sim.settle(10);
  sim.run(1.5);
  if (leftAt === null) return highest > 170 && Math.abs(clockAngle({ sim, carrier })) < 170 && ballIn({ sim, carrier }) ? 0 : -1;
  if (leftAt <= 100) return ballInPit({ sim }) ? 3 : -1;
  if (leftAt < 150) return -1;
  if (goalHolds({ sim })) return 1;
  return ballInPit({ sim }) ? 2 : -1;
}

/** A carry's check: the four actions as its witness, the outcome watched on a fresh room, and the witnessed room's
 * ball where the watched one left it. */
const carryCheck = ({ carrier }: { carrier: Carrier }) => ({
  witness: carryClockwise({ carrier }),
  read: ({ sim }: { sim: Sim }): number => {
    const option = carryOption({ desc: sim.desc, carrier });
    // The witnessed room and the watched one end alike: the ball in the carrier, in the case's cup, or in the pit.
    const ended = ballIn({ sim, carrier }) ? 0 : goalHolds({ sim }) ? 1 : ballInPit({ sim }) ? 2 : -1;
    return ended === [0, 1, 2, 2][option] ? option : -1;
  },
});

/** The hue (degrees) of a colour like '#e0736f'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'hanging-cups',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Get the steel ball into the cup in the glass case',
        'Get the steel ball onto the tray under the hanging rod',
        'Get the steel ball to the top of the wheel in a dish',
        'Get the steel ball to the top of the wheel in a cup',
      ],
      answer: 0,
      witness: 'The solve: the dish the bar catches brought to the bottom, the ball fed in from the trough, and the wheel cranked to carry it over the top toward the tray, which pours it down the chute into the glass case\'s cup. The goal is "Get the steel ball into the cup in the glass case."',
    },
    {
      id: 'wheel-colour',
      kind: 'perception',
      text: 'What colour is the wheel?',
      options: ['Red', 'Blue', 'Green', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: a coral red wheel (the room\'s worked colour, #e0736f) behind the glass, its cups yellow and its dishes teal.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const wheel = sim.desc.bodies.find((body) => body.id === 'wheel')!;
          // The rim's parts take no colour of their own, so the wheel is drawn in the palette's colour for its role.
          if (wheel.role !== 'worked' || wheel.parts[0].color !== undefined) return -1;
          const hue = hueOf({ color: paletteById(sim.desc.palette).worked });
          if (hue < 0) return 3;
          if (hue < 20 || hue > 340) return 0;
          if (hue >= 190 && hue <= 250) return 1;
          return hue >= 90 && hue <= 160 ? 2 : -1;
        },
      },
    },
    {
      id: 'carriers-tilt',
      kind: 'wiring',
      text: 'When the crank turns the wheel, which of the carriers on it tilt with it?',
      options: ['Both yellow cups', 'Both teal dishes', 'All four carriers', 'None of the four'],
      answer: 0,
      witness: 'One click turning the wheel anticlockwise (one action): it turns an eighth of a turn, and the yellow cups, fixed in their sockets, turn the eighth with it, while the teal dishes swing on their pins and hang plumb again. (A clockwise click does the same, but in v1 and v2 brings the upper left dish onto the bar at the top, where it leans at about 28 degrees while the other dish hangs plumb at the bottom.)',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        read: ({ motion }) => {
          // A carrier that turns with the wheel turns its eighth, 45 degrees; one that hangs free comes back plumb.
          const tilted = (carrier: Carrier) => motion.get(carrier)!.degrees > 30;
          const plumb = (carrier: Carrier) => motion.get(carrier)!.degrees < 5;
          if (CUPS.every(tilted) && DISHES.every(plumb)) return 0;
          if (DISHES.every(tilted) && CUPS.every(plumb)) return 1;
          if ([...CUPS, ...DISHES].every(tilted)) return 2;
          return [...CUPS, ...DISHES].every(plumb) ? 3 : -1;
        },
      },
    },
    {
      id: 'ball-in-trough',
      kind: 'intervention',
      text: 'If you set the steel ball in the trough, where does it come to rest?',
      options: ['In the yellow cup at the wheel\'s lower left', 'In the teal dish at the wheel\'s lower right', 'In the pit under the wheel, behind the glass', 'In the bin at the front, outside the glass'],
      answer: 3,
      witness: 'Take the ball from the bench and set it in the trough (two actions, the obvious first try): it rolls down and off the trough\'s end at six o\'clock, where no carrier stands, since the wheel is built turned an eighth with a carrier either side; it falls into the pit, rolls to its front left corner and out under the glass into the small square bin there (the room\'s bowl), some 7 s on, where it can be taken again.',
      check: {
        witness: BALL_IN_TROUGH,
        read: ({ sim }) => {
          if (ballIn({ sim, carrier: 'second deep cup' })) return 0;
          if (ballIn({ sim, carrier: 'inner dish' })) return 1;
          if (!ballInPit({ sim })) return -1;
          return sim.position('steel ball')[2] > frontPaneAt({ sim, x: sim.position('steel ball')[0] }) ? 3 : 2;
        },
      },
    },
    {
      id: 'lower-left-cup-carry',
      kind: 'hidden',
      text: 'If the ball is in the yellow cup at the lower left, how far does the cup carry it as the wheel turns clockwise?',
      options: CARRY,
      answer: 3,
      witness: 'One click anticlockwise brings the cup to the bottom, the ball is fed in from the trough, then five clicks clockwise (four actions): the cup is fixed in its socket and turns with the wheel, so at nine o\'clock (88 degrees round from the bottom) it lies on its side and drops the ball out toward the hub into the pit, in every version and either way round.',
      check: carryCheck({ carrier: 'second deep cup' }),
    },
    {
      id: 'lower-right-dish-carry',
      kind: 'hidden',
      text: 'If the ball is in the teal dish at the lower right, how far does the dish carry it as the wheel turns clockwise?',
      options: CARRY,
      answer: [1, 0, 0],
      witness: 'One click clockwise brings the dish to the bottom, the ball is fed in from the trough, then five more clicks clockwise (four actions, v0\'s solution): the dish hangs upright all the way up. In v0 the bar at the top catches it (the ball leaves it 164 degrees round) and it tips over to the right, onto the tray and down the chute to the case; in v1 and v2 the bar stands at the other dish\'s height and it passes 10 cm under, carrying the ball over the top and down to half past one.',
      check: carryCheck({ carrier: 'inner dish' }),
    },
    {
      id: 'upper-left-dish-carry',
      kind: 'hidden',
      text: 'If the ball is in the teal dish at the upper left, how far does the dish carry it as the wheel turns clockwise?',
      options: CARRY,
      answer: [0, 2, 1],
      witness: 'Three clicks anticlockwise bring the dish to the bottom, the ball is fed in from the trough, then five clicks clockwise (four actions, v2\'s solution): in v0 it passes 7 cm over the bar, carrying the ball over the top and down to half past one; in v1 and v2 the bar catches it (the ball leaves it 166 degrees round) and it tips over to the right, into the pit in v1, where the tray lies on the bar\'s left, and onto the tray and down the chute to the case in v2.',
      check: carryCheck({ carrier: 'outer dish' }),
    },
  ],
});
