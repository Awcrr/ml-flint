//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Boom yard's quiz: a steel ball in a walled yard on a table tipped one way at a time by a handle at each edge, and
// two red booms across its lanes, each lifted a stop a click: flat, at a slant, upright. The crux is that a boom is a
// stop as well as a gate: lowered behind the ball, it stops the ball rolled back by the one doorway into the middle
// lane and its green bay. The versions mirror the yard and change how the booms stand and where the ball starts, so
// what the far boom's lift and a first tip sideways do follow them.

import { Sim } from '../../src/core/sim.ts';
import { add, rotate, type Vec3 } from '../../src/core/math.ts';
import { SEEN, atStart, defineQuiz, play, turned, type Motion } from '../quiz.ts';

const BALL_RADIUS = 0.05; // as the room builds the ball
const RIM_AT = 0.7; // a ball's centre this far from the table's middle (of 0.75 at most) lies against the rim
// A cell of the yard, as the room builds it: a ball in the middle lane lies within half a cell of the centre line (9 cm
// at most, against a side wall), one in any other lane further off (23 cm at least).
const CELL = 0.32;
const BOOMS = ['far boom', 'near boom'] as const;

/**
 * What a tip of one edge down can leave the ball against, worded for that edge. The question names the way the edge
 * goes, so the opposite rim is no option; that the ball does not roll at all is one.
 */
const STOP_OPTIONS = ({ edge }: { edge: string }): string[] => [
  `Against the table's ${edge} rim`,
  'Against a wooden block or wall',
  'Against one of the red booms',
  'Against nothing: it does not roll',
];

/**
 * Where the ball stopped after a tip toward one edge (`toward`, a unit direction across the table in the room's x and
 * z: the near edge is +z, the left edge -x), as an option of STOP_OPTIONS: nowhere new (it moved less than SEEN),
 * against that edge's rim, against one of the booms (its centre within a ball and a little of the leaf, inside the
 * leaf's reach across the lanes), or against a wall or block short of the rim (moved, and stopped by neither); -1
 * against the opposite rim (the table tipped the other way).
 */
function stopOption({ sim, motion, toward }: { sim: Sim; motion: Motion; toward: [number, number] }): number {
  if (motion.get('ball')!.metres < SEEN.metres) return 3;
  const ballAt: Vec3 = sim.position('ball'), tableAt: Vec3 = sim.position('table');
  const along = (ballAt[0] - tableAt[0]) * toward[0] + (ballAt[2] - tableAt[2]) * toward[1];
  if (along >= RIM_AT) return 0;
  if (along <= -RIM_AT) return -1;
  const againstBoom = BOOMS.some((boom) => {
    const { min, max } = sim.bounds(boom);
    const within = (axis: 0 | 2) => ballAt[axis] > min[axis] - BALL_RADIUS - 0.02 && ballAt[axis] < max[axis] + BALL_RADIUS + 0.02;
    return within(0) && within(2);
  });
  return againstBoom ? 2 : 1;
}

/**
 * The left edge's options: STOP_OPTIONS' for that edge, with a wall or block told apart by how far the ball rolls to it.
 * The lanes and the booms named near and far suggest that a ball tipped sideways meets a lane's wall, not a boom or the
 * rim, and with one wall option that guess would leave only it; a lane's wall would stop the ball close to where it
 * started. The one left tip that stops it at a block (v0's) rolls it a metre, across most of the table.
 */
const LEFT_STOP_OPTIONS = [
  'Against the table\'s left rim',
  'Against a wooden block or wall far from where it started',
  'Against one of the red booms',
  'Against nothing: it does not roll',
  'Against a wooden block or wall close to where it started',
];

/**
 * stopOption for the left edge's tip, as an option of LEFT_STOP_OPTIONS: a wall or block that stopped the ball is far
 * (1) where the ball rolled two cells or more to it, close (4) where it rolled less than a cell; -1 between.
 */
function leftStopOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  const option = stopOption({ sim, motion, toward: [-1, 0] });
  if (option !== 1) return option;
  const rolled = motion.get('ball')!.metres;
  if (rolled < CELL) return 4;
  return rolled >= 2 * CELL ? 1 : -1;
}

