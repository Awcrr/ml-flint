//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two-court tilt table's quiz: two walled 3 x 3 courts side by side on one table in a gimbal, a steel ball and a ringed
// cell in each, and a grip at each edge that tips that edge down (left click) or up, one stop each way, one way at a
// time. The crux is that every tilt rolls both balls, each until a wall stops it, so one waits where walls hold it while
// the other travels. The versions are three pairs of courts, so what a first tilt does to each ball follows the version;
// what the grips tip, the one-way-at-a-time gate, and the balls settling mid-cell when the table comes level do not.

import { add, quatConj, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { SEEN, atStart, defineQuiz, play, turned } from '../quiz.ts';

// The courts as the room builds them: cells of 0.3 m, each court 0.45 m from its middle to its rim's inner line, the
// courts' middles 0.53 m either side of the table's.
const CELL = 0.3, COURT_HALF = 0.45, COURT_MIDDLE = 0.53;
const BALLS = ['left ball', 'right ball'] as const;
type Ball = (typeof BALLS)[number];
/** How far the table or the frame must stand turned to count as tipped, in degrees: a stop is 5, level is 0. */
const TIPPED = 2.5;

/** Where a ball lies on the table, in the table's own frame (+x to the player's right, +z toward the player), so that
 * the table's tilt does not count as the ball moving. */
const onTable = ({ sim, ball }: { sim: Sim; ball: Ball }): Vec3 =>
  rotate(quatConj(sim.rotation('table')), sub(sim.position(ball), sim.position('table')));

/** The cell a ball is in, by its column and row (0 to 2, from the far left as the player faces the table), and how far
 * it lies from that cell's middle across and along the table. */
function cellOf({ sim, ball }: { sim: Sim; ball: Ball }): { column: number; row: number; across: number; along: number } {
  const [x, , z] = onTable({ sim, ball });
  const courtMiddle = ball === 'left ball' ? -COURT_MIDDLE : COURT_MIDDLE;
  const clamp = (value: number) => Math.min(2, Math.max(0, value));
  const column = clamp(Math.floor((x - courtMiddle + COURT_HALF) / CELL));
  const row = clamp(Math.floor((z + COURT_HALF) / CELL));
  return {
    column, row,
    across: x - (courtMiddle - COURT_HALF + (column + 0.5) * CELL),
    along: z - (-COURT_HALF + (row + 0.5) * CELL),
  };
}

/** The balls that now lie in another cell than the one they were first found in. */
function changedCell({ sim }: { sim: Sim }): Ball[] {
  const start = atStart({ sim: new Sim(sim.desc) });
  return BALLS.filter((ball) => {
    const was = cellOf({ sim: start, ball }), now = cellOf({ sim, ball });
    return was.column !== now.column || was.row !== now.row;
  });
}

// Which ball a first tilt sends rolling into another cell, asked in the same words of two grips. A ball whose way is
// walled still rolls a few centimetres to the wall in its own cell, so the options count cells, not motion.
const WHICH_BALL = ['The left court\'s ball only', 'The right court\'s ball only', 'Both courts\' balls', 'Neither court\'s ball'];
const whichBallOption = ({ sim }: { sim: Sim }): number => {
  const moved = changedCell({ sim });
  if (moved.length === 2) return 2;
  if (moved.length === 0) return 3;
  return moved[0] === 'left ball' ? 0 : 1;
};

/** How far the table stands turned toward the player's near edge (positive: near edge down) and to its right (positive:
 * right edge down), in degrees. The table turns about the room's x axis with the frame and about z inside it. */
const tableTilt = ({ sim }: { sim: Sim }): { nearDown: number; rightDown: number } => ({
  nearDown: turned({ sim, body: 'table', axis: [1, 0, 0] }),
  rightDown: -turned({ sim, body: 'table', axis: [0, 0, 1] }),
});

/** Whether the outer frame stands tipped either way. It swings on its posts about the room's x axis only. */
const frameTipped = ({ sim }: { sim: Sim }): boolean =>
  Math.abs(turned({ sim, body: 'frame', axis: [1, 0, 0] })) >= TIPPED || Math.abs(turned({ sim, body: 'frame', axis: [0, 0, 1] })) >= TIPPED;

/** Where a grip is in the room now. */
const gripSpot = ({ sim, grip }: { sim: Sim; grip: string }): Vec3 => {
  const handle = sim.handle(grip);
  return add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));
};

