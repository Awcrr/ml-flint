//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drums on posts' quiz: a slewing jib crane whose jaws lift a drum by its rim, three drums on posts round its column (a
// slim, tall red one and two wide ones, grey and a shorter blue), and a spare post out between two low rails where only
// the slim drum and the jaws closed round it go down. The crux is that the only spare place takes only the red drum, so
// it moves first and comes back last, whichever two drums the outlines ask to change places. The versions move only the
// outlines, so what the room wants, and which drum's ghost a drum lifted off its post leaves showing, follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { quatAngle } from '../../src/core/math.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** The drums, by id: the goal question's options and the first-struck read name them in this order. */
const DRUMS = ['red drum', 'grey drum', 'blue drum'] as const;
const JAWS = ['left jaw', 'right jaw'] as const;

/** Where each drum stands as the room is first found, by its id. */
const startOf = ({ desc }: { desc: RoomDesc }): Map<string, [number, number, number]> => {
  const sim = atStart({ sim: new Sim(desc) });
  return new Map(DRUMS.map((drum) => [drum, sim.position(drum)]));
};

/** Whether two points stand at one place seen from above, within 10 cm (the posts stand a metre and more apart). */
const samePlace = ({ first, second }: { first: number[]; second: number[] }): boolean =>
  Math.hypot(first[0] - second[0], first[2] - second[2]) < 0.1;

/** The lowest point of either jaw, in metres above the floor. */
const jawsFoot = ({ sim }: { sim: Sim }): number => Math.min(...JAWS.map((jaw) => sim.bounds(jaw).min[1]));

/** The moves that lift a drum off its post as first found, as the room's solution lifts the red one: the crane swung
 * over it, the jaws let down, closed onto it (one stop round a wide drum, three round the slim one) and raised. Four
 * actions. */
const LIFT: Record<'red drum' | 'grey drum', SolutionStep[]> = {
  'red drum': [{ click: 'jib', times: 2 }, { click: 'crosspiece', times: -1 }, { click: 'left jaw', times: 3 }, { click: 'crosspiece', times: 1 }],
  'grey drum': [{ click: 'jib', times: -1 }, { click: 'crosspiece', times: -1 }, { click: 'left jaw', times: 1 }, { click: 'crosspiece', times: 1 }],
};

// The ghosts are all one see-through orange, told apart only by their shapes, so the options name a drum's copy by its
// height, as the first view shows them (and not by its colour, which a reader blind to the room could tie to its guess
// at the goal, the goal question naming drums by colour).
const GHOST = [
  'A see-through copy of the tallest drum',
  'A see-through copy of the second-tallest drum',
  'A see-through copy of the shortest drum',
  'Nothing: the post is left bare',
];
/** The drums by height, tallest first, as the room is first found (0.64, 0.40 and 0.28 m: red, grey, blue as built). */
const byHeight = ({ desc }: { desc: RoomDesc }): string[] => {
  const sim = atStart({ sim: new Sim(desc) });
  const heightOf = ({ drum }: { drum: string }): number => sim.bounds(drum).max[1] - sim.bounds(drum).min[1];
  return [...DRUMS].sort((first, second) => heightOf({ drum: second }) - heightOf({ drum: first }));
};
/** Which of GHOST's options a drum lifted clear off its post leaves there: the copy of the drum whose outline stands on
 * that post, by its height among the drums, or nothing; -1 where the drum did not come up clear of the tallest outline. */
function ghostOption({ sim, drum }: { sim: Sim; drum: 'red drum' | 'grey drum' }): number {
  const post = startOf({ desc: sim.desc }).get(drum)!;
  if (sim.bounds(drum).min[1] < 1.2 || !samePlace({ first: sim.position(drum), second: post })) return -1;
  const left = sim.desc.outlines.find((outline) => samePlace({ first: outline.at, second: post }));
  return left ? byHeight({ desc: sim.desc }).indexOf(left.body) : 3;
}

/** At which click toward the red drum, one stop at a time from the room as first found, the jaws first hang over it (the
 * trolley within 10 cm of its axis, seen from above; a stop either side leaves it 60 cm off), counted from 0; -1 where
 * none of the first four does. */
