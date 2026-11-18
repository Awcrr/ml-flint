//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gear string's quiz: four gears in a row on a board, each lifting the gate below it by a rack, a crank on the first. The
// second gate is bolted fast, so the crank stalls until the green second gear is lifted off its peg, and then turns the
// first gear alone: the gap has to be bridged to the third gear with spare gears from the table. The versions change
// which way the far racks run (v1) and how high the far gates hang (level with the first gate in v0, two stops lower in
// v1 and v2), so how low the first gate goes against them follows the version. No question asks which gate is bolted:
// no short move shows it (the crank would stall as first found were any gate past the first bolted, and with the green
// gear off nothing drives the second gate, bolted or not), and beside the goal's options, which name the gates to rise,
// it would pair with them.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, turned } from '../quiz.ts';

/** The green gear on the board, which lifts off its square peg. */
const GREEN = 'second gear';
const CRANK = 'crank';
/**
 * The green gear lifted off, then the crank clicked so many stops: two actions. Signed in Sim.click's terms, +1 raising
 * the first gate. Not "a left click": the page works the crank as a push where it is clicked (src/play/push.ts), so a
 * left click on the top of its rim raises the first gate and one on its bottom or sides lowers it; the questions say
 * only which way the gear turns or the gate goes.
 */
const greenOffThenCrank = ({ times }: { times: number }): SolutionStep[] => [{ take: GREEN }, { click: CRANK, times }];

/** How far a gate has risen (metres, down negative) since the room was first found. */
const risen = ({ sim, gate }: { sim: Sim; gate: string }): number =>
  sim.position(gate)[1] - atStart({ sim: new Sim(sim.desc) }).position(gate)[1];

/** A size of a body's first part of a kind, as the room builds it: a box's height, a gear's radius. */
const sizeOf = ({ sim, body, kind }: { sim: Sim; body: string; kind: 'box' | 'gear' }): number => {
  const shape = sim.desc.bodies.find((candidate) => candidate.id === body)!.parts.map((bodyPart) => bodyPart.shape).find((candidate) => candidate.kind === kind);
  if (!shape) throw new Error(`${body} has no ${kind}`);
  if (shape.kind === 'box') return shape.size[1];
  if (shape.kind === 'gear') return shape.radius;
  throw new Error(`no size for a ${kind}`);
};

