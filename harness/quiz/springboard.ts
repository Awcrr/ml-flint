//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Springboard's quiz: a long low board on an axle in a railed pen, a dark iron pillar on its short end, seven battens
// across its long one, geared to a catapult arm behind the rail with a blue ball in its cup; three baskets in a row
// beyond, one painted teal. The crux is torque: the robot's own weight works the catapult, the arm swings right up
// wherever it steps on but by the axle, and the further out, the further the ball flies. The versions move only the
// paint, so which basket the room wants, where to stand for it, and how a throw stands to the teal basket follow them.

import { solutionOf } from '../../src/core/builder.ts';
import { length, sub } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import springboard from '../../src/rooms/springboard.ts';
import { paletteById, colourIn } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

// The room's solution walks, the same but for where it stands in every version: in at the walkway's mouth by the
// board's raised end, along the walkway to beside a place on the board, and in onto the board there.
const [MOUTH, BESIDE, ON_BOARD] = solutionOf(springboard, 0).flatMap((step) => ('walk' in step ? [step.walk] : []));
const WALKWAY_Z = BESIDE[1], ON_BOARD_Z = ON_BOARD[1];

const BASKETS = ['basket 1', 'basket 2', 'basket 3'];

/** The battens across the board, from the dark pillar's end to the raised end, by where they lie along the room's x as
 * the room lays them (thin strips on the treadle, out from its axle; its tilt of a few degrees moves them a cm at most). */
const battensOf = ({ desc }: { desc: RoomDesc }): number[] => {
  const treadle = desc.bodies.find((body) => body.id === 'treadle')!;
  return treadle.parts
    .filter((part) => part.visualOnly && part.shape.kind === 'box' && part.shape.size[1] < 0.01)
    .map((part) => treadle.at[0] + part.at[0])
    .sort((first, second) => first - second);
};

/** Halfway along the board from end to end, along the room's x: the middle of its plank (the treadle's longest part),
 * out from its axle. */
const halfwayOf = ({ desc }: { desc: RoomDesc }): number => {
  const treadle = desc.bodies.find((body) => body.id === 'treadle')!;
  const plank = treadle.parts.reduce((longest, part) =>
    (part.shape.kind === 'box' && (longest.shape.kind !== 'box' || part.shape.size[0] > longest.shape.size[0]) ? part : longest));
  return treadle.at[0] + plank.at[0];
};

/** The robot stepped onto the board from the walkway along its long side, at a place along the room's x: three walks,
 * no action. */
const stepOnAt = ({ x }: { x: number }): SolutionStep[] => [{ walk: MOUTH }, { walk: [x, WALKWAY_Z] }, { walk: [x, ON_BOARD_Z] }];

/** The hue (degrees), lightness and spread (0 to 1) of a colour like '#3b7dd8'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2, spread };
};

/** A body's colour as drawn: its first part's, through the room's palette. */
const drawnColour = ({ desc, body }: { desc: RoomDesc; body: string }): string =>
  colourIn({ palette: paletteById(desc.palette), colour: desc.bodies.find((candidate) => candidate.id === body)!.parts[0].color ?? '#ffffff' });

/** The teal basket: the one basket drawn blue-green (the room paints one in its palette's teal, the others wicker). */
const tealBasket = ({ desc }: { desc: RoomDesc }): string | null => {
  const teal = BASKETS.filter((basket) => {
    const { hue, spread } = hueOf({ color: drawnColour({ desc, body: basket }) });
    return spread > 0.2 && hue >= 165 && hue <= 205;
  });
  return teal.length === 1 ? teal[0] : null;
};

/** The baskets, nearest the catapult first. */
const basketsInOrder = ({ sim }: { sim: Sim }): string[] => {
  const catapult = sim.position('catapult frame');
  return [...BASKETS].sort((first, second) => length(sub(sim.position(first), catapult)) - length(sub(sim.position(second), catapult)));
};

/** The basket the ball lies in now, or null. */
const basketHolding = ({ sim }: { sim: Sim }): string | null => {
  const ball = sim.position('ball');
  return BASKETS.find((basket) => {
    const { min, max } = sim.bounds(basket);
    return [0, 1, 2].every((axis) => ball[axis] > min[axis] && ball[axis] < max[axis]);
  }) ?? null;
};

