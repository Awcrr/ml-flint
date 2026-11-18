//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Key and lock's quiz: a hall split by a thick partition, four keys of five iron cubes lying on a table in the west
// chamber, and an iron hopper in the partition that drops a key, turned as it was put, onto a lock seen only through a
// window in the east chamber, beside a barred gate. The crux is a shape carried across the partition: the lock's cavity
// is the key that fits turned over, its odd cube down. The versions change which key the lock is cut to and how the
// keys lie on the table, so which key fits, and how that key lies there, follow the version; the hopper's turn, the
// gate's swing and the table laying a key back as it lay are the same in all three.

import { solutionOf } from '../../src/core/builder.ts';
import { eulerOf, quatAngle, quatFromEuler, quatMul, rotate, type Quat, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/key-and-lock.ts';
import { atStart, defineQuiz, goalHolds, play, tryPlay, turned } from '../quiz.ts';

const KEYS = ['end key', 'end key, mirrored', 'inner key', 'inner key, mirrored'];

/** The keys left to right as the player first faces the table: it stands east of it looking west and a little back
 * (the room's -x and -z), so its left is the table's front end, more z. */
const leftToRight = ({ sim }: { sim: Sim }): string[] => [...KEYS].sort((first, second) => sim.position(second)[2] - sim.position(first)[2]);

/** The room as first found, beside the one a check has played on, to see where things started. */
const firstFound = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** The room's own solution in this version: take the key that fits, put it in the hopper turned to fit, click the gate
 * (three actions). Each read below finds in the room what that did, never which version it is. */
const solving = ({ sim }: { sim: Sim }): SolutionStep[] => solutionOf(room, sim.desc.variant);

/** The key that has gone into the lock, the gate open: the one key standing over the lock, or null. */
function keyInLock({ sim }: { sim: Sim }): string | null {
  if (!goalHolds({ sim })) return null;
  const lock = sim.position('lock');
  const there = KEYS.filter((key) => Math.hypot(sim.position(key)[0] - lock[0], sim.position(key)[2] - lock[2]) < 0.3);
  return there.length === 1 ? there[0] : null;
}

/** Which way a key's odd cube stands out of its zigzag of four, in the key's own frame: along the one axis on which the
 * other four cubes share a place, from them toward it. */
function oddCubeOwn({ sim, key }: { sim: Sim; key: string }): Vec3 {
  const middles = sim.desc.bodies.find((body) => body.id === key)!.parts.map((piece) => piece.at!);
  for (const axis of [0, 1, 2]) {
    for (const [odd, middle] of middles.entries()) {
      const rest = middles.filter((_, index) => index !== odd).map((other) => other[axis]);
      if (rest.every((value) => Math.abs(value - rest[0]) < 1e-6) && Math.abs(middle[axis] - rest[0]) > 0.05) {
        const direction: Vec3 = [0, 0, 0];
        direction[axis] = Math.sign(middle[axis] - rest[0]);
        return direction;
      }
    }
  }
  throw new Error(`${key} has no odd cube`);
}

/** Which way a key's odd cube points in the room now. */
const oddCubeNow = ({ sim, key }: { sim: Sim; key: string }): Vec3 => rotate(sim.rotation(key), oddCubeOwn({ sim, key }));

/** The hopper's seat for a key carried at a turn, if it has one: where a put of it so turned goes. */
const hopperSeat = ({ sim, key, turn }: { sim: Sim; key: string; turn: Quat }) =>
  sim.desc.seats.find((seat) => seat.id.startsWith('hopper') && (seat.accepts ?? []).includes(key) && quatAngle(quatFromEuler(seat.rot), turn) < 0.05);

/** A key's turn as it lies on the table, then turned about the upright by so many degrees. */
const lyingTurned = ({ sim, key, degrees }: { sim: Sim; key: string; degrees: number }) => quatMul(quatFromEuler([0, degrees, 0]), sim.rotation(key));

/** Take the key at the table's left end and put it in the hopper as it lay, then turned an eighth of a turn about the
 * upright, both at the point where the hopper sets it (three actions). */
function intoHopper({ sim }: { sim: Sim }): SolutionStep[] {
  const key = leftToRight({ sim })[0];
  const eighth = lyingTurned({ sim, key, degrees: 45 });
  const seat = hopperSeat({ sim, key, turn: eighth });
  if (!seat) throw new Error(`no hopper seat for ${key} an eighth of a turn round`);
  return [
    { take: key },
    { put: key, at: seat.at, rot: eulerOf({ turn: sim.rotation(key) }) },
    { put: key, at: seat.at, rot: eulerOf({ turn: eighth }) },
  ];
}

/** Whether the hopper takes the key at the table's left end, on a fresh room, turned so many degrees about the upright
 * from how it lay: the put goes, and the key drops below the duct's floor (1.25 m). */
function hopperTakes({ sim, degrees }: { sim: Sim; degrees: number }): boolean {
  const fresh = firstFound({ sim });
  const key = leftToRight({ sim: fresh })[0];
  const at = hopperSeat({ sim: fresh, key, turn: lyingTurned({ sim: fresh, key, degrees: 45 }) })!.at;
  const { refused } = tryPlay({ sim: fresh, steps: [{ take: key }, { put: key, at, rot: eulerOf({ turn: lyingTurned({ sim: fresh, key, degrees }) }) }] });
  return refused.length === 0 && fresh.position(key)[1] < 1.0;
}

/** Take the key at the table's left end and put it back on its own pad, where it lay, turned a quarter turn about the
 * upright (two actions). */
function backTurned({ sim }: { sim: Sim }): SolutionStep[] {
  const key = leftToRight({ sim })[0];
  return [{ take: key }, { put: key, at: [...sim.position(key)] as Vec3, rot: eulerOf({ turn: lyingTurned({ sim, key, degrees: 90 }) }) }];
}

/** How far apart two turns are, in degrees. */
const degreesBetween = ({ first, second }: { first: Quat; second: Quat }): number => (quatAngle(first, second) * 180) / Math.PI;

/** The most the gate turns (degrees) over the solution's click, on a fresh room watched step by step for 4 s: a gate that
 * swung open and fell shut rests where it began, which a witness played through to rest cannot tell from one that never
 * moved. */
function gateSwing({ sim }: { sim: Sim }): number {
  const fresh = firstFound({ sim });
  const steps = solving({ sim: fresh });
  tryPlay({ sim: fresh, steps: steps.filter((step) => !('click' in step)) });
  const startAngle = turned({ sim: fresh, body: 'gate leaf', axis: [0, 1, 0] });
  if (!fresh.click(fresh.handle('gate').id, 1, 1).ok) return 0;
  const clickedAt = fresh.time;
  let most = 0;
  while (fresh.time - clickedAt < 4) {
    fresh.step();
    most = Math.max(most, Math.abs(turned({ sim: fresh, body: 'gate leaf', axis: [0, 1, 0] }) - startAngle));
  }
  return most;
}

/** The hue (degrees) and saturation (0 to 1) of a colour like '#b5603f'. */
function hueOf({ color }: { color: string }): { hue: number; saturation: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / most };
}