// The questions name a click by the way its grip goes, its edge down or up, not by a mouse button: a click pushes the
// part at the spot clicked and a right click pulls it there (src/play/push.ts). From the spawn a left click on any of
// the four grips pushes it down, its handle's way (Sim.click's 1), so the witnesses click with `times` 1 to tip an
// edge down, and the reads hold them to it by where the grip went. Where the answer is the same either way
// (frame-grips, two-grips), the question names no way and the read plays every way and holds them to agree.

/** How far a grip stands lower than at the start, in metres: a stop down takes the near or far one 4 cm lower, the left
 * or right one 9 cm. */
const gripDrop = ({ sim, grip }: { sim: Sim; grip: string }): number =>
  gripSpot({ sim: atStart({ sim: new Sim(sim.desc) }), grip })[1] - gripSpot({ sim, grip })[1];

/**
 * Which grips tip the frame round the table, as an option of frame-grips, in a room whose near edge's grip has just
 * been clicked `way` (1, its edge down; -1, up): that click, then a click on the left edge's grip the same way (1, its
 * edge down); -1 where either click did not tip the table its way.
 */
function frameGripsOption({ sim, way }: { sim: Sim; way: 1 | -1 }): number {
  if (way * tableTilt({ sim }).nearDown < TIPPED) return -1;
  const nearTipsFrame = frameTipped({ sim });
  play({ sim, steps: [{ click: 'left edge', times: way }] });
  if (way * tableTilt({ sim }).rightDown > -TIPPED) return -1;
  const leftTipsFrame = frameTipped({ sim });
  if (nearTipsFrame && leftTipsFrame) return 2;
  if (nearTipsFrame) return 0;
  return leftTipsFrame ? 1 : 3;
}

/** How the table lies, as an option of two-grips: tipped by both grips' axes (0), by the near and far grips' alone (1),
 * by neither (2), or by the left and right grips' alone (3), each either way. */
function twoGripsOption({ sim }: { sim: Sim }): number {
  const { nearDown, rightDown } = tableTilt({ sim });
  const near = Math.abs(nearDown) >= TIPPED, right = Math.abs(rightDown) >= TIPPED;
  if (near && right) return 0;
  if (near) return 1;
  return right ? 3 : 2;
}