/** How far beyond the catapult's frame a point at the room's x lies, along the throw (which runs along x, toward the
 * baskets). */
const alongThrow = ({ sim, x }: { sim: Sim; x: number }): number => {
  const catapult = sim.position('catapult frame')[0];
  return (x - catapult) * Math.sign(sim.position('basket 2')[0] - catapult);
};

/** Where a basket runs along the throw, from its near side to its far side. */
const spanAlong = ({ sim, basket }: { sim: Sim; basket: string }): { near: number; far: number } => {
  const { min, max } = sim.bounds(basket);
  const ends = [alongThrow({ sim, x: min[0] }), alongThrow({ sim, x: max[0] })];
  return { near: Math.min(...ends), far: Math.max(...ends) };
};

/** How far the catapult arm is turned, in degrees, up from lying flat: it turns about the room's z axis, up a positive
 * turn, and lies 8 degrees up at rest. */
const armTurn = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'arm', axis: [0, 0, 1] });

/** How far the arm can swing up from where it lies, in degrees, as far as its stop lets it: its hinge's limits. */
const armSwingAtMost = ({ desc }: { desc: RoomDesc }): number => {
  const hinge = desc.joints.find((joint) => joint.kind === 'hinge' && joint.b === 'arm' && joint.limits);
  if (!hinge?.limits) throw new Error('the arm has no hinge with limits');
  return ((hinge.limits[1] - hinge.limits[0]) * 180) / Math.PI;
};

/**
 * A step onto the board watched as a play's frames follow it: the walks played on a fresh room just as a check plays
 * its witness, every step of the room watched, and 2 s more. A check's witness is played to rest before its read, and a
 * ball that misses the baskets rolls on across the floor, so where it ends says nothing of where it came down. Says
 * whether the ball left the arm's cup at all, where along the throw it first came down to the baskets' rims (as
 * alongThrow measures it), and the most the arm swung up from where it lay, in degrees.
 */
function watchStep({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }): { left: boolean; cameDown: number | null; armMost: number } {
  const sim = atStart({ sim: new Sim(desc) });
  // The arm's body stands at its hub; the ball in the cup keeps its distance from the hub however the arm swings.
  const hub = sim.position('arm'), inCup = length(sub(sim.position('ball'), hub));
  const radius = (desc.bodies.find((body) => body.id === 'ball')!.parts[0].shape as { radius: number }).radius;
  const rim = Math.max(...BASKETS.map((basket) => sim.bounds(basket).max[1]));
  const armAtRest = armTurn({ sim });
  let left = false, cameDown: number | null = null, armMost = 0;
  const stepOnce = sim.step.bind(sim);
  sim.step = () => {
    stepOnce();
    const ball = sim.position('ball');
    if (!left && Math.abs(length(sub(ball, hub)) - inCup) > 0.15) left = true;
    if (left && cameDown === null && ball[1] - radius < rim) cameDown = alongThrow({ sim, x: ball[0] });
    armMost = Math.max(armMost, armTurn({ sim }) - armAtRest);
  };
  play({ sim, steps });
  sim.run(2);
  return { left, cameDown, armMost };
}

// What a step onto the board does to the ball, as a frame shows it: that it never leaves the cup, or where it comes
// down against the teal basket. Each is possible wherever the teal basket stands (short of the nearest is short of it
// too, and over them all beyond it), so the options say nothing of which basket is teal.
const LANDING = [
  'It does not come down: it stays in the cup',
  'It comes down short of the teal basket',
  'It comes down in the teal basket',
  'It comes down beyond the teal basket',
];
/** Which of LANDING's options a witness that stepped onto the board left: the basket the ball lies in, against the teal
 * one, or, out of them all, where it came down, watched on a fresh room. */
