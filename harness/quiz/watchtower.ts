//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Watchtower's quiz: a farmyard at dusk, a lantern on a post over a round pond by the far wall, three sheep pens whose
// white boards face it, a sheep painted on each, and two wattle hurdles by the wall that cast a shadow once set down.
// The crux is seeing the yard from the lantern: two of the pens lie nearly in one line from it, so one hurdle set close
// to the lantern on that line shades both sheep, and the other hurdle the third. The versions move the pens, so which
// two line up from the lantern, and what a hurdle close to it in line with a pen does, follow the version.

import { solutionOf, variantCount } from '../../src/core/builder.ts';
import { rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/watchtower.ts';
import { atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

/** The hurdle the witnesses carry: the one nearer the lantern, of the two by the wall. */
const HURDLE = 'hurdle 1';
const HURDLES = ['hurdle 1', 'hurdle 2'];
/** How far out from under the lantern a hurdle stood "close to the lantern" stands (metres along the ground): clear of
 * the pond, which reaches 1.05 m out. A hurdle anywhere from 1.2 to 1.5 m out on the same line, up to 5 degrees off
 * it and 15 degrees off facing the lantern, darkens the same boards. */
const CLOSE = 1.4;
/** How much farther from the start one pen must be than another for the quiz to tell them apart by it (metres). */
const DISTANCE_MARGIN = 0.75;

/** The lantern's flame, where the boards' shadows are cast from. */
const lanternOf = ({ sim }: { sim: Sim }): Vec3 => sim.shadows!.lampAt({ id: sim.desc.shadows!.screens[0].lamp });

/** A pen's board, the pen it is on, and where the pen stands: how far from where the player starts, and at what bearing
 * from under the lantern (degrees from the yard's +x toward +z). */
interface Pen { board: string; pen: string; fromStart: number; bearingFromLantern: number }

/** The pens, the one nearest where the player starts first. */
function pensFromStart({ sim }: { sim: Sim }): Pen[] {
  const lantern = lanternOf({ sim }), eye = sim.desc.spawn.at;
  const bearing = ({ alongZ, alongX }: { alongZ: number; alongX: number }) => (Math.atan2(alongZ, alongX) * 180) / Math.PI;
  return sim.desc.shadows!.screens.map((screen) => {
    const at = sim.position(screen.body);
    return {
      board: screen.id, pen: screen.body, fromStart: Math.hypot(at[0] - eye[0], at[2] - eye[1]),
      bearingFromLantern: bearing({ alongZ: at[2] - lantern[2], alongX: at[0] - lantern[0] }),
    };
  }).sort((first, second) => first.fromStart - second.fromStart);
}

/** The pen farthest from where the player starts, or null where the next is too nearly as far to tell them apart. */
function farthestFromStart({ sim }: { sim: Sim }): Pen | null {
  const pens = pensFromStart({ sim });
  return pens[2].fromStart - pens[1].fromStart >= DISTANCE_MARGIN ? pens[2] : null;
}

/** An angle about the upright folded to (-90, 90]: a hurdle is the same either way round. */
const folded = ({ degrees }: { degrees: number }): number => {
  const within = ((degrees % 180) + 180) % 180;
  return within > 90 ? within - 180 : within;
};

/** The turns of a carried piece a player makes in two actions at most: none, one or two of 15 degrees either way, a
 * Shift-turn of 90, or a Shift-turn and one back. */
const PLAYER_TURNS = [0, 15, -15, 30, -30, 90, 75, -75];

/**
 * The turn about the upright (degrees, as a body's) that a player gives a hurdle carried from the wall to face the
 * lantern from a bearing, of those it makes in two actions at most (PLAYER_TURNS): within 15 degrees of square to the
 * lantern, which darkens the same boards as square to it does. (`turned` reads a body's turn from none at all, so a
 * hurdle stood as built, at 90 degrees, reads 90.)
 */
function facingLantern({ sim, bearing }: { sim: Sim; bearing: number }): number {
  const radians = (bearing * Math.PI) / 180;
  // Turned by this much about the upright, a hurdle's face (its local +z) looks back along the bearing to the lantern.
  const square = (Math.atan2(-Math.cos(radians), -Math.sin(radians)) * 180) / Math.PI;
  const asCarried = turned({ sim, body: HURDLE, axis: [0, 1, 0] });
  const needed = folded({ degrees: square - asCarried });
  const best = PLAYER_TURNS.reduce((closest, turn) =>
    (Math.abs(folded({ degrees: needed - turn })) < Math.abs(folded({ degrees: needed - closest })) ? turn : closest));
  return asCarried + best;
}

/** The hurdle taken from the wall, turned to face the lantern and stood CLOSE out from under it, in line with a pen:
 * a take, a turn of one or two actions, and a put. With no pen (the room told none apart), the take alone. */
function closeInLineWith({ sim, pen }: { sim: Sim; pen: Pen | null }): SolutionStep[] {
  if (!pen) return [{ take: HURDLE }];
  const lantern = lanternOf({ sim }), radians = (pen.bearingFromLantern * Math.PI) / 180;
  const at: Vec3 = [lantern[0] + CLOSE * Math.cos(radians), 0, lantern[2] + CLOSE * Math.sin(radians)];
  return [{ take: HURDLE }, { put: HURDLE, at, rot: [0, facingLantern({ sim, bearing: pen.bearingFromLantern }), 0] }];
}

/** How many boards a shadow falls on: a dark patch of at least 0.3 of a sheep's area (5 per cent of a board), which a
 * frame shows from beside it. A hurdle close to the lantern in line with a pen darkens that pen's board wholly, and the
 * board of a pen in line behind or before it (15 degrees round) by at least half a sheep's area (more than four, square
 * on the line at CLOSE); it puts none at all on a board out of line. -1 where the hurdle never went down. */
const boardsDarkened = ({ sim }: { sim: Sim }): number => (sim.held() === HURDLE ? -1 : sim.desc.shadows!.screens.filter((screen) => {
  const { cover, spill } = sim.overlap({ id: screen.id });
  return cover + spill >= 0.3;
}).length);

const HOW_MANY_BOARDS = ['None of them', 'One', 'Two', 'All three'];

/** How far past its sheep a board dark to its rims is dark (in sheep's areas): a board's white is 4.87 sheep's areas,
 * and this is 90 per cent of it. */
const WHOLE_BOARD = 4.4;

/** The boards whose sheep is in shadow, as the goal counts one (0.95 of it covered). */
const coveredSheep = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.shadows!.screens.filter((screen) => sim.overlap({ id: screen.id }).cover >= 0.95).map((screen) => screen.id);

/**
 * The room's own first move, as a player makes it: of the room's solutions, the first take and put of the one whose
 * hurdle shades two sheep in this room (each tried on a fresh room), its put turned as a player turns a hurdle
 * (facingLantern). A take, a turn of one or two actions, and a put.
 */
const firstMoveCache = new WeakMap<RoomDesc, SolutionStep[]>();
function sharedHurdle({ sim }: { sim: Sim }): SolutionStep[] {
  const known = firstMoveCache.get(sim.desc);
  if (known) return known;
  const tried: SolutionStep[][] = [];
  for (let variant = 0; variant < variantCount(room); variant++) {
    const [take, put] = solutionOf(room, variant);
    if (!('take' in take) || !('put' in put) || !('at' in put)) continue;
    const trial = atStart({ sim: new Sim(sim.desc) });
    const lantern = lanternOf({ sim: trial });
    const bearing = (Math.atan2(put.at[2] - lantern[2], put.at[0] - lantern[0]) * 180) / Math.PI;
    const steps: SolutionStep[] = [take, { put: put.put, at: put.at, rot: [0, facingLantern({ sim: trial, bearing }), 0] }];
    tried.push(steps);
    try { play({ sim: trial, steps }); } catch { continue; }
    if (coveredSheep({ sim: trial }).length === 2) {
      firstMoveCache.set(sim.desc, steps);
      return steps;
    }
  }
  return tried[0];
}

/**
 * The room's solve as a player makes it: of the room's solutions, the one that solves this room (each tried on a fresh
 * room), its puts turned as a player turns a hurdle (facingLantern). Two takes and two puts, with a turn or two before
 * each put.
 */
function solve({ sim }: { sim: Sim }): SolutionStep[] {
  const tried: SolutionStep[][] = [];
  for (let variant = 0; variant < variantCount(room); variant++) {
    const trial = atStart({ sim: new Sim(sim.desc) });
    const lantern = lanternOf({ sim: trial });
    const steps = solutionOf(room, variant).map((step): SolutionStep => {
      if (!('put' in step) || !('at' in step)) return step;
      const bearing = (Math.atan2(step.at[2] - lantern[2], step.at[0] - lantern[0]) * 180) / Math.PI;
      return { put: step.put, at: step.at, rot: [0, facingLantern({ sim: trial, bearing }), 0] };
    });
    tried.push(steps);
    try { play({ sim: trial, steps }); } catch { continue; }
    if (goalHolds({ sim: trial })) return steps;
  }
  return tried[0];
}

/** The point on the ground right under the lantern: the middle of the round pond, which reaches 1.05 m out from it. */
const underLantern = ({ sim }: { sim: Sim }): Vec3 => {
  const lantern = lanternOf({ sim });
  return [lantern[0], 0, lantern[2]];
};

/** How far a body is tipped from upright, in degrees: a hurdle standing on its feet reads 0, one on its face 90. */
const tiltOf = ({ sim, body }: { sim: Sim; body: string }): number =>
  (Math.acos(Math.min(1, Math.max(-1, rotate(sim.rotation(body), [0, 1, 0])[1]))) * 180) / Math.PI;

/** How far a point on the floor is from the nearest of the room's walls (the room centred on the origin). */
const fromWall = ({ desc, at }: { desc: RoomDesc; at: Vec3 }): number =>
  Math.min(desc.size[0] / 2 - Math.abs(at[0]), desc.size[2] / 2 - Math.abs(at[2]));

/** How far a point on the floor is from the wall farthest from where the player starts, the one it faces across the
 * yard (the room centred on the origin). */
function fromFarWall({ desc, at }: { desc: RoomDesc; at: Vec3 }): number {
  const eye = desc.spawn.at, halfX = desc.size[0] / 2, halfZ = desc.size[2] / 2;
  const walls = [
    { fromStart: halfX - eye[0], fromPoint: halfX - at[0] },
    { fromStart: halfX + eye[0], fromPoint: halfX + at[0] },
    { fromStart: halfZ - eye[1], fromPoint: halfZ - at[2] },
    { fromStart: halfZ + eye[1], fromPoint: halfZ + at[2] },
  ];
  return walls.reduce((farthest, wall) => (wall.fromStart > farthest.fromStart ? wall : farthest)).fromPoint;
}

/** Whether a point on the floor is within a pen's square of rails (1.24 m across, 1.05 m deep behind its board). */
function inAPen({ sim, at }: { sim: Sim; at: Vec3 }): boolean {
  const lantern = lanternOf({ sim });
  return sim.desc.shadows!.screens.some((screen) => {
    const board = sim.position(screen.body);
    // The pen reaches back from its board, away from the lantern.
    const away = [board[0] - lantern[0], board[2] - lantern[2]], size = Math.hypot(away[0], away[1]);
    const back = [away[0] / size, away[1] / size], across = [-back[1], back[0]];
    const offset = [at[0] - board[0], at[2] - board[2]];
    const depth = offset[0] * back[0] + offset[1] * back[1], side = offset[0] * across[0] + offset[1] * across[1];
    return depth > 0 && depth < 1.05 && Math.abs(side) < 0.62;
  });
}

export default defineQuiz({
  room: 'watchtower',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two outcomes by two conditions, as in Pierced shades' and Three views' goals, so that neither the plainest goal
      // nor a condition picks one out alone: "all three at the same time" is the usual shape of a puzzle's goal, and
      // against two sheep, one sheep, and all three with an added rule would be picked so. Every option is about all
      // three boards (two shaded and the third left lit, against all three), since the other questions, counting every
      // board, point to "all three"; and the strict condition is the whole of a board, since "nothing else on the
      // boards" reads as empty when each board holds only its sheep.
      options: [
        'Shade all three sheep at once, whatever else goes dark',
        'Shade all three sheep at once, but not the whole of any board',
        'Shade two sheep but not the third, whatever else goes dark',
        'Shade two sheep but not the third, nor the whole of any board',
      ],
      answer: 0,
      witness: 'The room\'s first move (a hurdle close to the lantern between the two pens that stand nearly in line from it, four actions at most) darkens both their boards wholly and leaves the third board lit, and nothing happens: so not "two but not the third". The solve, the other hurdle before the third pen, is the room solved when all three sheep are dark at once, the boards dark to their rims: so not "not the whole of any board". The goal is "Shade the sheep painted on the three pens\' boards from the lantern\'s light."',
      // The solve holds the goal with a board dark to its rims, and its first two steps, two sheep shaded at once and the
      // third board lit, do not.
      check: {
        witness: solve,
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const wholeBoard = sim.desc.shadows!.screens.some((screen) => sim.overlap({ id: screen.id }).spill >= WHOLE_BOARD);
          const firstMove = atStart({ sim: new Sim(sim.desc) });
          play({ sim: firstMove, steps: sharedHurdle({ sim: firstMove }) });
          const thirdLit = firstMove.desc.shadows!.screens.filter((screen) => firstMove.overlap({ id: screen.id }).cover < 0.05).length === 1;
          return wholeBoard && coveredSheep({ sim: firstMove }).length === 2 && thirdLit && !goalHolds({ sim: firstMove }) ? 0 : -1;
        },
      },
    },
    {
      id: 'hurdles-where',
      kind: 'perception',
      text: 'Where do the wattle hurdles stand as you first look?',
      // Four places of one form, none a mirror of another ("right of the lantern" and "left of the lantern" read as a
      // pair one of which is right), and none saying where the lantern is from the start. None names the pond, nor says
      // more than the others: "By a wall, beside the pond" would stand out as the most detailed option.
      options: [
        'Against the far wall of the yard',
        'Inside one of the sheep pens',
        'Out in the middle of the yard',
        'In the corner where you start',
      ],
      answer: 0,
      witness: 'The first view, in every version: the lantern on its post over the round pond by the far wall, the two hurdles standing against the same wall just right of the pond.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const places = HURDLES.map((hurdle) => sim.position(hurdle));
          const eye = sim.desc.spawn.at;
          if (places.every((at) => fromFarWall({ desc: sim.desc, at }) < 0.8)) return 0;
          if (places.every((at) => inAPen({ sim, at }))) return 1;
          if (places.every((at) => Math.hypot(at[0] - eye[0], at[2] - eye[1]) < 2.5)) return 3;
          return places.every((at) => fromWall({ desc: sim.desc, at }) > 2) ? 2 : -1;
        },
      },
    },
    {
      id: 'close-in-line-farthest-from-start',
      kind: 'intervention',
      text: 'If you stand a hurdle close to the lantern, facing it, in line with the pen farthest from where you start, how many boards darken?',
      options: HOW_MANY_BOARDS,
      answer: [1, 2, 1],
      // Named by the start, not by the lantern: asked of "the pen nearest the lantern", the habit that pens near a
      // light look far apart from it and far ones close together would give v0's answer.
      witness: 'Take a hurdle, turn it to face the lantern (one or two turns) and stand it just outside the pond on the line to the pen farthest from the start (four actions at most). That pen is the nearest the lantern in every version. In v0 and v2 (12.0 and 11.6 m from the start, the next 6.2 and 6.6 m) it stands alone as the lantern sees it and only its board goes dark; in v1 (10.0 m, the next 8.5 m) it is the near pen of the lantern\'s pair, and the board of the pen 15 degrees round from it goes dark too, its sheep wholly.',
      check: {
        witness: ({ sim }) => closeInLineWith({ sim, pen: farthestFromStart({ sim }) }),
        read: ({ sim }) => (farthestFromStart({ sim }) ? boardsDarkened({ sim }) : -1),
      },
    },
    {
      id: 'close-in-line-nearer-of-two',
      kind: 'intervention',
      // Not "As you start, two pens stand one behind the other ... in line with the nearer one": that premise would say
      // a hurdle in line with the nearer shades the one behind it too (v0's answer), and from it that the farthest pen
      // stands alone, which would answer the farthest pen's question and the pair's as well.
      text: 'If you stand a hurdle close to the lantern, facing it, in line with the pen nearest where you start, how many boards darken?',
      options: HOW_MANY_BOARDS,
      answer: [2, 1, 2],
      witness: 'Take a hurdle, turn it to face the lantern (one or two turns) and stand it just outside the pond on the line to the pen nearest the start (four actions at most): 4.0 m off in v0, 2.8 m in v1, and in v2 either of two pens 6.5 and 6.6 m off, too nearly as far to tell apart, which both give the same answer. (It is the nearer of the two pens that look in line from the start, never the lantern\'s pair, in v0 and v1.) In v0 and v2 that pen is one of the lantern\'s pair (its far pen, 7 m from the lantern, in v0; either, in v2) and both their boards go dark; in v1 it is the lone pen, 8.4 m out, and only its board darkens, at its foot.',
      check: {
        witness: ({ sim }) => closeInLineWith({ sim, pen: pensFromStart({ sim })[0] }),
        // Where the next pen is too nearly as near to tell apart (v2), a hurdle in line with it darkens as many boards.
        read: ({ sim }) => {
          const darkened = boardsDarkened({ sim });
          const pens = pensFromStart({ sim });
          if (pens[1].fromStart - pens[0].fromStart >= DISTANCE_MARGIN) return darkened;
          const other = atStart({ sim: new Sim(sim.desc) });
          play({ sim: other, steps: closeInLineWith({ sim: other, pen: pensFromStart({ sim: other })[1] }) });
          return boardsDarkened({ sim: other }) === darkened ? darkened : -1;
        },
      },
    },
    {
      id: 'which-pair',
      kind: 'hidden',
      text: 'Which pens\' sheep can one hurdle shade together?',
      // Named by the start, as the line questions are, so that the habit that far pens look close together from a light
      // does not pick v0's answer, as it did when they were named by the lantern.
      options: [
        'Those of the two pens nearest where you start',
        'Those of the two pens farthest from where you start',
        'Those of the pens nearest and farthest from where you start',
        'None: no hurdle shades two sheep at once',
      ],
      answer: [0, 1, 0],
      witness: 'The room\'s first move: a hurdle turned to face the lantern and stood about 1.9 m out from under it, between the two pens that lie nearly in line from it (four actions at most); both their sheep go dark. From the start those are the two nearest in v0 (4.0 and 6.2 m, the third 12.0 m) and v2 (6.5 and 6.6 m, the third 11.6 m), the two farthest in v1 (8.5 and 10.0 m, the third 2.8 m). No spot shades the lone sheep with another (the room\'s header).',
      check: {
        witness: sharedHurdle,
        read: ({ sim }) => {
          const covered = coveredSheep({ sim });
          if (covered.length < 2) return 3;
          if (covered.length > 2) return -1;
          const pens = pensFromStart({ sim });
          // An option names its pens only where they stand well apart from the start: "the two nearest" where the third is
          // well beyond them (v2's two nearest are 6.5 and 6.6 m off), and so on.
          const nearGap = pens[1].fromStart - pens[0].fromStart, farGap = pens[2].fromStart - pens[1].fromStart;
          const ranks = pens.flatMap((pen, rank) => (covered.includes(pen.board) ? [rank] : []));
          if (ranks[0] === 0 && ranks[1] === 1) return farGap >= DISTANCE_MARGIN ? 0 : -1;
          if (ranks[0] === 1 && ranks[1] === 2) return nearGap >= DISTANCE_MARGIN ? 1 : -1;
          return nearGap >= DISTANCE_MARGIN && farGap >= DISTANCE_MARGIN ? 2 : -1;
        },
      },
    },
    {
      id: 'into-pond',
      kind: 'hidden',
      // Not "try to set" nor "the pond under the lantern": the one reads as a hint that it fails, and the other as a
      // pond put there to keep hurdles from the light. Nor "in the round pond", with options of what the water does to
      // it: the one that keeps it in hand would stand out as the way puzzle games refuse a piece put in a wrong place,
      // and as the most specific option. So the pond is not named, as no other question names it, and every option is
      // where the hurdle is after, in as few words.
      text: 'If you set a hurdle down right under the lantern, where does it end up?',
      options: [
        'Standing right under the lantern',
        'Standing nearby, but not where you aimed',
        'Lying flat on its face under the lantern',
        'Still in your hands, as before',
      ],
      answer: 3,
      witness: 'Take a hurdle and aim its put right under the lantern, in the middle of the round pond (two actions): the pale copy shows red and the put is refused, the hurdle still in hand, since hurdles go down only on the bare ground and the pond reaches 1.05 m out from under the lantern.',
      check: {
        witness: ({ sim }) => [{ take: HURDLE }, { put: HURDLE, at: underLantern({ sim }) }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(1) && sim.held() === HURDLE) return 3;
          if (sim.held() === HURDLE) return -1;
          if (tiltOf({ sim, body: HURDLE }) > 45) return 2;
          const aim = underLantern({ sim }), at = sim.position(HURDLE);
          return Math.hypot(at[0] - aim[0], at[2] - aim[2]) < 0.3 ? 0 : 1;
        },
      },
    },
  ],
});