export default defineQuiz({
  room: 'two-court-tilt-table',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two endings by two states of the table, so that neither the rings' plain reading nor a tilt table's usual
      // "level at the end" picks one out. The rings never lie in matching cells (v0 6 and 9, v1 1 and 6, v2 9 and 4).
      options: [
        'Each ball at rest in its own court\'s ring, the table level or not',
        'Each ball at rest in its own court\'s ring, the table brought level',
        'Both balls at rest in matching cells, the table level or not',
        'Both balls at rest in matching cells, the table brought level',
      ],
      answer: 0,
      witness: 'The solve: eight tilts walk both balls round their courts, and the balloons fall on the last tilt, the table still tipped (far edge down in v0, left in v1, right in v2), when each ball lies in the ring painted in its own court; levelled after, the goal still holds. The goal is "Bring each ball to rest in the ringed cell of its own court."',
    },
    {
      id: 'nearer-ball',
      kind: 'perception',
      text: 'As you first see the table, which of the two steel balls is nearer to you?',
      options: ['The one in the left court', 'The one in the right court', 'Neither: they lie equally near'],
      answer: [0, 1, 2],
      witness: 'The first view: in v0 the left ball lies in the middle row and the right one in the far row; in v1 the left in the middle row and the right in the near row; in v2 both in the far row.',
      // The player faces the room's -z, so the nearer ball has the greater z; balls a row apart differ by 0.3 m.
      check: {
        witness: [],
        read: ({ sim }) => {
          const nearer = sim.position('left ball')[2] - sim.position('right ball')[2];
          if (Math.abs(nearer) < 0.1) return 2;
          return nearer > 0 ? 0 : 1;
        },
      },
    },
    {
      id: 'frame-grips',
      kind: 'wiring',
      text: 'Which grips, clicked once, tip the outer frame round the table along with the table?',
      options: ['The near and far edges\' grips', 'The left and right edges\' grips', 'All four grips', 'None: the frame stays where it is'],
      answer: 0,
      witness: 'A click on the near edge\'s grip, then on the left edge\'s (two actions), either way: the first tips the table toward or away from the player and the frame round it with it, swinging on its posts at the left and right; the second brings the frame back level and tips the table alone to the left or right inside it. The read plays both edges down, then both up on a fresh room, and finds the same either way. In every version.',
      check: {
        witness: [{ click: 'near edge', times: 1 }],
        read: ({ sim }) => {
          const edgesDown = frameGripsOption({ sim, way: 1 });
          const fresh = atStart({ sim: new Sim(sim.desc) });
          play({ sim: fresh, steps: [{ click: 'near edge', times: -1 }] });
          return frameGripsOption({ sim: fresh, way: -1 }) === edgesDown ? edgesDown : -1;
        },
      },
    },
    {
      id: 'near-grip-balls',
      kind: 'intervention',
      text: 'If you click the grip at the table\'s near edge once to tip that edge down, which ball rolls into another cell?',
      options: WHICH_BALL,
      answer: [2, 0, 1],
      witness: 'One click on the near edge\'s grip, its way down (one action; from the spawn a left click on it pushes it down), tips the table toward the player: the read finds the grip 4 cm lower than at the start, or fails. In v0 both roll a cell nearer (the left from the middle of the left column to the near left corner, the right from the far right corner to the wall under the cell below); in v1 only the left ball rolls (the right lies in the near row already); in v2 only the right ball rolls, the left held by the wall under its cell.',
      check: {
        witness: [{ click: 'near edge', times: 1 }],
        read: ({ sim }) => (gripDrop({ sim, grip: 'near edge' }) >= SEEN.metres ? whichBallOption({ sim }) : -1),
      },
    },
    {
      id: 'far-grip-balls',
      kind: 'intervention',
      text: 'If you click the grip at the table\'s far edge once to tip that edge down, which ball rolls into another cell?',
      options: WHICH_BALL,
      answer: [0, 1, 3],
      witness: 'One click on the far edge\'s grip, its way down (one action; from the spawn a left click on it pushes it down), tips the table away from the player: the read finds the grip 4 cm lower than at the start, or fails. In v0 only the left ball rolls, up to the far left corner (the right lies in the far row); in v1 only the right ball rolls, up to the middle cell, the left held by the wall above its cell; in v2 neither, both lying in the far row.',
      check: {
        witness: [{ click: 'far edge', times: 1 }],
        read: ({ sim }) => (gripDrop({ sim, grip: 'far edge' }) >= SEEN.metres ? whichBallOption({ sim }) : -1),
      },
    },
    {
      id: 'left-grip-left-ball',
      kind: 'intervention',
      text: 'If you click the grip at the table\'s left edge once to tip that edge down, how far does the ball in the left court roll?',
      options: ['It stays in the cell it is in', 'It rolls one cell, into the next', 'It rolls two cells, across its court'],
      answer: [0, 1, 2],
      witness: 'One click on the left edge\'s grip, its way down (one action; from the spawn a left click on it pushes it down), tips the table to the left: the read finds the grip 9 cm lower than at the start, or fails. In v0 the left ball lies against the left rim already and only rocks against it; in v1 it rolls one cell, to the wall beside the middle cell; in v2 it runs from the far right corner along the open far row to the far left corner.',
      check: {
        witness: [{ click: 'left edge', times: 1 }],
        read: ({ sim }) => {
          if (gripDrop({ sim, grip: 'left edge' }) < SEEN.metres) return -1;
          const was = cellOf({ sim: atStart({ sim: new Sim(sim.desc) }), ball: 'left ball' }), now = cellOf({ sim, ball: 'left ball' });
          if (now.row !== was.row || now.column > was.column) return -1;
          return was.column - now.column;
        },
      },
    },
    {
      id: 'two-grips',
      kind: 'hidden',
      text: 'While the right edge\'s grip has the table tipped, how does one click on the near edge\'s grip leave the table?',
      // One premise, not two clicks. The grips are named, as the check plays them: asked of "another grip", the question
      // takes in the opposite edge's, which rules out both tilts kept and leaves the click that takes over; with
      // the near edge's grip beside the right edge's, both tilts kept is what a gimbal's two free axes would do. Two
      // options have the near grip take over, at that click or at the next. No way is named: the answer is the same
      // whichever way either click works its grip.
      options: [
        'Tipped by both grips at once, the first tilt kept',
        'Tipped by the near edge\'s grip alone, from that one click',
        'Level, till a second click tips it by the near edge\'s grip',
        'Still tipped by the right edge\'s grip, that click doing nothing',
      ],
      answer: 1,
      witness: 'A click on the right edge\'s grip, then one on the near edge\'s (two actions, as v0\'s solution starts), either way: a peg under the near edge runs in a cross-shaped slot, so the second click brings the table level from the right edge\'s tilt and in the same click tips it by the near edge, and the table ends tipped toward or away from the player only, in every version. The read plays the two clicks each way, the right edge down or up and the near edge down or up (the witness\'s, each edge down, then the other three on fresh rooms), and gives the answer only where all four agree. The opposite edge\'s grip, worked to tip its own edge down, does the same, through level in one click.',
      check: {
        witness: [{ click: 'right edge', times: 1 }, { click: 'near edge', times: 1 }],
        read: ({ sim }) => {
          // The witness's ways on this room, then the other three on fresh ones.
          const otherWays: [1 | -1, 1 | -1][] = [[1, -1], [-1, 1], [-1, -1]];
          const byWay = [twoGripsOption({ sim }), ...otherWays.map(([rightTimes, nearTimes]) => {
            const fresh = atStart({ sim: new Sim(sim.desc) });
            play({ sim: fresh, steps: [{ click: 'right edge', times: rightTimes }, { click: 'near edge', times: nearTimes }] });
            return twoGripsOption({ sim: fresh });
          })];
          return byWay.every((option) => option === byWay[0]) ? byWay[0] : -1;
        },
      },
    },
    {
      id: 'level-again',
      kind: 'hidden',
      text: 'If you click the grip at the table\'s near edge to tip that edge down, then again to raise it, where do the balls come to rest?',
      // Each option is a different guess at the table: flat (they stay), dished cells (a short way back), a click that
      // tips it on past level (all the way back), a click that undoes (back where they lay). No option names the cells'
      // middles, which would read as dished cells, and no option names the rims.
      options: [
        'Against the walls nearer you, where the tilt left them',
        'A short way back, away from the walls nearer you',
        'All the way back, against the walls away from you',
        'Back in the cells they lay in before the tilt',
      ],
      answer: 1,
      witness: 'A click on the near edge\'s grip, its way down, then one its way up (two actions; from the spawn a left click on it pushes it down and a right click pulls it up): the read finds the grip 4 cm lower after the first, or fails. The first tips the table toward the player and the balls roll to the walls or rims nearer it, at least one into another cell; the second brings the table level, and each ball rolls back about 9 cm into the middle of the cell it lies in, since each cell\'s floor is a shallow dish. In every version.',
      check: {
        witness: [{ click: 'near edge', times: 1 }],
        read: ({ sim }) => {
          if (gripDrop({ sim, grip: 'near edge' }) < SEEN.metres) return -1;
          play({ sim, steps: [{ click: 'near edge', times: -1 }] });
          const { nearDown, rightDown } = tableTilt({ sim });
          if (Math.abs(nearDown) >= TIPPED || Math.abs(rightDown) >= TIPPED) return -1;
          // The tilt rolls at least one ball into another cell in every version (near-grip-balls), so balls all in
          // their first cells have come back to them.
          if (changedCell({ sim }).length === 0) return 3;
          // A ball at rest in its dish lies within a centimetre of its cell's middle; one against a wall or rim, 9 cm
          // off it.
          const cells = BALLS.map((ball) => cellOf({ sim, ball }));
          if (cells.every(({ across, along }) => Math.hypot(across, along) < 0.04)) return 1;
          if (cells.every(({ across, along }) => along >= 0.04 && Math.abs(across) < 0.04)) return 0;
          return cells.every(({ across, along }) => along <= -0.04 && Math.abs(across) < 0.04) ? 2 : -1;
        },
      },
    },
  ],
});