/** Where a grip on the table's edge is, in world coordinates, as the table stands now. */
function gripSpot({ sim, grip }: { sim: Sim; grip: string }): Vec3 {
  const handle = sim.handle(grip);
  return add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));
}

/**
 * How far a grip stands below where it stood in the room as first found, in metres: its edge tipped down (five degrees,
 * 7 cm at the grip) when it is SEEN.metres or more. A read that names its edge's way as "down" checks its witness by it.
 */
const gripDrop = ({ sim, grip }: { sim: Sim; grip: string }): number =>
  gripSpot({ sim: atStart({ sim: new Sim(sim.desc) }), grip })[1] - gripSpot({ sim, grip })[1];

/**
 * How the table stands after the two-handles question's clicks, as an option of it: tipped only the left edge's way,
 * the second click having levelled and tipped it (0), both ways at once (1), only the near edge's way, the second click
 * having done nothing (2), or level, the second click having only levelled it (3); -1 for anything between.
 */
function tableTipOption({ sim }: { sim: Sim }): number {
  const pitch = Math.abs(turned({ sim, body: 'table', axis: [1, 0, 0] }));
  const roll = Math.abs(turned({ sim, body: 'table', axis: [0, 0, 1] }));
  const pitched = pitch >= 3, rolled = roll >= 3, pitchLevel = pitch < 1.5, rollLevel = roll < 1.5;
  if (rolled && pitchLevel) return 0;
  if (rolled && pitched) return 1;
  if (pitched && rollLevel) return 2;
  return pitchLevel && rollLevel ? 3 : -1;
}

/** The ways each of the two-handles question's clicks can go but the witness's own (+1, +1): a stop down or up. */
const OTHER_WAYS: [number, number][] = [[1, -1], [-1, 1], [-1, -1]];

/** How far a boom stands up from lying flat, in degrees, whichever side it is hinged on. */
const boomLift = ({ sim, boom }: { sim: Sim; boom: string }): number => Math.abs(turned({ sim, body: boom, axis: [0, 0, 1] }));

// How a boom ends up after one click that lifts it (Sim.click's way 1, the handle's way): a stop higher, from flat to a
// slant (17 degrees as the room plays it) or from a slant to upright, or at upright no higher (the room refuses it).
// Worded as a lift, not a button: a click works a part as a push or a pull at the spot clicked (src/play/push.ts), and
// a boom's lift bar, on top of it and seen from above, is lifted by a right click (a pull), where the room's header has
// a left click lift it. The three are worded alike, a slant no more singled out than upright or staying put.
const BOOM_LIFT = [
  'It rises to a slant',
  'It rises to stand upright',
  'It stays just as it was',
];
function boomLiftOption({ sim, refused, boom }: { sim: Sim; refused: number[]; boom: string }): number {
  const before = boomLift({ sim: atStart({ sim: new Sim(sim.desc) }), boom });
  const after = boomLift({ sim, boom });
  if (refused.length || Math.abs(after - before) < SEEN.degrees) return 2;
  if (after < before) return -1;
  if (after >= 70) return 1;
  return after >= 8 && after <= 40 ? 0 : -1;
}