export default defineQuiz({
  room: 'key-and-lock',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two about the gate and two about dropping keys, so that none stands out, and none saying what the keys are (two
      // mirror pairs, half of the crux). One goal comes before the gate's opening and one after it, so the gate
      // question's premise, that a click opens the gate, leaves opening it the middle of a chain, not its end.
      options: [
        'Open the gate in the far chamber',
        'Drop the key that fits into the lock',
        'Drop every key down the hopper',
        'Carry a key through the gate',
      ],
      answer: 0,
      witness: 'The solve (three actions): the key that fits, put in the hopper turned to fit, drops into the lock and frees the gate, and the room is solved only when a click swings the gate open; the key in the lock alone does not end it, and nothing need be carried through the gate (behind it is only the dark of a blind gateway). The goal is "Open the gate."',
      check: {
        // The solve's take and put, then its click (three actions): the room is not solved with the key in the lock,
        // and is once the gate swings open.
        witness: ({ sim }) => solving({ sim }).filter((step) => !('click' in step)),
        read: ({ sim }) => {
          if (goalHolds({ sim })) return 1;
          const motion = play({ sim, steps: solving({ sim }).filter((step) => 'click' in step) });
          return goalHolds({ sim }) && motion.get('gate leaf')!.degrees >= 60 ? 0 : -1;
        },
      },
    },
    {
      id: 'key-colour',
      kind: 'perception',
      text: 'What colour are the keys lying on the long table?',
      options: ['Rusty red', 'Iron grey', 'Brass yellow', 'Black'],
      answer: 0,
      witness: 'The first view, in every version: four keys of five cubes each, all one rusty red (#b5603f), on felt pads along a wooden table against the wall.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, saturation } = hueOf({ color: sim.desc.bodies.find((body) => body.id === KEYS[0])!.parts[0].color as string });
          if (saturation < 0.2) return 1;
          if (hue < 30 || hue >= 340) return 0;
          return hue >= 35 && hue < 65 ? 2 : -1;
        },
      },
    },
    {
      id: 'gate-click',
      kind: 'wiring',
      text: 'When a click opens the gate, what does the gate do?',
      options: [
        'It swings wide open, toward you',
        'It swings wide open, away from you',
        'It opens a little; more clicks open it further',
        'It swings open, then falls shut again',
      ],
      answer: 0,
      witness: 'The solve (three actions): with the key that fits in the lock and the pin drawn down, one click on the ring swings the gate a quarter turn on its hinges at its right edge, into the chamber toward whoever clicked it, and it stays open.',
      check: {
        witness: solving,
        read: ({ sim, motion }) => {
          const swung = motion.get('gate leaf')!.degrees;
          if (swung >= 60) {
            // It opens into the east chamber, toward the player at the ring: more z than where it stood shut.
            const towardYou = sim.position('gate leaf')[2] > firstFound({ sim }).position('gate leaf')[2] + 0.2;
            return towardYou ? 0 : 1;
          }
          if (swung >= 5) return 2;
          return gateSwing({ sim }) >= 60 ? 3 : -1;
        },
      },
    },
    {
      id: 'hopper-turn',
      kind: 'hidden',
      text: 'Which keys will the hopper\'s mouth take when you put them in?',
      options: [
        'Any key, whichever way it is turned',
        'Any key square to the walls',
        'Any key diagonal to the walls',
        'Only the key that fits the lock',
      ],
      answer: 2,
      witness: 'Take the key at the table\'s left end (a wrong one in every version) and put it in the hopper as it lay, square to the walls (refused: "wrong way round"), then turned an eighth of a turn about the upright (three actions): the hopper sets it square to the diamond hole in its floor and it drops. The keys all lie square, and the hopper\'s mouth is square, but its seats are turned an eighth, as the lock is, and every key has them.',
      check: {
        witness: intoHopper,
        tolerant: true,
        read: ({ sim, refused }) => {
          const key = leftToRight({ sim: firstFound({ sim }) })[0];
          // The square put refused and the diagonal one taken, a wrong key dropped down the shaft.
          if (refused.length === 1 && refused[0] === 1) return sim.position(key)[1] < 1.0 ? 2 : -1;
          // The square put taken (the second, with nothing in hand, then refused): does a diagonal one go too?
          if (refused.length === 1 && refused[0] === 2) return hopperTakes({ sim, degrees: 45 }) ? 0 : 1;
          // Neither taken, of a key that does not fit.
          return refused.length === 2 ? 3 : -1;
        },
      },
    },
    {
      id: 'which-key',
      kind: 'hidden',
      text: 'Which key on the table fits the lock, counting from the left as you first face the table?',
      options: ['The one at the left end', 'The second from the left', 'The third from the left', 'The one at the right end'],
      answer: [1, 2, 2],
      witness: 'The solve (three actions): the key that drops into the lock and frees the gate is the second from the left in v0 (the end key, lying flat) and the third from the left in v1 (the mirrored end key) and v2 (the inner key). The key at the left end, nearest where the player starts, is a wrong one in every version.',
      check: {
        witness: solving,
        read: ({ sim }) => {
          const key = keyInLock({ sim });
          return key === null ? -1 : leftToRight({ sim: firstFound({ sim }) }).indexOf(key);
        },
      },
    },
    {
      id: 'fitting-key-lies',
      kind: 'hidden',
      text: 'How does the key that fits the lock lie on the table, as first found?',
      options: [
        'Flat, its odd cube pointing up',
        'On its side, its odd cube away from the wall',
        'On its side, its odd cube to the left end',
        'On its side, its odd cube to the right end',
      ],
      answer: [0, 1, 2],
      witness: 'The solve (three actions), and where the key that went in lay: in v0 flat, its odd cube up; in v1 on its side, its odd cube toward the room; in v2 on its side, its odd cube toward the table\'s front end, on the left as first seen.',
      check: {
        witness: solving,
        read: ({ sim }) => {
          const key = keyInLock({ sim });
          if (key === null) return -1;
          // The table stands against the west wall: away from it is the room's +x; its left end, as first seen, more z.
          const [x, y, z] = oddCubeNow({ sim: firstFound({ sim }), key });
          if (y > 0.9) return 0;
          if (x > 0.9) return 1;
          if (z > 0.9) return 2;
          return z < -0.9 ? 3 : -1;
        },
      },
    },
    {
      id: 'key-back-turned',
      kind: 'intervention',
      text: 'If you take the key at the table\'s left end, give it a quarter turn and set it back on its pad, how does it lie?',
      // Not which way the odd cube of the key that fits points in the lock: down in every version, as anyone expects a
      // key's tooth to go into a notch, so a blind reader knows it.
      options: [
        'Turned a quarter, as you set it down',
        'As it lay before you took it',
        'The pad will not take it turned',
      ],
      answer: 1,
      witness: 'Take the key at the table\'s left end, turn it a quarter about the upright and put it back on its own pad (two actions, a move a player makes on the first key it tries): the pad takes it however it is carried and lays it exactly as it first lay, in every version. Turned about any other axis it goes back the same.',
      check: {
        witness: backTurned,
        tolerant: true,
        read: ({ sim, refused }) => {
          const start = firstFound({ sim });
          const key = leftToRight({ sim: start })[0];
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === key ? 2 : -1;
          // Back on its pad, within 5 cm of where it lay: as it first lay, or as it was set down, a quarter turn apart.
          const at = sim.position(key), was = start.position(key);
          if (Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]) > 0.05) return -1;
          if (degreesBetween({ first: sim.rotation(key), second: start.rotation(key) }) < 30) return 1;
          return degreesBetween({ first: sim.rotation(key), second: lyingTurned({ sim: start, key, degrees: 90 }) }) < 30 ? 0 : -1;
        },
      },
    },
  ],
});
