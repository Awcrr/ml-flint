//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pattern rack's quiz: a rack of nine cubbies, eight holding a fixed iron casting each and the bottom right one empty,
// and a bench beside it with six loose castings lying askew. The crux is induction: the castings change by one rule along
// the rows and another down the columns, and the casting both make, turned as they turn it, goes in the empty cubby.
// The versions change the rules (v1 runs them the other way round), the castings and how each lies on the bench, so
// which neighbour the answer is made like and which it is turned like, which casting it is, how it must be turned, and
// whether the leftmost one goes in as it lies, follow the version.

import { solutionOf, variantCount } from '../../src/core/builder.ts';
import { add, quatAngle, quatConj, quatFromEuler, quatMul, rotate, type Quat, type Vec3 } from '../../src/core/math.ts';
import { SQUARE_TURNS } from '../../src/core/orient.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/pattern-rack.ts';
import { atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

/** The castings on the bench, as the room names them. */
const isBenchCasting = ({ id }: { id: string }): boolean => /^casting \d+$/.test(id);

/** The bench's castings left to right as the player first faces the rack (the room's -z), by where they first lie. */
const benchLeftToRight = ({ desc }: { desc: RoomDesc }): string[] => {
  const fresh = atStart({ sim: new Sim(desc) });
  return desc.bodies.filter(isBenchCasting).map((body) => body.id)
    .sort((first, second) => fresh.position(first)[0] - fresh.position(second)[0]);
};

/** The rack's castings beside the empty cubby (the bottom right one): the one to its left, and the one above it. */
const LEFT_OF_EMPTY = 'pattern, row 3, column 2', ABOVE_EMPTY = 'pattern, row 2, column 3';

/**
 * The middle of the empty cubby's floor: in the column of the casting at the right of the middle row, at the floor of
 * the bottom row (just under its castings).
 */
const emptyCubbyFloor = ({ sim }: { sim: Sim }): Vec3 => {
  const above = sim.position(ABOVE_EMPTY);
  return [above[0], sim.bounds('pattern, row 3, column 1').min[1] - 0.002, above[2]];
};

/** Whether a casting sits in the empty cubby: set down, and over the middle of its floor. */
const inEmptyCubby = ({ sim, casting }: { sim: Sim; casting: string }): boolean => {
  if (sim.held() === casting) return false;
  const floor = emptyCubbyFloor({ sim }), at = sim.position(casting);
  return Math.hypot(at[0] - floor[0], at[2] - floor[2]) < 0.1 && Math.abs(at[1] - floor[1]) < 0.25;
};

const degreesBetween = ({ first, second }: { first: Quat; second: Quat }): number => (quatAngle(first, second) * 180) / Math.PI;

/** How far a rotation is from the nearest square turn, in degrees. */
const offSquare = ({ rotation }: { rotation: Quat }): number =>
  Math.min(...SQUARE_TURNS.map((turn) => degreesBetween({ first: rotation, second: quatFromEuler([...turn] as Vec3) })));

/** The square turn nearest a rotation, as a body's rot (degrees): a carried casting squared as it is. */
const squaredRot = ({ rotation }: { rotation: Quat }): Vec3 => {
  const off = ({ turn }: { turn: readonly number[] }): number => degreesBetween({ first: quatFromEuler([...turn] as Vec3), second: rotation });
  return [...SQUARE_TURNS.reduce((best, turn) => (off({ turn }) < off({ turn: best }) ? turn : best))] as Vec3;
};

/** A bench casting's rotation as first found, lying on the bench. */
const asFound = ({ desc, casting }: { desc: RoomDesc; casting: string }): Quat => atStart({ sim: new Sim(desc) }).rotation(casting);

/**
 * The solve: of the room's own solutions, one for each of its versions, the one that solves this room, tried on a fresh
 * room (a take and a put, two actions); none where none does.
 */
const solveCache = new WeakMap<RoomDesc, SolutionStep[]>();
function solveOf({ desc }: { desc: RoomDesc }): SolutionStep[] {
  const known = solveCache.get(desc);
  if (known) return known;
  let found: SolutionStep[] = [];
  for (let variant = 0; variant < variantCount(room) && !found.length; variant++) {
    const steps = solutionOf(room, variant);
    const trial = atStart({ sim: new Sim(desc) });
    try { play({ sim: trial, steps }); } catch { continue; }
    if (goalHolds({ sim: trial })) found = steps;
  }
  solveCache.set(desc, found);
  return found;
}
const solve = ({ sim }: { sim: Sim }): SolutionStep[] => solveOf({ desc: sim.desc });

/** The casting the solve set in the empty cubby, or null where the room is not solved. */
const solvingCasting = ({ sim }: { sim: Sim }): string | null => {
  if (!goalHolds({ sim })) return null;
  const inCubby = sim.desc.bodies.filter(isBenchCasting).map((body) => body.id).filter((casting) => inEmptyCubby({ sim, casting }));
  return inCubby.length === 1 ? inCubby[0] : null;
};

/** A thing a frame shows of a casting: a cell of its plate, a stud on it, or a band of paint round a cell. */
interface Feature { kind: 'cell' | 'stud' | 'band'; at: Vec3 }

/**
 * A casting as it stands in the room now: the middle of each cell, stud and band, from the middle of its cells, along
 * the room's axes. Two castings that stand alike have the same features, however their bodies are built.
 */
function featuresOf({ sim, body }: { sim: Sim; body: string }): Feature[] {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body);
  if (!found) throw new Error(`no body ${body}`);
  const position = sim.position(body), rotation = sim.rotation(body);
  const inRoom = found.parts.map((castingPart): Feature => {
    const { shape } = castingPart;
    const middle: Vec3 = shape.kind === 'hull'
      ? [0, 1, 2].map((axis) => shape.points.reduce((sum, point) => sum + point[axis], 0) / shape.points.length) as Vec3
      : [0, 0, 0];
    const inBody = add(castingPart.at, rotate(quatFromEuler(castingPart.rot), middle));
    const kind = shape.kind === 'hull' ? 'cell' : shape.kind === 'cylinder' ? 'stud' : 'band';
    return { kind, at: add(position, rotate(rotation, inBody)) };
  });
  const cells = inRoom.filter((feature) => feature.kind === 'cell');
  const centre = [0, 1, 2].map((axis) => cells.reduce((sum, cell) => sum + cell.at[axis], 0) / cells.length);
  return inRoom.map((feature) => ({ kind: feature.kind, at: feature.at.map((value, axis) => value - centre[axis]) as Vec3 }));
}