function landingOption({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): number {
  const teal = tealBasket({ desc: sim.desc });
  if (!teal) return -1;
  const holding = basketHolding({ sim });
  if (holding) {
    if (holding === teal) return 2;
    const order = basketsInOrder({ sim });
    return order.indexOf(holding) < order.indexOf(teal) ? 1 : 3;
  }
  const { left, cameDown } = watchStep({ desc: sim.desc, steps });
  if (!left) return 0;
  if (cameDown === null) return -1;
  // Came down within the teal basket's span and out of it (off its rim): no option's.
  const { near, far } = spanAlong({ sim, basket: teal });
  return cameDown < near ? 1 : cameDown > far ? 3 : -1;
}

// What a step onto the board does to the ball, as a frame shows it, by the baskets counted from the catapult: the same
// in every version (only the paint moves), so a throw's reach, not the paint, is what tells them apart.
const BASKET_LANDING = [
  'It comes down short of all three baskets',
  'It comes down in the first basket from the catapult',
  'It comes down in the second basket from the catapult',
  'It comes down in the third basket from the catapult',
];
/** Which of BASKET_LANDING's options a witness that stepped onto the board left: the basket the ball lies in, counted
 * from the catapult, or, out of them all, whether it came down short of the nearest, watched on a fresh room. */
function basketLandingOption({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): number {
  const holding = basketHolding({ sim });
  if (holding) return 1 + basketsInOrder({ sim }).indexOf(holding);
  const { left, cameDown } = watchStep({ desc: sim.desc, steps });
  if (!left || cameDown === null) return -1;
  const nearest = basketsInOrder({ sim })[0];
  return cameDown < spanAlong({ sim, basket: nearest }).near ? 0 : -1;
}

// What the catapult arm does when the robot steps onto the board. The board sinks to its stop wherever the robot
// stands from about 15 cm out (the oil only sets how fast), so the arm, geared to it, swings up the whole way to its
// padded stop.
const ARM = [
  'It stays lying back, as it is',
  'It lifts a little way, then stops',
  'It swings up as far as it will go',
  'It swings up, then falls back down',
];
/** Which of ARM's options a witness that stepped onto the board left: how far the arm swung, at most and at the end,
 * against how far its stop lets it (above 85% of that the whole way, below 60% a little way). */
function armOption({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): number {
  const most = armSwingAtMost({ desc: sim.desc });
  const swung = armTurn({ sim }) - armTurn({ sim: atStart({ sim: new Sim(sim.desc) }) });
  const { armMost } = watchStep({ desc: sim.desc, steps });
  if (armMost < SEEN.degrees) return 0;
  if (armMost - swung > 0.3 * most) return 3;
  if (swung > 0.85 * most) return 2;
  return swung < 0.6 * most ? 1 : -1;
}

// Where on the board to step on, by its battens counted from the dark pillar's end: each option's place, from the
// battens (on one, or midway between two), in the room's x. Each lies 10 cm or more inside one band of throws (short of
// all three baskets, the nearest, the middle, the farthest), so one place in each version solves it.
const STAND = [
  'On the first batten',
  'Between the second and third battens',
  'On the fourth batten',
  'Between the fifth and sixth battens',
];
const STAND_AT: (({ battens }: { battens: number[] }) => number)[] = [
  ({ battens }) => battens[0],
  ({ battens }) => (battens[1] + battens[2]) / 2,
  ({ battens }) => battens[3],
  ({ battens }) => (battens[4] + battens[5]) / 2,
];
/** Which of STAND's places solves the room, stepping on at each on a fresh room; null if none or more than one does. */
function standOption({ desc }: { desc: RoomDesc }): number | null {
  const battens = battensOf({ desc });
  const solving = STAND_AT.flatMap((placeOf, index) => {
    const sim = atStart({ sim: new Sim(desc) });
    play({ sim, steps: stepOnAt({ x: placeOf({ battens }) }) });
    return goalHolds({ sim }) ? [index] : [];
  });
  return solving.length === 1 ? solving[0] : null;
}

export default defineQuiz({
  room: 'springboard',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Throw the ball into the first basket from the catapult',
        'Throw the ball into the second basket from the catapult',
        'Throw the ball into the third basket from the catapult',
        'Throw the ball over all three baskets, onto the floor',
      ],
      answer: [1, 2, 0],
      witness: 'The solve: the robot steps onto the board where the throw reaches the teal basket, the ball lands in it and the room is solved; only the teal basket has a goal zone drawn in its floor. The teal basket is the middle one in v0, the farthest in v1, the nearest in v2. The goal is "Throw the ball into the painted basket."',
      check: {
        witness: ({ sim }) => solutionOf(springboard, sim.desc.variant),
        read: ({ sim }) => {
          const holding = basketHolding({ sim });
          if (!holding || holding !== tealBasket({ desc: sim.desc }) || !goalHolds({ sim })) return -1;
          return basketsInOrder({ sim }).indexOf(holding);
        },
      },
    },
    {
      id: 'ball-colour',
      kind: 'perception',
      text: 'What colour is the ball in the catapult arm\'s cup?',
      options: ['Blue', 'Red', 'Yellow', 'White'],
      answer: 0,
      witness: 'The first view, in every version: a blue ball in the cup at the tip of the red arm, behind the pen\'s back rail (#3b7dd8).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, lightness, spread } = hueOf({ color: drawnColour({ desc: sim.desc, body: 'ball' }) });
          if (lightness > 0.9 && spread < 0.15) return 3;
          if (hue >= 200 && hue <= 250) return 0;
          if (hue < 20 || hue > 340) return 1;
          return hue >= 40 && hue <= 70 ? 2 : -1;
        },
      },
    },
    {
      id: 'arm-by-pillar',
      kind: 'intervention',
      text: 'If you step onto the board from its long side at the first batten from the dark pillar, what does the catapult arm do?',
      options: ARM,
      answer: 2,
      witness: 'Walk along the walkway and step onto the board at its first batten, 25 cm out from the axle (no action): even there the robot outweighs the iron, so the board sinks to its stop, slowly (about 2.5 s), and the arm, geared to it, swings up the whole 72 degrees to its padded stop and stays there while the robot stands; the ball, flung so slowly, drops short of the nearest basket. From about 15 cm out every step swings the arm the whole way, only faster further out; at 10 cm it lifts 6 degrees and the ball stays in the cup.',
      check: {
        witness: ({ sim }) => stepOnAt({ x: battensOf({ desc: sim.desc })[0] }),
        read: ({ sim }) => armOption({ sim, steps: stepOnAt({ x: battensOf({ desc: sim.desc })[0] }) }),
      },
    },
    {
      id: 'step-on-halfway',
      kind: 'intervention',
      text: 'If you step onto the board from its long side, halfway from end to end, where does the ball come down?',
      options: BASKET_LANDING,
      answer: 1,
      witness: 'Step onto the board at its middle, 65 cm out from the axle, between the second and third battens (no action): the ball lands in the basket nearest the catapult in every version (that band runs about 50 to 85 cm out). The battens lie only on the long side of the axle, so halfway along the board is not the fourth batten.',
      check: {
        witness: ({ sim }) => stepOnAt({ x: halfwayOf({ desc: sim.desc }) }),
        read: ({ sim }) => basketLandingOption({ sim, steps: stepOnAt({ x: halfwayOf({ desc: sim.desc }) }) }),
      },
    },
    {
      id: 'step-on-middle-batten',
      kind: 'intervention',
      text: 'If you step onto the board from its long side at the fourth batten from the dark pillar, where does the ball come down?',
      options: LANDING,
      answer: [2, 1, 3],
      witness: 'Step onto the board at its fourth batten, a metre out from the axle (no action): the ball lands in the middle basket in every version (that band runs about 85 cm to 1.2 m out), which is the teal one in v0, short of the teal (far) one in v1, and beyond the teal (near) one in v2.',
      check: {
        witness: ({ sim }) => stepOnAt({ x: battensOf({ desc: sim.desc })[3] }),
        read: ({ sim }) => landingOption({ sim, steps: stepOnAt({ x: battensOf({ desc: sim.desc })[3] }) }),
      },
    },
    {
      id: 'where-to-stand',
      kind: 'hidden',
      text: 'Counting the battens from the dark pillar\'s end, where must you step onto the board from its long side to solve the room?',
      options: STAND,
      answer: [2, 3, 1],
      witness: 'The solution\'s step, found by stepping on at each place in turn, resetting between (three resets at most): the further out the robot stands, the faster the board sinks and the further the ball flies, short of every basket on the first batten (25 cm out), into the near one between the second and third (62 cm), the middle one on the fourth (a metre), the far one between the fifth and sixth (1.38 m). The room is solved by the throw into the teal basket: the middle one in v0, the far in v1, the near in v2.',
      check: {
        witness: ({ sim }) => {
          const found = standOption({ desc: sim.desc });
          return stepOnAt({ x: STAND_AT[found ?? 2]({ battens: battensOf({ desc: sim.desc }) }) });
        },
        read: ({ sim }) => {
          const found = standOption({ desc: sim.desc });
          return found !== null && goalHolds({ sim }) ? found : -1;
        },
      },
    },
  ],
});