export default defineQuiz({
  room: 'boom-yard',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Roll the ball to the near end of the middle lane',
        'Roll the ball to the far end of the middle lane',
        'Roll the ball into the near right corner of the yard',
        'Roll the ball into the far left corner of the yard',
      ],
      answer: 0,
      witness: 'The solve: the ball rolled past the far boom, back against it lowered behind it, through the doorway beside it into the middle lane, and under the near boom into the green bay at that lane\'s near end, where the balloons fall. The goal is "Roll the ball into the green bay at the near end of the middle lane."',
    },
    {
      id: 'ball-side',
      kind: 'perception',
      text: 'As you first see it, which half of the table is the ball in?',
      options: ['The left half', 'The right half', 'Neither: it is on the centre line'],
      answer: [1, 0, 0],
      witness: 'The first view: the grey ball lies by the right rim near the far end in v0 (e2), in the far row a cell left of the middle in v1 (b1), and by the left rim halfway along in v2 (a3).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const across = sim.position('ball')[0] - sim.position('table')[0];
          if (Math.abs(across) < CELL / 2) return 2;
          return across < 0 ? 0 : 1;
        },
      },
    },
    {
      id: 'far-boom-lift',
      kind: 'wiring',
      text: 'If you click the handle on the red boom farther from you to lift it, how does that boom end up?',
      options: BOOM_LIFT,
      answer: [0, 2, 1],
      witness: 'One click lifting the far boom (one action; a right click on its bar from above, which pulls it up): flat in v0, it rises 17 degrees to its slant; upright in v1, it goes no higher (the room refuses the click, "It goes no further that way"); at its slant in v2, it rises upright.',
      check: {
        witness: [{ click: 'far boom', times: 1 }],
        tolerant: true,
        read: ({ sim, refused }) => boomLiftOption({ sim, refused, boom: 'far boom' }),
      },
    },
    {
      id: 'left-handle-click',
      kind: 'intervention',
      text: 'If you click the handle on the table\'s left edge to tip that edge down, where does the ball stop?',
      options: LEFT_STOP_OPTIONS,
      answer: [1, 0, 0],
      witness: 'One click on the left edge\'s handle (one action), its way down: the read finds the handle 7 cm lower than at the start, or fails (a left click on it from the spawn pushes it down, a right click pulls it up). The ball rolls left: from e2 a metre along the second row, across most of the table, to the block beside the far boom at b2 in v0; along the far row from b1 to the left rim in v1; from a3 the 11 cm to the left rim beside it in v2.',
      check: {
        witness: [{ click: 'left edge', times: 1 }],
        read: ({ sim, motion }) => (gripDrop({ sim, grip: 'left edge' }) >= SEEN.metres ? leftStopOption({ sim, motion }) : -1),
      },
    },
    {
      id: 'right-handle-click',
      kind: 'intervention',
      text: 'If you click the handle on the table\'s right edge to tip that edge down, where does the ball stop?',
      options: STOP_OPTIONS({ edge: 'right' }),
      answer: [0, 1, 1],
      witness: 'One click on the right edge\'s handle (one action), its way down: the read finds the handle 7 cm lower than at the start, or fails (a left click on it from the spawn pushes it down, a right click pulls it up). The ball rolls right: from e2 the 11 cm to the right rim beside it in v0; along the far row from b1 to the block at c1 in v1; along the middle row from a3 to the wall between b3 and c3 in v2.',
      check: {
        witness: [{ click: 'right edge', times: 1 }],
        read: ({ sim, motion }) => (gripDrop({ sim, grip: 'right edge' }) >= SEEN.metres ? stopOption({ sim, motion, toward: [1, 0] }) : -1),
      },
    },
    {
      id: 'two-handles',
      kind: 'hidden',
      text: 'If you click the handle on the table\'s near edge once, then the one on its left edge once, what does the second click do?',
      // Asked of the second click, not of how the table ends up: from the words, the table tips one way at a time, a
      // click on another edge taking over from the first, and asked how it ends up, that guess would leave only "Tipped
      // only by the second click". Here it takes over in one click or in two, and three of the options keep to one tip
      // at a time.
      options: [
        'It levels the table and tips the left edge in one click',
        'It tips the left edge too, keeping the near edge tipped',
        'It does nothing until the near edge is brought level',
        'It levels the table; one more click then tips the left edge',
      ],
      answer: 0,
      witness: 'Two clicks (two actions), each edge down or up: the near edge tips, then the second click brings the table level and in the same click tips the left edge, since a peg under the near edge runs in a cross-shaped slot and the table tips one way at a time, only from level. The read plays the other three pairs of ways on fresh rooms and finds the same.',
      check: {
        witness: [{ click: 'near edge', times: 1 }, { click: 'left edge', times: 1 }],
        read: ({ sim }) => {
          const found = [tableTipOption({ sim }), ...OTHER_WAYS.map(([nearWay, leftWay]) => {
            const fresh = atStart({ sim: new Sim(sim.desc) });
            play({ sim: fresh, steps: [{ click: 'near edge', times: nearWay }, { click: 'left edge', times: leftWay }] });
            return tableTipOption({ sim: fresh });
          })];
          return found.every((option) => option === found[0]) ? found[0] : -1;
        },
      },
    },
  ],
});