function stopOverRed({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  for (let stop = 0; stop < 4; stop++) {
    play({ sim, steps: [{ click: 'jib', times: 1 }] });
    if (samePlace({ first: sim.position('trolley'), second: sim.position('red drum') })) return stop;
  }
  return -1;
}

/**
 * The drum the jaws strike first after one click letting them down as first found, watched step by step on a fresh room
 * for 4 s (a witness played through to rest keeps no order, and a jaw that knocks one drum off can swing the crane into
 * another): the first to move 3 cm or turn 5 degrees, or null where none does.
 */
function firstStruck({ desc }: { desc: RoomDesc }): (typeof DRUMS)[number] | null {
  const sim = atStart({ sim: new Sim(desc) });
  const before = new Map(DRUMS.map((drum) => [drum, sim.position(drum)]));
  const standing = new Map(DRUMS.map((drum) => [drum, sim.rotation(drum)]));
  if (!sim.click(sim.handle('crosspiece').id, -1, 1).ok) throw new Error('the crosspiece refused its click down');
  const clickedAt = sim.time;
  while (sim.time - clickedAt < 4) {
    sim.step();
    for (const drum of DRUMS) {
      const was = before.get(drum)!, now = sim.position(drum);
      const moved = Math.hypot(now[0] - was[0], now[1] - was[1], now[2] - was[2]);
      const tipped = (quatAngle(sim.rotation(drum), standing.get(drum)!) * 180) / Math.PI;
      if (moved >= SEEN.metres || tipped >= SEEN.degrees) return drum;
    }
  }
  return null;
}

export default defineQuiz({
  room: 'drum-rotation',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Swap the red and blue drums, the grey one ending where it began',
        'Swap the grey and blue drums, the red one ending where it began',
        'Swap the red and grey drums, the blue one ending where it began',
        'Move each drum one post round, none ending where it began',
      ],
      answer: [0, 1, 2],
      witness: 'The first view\'s ghosts, and the solve: red into the nook, the wide drums round the post it freed, red out of the nook, and balloons fall. The goal is "Stand each drum on the post its outline marks": red\'s on the south and blue\'s on the north in v0 (grey\'s round grey), grey\'s on the south and blue\'s on the east in v1 (red\'s round red), red\'s on the east and grey\'s on the north in v2 (blue\'s round blue).',
      check: {
        witness: [],
        // The drum whose outline stands where it starts, the other two changing places; or no drum where it starts.
        read: ({ sim }) => {
          const start = startOf({ desc: sim.desc });
          const target = new Map(sim.desc.outlines.map((outline) => [outline.body, outline.at]));
          const staying = DRUMS.filter((drum) => samePlace({ first: target.get(drum)!, second: start.get(drum)! }));
          if (staying.length === 0) return 3;
          if (staying.length !== 1) return -1;
          const [first, second] = DRUMS.filter((drum) => drum !== staying[0]);
          const swapped = samePlace({ first: target.get(first)!, second: start.get(second)! }) && samePlace({ first: target.get(second)!, second: start.get(first)! });
          if (!swapped) return -1;
          return { 'grey drum': 0, 'red drum': 1, 'blue drum': 2 }[staying[0]];
        },
      },
    },
    {
      id: 'nearest-drum',
      kind: 'perception',
      text: 'Which drum stands nearest you, as you first face the crane?',
      options: ['The red drum', 'The grey drum', 'The blue drum'],
      answer: 2,
      witness: 'The first view, in every version: the short blue drum on the post in front, the grey one on the right, the slim red one beyond the crane\'s column.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const [spawnX, spawnZ] = sim.desc.spawn.at;
          const distances = DRUMS.map((drum) => Math.hypot(sim.position(drum)[0] - spawnX, sim.position(drum)[2] - spawnZ));
          return distances.indexOf(Math.min(...distances));
        },
      },
    },
    {
      id: 'column-crank',
      kind: 'wiring',
      text: 'What does a click on the crank on the crane\'s column move?',
      options: [
        'The arm, swinging round',
        'The trolley, running along the arm',
        'The jaws, rising or falling',
        'The jaws, opening or closing',
      ],
      answer: 0,
      witness: 'One click of the crank on the column (one action): the jib, and the trolley, crosspiece and jaws under it, swing a stop of 30 degrees round the column; nothing runs along it, rises or closes.',
      check: {
        witness: [{ click: 'jib', times: 1 }],
        read: ({ sim, motion }) => {
          // The trolley, crosspiece and jaws ride on the arm, so a swing of the arm moves them all: the arm decides first.
          if (motion.get('jib')!.degrees >= SEEN.degrees) return 0;
          if (motion.get('trolley')!.metres >= SEEN.metres) return 1;
          const start = atStart({ sim: new Sim(sim.desc) });
          if (Math.abs(jawsFoot({ sim }) - jawsFoot({ sim: start })) >= SEEN.metres) return 2;
          const gap = ({ room }: { room: Sim }) => Math.hypot(...[0, 1, 2].map((axis) => room.position('left jaw')[axis] - room.position('right jaw')[axis]));
          return Math.abs(gap({ room: sim }) - gap({ room: start })) >= SEEN.metres ? 3 : -1;
        },
      },
    },
    {
      id: 'first-lowering',
      kind: 'intervention',
      text: 'If you let the jaws down one click, what do they come down on?',
      options: ['On none of the drums', 'On the rim of the grey drum', 'On the rim of the red drum', 'On the rim of the blue drum'],
      answer: 1,
      witness: 'One click letting the crosspiece down, before the crane is swung (one action): the jaws hang 30 degrees round from the grey drum, but open as they are the nearer jaw stands over grey\'s rim, comes down on it and knocks grey off its post; the push swings the crane round some 36 degrees, and the other jaw sweeps the red drum off its post too. The header has the jaws hang clear of every drum at the start, which holds only while they are up.',
      check: {
        witness: [{ click: 'crosspiece', times: -1 }],
        read: ({ sim }) => {
          const struck = firstStruck({ desc: sim.desc });
          return struck === null ? 0 : { 'grey drum': 1, 'red drum': 2, 'blue drum': 3 }[struck]!;
        },
      },
    },
    {
      // Not how low the jaws can be let down, which what the jaws are for answers from the words alone: the lowest stop
      // is just where a drum on a post is gripped, so every wording of it has the answer a crane for drums on posts
      // needs, and no further.
      id: 'stops-to-red',
      kind: 'hidden',
      text: 'If you swing the crane round toward the red drum a stop at a time, at which stop do the jaws first hang over it?',
      options: ['The first', 'The second', 'The third', 'The fourth'],
      answer: 1,
      witness: 'Two clicks on the crank on the column, one at a time, as the room\'s solution starts (two actions): the crane starts a stop of 30 degrees round from the grey drum, the first click leaves the jaws hanging between the grey and red drums, 60 cm off red, and the second brings them over it. The posts stand three stops apart.',
      check: {
        witness: [{ click: 'jib', times: 1 }, { click: 'jib', times: 1 }],
        read: ({ sim }) => stopOverRed({ desc: sim.desc }),
      },
    },
    {
      id: 'open-jaws-in-nook',
      kind: 'hidden',
      text: 'If you bring the jaws out over the gap between the two low rails and let them down, where do they stop?',
      options: [
        'On top of the two rails',
        'Down between the rails, clear of both',
        'Down outside the rails, one jaw either side',
        'Well above the rails, as far down as they go',
      ],
      answer: 0,
      witness: 'The crane swung five stops round to the rails, the trolley run out and the crosspiece let down (three actions): the open jaws come down onto the rails 20 cm above their bottom stop and stay there (their lips\' ends rest on the rails\' outer edges by a few millimetres, but steadily, for two minutes and whichever way round the crane is brought). Closed two stops (loose round the slim drum) they go down between the rails; closed one stop, round a wide drum, they land on the rails as well, so only the slim red drum can be stood on the post there.',
      check: {
        witness: [{ click: 'jib', times: 5 }, { click: 'trolley', times: 1 }, { click: 'crosspiece', times: -1 }],
        read: ({ sim }) => {
          // The rails' tops stand at 0.61 m, their inner faces 0.29 m either side of the post; a jaw let all the way down
          // has its foot at 0.41 m.
          if (jawsFoot({ sim }) > 0.9) return 3;
          if (jawsFoot({ sim }) > 0.57) return 0;
          const post = sim.position('trolley');
          // How far out across the arm (the room's z, the arm pointing west) each jaw's outer face stands.
          const across = JAWS.map((jaw) => {
            const { min, max } = sim.bounds(jaw);
            return Math.max(Math.abs(min[2] - post[2]), Math.abs(max[2] - post[2]));
          });
          return across.every((distance) => distance < 0.29) ? 1 : 2;
        },
      },
    },
    {
      id: 'lift-red',
      kind: 'intervention',
      text: 'If you lift the red drum off its post with the crane, what is left showing on that post?',
      options: GHOST,
      answer: [2, 0, 1],
      witness: 'The crane swung two stops to the red drum, the jaws let down, closed three stops onto it and raised (four actions, the solution\'s start): on the post it leaves stands the orange ghost of the drum the outlines ask for there, the shortest (blue) in v0, the tallest (the red drum\'s own, hidden round it until then) in v1, the second-tallest (grey) in v2.',
      check: { witness: LIFT['red drum'], read: ({ sim }) => ghostOption({ sim, drum: 'red drum' }) },
    },
    {
      id: 'lift-grey',
      kind: 'intervention',
      text: 'If you lift the grey drum off its post with the crane, what is left showing on that post?',
      options: GHOST,
      answer: [1, 2, 0],
      witness: 'The crane swung a stop to the grey drum, the jaws let down, closed a stop onto it and raised (four actions, the first try with a wide drum): on its post stands the orange ghost of the second-tallest drum, grey\'s own (hidden round it until then), in v0, of the shortest (blue) in v1, of the tallest (red) in v2.',
      check: { witness: LIFT['grey drum'], read: ({ sim }) => ghostOption({ sim, drum: 'grey drum' }) },
    },
  ],
});
