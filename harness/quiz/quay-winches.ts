//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Quay winches' quiz: a crate of iron castings in a loading pit, and three hand winches over it: a blue crane on a timber
// post and a teal arm on an iron post, both swung away from the pit as first found, and a fixed beam whose winch stands
// in an orange box on the back wall with a gear lever. Each drum is held to its shaft by a brass shear pin, which carries
// the load times its own drum's radius, and the lever's low gear does not change that. The versions change the load and
// which winch carries which drum, so which winch's pin holds under the crate, and what a first click does, follow them.

import { add, rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, turned, visiblyMoved } from '../quiz.ts';

/** Where a hook goes to hang in the crate's eye: the eye's seat, as the room builds it. */
const eyeOf = ({ desc }: { desc: RoomDesc }): Vec3 => desc.seats.find((seat) => seat.name === 'eye')!.at;

/** The moves that hang a winch's hook in the crate's eye, its crane first swung over the pit where it has one. */
const hookInEye = ({ desc, hook, swing }: { desc: RoomDesc; hook: string; swing?: string }): SolutionStep[] => [
  ...(swing ? [{ click: swing, times: 1 }] : []),
  { take: hook },
  { put: hook, at: eyeOf({ desc }) },
];

/**
 * The crate over a witness, played on a fresh room as first found, its clicks stop by stop and watched step by step, as
 * a play's frames follow it (a check's witness is played through to rest before its read, and a crate that rose and
 * dropped back when its pin sheared rests where one that never rose does): how high it rose at most (metres), whether a
 * winch's pin sheared, and whether a click was refused.
 */
function hoistWatched({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }): { highest: number; sheared: boolean; refused: boolean } {
  const sim = atStart({ sim: new Sim(desc) });
  const floorY = sim.position('crate')[1];
  let highest = 0, refused = false;
  const watch = (seconds: number) => {
    const until = sim.time + seconds;
    while (sim.time < until) { sim.step(); highest = Math.max(highest, sim.position('crate')[1] - floorY); }
  };
  for (const step of steps) {
    if (!('click' in step)) { play({ sim, steps: [step] }); continue; }
    const handleId = sim.handle(step.click).id;
    for (let stop = 0; stop < Math.abs(step.times); stop++) {
      if (sim.click(handleId, Math.sign(step.times) as 1 | -1, 1).ok) watch(4);
      else refused = true;
    }
  }
  watch(4);
  return { highest, sheared: desc.pins.some((pin) => sim.broken(pin.id)), refused };
}

// What five clicks of a winch with its hook in the crate's eye do, asked in the same words of each of the three winches,
// so that no question's options mark its winch as the one that works. Each winch is worked by its crank (the view draws
// the same crank on the blue and teal hand wheels as on the orange box), so that no winch reads as the plain, weak one.
const HOIST = [
  'The crate rises, and the winch\'s pin holds',
  'The winch\'s pin shears, and the crate stays down',
  'The crate rises, then the winch\'s pin shears',
  'Nothing moves: the winch will not turn',
];
/** Which of HOIST's options a witness shows: the crate risen 3 cm or more at most, and every pin whole or one sheared;
 * none where the room refused a click. */
function hoistOption({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }): number {
  const { highest, sheared, refused } = hoistWatched({ desc, steps });
  if (refused) return -1;
  const rose = highest >= SEEN.metres;
  if (sheared) return rose ? 2 : 1;
  return rose ? 0 : 3;
}

/** A winch's hook hung in the crate's eye (its crane swung in first, or the lever pulled first), then its crank clicked
 * five stops, one Shift-click: four actions at most. */
const hoistCheck = ({ hook, crank, swing, lever }: { hook: string; crank: string; swing?: string; lever?: string }) => {
  const witness = ({ sim }: { sim: Sim }): SolutionStep[] => [
    ...(lever ? [{ click: lever, times: 1 }] : []),
    ...hookInEye({ desc: sim.desc, hook, swing }),
    { click: crank, times: 5 },
  ];
  return {
    witness,
    read: ({ sim }: { sim: Sim }) => hoistOption({ desc: sim.desc, steps: witness({ sim: atStart({ sim: new Sim(sim.desc) }) }) }),
  };
};