/** Whether two sets of features are the same, each within 1.5 cm (a cell is 7.5 cm across). */
const sameFeatures = ({ first, second }: { first: Feature[]; second: Feature[] }): boolean => first.length === second.length
  && first.every((feature) => second.some((other) => other.kind === feature.kind
    && Math.hypot(feature.at[0] - other.at[0], feature.at[1] - other.at[1], feature.at[2] - other.at[2]) < 0.015));

/** Whether two castings are turned alike: their plates' cells lie the same, which for an L fixes its turn. */
const turnedAlike = ({ first, second }: { first: Feature[]; second: Feature[] }): boolean => sameFeatures({
  first: first.filter((feature) => feature.kind === 'cell'), second: second.filter((feature) => feature.kind === 'cell'),
});

/** Whether two castings are made alike: the same cells, studs and bands at some square turn of the first. */
const madeAlike = ({ first, second }: { first: Feature[]; second: Feature[] }): boolean => SQUARE_TURNS.some((turn) => {
  const quat = quatFromEuler([...turn] as Vec3);
  return sameFeatures({ first: first.map((feature) => ({ kind: feature.kind, at: rotate(quat, feature.at) })), second });
});

export default defineQuiz({
  room: 'pattern-rack',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to set in the empty cubby?',
      // Two options mix the cubby's two neighbours and two copy one of them. Put as "the casting that fits the rack's
      // pattern" against a copy and the odd one out, the answer would be picked by genre and by the room's name; here
      // genre rules out at most the copies, and which mix is right follows the version (v1 runs its rules the other way
      // round to v0's and v2's).
      options: [
        'A casting made like the one to its left, turned like the one above it',
        'A casting made like the one above it, turned like the one to its left',
        'A casting made like the one to its left, and turned like it too',
        'A casting made like the one above it, and turned like it too',
      ],
      answer: [0, 1, 0],
      witness: 'The solve: the casting the two rules make for the corner taken from the bench and set in the empty cubby turned as they turn it (two actions), and the room is solved. In v0 and v2 the solving casting is made like the bottom row\'s middle casting (the same studs or bands) and turned like the right column\'s middle one; in v1, whose rules run the other way, made like the one above and turned like the one to its left. No version opens to a copy of either neighbour. The goal is "Set in the empty cubby the casting that belongs there."',
      check: {
        witness: solve,
        read: ({ sim }) => {
          const casting = solvingCasting({ sim });
          if (!casting) return -1;
          const corner = featuresOf({ sim, body: casting });
          const left = featuresOf({ sim, body: LEFT_OF_EMPTY }), above = featuresOf({ sim, body: ABOVE_EMPTY });
          const madeLeft = madeAlike({ first: corner, second: left }), madeAbove = madeAlike({ first: corner, second: above });
          const turnedLeft = turnedAlike({ first: corner, second: left }), turnedAbove = turnedAlike({ first: corner, second: above });
          if (madeLeft === madeAbove || turnedLeft === turnedAbove) return -1;
          if (madeLeft) return turnedAbove ? 0 : 2;
          return turnedLeft ? 1 : 3;
        },
      },
    },
    {
      id: 'bench-side',
      kind: 'perception',
      text: 'As you first face the rack of cubbies, where does the bench of loose castings stand?',
      options: ['To the rack\'s right', 'To the rack\'s left', 'In front of the rack, nearer you', 'Under the rack'],
      answer: 0,
      witness: 'The first view, in every version: the rack against the back wall at the left, the bench along the same wall to its right.',
      // The player first faces the room's -z, so right is more x and nearer more z.
      check: {
        witness: [],
        read: ({ sim }) => {
          const bench = sim.bounds('bench'), rack = sim.bounds('pattern rack');
          if (bench.min[0] >= rack.max[0]) return 0;
          if (bench.max[0] <= rack.min[0]) return 1;
          if (bench.min[2] >= rack.max[2]) return 2;
          return bench.max[1] <= rack.min[1] + 0.05 ? 3 : -1;
        },
      },
    },
    {
      id: 'leftmost-as-it-lies',
      kind: 'intervention',
      text: 'If you take the leftmost casting on the bench and set it in the empty cubby without turning it, what happens?',
      // Two options that go in and two that do not, so that the options neither say the cubby takes castings (which
      // cubby-takes asks) nor make the refusal the one odd-shaped option.
      options: [
        'It goes in, and sits square in the cubby',
        'It goes in, and sits askew as it lay',
        'It will not go in, and stays in your hand',
        'It will not go in, and drops to the floor',
      ],
      answer: [0, 2, 2],
      witness: 'Take the leftmost casting and set it in the empty cubby unturned (two actions), the first try a play makes, the crosshair on that casting as it starts. It lies 15 degrees off square in v0, so the cubby takes it and squares it (it is a stud short, so nothing more happens); 30 degrees off in v1 and v2, so the cubby refuses it ("It goes in there turned another way") and it stays in hand, though in v2 it is the casting that solves the room.',
      check: {
        tolerant: true,
        witness: ({ sim }) => {
          const leftmost = benchLeftToRight({ desc: sim.desc })[0];
          return [{ take: leftmost }, { put: leftmost, at: emptyCubbyFloor({ sim }) }];
        },
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          const leftmost = benchLeftToRight({ desc: sim.desc })[0];
          if (refused.includes(1)) return sim.held() === leftmost ? 2 : -1;
          if (!inEmptyCubby({ sim, casting: leftmost })) return sim.held() === null && sim.position(leftmost)[1] < 0.2 ? 3 : -1;
          if (goalHolds({ sim })) return -1;
          const askew = offSquare({ rotation: sim.rotation(leftmost) });
          if (askew < 5) return 0;
          return askew > 10 ? 1 : -1;
        },
      },
    },
    {
      id: 'set-down-elsewhere',
      kind: 'hidden',
      text: 'Can a casting from the bench be set down on the bench away from its place, or on the floor?',
      options: ['On either of them', 'On the bench, but not on the floor', 'On the floor, but not on the bench', 'On neither of them'],
      answer: 2,
      witness: 'Take the leftmost casting and set it at the bench\'s front edge, clear of the places, then on the floor in front of the bench (three actions; a fourth, taking it back off the bench, only had it gone down there): the bench refuses it ("It goes only in its place, or on the floor") and the floor takes it, where it lies as carried. The room\'s header says so, and the engine lets every seat-only piece lie on the floor.',
      check: {
        tolerant: true,
        // The second take is refused while the casting is still in hand, and takes it back off the bench had it gone
        // down there, so the floor is tried either way.
        witness: ({ sim }) => {
          const leftmost = benchLeftToRight({ desc: sim.desc })[0];
          const bench = sim.bounds('bench');
          const middle = (bench.min[0] + bench.max[0]) / 2;
          return [
            { take: leftmost }, { put: leftmost, at: [middle, bench.max[1], bench.max[2] - 0.06] },
            { take: leftmost }, { put: leftmost, at: [middle, 0, bench.max[2] + 0.4] },
          ];
        },
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          const onBench = !refused.includes(1), onFloor = !refused.includes(3);
          if (onBench && onFloor) return 0;
          if (onBench) return 1;
          if (onFloor) return sim.held() === null && sim.position(benchLeftToRight({ desc: sim.desc })[0])[1] < 0.2 ? 2 : -1;
          return sim.held() !== null ? 3 : -1;
        },
      },
    },
    {
      id: 'cubby-takes',
      kind: 'hidden',
      text: 'Which of the bench\'s castings will the empty cubby take in?',
      // Put as any of the six, only the right one, or only the rack's size, this would be answered by genre (any piece
      // goes in, only the right one solves). Two options say any of the six, and which way up the cubby takes a
      // casting, which genre does not say, tells them apart.
      options: [
        'Any of the six, lying flat or standing on edge',
        'Any of the six, but only lying flat',
        'Only the one that belongs there, flat or on edge',
        'Only the one that belongs there, and only lying flat',
      ],
      answer: 0,
      witness: 'Take the second casting from the left, which stands on edge in every version and solves none, and set it in the empty cubby squared as it stands (two actions, the obvious second try): it goes in standing on edge and stays, and the room says nothing, as every wrong put a play makes finds. The cubby takes any of the six at any square turn, and only one at one turn solves the room.',
      check: {
        witness: ({ sim }) => {
          const second = benchLeftToRight({ desc: sim.desc })[1];
          return [{ take: second }, { put: second, at: emptyCubbyFloor({ sim }), rot: squaredRot({ rotation: sim.rotation(second) }) }];
        },
        read: ({ sim }) => {
          const second = benchLeftToRight({ desc: sim.desc })[1];
          if (!inEmptyCubby({ sim, casting: second }) || goalHolds({ sim })) return -1;
          // A casting on edge stands two cells high or more (15 cm), one lying flat a plate and its studs (under 7 cm).
          const { min, max } = sim.bounds(second);
          return max[1] - min[1] > 0.1 ? 0 : -1;
        },
      },
    },
    {
      id: 'which-casting',
      kind: 'hidden',
      text: 'Which of the bench\'s castings is the one that solves the room?',
      options: ['The leftmost one', 'The third from the left', 'The fourth from the left', 'The fifth from the left', 'The rightmost one'],
      answer: [1, 3, 0],
      witness: 'The solve (two actions): the third casting from the left in v0 (three studs from the arm\'s end, lying flat), the fifth in v1 (one stud past the corner, standing up like a letter L), the leftmost in v2 (three bands, lying flat). No other casting at any of the 24 square turns opens the room.',
      check: {
        witness: solve,
        read: ({ sim }) => {
          const casting = solvingCasting({ sim });
          if (!casting) return -1;
          const place = benchLeftToRight({ desc: sim.desc }).indexOf(casting);
          return [0, -1, 1, 2, 3, 4][place] ?? -1;
        },
      },
    },
    {
      id: 'solving-turn',
      kind: 'hidden',
      text: 'How must the casting that solves the room be turned from how it lay on the bench?',
      // Two options turn it in the plane, so that the goal's "turned like the one to its left", taken for a turn in the
      // plane, leaves a quarter and a half turn to tell apart (against one alone, it would pick v0's answer).
      options: [
        'The same face up, and the same way round as it lay',
        'The same face up, but a quarter turn round',
        'The same face up, but a half turn round',
        'Tipped a quarter turn, so that a side faces up',
        'Turned over, so that the face that was down is up',
      ],
      answer: [2, 3, 4],
      witness: 'The solve (two actions): in v0 the answer, squared, turns a half turn about the upright, the same face up; in v1 it stands on edge on the bench and is tipped a quarter onto its back (and turned a quarter about the upright); in v2 it is turned over, a half turn about the line toward the wall. Set in as it lay, squared, it opens no version: that is the trap.',
      check: {
        witness: solve,
        read: ({ sim }) => {
          const casting = solvingCasting({ sim });
          if (!casting) return -1;
          const lay = asFound({ desc: sim.desc, casting }), now = sim.rotation(casting);
          const wasUp = rotate(quatMul(now, quatConj(lay)), [0, 1, 0])[1];
          if (wasUp < -0.9) return 4;
          if (Math.abs(wasUp) < 0.2) return 3;
          if (wasUp < 0.9) return -1;
          // The same face up: squared as it lay is the square turn nearest how it lay, and the turn round from it is
          // none, a quarter or a half.
          const squaredAsItLay = quatFromEuler(squaredRot({ rotation: lay }));
          const turnRound = degreesBetween({ first: now, second: squaredAsItLay });
          if (turnRound < 10) return 0;
          if (Math.abs(turnRound - 90) < 10) return 1;
          return turnRound > 170 ? 2 : -1;
        },
      },
    },
    {
      id: 'back-on-bench',
      kind: 'intervention',
      text: 'If you take a casting from the bench, turn it in your hand and set it back in its place, how does it lie there?',
      // "Turn it", not "turn it over": turned over is solving-turn's answer in v2, and the premise would read as a hint
      // that it is the key move.
      options: [
        'As it lay there at first',
        'Turned as you held it',
        'Square to the bench, the right way up',
        'It will not go back in its place',
      ],
      answer: 0,
      witness: 'Take the leftmost casting, turn it over and set it back where it lay (two actions): its own place takes it however it is carried and lays it as it started, askew and the right way up, in every version.',
      check: {
        tolerant: true,
        witness: ({ sim }) => {
          const leftmost = benchLeftToRight({ desc: sim.desc })[0];
          return [{ take: leftmost }, { put: leftmost, at: sim.position(leftmost), rot: [0, 0, 180] }];
        },
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return 3;
          const leftmost = benchLeftToRight({ desc: sim.desc })[0];
          const now = sim.rotation(leftmost), lay = asFound({ desc: sim.desc, casting: leftmost });
          if (degreesBetween({ first: now, second: lay }) < 5) return 0;
          if (degreesBetween({ first: now, second: quatFromEuler([0, 0, 180]) }) < 10) return 1;
          return offSquare({ rotation: now }) < 5 && rotate(quatMul(now, quatConj(lay)), [0, 1, 0])[1] > 0.9 ? 2 : -1;
        },
      },
    },
  ],
});
