//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Iron mould's quiz: four red castings of 10 cm cubes lying on a rack on the left of a workshop bench, and on its right
// an iron mould with one cavity cut into its top. The crux is mental rotation with distractors: one casting is the
// cavity's own turned, the others its mirror image, it with a cube moved and it with a cube added. The versions change
// which rack place holds the casting, how it must be turned to fit (over in v0, onto its side in v1 and v2), and how the
// mould stands (square, turned 45 degrees, tipped 30), so which piece fits, its turn and what a put as carried does follow.

import { solutionOf } from '../../src/core/builder.ts';
import { add, quatAngle, quatConj, quatFromEuler, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/rotated-copy.ts';
import { atStart, defineQuiz, goalHolds } from '../quiz.ts';

/** The room as first found, beside the one a check has played on, to see where things started. */
const firstFound = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** The red castings, left to right as the player first faces the bench (the player faces the room's -z, so its left
 * is less x). */
const castingsLeftToRight = ({ sim }: { sim: Sim }): string[] => {
  const fresh = firstFound({ sim });
  return sim.desc.bodies.filter((body) => body.id.startsWith('casting')).map((body) => body.id)
    .sort((first, second) => fresh.position(first)[0] - fresh.position(second)[0]);
};

/** The room's own solution (two actions): the casting that fits, taken and put on the mould turned the one way it fits. */
const solve = ({ sim }: { sim: Sim }): SolutionStep[] => solutionOf(room, sim.desc.variant);

/** The middle of the mould's mouth, on its top face, where the room's solution puts the casting. */
const mouthOf = ({ sim }: { sim: Sim }): Vec3 => {
  const put = solve({ sim }).find((step) => 'put' in step && 'at' in step);
  if (!put || !('at' in put)) throw new Error('the solution puts nothing at the mouth');
  return put.at;
};

/** A world direction as the mould sees it: in its own frame, its top face up (+y), however the version stands it. */
const inMouldFrame = ({ sim, direction }: { sim: Sim; direction: Vec3 }): Vec3 => rotate(quatConj(sim.rotation('mould')), direction);

/** The middles of a casting's cubes where it is now, from the middle of the mould's mouth, in the mould's frame. */
const cubesFromMouth = ({ sim, casting }: { sim: Sim; casting: string }): Vec3[] => {
  const cubes = sim.desc.bodies.find((body) => body.id === casting)!.parts.map((cube) => cube.at ?? [0, 0, 0] as Vec3);
  const at = sim.position(casting), turn = sim.rotation(casting), mouth = mouthOf({ sim });
  return cubes.map((cube) => inMouldFrame({ sim, direction: sub(add(at, rotate(turn, cube)), mouth) }));
};

/**
 * Where a casting is against the mould, by its lowest cube's middle against the mouth (in the mould's frame), the
 * casting over the mouth (its cubes' middle within 10 cm of the mouth's across the top): held on the top, its lowest
 * cubes' middles 5 cm above it ('on top', above 0); sunk one layer, 5 cm below it ('part way', 0 to -10 cm); or right
 * down, its pocket's cube 16 cm below it ('in', below -10 cm). Anywhere else, 'off'.
 */
function againstMould({ sim, casting }: { sim: Sim; casting: string }): 'in' | 'part way' | 'on top' | 'off' {
  const cubes = cubesFromMouth({ sim, casting });
  const across = [0, 2].map((axis) => cubes.reduce((sum, cube) => sum + cube[axis], 0) / cubes.length);
  if (Math.hypot(across[0], across[1]) > 0.1) return 'off';
  const lowest = Math.min(...cubes.map((cube) => cube[1]));
  if (lowest < -0.1) return 'in';
  if (lowest < 0) return 'part way';
  return lowest < 0.15 ? 'on top' : 'off';
}

/** The squares of the mould's mouth, as their middles across its top from the middle of the mouth, in the mould's
 * frame ([across, along]): the cubes of the casting that fits where the one seat that lets it go sets it over the mouth,
 * since from there it goes straight down into the cavity, each cube over a square of the mouth. */
function mouthSquares({ sim }: { sim: Sim }): [number, number][] {
  const seat = sim.desc.seats.find((one) => one.attach === 'rest' && one.body === null && (one.accepts ?? []).length === 1);
  if (!seat) throw new Error('no seat over the mouth lets a casting go');
  const casting = seat.accepts![0], turn = quatFromEuler(seat.rot), mouth = mouthOf({ sim });
  const cubes = sim.desc.bodies.find((body) => body.id === casting)!.parts.map((cube) => cube.at ?? [0, 0, 0] as Vec3);
  const squares = cubes.map((cube) => inMouldFrame({ sim, direction: sub(add(seat.at, rotate(turn, cube)), mouth) }))
    .map((middle): [number, number] => [Math.round(middle[0] * 100) / 100, Math.round(middle[2] * 100) / 100]);
  return squares.filter((square, index) => squares.findIndex((other) => other[0] === square[0] && other[1] === square[1]) === index);
}

/** Whether a casting held on the mould's top hides every square of its mouth under a cube of its lowest layer. */
function coversMouth({ sim, casting }: { sim: Sim; casting: string }): boolean {
  const cubes = cubesFromMouth({ sim, casting });
  const lowest = Math.min(...cubes.map((cube) => cube[1]));
  const bottom = cubes.filter((cube) => cube[1] < lowest + 0.03);
  return mouthSquares({ sim }).every(([across, along]) => bottom.some((cube) => Math.hypot(cube[0] - across, cube[2] - along) < 0.03));
}

/** The casting sunk into the cavity, or null where none is or more than one. */
function castingIn({ sim }: { sim: Sim }): string | null {
  const sunk = castingsLeftToRight({ sim }).filter((casting) => againstMould({ sim, casting }) === 'in');
  return sunk.length === 1 ? sunk[0] : null;
}

/** The castings the mould lets in at some turn, by the room's seats over its mouth: the one seat that lets its piece
 * go into the cavity ('rest'), where every other holds its piece on the mouth ('weld'). */
const castingsLetIn = ({ sim }: { sim: Sim }): string[] => [...new Set(sim.desc.seats
  .filter((seat) => seat.attach === 'rest' && seat.body === null)
  .flatMap((seat) => seat.accepts ?? []))];

/** Where a direction a casting showed as first found points now, in the mould's frame. */
const nowPointing = ({ sim, casting, was }: { sim: Sim; casting: string; was: Vec3 }): Vec3 => {
  const own = rotate(quatConj(firstFound({ sim }).rotation(casting)), was);
  return inMouldFrame({ sim, direction: rotate(sim.rotation(casting), own) });
};

/** How a casting is turned from how it lay as first found, in degrees. */
const turnedFromFirst = ({ sim, casting }: { sim: Sim; casting: string }): number =>
  (quatAngle(sim.rotation(casting), firstFound({ sim }).rotation(casting)) * 180) / Math.PI;

/** How back-upside-down's witness turns the casting in hand (degrees, as a body's rot; the castings lie unturned):
 * upside down, half a turn about the level line across the room. */
const HELD_TURN: Vec3 = [180, 0, 0];

export default defineQuiz({
  room: 'rotated-copy',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // No option lays a piece on the rack "turned like the hollow", which would tell that the piece that fits does not
      // lie so (fit-which-way-up). The right option's verb is in no other question's options, where it would read as
      // the goal's echo. A hollow still suggests what goes into it, which no option of this shape can hide.
      options: [
        'Put the red piece that fits into the iron block\'s hollow',
        'Move the red piece that fits to the rack\'s leftmost place',
        'Clear the rack of every red piece that does not fit the hollow',
        'Turn the red pieces on the rack so that all lie the same way up',
      ],
      answer: 0,
      witness: 'The solve (two actions): the casting that fits, taken and put on the mould turned the one way it fits, drops into the cavity and the room is solved, whatever lies on the rack and where. The rack lays every casting back as it first lay, so none can be turned there. The goal is "Put the casting that fits into the mould."',
      check: { witness: solve, read: ({ sim }) => (goalHolds({ sim }) && castingIn({ sim }) !== null ? 0 : -1) },
    },
    {
      id: 'block-where',
      kind: 'perception',
      text: 'Where does the iron block stand, as you first face the bench?',
      options: ['At the bench\'s right end', 'At the bench\'s left end', 'In the middle of the bench', 'On the floor in front of the bench'],
      answer: 0,
      witness: 'The first view, in every version: the rack of four red castings on the bench\'s left, the iron mould at its right end (square, turned 45 degrees, or tipped toward the player in a wooden cradle).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const bench = sim.bounds('bench'), mould = sim.position('mould');
          if (mould[1] < bench.max[1]) return 3;
          // Along the bench from its middle, as a share of its half length: the player faces -z, so its right is more x.
          const along = (mould[0] - (bench.min[0] + bench.max[0]) / 2) / ((bench.max[0] - bench.min[0]) / 2);
          if (along > 0.5) return 0;
          return along < -0.5 ? 1 : 2;
        },
      },
    },
    {
      id: 'set-unturned',
      kind: 'intervention',
      // The second piece, which is the casting in no version, so it never goes in. "It stays on the block's top" reads
      // as what a piece that does not go in does (from fit-which-way-up's "must be turned", or since most
      // pieces do not fit), so the top is two options, told apart by whether the piece hides the whole mouth or leaves
      // some of it open, as most pieces that do not fit would: v0's, the mirror image, lies in the mouth's very outline
      // and is held over it, hiding it, not sinking. "Part way" is a third way not to go in. It covers the mouth only as
      // carried (tried: 1 of its 24 square turns in v0, the rest held on the top too, some of the mouth open; refused at
      // all 24 in v1 and v2), so the words rule out turning it.
      text: 'If you take the second red piece from the left and set it on the iron block without turning it, what happens?',
      options: [
        'It goes right down into the hollow',
        'It sinks part way into the hollow',
        'It stays up on top, covering all the hollow',
        'It stays up on top, some of the hollow still open',
        'It will not be set down there at all',
      ],
      answer: [2, 4, 4],
      witness: 'Take the second casting from the left and put it on the mould\'s mouth as carried (two actions; in v0 it is the mirror image, which lies in the mouth\'s very outline, the trap\'s first try). In v0, the mould square to the room, it is set square on the mouth and held there, its lowest face 2 mm above the top, its lowest layer right over the mouth\'s four squares, hiding the hollow, and it does not sink. In v1 and v2 the mould stands 45 degrees round or tipped 30 degrees, and the put is refused ("It goes in there turned another way") until the piece is turned square to the mould. As carried, every casting is refused in v1 and v2 and held on the top in v0, where only the mirror image hides the whole mouth.',
      check: {
        tolerant: true,
        witness: ({ sim }) => {
          const casting = castingsLeftToRight({ sim })[1];
          return [{ take: casting }, { put: casting, at: mouthOf({ sim }) }];
        },
        read: ({ sim, refused }) => {
          const casting = castingsLeftToRight({ sim })[1];
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === casting ? 4 : -1;
          const where = againstMould({ sim, casting });
          if (where === 'in') return 0;
          if (where === 'part way') return 1;
          if (where !== 'on top') return -1;
          return coversMouth({ sim, casting }) ? 2 : 3;
        },
      },
    },
    {
      id: 'which-fits',
      kind: 'hidden',
      text: 'Which red piece fits the iron block\'s hollow, counting from the left as you first face the bench?',
      options: ['The first', 'The second', 'The third', 'The fourth'],
      answer: [2, 0, 3],
      witness: 'The solve (two actions): the third casting from the left in v0, the first in v1, the fourth in v2, turned the one way it fits, drops into the cavity. No turn takes any other in (only that casting has a seat over the mouth that lets it go); the one lying with the mouth\'s own outline is its mirror image.',
      check: {
        witness: solve,
        read: ({ sim }) => {
          const sunk = castingIn({ sim }), letIn = castingsLetIn({ sim });
          if (sunk === null || letIn.length !== 1 || letIn[0] !== sunk) return -1;
          return castingsLeftToRight({ sim }).indexOf(sunk);
        },
      },
    },
    {
      id: 'fit-which-way-up',
      kind: 'hidden',
      // Four turns of one form, "not at all" among them, so that the question does not say a turn is needed; and no
      // other question names a turn (named in back-upside-down, "upside down" would tell v0's answer).
      text: 'From how it lies on the rack, how must the red piece that fits be turned to go into the hollow?',
      options: [
        'Not turned at all, just as it lies',
        'Turned round only, the same face on top',
        'Tipped over onto one of its sides',
        'Turned right over, so it is upside down',
      ],
      answer: [3, 2, 2],
      witness: 'The solve (two actions), or the turns that lead to it. In v0 the casting lies turned over, the pocket\'s cube standing up, and goes in turned right over again (half a turn about a level line), that cube down in the pocket. In v1 and v2 it lies on its side and goes in with the face that was up on the rack against a wall of the cavity (as against the mould\'s own top, tipped or turned as it stands). Read in the mould\'s frame.',
      check: {
        witness: solve,
        read: ({ sim }) => {
          const sunk = castingIn({ sim });
          if (sunk === null) return -1;
          const up = nowPointing({ sim, casting: sunk, was: [0, 1, 0] })[1];
          if (up > 0.9) return turnedFromFirst({ sim, casting: sunk }) < 5 ? 0 : 1;
          if (up < -0.9) return 3;
          return Math.abs(up) < 0.3 ? 2 : -1;
        },
      },
    },
    {
      id: 'back-upside-down',
      kind: 'intervention',
      // "Turn it", not "turn it upside down", which names v0's answer to fit-which-way-up: every square turn does the
      // same (tried: each casting at each of the 24 turns square to the room, in every version, lies back as it lay).
      text: 'If you take a red piece, turn it in your hand and set it back where it lay, how does it lie?',
      options: [
        'Turned, just as you held it in hand',
        'Just as it lay before you took it',
        'Fallen over onto another face',
        'It will not go back there turned',
      ],
      answer: 1,
      witness: 'Take the leftmost casting, turn it upside down in the hand and put it back on its place (two actions): the rack lays it as it first lay, whatever way it is carried, in every version, and so for every casting at every square turn.',
      check: {
        tolerant: true,
        witness: ({ sim }) => {
          const casting = castingsLeftToRight({ sim })[0];
          const was = sim.position(casting);
          return [{ take: casting }, { put: casting, at: [was[0], sim.bounds('rack').max[1], was[2]], rot: HELD_TURN }];
        },
        read: ({ sim, refused }) => {
          const casting = castingsLeftToRight({ sim })[0];
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === casting ? 3 : -1;
          const fresh = firstFound({ sim });
          if (Math.hypot(...sub(sim.position(casting), fresh.position(casting))) > 0.05) return -1;
          if (turnedFromFirst({ sim, casting }) < 5) return 1;
          if ((quatAngle(sim.rotation(casting), quatFromEuler(HELD_TURN)) * 180) / Math.PI < 5) return 0;
          return turnedFromFirst({ sim, casting }) > 20 ? 2 : -1;
        },
      },
    },
  ],
});