/** How far a point lies to the right of the player's eye, as the player first faces the room. */
function rightOf({ sim, at }: { sim: Sim; at: Vec3 }): number {
  const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
  const forwardLength = Math.hypot(look[0] - eyeX, look[2] - eyeZ);
  const [forwardX, forwardZ] = [(look[0] - eyeX) / forwardLength, (look[2] - eyeZ) / forwardLength];
  return -forwardZ * (at[0] - eyeX) + forwardX * (at[2] - eyeZ);
}

/** The goods door in the warehouse wall: the quay's one tall box short of the wall's width, where it stands. */
function doorAt({ sim }: { sim: Sim }): Vec3 {
  const quay = sim.desc.bodies.find((body) => body.id === 'quay')!;
  const door = quay.parts.find((candidate) => candidate.shape.kind === 'box' && candidate.shape.size[1] > 2 && candidate.shape.size[0] < 3)!;
  return add(sim.position('quay'), rotate(sim.rotation('quay'), door.at));
}

export default defineQuiz({
  room: 'quay-winches',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option names the shelf, and three of them a height by it, so that neither the shelf alone nor a height
      // over a set-down picks the right one out; all keep the same ending.
      options: [
        'Hoist the crate till it is level with the shelf, shearing no pin',
        'Hoist the crate up and set it on the shelf, shearing no pin',
        'Hoist the crate till its rim is level with the shelf, shearing no pin',
        'Hoist the crate past the shelf to its frame\'s top, shearing no pin',
      ],
      answer: 0,
      witness: 'The first view shows the crate\'s orange outline in its guide beside the timber shelf, its floor level with the shelf\'s top; the solve: balloons fall when the crate comes into it with every pin whole. The goal is "Hoist the crate into its outline level with the loading shelf without shearing a winch\'s pin."',
      // The goal's outline: the crate's floor in it level with the shelf board's top, beside the board and not over it.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines[0];
          const crateFloor = sim.bounds('crate').min[1] - sim.position('crate')[1];
          const shelf = sim.desc.bodies.find((body) => body.id === 'shelf')!;
          const board = shelf.parts[0];
          if (outline.body !== 'crate' || board.shape.kind !== 'box') return -1;
          const boardTop = board.at[1] + board.shape.size[1] / 2, boardInner = board.at[0] - board.shape.size[0] / 2;
          const level = Math.abs(outline.at[1] + crateFloor - boardTop) < 0.02;
          return level && outline.at[0] < boardInner ? 0 : -1;
        },
      },
    },
    {
      id: 'door-side',
      kind: 'perception',
      text: 'As you first face the room, where is the large door in the back wall?',
      options: ['To the right of the crate', 'To the left of the crate', 'Straight behind the crate'],
      answer: 0,
      witness: 'The first view, in every version: a tall brown goods door in the brick wall behind the teal arm\'s iron post, right of the crate and its frame.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const across = rightOf({ sim, at: doorAt({ sim }) }) - rightOf({ sim, at: sim.position('crate') });
          if (Math.abs(across) < 0.5) return 2;
          return across > 0 ? 0 : 1;
        },
      },
    },
    {
      id: 'box-crank-drum',
      kind: 'wiring',
      text: 'If you click the crank low on the orange winch box once, how does the drum above it turn?',
      options: [
        'The same way as the crank, but less far',
        'The same way as the crank, and as far',
        'The same way as the crank, but further',
        'The other way from the crank',
        'It does not turn at all',
      ],
      answer: 1,
      witness: 'One click of the crank below the drum (one action): with the gear lever upright, as first found, the crank drives the drum\'s shaft one to one, so the crank and the drum, its red spoke plain on its pale end, both turn an eighth of a turn the same way. With the lever pulled back (low gear) the drum would turn a third as far.',
      check: {
        witness: [{ click: 'beam crank', times: 1 }],
        read: ({ sim }) => {
          const crank = turned({ sim, body: 'beam crank', axis: [0, 0, -1] });
          const drum = turned({ sim, body: 'beam drum', axis: [0, 0, -1] });
          if (Math.abs(crank) < SEEN.degrees) return -1;
          if (Math.abs(drum) < SEEN.degrees) return 4;
          if (Math.sign(drum) !== Math.sign(crank)) return 3;
          const share = drum / crank;
          if (share < 0.8) return 0;
          return share <= 1.25 ? 1 : 2;
        },
      },
    },
    {
      id: 'blue-wheel-click',
      kind: 'intervention',
      text: 'If you click the blue crank on the timber post once, what happens?',
      options: [
        'Its drum turns with it and winds in some cable',
        'Its drum stops short and the pin in it shears',
        'Its drum turns with it and lifts the hook off the cleat',
        'It will not turn while the hook is on the cleat',
      ],
      answer: [0, 0, 1],
      witness: 'One click of the crank on the blue crane\'s hand wheel (one action). Its cable hangs 6 cm slack from the hook on the cleat: the small drum in v0 and v1 winds in 2.7 cm of it, and the drum turns with the wheel; the large drum in v2 takes up the slack within the click, the cable jams against the cleat, and the crank\'s push shears the pin, the drum stopping short of the wheel.',
      check: {
        witness: [{ click: 'low crane crank', times: 1 }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (refused.length) return 3;
          if (sim.broken('low crane pin')) return 1;
          if (visiblyMoved({ motion, body: 'low crane hook' })) return 2;
          return motion.get('low crane drum')!.degrees >= SEEN.degrees ? 0 : 3;
        },
      },
    },
    {
      id: 'blue-crane-hoist',
      kind: 'intervention',
      text: 'If you swing the blue jib over the pit, hang its hook in the crate\'s eye and click its crank five times, what happens?',
      options: HOIST,
      answer: [0, 0, 1],
      witness: 'Click the grip under the blue jib (it swings half a turn round to over the pit), hang its hook in the crate\'s eye, and Shift-click the crank on its hand wheel (four actions). The small drum it carries in v0 and v1 puts 9.5 or 5.4 N·m on its 12 N·m pin and the crate rises 14 cm; the large drum in v2 puts 27 N·m on it, and the pin shears at the first stop, the crate still on the floor.',
      check: hoistCheck({ hook: 'low crane hook', crank: 'low crane crank', swing: 'low crane jib' }),
    },
    {
      id: 'teal-arm-hoist',
      kind: 'intervention',
      text: 'If you swing the teal arm over the pit, hang its hook in the crate\'s eye and click its crank five times, what happens?',
      options: HOIST,
      answer: [1, 1, 0],
      witness: 'Click the grip under the teal arm (it swings half a turn round to over the pit), hang its hook in the crate\'s eye, and Shift-click the crank on its hand wheel (four actions). The middle drum in v0 (16 N·m under four castings) and the large in v1 (15 N·m under two) shear the pin at the first stop, the crate still on the floor; the small drum in v2 (9.5 N·m) holds, and the crate rises 14 cm.',
      check: hoistCheck({ hook: 'davit hook', crank: 'davit crank', swing: 'davit arm' }),
    },
    {
      id: 'low-gear-hoist',
      kind: 'hidden',
      text: 'If you click the lever on top of the orange winch box, hang the orange hook in the crate\'s eye and click the box\'s crank five times, what happens?',
      options: HOIST,
      answer: [1, 0, 1],
      witness: 'Click the gear lever back to low gear, hang the orange hook (on the frame behind the crate) in the crate\'s eye, and Shift-click the crank (four actions). Low gear turns the drum a third as far and the pin carries the same: the large drum in v0 and the middle drum under four castings in v2 (27 and 16 N·m) shear it at the first stop, the crate still on the floor; in v1 the middle drum under two castings (9.2 N·m) holds and the crate rises 8 cm. The trap.',
      check: hoistCheck({ hook: 'beam hook', crank: 'beam crank', lever: 'gear lever' }),
    },
  ],
});
