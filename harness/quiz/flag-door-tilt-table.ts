//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Flag-door tilt table's quiz: a steel ball in a walled 3 x 3 grid on a gimballed table, a grip at each edge tipping
// that edge gently at one click and steeply at two, one way at a time, and four flag doors that hold the ball at the
// gentle tilt and swing open to it at the steep one. The crux: a door is a wall until knocked open, so the doors the
// ball first meets must stand until those they turn it towards are down. The versions change the corridors, doors and
// ring, so where the ball starts and what clicks do to it follow the version; the grips' wiring and gate do not.
import { rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, type Motion } from '../quiz.ts';

/** The doors, by their bodies: each turns on a pin standing on its own body's origin. */
const doorsOf = ({ sim }: { sim: Sim }): string[] => sim.desc.bodies.filter((body) => /^door \d$/.test(body.id)).map((body) => body.id);

/** Where the middle of each edge of the table lies from its centre, in the table's own frame (it is built level and
 * unturned, 1.8 m square). */
const EDGES: Record<'left' | 'right' | 'near' | 'far', Vec3> = { left: [-0.9, 0, 0], right: [0.9, 0, 0], near: [0, 0, 0.9], far: [0, 0, -0.9] };
/** How far an edge of the table stands below its centre, in metres: 6 cm at the gentle tilt, 19 at the steep, less
 * than nothing where it is raised. */
const dipOf = ({ sim, edge }: { sim: Sim; edge: keyof typeof EDGES }): number => -rotate(sim.rotation('table'), EDGES[edge])[1];
/** An edge dipped or raised far enough to be seen to (the gentle tilt's 6 cm, with a margin). */
const TIPPED = 0.03;
/** An edge dipped or raised as far as the steep tilt (19 cm), and not just the gentle one (6 cm). */
const STEEP = 0.12;

/** The middles of the frame's right and near bars, from its centre, in its own frame (it is built level and unturned):
 * its inside stands 13 cm out from the table's edge, and its bars are 5 cm wide. */
const FRAME_BARS: Vec3[] = [[1.055, 0, 0], [0, 0, 1.055]];
/** Whether the frame round the table stands tipped either way, a bar's middle risen or sunk far enough to be seen to:
 * one stop of its posts' hinge moves its near and far bars 7 cm. */
const frameTipped = ({ sim }: { sim: Sim }): boolean =>
  FRAME_BARS.some((bar) => Math.abs(rotate(sim.rotation('frame'), bar)[1]) >= SEEN.metres);

/**
 * Which of frame-grips' options a room shows whose near edge's grip has just been clicked `way` (1, the handle's own;
 * -1, the other): whether that click tipped the frame, then whether a click on the left edge's grip the same way does;
 * -1 where either click left its edge level. The far edge's grip works the near one's hinge and the right edge's the
 * left one's, as the room's handles say.
 */
function frameGripsOption({ sim, way }: { sim: Sim; way: 1 | -1 }): number {
  const hingeOf = ({ grip }: { grip: string }) => sim.desc.handles.find((handle) => handle.name === grip)?.joint;
  if (hingeOf({ grip: 'far edge' }) !== hingeOf({ grip: 'near edge' }) || hingeOf({ grip: 'right edge' }) !== hingeOf({ grip: 'left edge' })) return -1;
  if (Math.abs(dipOf({ sim, edge: 'near' })) < TIPPED) return -1;
  const nearTipsFrame = frameTipped({ sim });
  play({ sim, steps: [{ click: 'left edge', times: way }] });
  if (Math.abs(dipOf({ sim, edge: 'left' })) < TIPPED) return -1;
  const leftTipsFrame = frameTipped({ sim });
  if (nearTipsFrame && leftTipsFrame) return 2;
  if (nearTipsFrame) return 0;
  return leftTipsFrame ? 1 : 3;
}

/** Play steps on a fresh room in the same version, as first found. */
const playFresh = ({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): Sim => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps });
  return fresh;
};

// What the ball does over a grip's clicks, as first found, asked in the same words of three grips (once, once and
// twice), so that no question marks one outcome.
const BALL = [
  'It stays just where it was',
  'It rolls until a flag door stops it',
  'It rolls and knocks a flag door open',
  'It rolls until a plain wall stops it',
];
/**
 * Which of BALL's options a witness left: a door swung past halfway (90 degrees open, against at most 20 leaning on
 * the ball at the gentle tilt), else the ball still within 15 cm of its ring (a run is half a metre or more), else
 * whether it rests by a door's pin (12 cm from the one it leans on, 40 or more from any other) or at a plain wall.
 */
function ballOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  const doors = doorsOf({ sim });
  if (doors.some((door) => motion.get(door)!.degrees > 45)) return 2;
  if (motion.get('ball')!.metres < 0.15) return 0;
  const ball = sim.position('ball');
  const byDoor = doors.some((door) => {
    const pin = sim.position(door);
    return Math.hypot(ball[0] - pin[0], ball[2] - pin[2]) < 0.2;
  });
  return byDoor ? 1 : 3;
}