export default defineQuiz({
  room: 'gear-string',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Raise the first, third and fourth gates into their outlines',
        'Raise the first, second and fourth gates into their outlines',
        'Raise all four gates into their outlines',
        'Raise the first and fourth gates into their outlines',
      ],
      answer: 0,
      witness: 'The first view: orange outlines over the first, third and fourth gates, none over the bolted second; and the solve, all three gates up in their outlines. The goal is "Raise the first, third and fourth gates into their outlines."',
    },
    {
      id: 'table-gears',
      kind: 'perception',
      text: 'How many gears lie on the table beside the board?',
      options: ['Two', 'Three', 'Four', 'Five'],
      answer: 1,
      witness: 'The first view, in every version: on the table at the right, two small green gears and one large one, lying flat.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The table's top is 0.92 m up, from x 0.58 to 1.40 and z -2.45 to -1.85.
          const onTable = sim.desc.bodies.filter((body) => {
            const [x, y, z] = sim.position(body.id);
            return body.id !== 'table' && x > 0.58 && x < 1.4 && z > -2.45 && z < -1.85 && y > 0.9 && y < 1.05;
          });
          return onTable.length - 2;
        },
      },
    },
    {
      id: 'first-gear-raises',
      kind: 'wiring',
      text: 'Which way must the first gear turn, as you face it, to raise the first gate?',
      options: ['Clockwise', 'Anticlockwise', 'Neither way'],
      answer: 1,
      witness: 'Take the green gear off its peg (the crank stalls with it on), then click the crank up two stops (two actions; a left click on the top of its rim, a right click on its bottom or sides): the first gear turns 40 degrees anticlockwise as seen and the first gate rises 7 cm, its rack on the right of its pinion, the side that rises.',
      check: {
        witness: greenOffThenCrank({ times: 2 }),
        read: ({ sim }) => {
          // The player faces the board's front, the room's -z, so an anticlockwise turn as seen is a positive one about +z.
          const startAngle = turned({ sim: atStart({ sim: new Sim(sim.desc) }), body: 'first gear', axis: [0, 0, 1] });
          const gearTurn = turned({ sim, body: 'first gear', axis: [0, 0, 1] }) - startAngle;
          if (Math.abs(gearTurn) < SEEN.degrees) return -1;
          const rise = risen({ sim, gate: 'first gate' });
          if (Math.abs(rise) < 0.01) return 2;
          if (rise < SEEN.metres) return -1;
          return gearTurn > 0 ? 1 : 0;
        },
      },
    },
    {
      id: 'first-gate-highest',
      kind: 'hidden',
      text: 'How high can the first gate go in its frame?',
      options: ['It stops below its outline', 'It stops in its outline', 'It stops just above its outline', 'It stops against the gear above it'],
      answer: 1,
      witness: 'Take the green gear off (the crank stalls with it on), then click the crank up four stops and once more (three actions, the obvious first try at the first gate): the first gate rises four stops, 14 cm, into its outline at the top of its frame, 10 cm under its gear, and the last click goes no further ("It goes no further that way").',
      check: {
        tolerant: true,
        witness: [...greenOffThenCrank({ times: 4 }), { click: CRANK, times: 1 }],
        read: ({ sim, refused }) => {
          // The green gear came off, and the last click was refused: the first gate is as high as the crank takes it.
          if (refused.includes(0) || !refused.includes(2)) return -1;
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'first gate')!;
          const overOutline = sim.position('first gate')[1] - outline.at[1];
          if (Math.abs(overOutline) <= outline.vertical) return 1;
          if (overOutline <= -SEEN.metres) return 0;
          if (overOutline < SEEN.metres) return -1;
          // Between the gate's top edge and the lowest of the first gear's teeth.
          const gateTop = sim.position('first gate')[1] + sizeOf({ sim, body: 'first gate', kind: 'box' }) / 2;
          const gearBottom = sim.position('first gear')[1] - sizeOf({ sim, body: 'first gear', kind: 'gear' });
          if (gearBottom - gateTop <= 0.02) return 3;
          return gearBottom - gateTop >= SEEN.metres ? 2 : -1;
        },
      },
    },
    {
      id: 'first-gate-lowest',
      kind: 'hidden',
      text: 'How low can the first gate go in its frame?',
      options: ['Not as low as where the fourth gate starts', 'Level with where the fourth gate starts', 'Below where the fourth gate starts'],
      answer: [2, 1, 1],
      witness: 'Take the green gear off (the crank stalls with it on), then click the crank down two stops and once more (three actions): the first gate goes down two stops, 7 cm, to the bottom of its frame, and the last click goes no further ("It goes no further that way"). In v0 the far gates hang level with where the first gate starts, so it ends 7 cm below the fourth gate; in v1 and v2 they hang two stops lower, and it ends level with them.',
      check: {
        tolerant: true,
        witness: [...greenOffThenCrank({ times: -2 }), { click: CRANK, times: -1 }],
        read: ({ sim, refused }) => {
          // The last click is refused: the first gate is at the bottom of its frame, as low as the crank takes it.
          if (refused.length !== 1 || refused[0] !== 2) return -1;
          // Against where the fourth gate stood as first found (the third hangs alike in every version).
          const above = sim.position('first gate')[1] - atStart({ sim: new Sim(sim.desc) }).position('fourth gate')[1];
          if (above >= SEEN.metres) return 0;
          if (Math.abs(above) < 0.015) return 1;
          return above <= -SEEN.metres ? 2 : -1;
        },
      },
    },
    {
      id: 'green-off-fourth-gate',
      kind: 'intervention',
      text: 'If you take the green gear off the board, what does the fourth gate do?',
      options: ['It stays where it is', 'It drops to the bottom of its frame', 'It drops a little way and stops', 'It rises up its frame'],
      answer: 0,
      witness: 'Take the green gear off its peg (one action): the third and fourth gears already hang their weights at the bottom, so nothing turns them, and the fourth gate stays where it hung, a hand\'s breadth up its frame.',
      check: {
        witness: [{ take: GREEN }],
        read: ({ sim }) => {
          const rise = risen({ sim, gate: 'fourth gate' });
          if (Math.abs(rise) < 0.015) return 0;
          // A far gate hangs two stops (7 cm) over the bottom of its frame.
          if (rise <= -0.06) return 1;
          if (rise <= -SEEN.metres) return 2;
          return rise >= SEEN.metres ? 3 : -1;
        },
      },
    },
  ],
  fewerFollowVersion: 'The versions change which way the far racks run (v1 against the first gate\'s) and how high the far '
    + 'gates hang (level with the first gate in v0, two stops lower in v1 and v2). The height shows in a short move, the '
    + 'green gear lifted off and the first gate cranked down beside them (first-gate-lowest). The racks show only once a '
    + 'bridge is in and the crank clicked: the green gear taken and set down, a spare gear taken and stood on its axle, '
    + 'then a click, five actions, one past the four a witness may cost (the large gear then lifts the far gates with the '
    + 'first in v0 and v2 and runs them down in v1). Short of that nothing the crank does reaches the far gates, and a '
    + 'spare gear set on an axle while the green gear is on its peg does not stay there.',
});