/**
 * A read of BALL's option for a witness that tips `edge` down, as its question names the way: the option, where the
 * witness left that edge at least `least` below the table's centre (TIPPED for one stop, STEEP for two), so the way
 * the witness's sign worked the grip is confirmed in the room; -1 otherwise.
 */
const ballWithEdgeDown = ({ edge, least }: { edge: keyof typeof EDGES; least: number }) =>
  ({ sim, motion }: { sim: Sim; motion: Motion }): number => (dipOf({ sim, edge }) > least ? ballOption({ sim, motion }) : -1);

export default defineQuiz({
  room: 'flag-door-tilt-table',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option opens the doors, which the ball questions' options say a ball can do, so only the ending tells
      // them apart; and no option names the ring, as "its ring" would say the ball starts there and so must go back.
      // Two endings put a part back as it started (the ball, the doors), two leave the ball somewhere new: the ball's
      // return reads as a puzzle's usual undoing and the table left level would read as too easy, so the other undoing
      // is the doors', no easier than the ball's.
      options: [
        'Open every flag door, then bring the ball back where it started',
        'Open every flag door, then shut each door again as it started',
        'Open every flag door, then leave the ball in the last door\'s pocket',
        'Open every flag door, then roll the ball into a corner of the table',
      ],
      answer: 0,
      witness: 'The solve: each door knocked open into its outline in the order the table needs, then the ball tipped back into its ring where it started (the doors stay open in their notches, the last door\'s pocket empty, the ring at no corner). The goal is "Swing open all four flag doors, then bring the ball back to rest in its ring."',
    },
    {
      id: 'ball-place',
      kind: 'perception',
      text: 'Where is the ball as you first see the table?',
      options: ['Toward the table\'s left side', 'Toward the table\'s right side', 'At the table\'s centre', 'Toward the table\'s near edge'],
      answer: [0, 1, 2],
      witness: 'The first view: the dark grey ball in its ring halfway along the left side (v0), halfway along the right side (v1), or at the centre (v2), half a metre from the centre each way it is off it.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The player faces the room's -z, so the right is more x and the near edge more z.
          const ball = sim.position('ball'), table = sim.position('table');
          const across = ball[0] - table[0], toward = ball[2] - table[2];
          const off = (value: number) => (Math.abs(value) < 0.15 ? 0 : Math.abs(value) > 0.3 ? Math.sign(value) : NaN);
          const [side, depth] = [off(across), off(toward)];
          if (depth === 0) return side === -1 ? 0 : side === 1 ? 1 : side === 0 ? 2 : -1;
          return side === 0 && depth === 1 ? 3 : -1;
        },
      },
    },
    {
      id: 'frame-grips',
      kind: 'wiring',
      text: 'Which grips, clicked once, tip the frame round the table along with the table?',
      // Not what a second click on one grip does: near-grip-twice's "twice the same way" says that the second tips the
      // edge further. Which grips work the frame is the same whichever way they are clicked, and no word says which of
      // the gimbal's two axes is the frame's.
      options: [
        'The near and far edges\' grips',
        'The left and right edges\' grips',
        'All four grips, at every edge',
        'None: the frame stays where it is',
      ],
      answer: 0,
      witness: 'A click on the near edge\'s grip, then one on the left edge\'s (two actions), either way: the first tips the table toward or away from the player and the square frame round it with it, swinging on its pins in the posts at the left and right (its near bar sinks or rises 7 cm); the second brings the frame back level and tips the table alone, to the left or right inside it. The far edge\'s grip works the frame\'s hinge as the near edge\'s does, and the right edge\'s the table\'s as the left edge\'s does. In every version. The check plays both clicks the handle\'s own way (times +1) on the room, then both the other way on a fresh one, and gives the answer only where they agree.',
      check: {
        witness: [{ click: 'near edge', times: 1 }],
        read: ({ sim }) => {
          // The witness's way on this room, then the other way on a fresh one.
          const byWay = ([1, -1] as const).map((way) => frameGripsOption({
            sim: way === 1 ? sim : playFresh({ sim, steps: [{ click: 'near edge', times: way }] }), way,
          }));
          return byWay[0] === byWay[1] ? byWay[0] : -1;
        },
      },
    },
    {
      id: 'right-grip-once',
      kind: 'intervention',
      text: 'If you click the grip on the table\'s right edge once, tipping that edge down, what does the ball do?',
      options: BALL,
      answer: [1, 0, 0],
      witness: 'One click on the right edge\'s grip tipping that edge down gently (one action): the handle\'s own way (times +1), which the check confirms by the right edge standing 6 cm down after it. In v0 the ball runs from the left of the middle row to the door at its right end, which holds it; in v1 it is already at the middle row\'s right end, a wall beside it, and stays; in v2 a low sill across the mouth of the corridor to its right holds it at the centre.',
      check: { witness: [{ click: 'right edge', times: 1 }], read: ballWithEdgeDown({ edge: 'right', least: TIPPED }) },
    },
    {
      id: 'left-grip-once',
      kind: 'intervention',
      text: 'If you click the grip on the table\'s left edge once, tipping that edge down, what does the ball do?',
      options: BALL,
      answer: [0, 1, 1],
      witness: 'One click on the left edge\'s grip tipping that edge down gently (one action): the handle\'s own way (times +1), which the check confirms by the left edge standing 6 cm down after it. In v0 the ball is already at the middle row\'s left end, a wall beside it, and stays; in v1 (from the right end) and v2 (from the centre) it runs along the middle row to the door at its left end, which holds it.',
      check: { witness: [{ click: 'left edge', times: 1 }], read: ballWithEdgeDown({ edge: 'left', least: TIPPED }) },
    },
    {
      id: 'near-grip-twice',
      kind: 'intervention',
      text: 'If you click the grip on the table\'s near edge twice the same way, the first click tipping that edge down, what does the ball do?',
      options: BALL,
      answer: [0, 3, 2],
      witness: 'Two clicks on the near edge\'s grip tipping that edge down, gently then steeply (one click of two stops, or two actions): the handle\'s own way (times +2), which the check confirms by the near edge standing 19 cm down after it. In v0 the ball, a wall on its near side, stays; in v1 it runs from the middle row\'s right end down to the near right corner, a plain wall, and stays there; in v2 it runs from the centre to the door on the near side of the near row\'s middle, which holds it at the gentle tilt and at the steep one swings open, the ball running into the pocket behind.',
      check: { witness: [{ click: 'near edge', times: 2 }], read: ballWithEdgeDown({ edge: 'near', least: STEEP }) },
    },
    {
      id: 'two-grips',
      kind: 'hidden',
      text: 'While the right edge\'s grip has the table tipped, how does one click on the near edge\'s grip leave the table?',
      // Two options have the near grip take over, at that click or at the next, so that a guess that the newest grip
      // takes over picks out neither; one keeps both tilts, as a gimbal's two free axes would, and one has the click do
      // nothing. Only one leaves the table level (two doing so would say that each grip undoes its own tilt), and none
      // says which way a grip tips ("that grip's way" would say the grip's edge dips): the answer is the same whichever
      // way either click works its grip. The grips are named, as the check plays them: "another grip" would take in
      // the opposite edge's, which pulled tips the table on further the first way.
      options: [
        'Tipped by both grips at once, the first tilt kept',
        'Tipped by the near edge\'s grip alone, from that one click',
        'Level, till a second click tips it by the near edge\'s grip',
        'Still tipped by the right edge\'s grip, that click doing nothing',
      ],
      answer: 1,
      witness: 'A click on the right edge\'s grip, then one on the near edge\'s (two actions, as every solution\'s first two tilts are): a peg under the near edge runs in a cross-shaped slot, so the second click brings the table level from the right tilt and in the same click tips the near edge, and the table ends tipped toward or away from the player only, in every version. The check plays the two clicks each way, the right edge down or up and the near edge down or up (the witness\'s, then the other three on fresh rooms), and gives the answer only where all four agree. The witness\'s way, each click tipping its edge down, the ball runs on toward the near side (in v0 from the right end door down to the near right door, in v1 from the right end to the near right corner, in v2 from the centre to the near door). A grip on either edge beside the tipped one does the same, and from the steep tilt as from the gentle; the opposite edge\'s grip, its handle\'s own way, tips the table on through level to its own edge down in one click too.',
      check: {
        witness: [{ click: 'right edge', times: 1 }, { click: 'near edge', times: 1 }],
        read: ({ sim }) => {
          // Tipped either way, down or up, by each grip's axis.
          const tableOption = ({ room }: { room: Sim }): number => {
            const near = Math.abs(dipOf({ sim: room, edge: 'near' })) > TIPPED, right = Math.abs(dipOf({ sim: room, edge: 'right' })) > TIPPED;
            if (near && right) return 0;
            if (near) return 1;
            return right ? 3 : 2;
          };
          // The witness's ways on this room, then the other three on fresh ones.
          const otherWays: [number, number][] = [[1, -1], [-1, 1], [-1, -1]];
          const byWay = [tableOption({ room: sim }), ...otherWays.map(([rightTimes, nearTimes]) => tableOption({
            room: playFresh({ sim, steps: [{ click: 'right edge', times: rightTimes }, { click: 'near edge', times: nearTimes }] }),
          }))];
          return byWay.every((option) => option === byWay[0]) ? byWay[0] : -1;
        },
      },
    },
  ],
});
