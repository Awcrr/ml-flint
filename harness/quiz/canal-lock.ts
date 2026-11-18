//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Canal lock's quiz: a model canal of three glass tanks end to end on a table, a low stretch on the left with a toy
// barge, a lock chamber between two lifting gates, a high stretch on the right with the barge's outline at its end, and
// a copper sluice pipe with a tap beside each gate. The crux: the chamber lifts the barge only while shut at its lower
// end, and the high stretch, fed by nothing, otherwise runs out through it. The versions leave a tap open (none, the
// left-hand one, the right-hand one), so what a first click lets run, and which tap's click lets any run, follow it.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, turned, visiblyMoved } from '../quiz.ts';

/** The three stretches of water, as the player sees them from the front: the tanks the room names them by. */
const STRETCH = { left: 'lower reach', middle: 'chamber', right: 'upper reach' } as const;
type Levels = Record<keyof typeof STRETCH, number>;

/** Each stretch's water level now (metres up from the floor). */
const levelsOf = ({ sim }: { sim: Sim }): Levels =>
  ({ left: sim.waterLevel(STRETCH.left), middle: sim.waterLevel(STRETCH.middle), right: sim.waterLevel(STRETCH.right) });

/** Each stretch's water level in the room as first found. */
const startLevels = ({ desc }: { desc: RoomDesc }): Levels => levelsOf({ sim: atStart({ sim: new Sim(desc) }) });

/** How far the right-hand stretch must fall to be running out, not just filling the chamber: a chamberful from the
 * left-hand level takes 9 cm off it, and running out through the chamber takes it 23 cm down to its bed. */
const RAN_OUT = 0.15;

/** A move from the room as first found, then long enough for whatever water it lets run to run (a lockful takes 7 to
 * 13 s, the high stretch 40 s or so to run out to its bed). */
const thenWait = (steps: SolutionStep[]): SolutionStep[] => [...steps, { wait: 45 }];

/** Whether any stretch's water moved far enough to be seen (SEEN) from one set of levels to another. */
const anyMoved = ({ was, now }: { was: Levels; now: Levels }): boolean =>
  (Object.keys(STRETCH) as (keyof typeof STRETCH)[]).some((stretch) => Math.abs(now[stretch] - was[stretch]) >= SEEN.metres);

/**
 * Whether a tap has been turned a quarter turn in `sim`, the one way it turns from the room as first found: each tap
 * stands at an end of its quarter turn, so a click the other way is refused (tried on a fresh room), and its lever, read
 * about the upright, stands about 90 degrees round from where it stood at the start.
 */
function quarterTurned({ sim, tap }: { sim: Sim; tap: string }): boolean {
  const start = atStart({ sim: new Sim(sim.desc) });
  const swing = Math.abs(turned({ sim, body: tap, axis: [0, 1, 0] }) - turned({ sim: start, body: tap, axis: [0, 1, 0] }));
  return !start.click(start.handle(tap).id, -1, 1).ok && swing >= 60 && swing <= 120;
}

/** Whether a gate's board stands visibly higher (SEEN) in `sim` than in the room as first found, the one way it goes from
 * there: a click the other way is refused on a fresh room, the gate at the bottom of its travel. */
function raisedOneStop({ sim, gate }: { sim: Sim; gate: string }): boolean {
  const start = atStart({ sim: new Sim(sim.desc) });
  const rise = sim.position(gate)[1] - start.position(gate)[1];
  return !start.click(start.handle(gate).id, -1, 1).ok && rise >= SEEN.metres;
}

/** After a tap's click by its own way (times +1) on a fresh room as first found, then 45 s: whether that was its quarter
 * turn (quarterTurned), and whether any stretch's water visibly ran. */
const quarterTurnOf = ({ desc, tap }: { desc: RoomDesc; tap: string }): { quarter: boolean; runs: boolean } => {
  const sim = atStart({ sim: new Sim(desc) });
  const was = levelsOf({ sim });
  play({ sim, steps: thenWait([{ click: tap, times: 1 }]) });
  return { quarter: quarterTurned({ sim, tap }), runs: anyMoved({ was, now: levelsOf({ sim }) }) };
};

/**
 * How high and how low a stretch's water went over the minute after one click of a handle by its own way (times +1), on
 * a fresh room as first found, stepped and watched: a witness played through to rest keeps only where the level ends,
 * not how far it went on the way.
 */
function swingAfter({ desc, handle, stretch }: { desc: RoomDesc; handle: string; stretch: keyof typeof STRETCH }): { peak: number; trough: number } {
  const sim = atStart({ sim: new Sim(desc) });
  let peak = sim.waterLevel(STRETCH[stretch]), trough = peak;
  if (!sim.click(sim.handle(handle).id, 1, 1).ok) throw new Error(`the ${handle} refused its click`);
  const startedAt = sim.time;
  while (sim.time - startedAt < 60) {
    sim.step();
    const level = sim.waterLevel(STRETCH[stretch]);
    peak = Math.max(peak, level);
    trough = Math.min(trough, level);
  }
  return { peak, trough };
}

/** The hue (degrees), saturation and lightness (0 to 1) of a colour like '#ead9b5'. */
const hslOf = ({ color }: { color: string }): { hue: number; saturation: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const saturation = spread / (1 - Math.abs(2 * lightness - 1));
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation, lightness };
};

/** The room's own first push of the barge: the boat hook taken from the table's front, and thrust at the barge's stern
 * from 1.4 m behind it. */
const FIRST_PUSH: SolutionStep[] = [
  { take: 'boat hook' },
  { jab: 'boat hook', stand: [-3.74, -0.3], at: [-2.34, 0.97, -1] },
];

export default defineQuiz({
  room: 'canal-lock',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option takes the barge through the lock to an end of the canal, so knowing that a lock's boat goes on to
      // the far end chooses none of them; and either end with either way up, so no question's words, saying neither
      // which stretch stands higher nor where the barge starts, tell which.
      options: [
        'Raise the barge through the lock to the canal\'s right-hand end',
        'Lower the barge through the lock to the canal\'s right-hand end',
        'Raise the barge through the lock to the canal\'s left-hand end',
        'Lower the barge through the lock to the canal\'s left-hand end',
      ],
      answer: 0,
      witness: 'The solve: the barge locked up from the left-hand (lower) stretch through the chamber and pushed on to its orange outline against the end wall of the right-hand (upper) stretch, afloat at the level a lockage leaves. The goal is "Bring the barge into its outline in the upper reach." The first view shows the right-hand stretch\'s water standing higher than the left-hand one\'s.',
    },
    {
      id: 'barge-colour',
      kind: 'perception',
      text: 'What colour is the toy barge\'s deck?',
      // The deck, not the hull: a toy boat's hull is red as often as not, so that habit would choose it. A pale painted
      // deck, a wooden one, a steel one and a green one are all common.
      options: ['Cream', 'Dark brown', 'Grey', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: the barge in the left-hand stretch, its deck a cream strip (the room\'s #ead9b5) along the top of its coral red hull, a dark board at its stern and a brass ring at its bow.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const barge = sim.desc.bodies.find((body) => body.id === 'barge')!;
          const { hue, saturation, lightness } = hslOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: barge.parts[1].color! }) });
          if (saturation < 0.15) return lightness >= 0.25 && lightness < 0.75 ? 2 : -1;
          if (hue >= 80 && hue < 170) return 3;
          if (hue >= 15 && hue < 60) return lightness >= 0.7 ? 0 : lightness < 0.4 ? 1 : -1;
          return -1;
        },
      },
    },
    {
      id: 'left-tap-click',
      kind: 'wiring',
      text: 'If you turn the tap on the left-hand copper pipe a quarter turn, which stretches\' water moves?',
      // Which stretches, not which way: options that said "falls" would tell which side stands higher. A quarter turn,
      // not a way round: a tap turns only one way from the start, and which way follows the version.
      options: [
        'Only the middle stretch\'s',
        'The left-hand and middle stretches\'',
        'The middle and right-hand stretches\'',
        'None of them: no water moves',
      ],
      answer: [0, 3, 2],
      witness: 'Turn the lower sluice\'s tap a quarter turn, a click by its own way (one action), then 45 s. Checked in the room: from the start a click the other way is refused, the tap at an end of its travel, and its lever ends 90 degrees round about the upright. v0: it opens, and the full chamber drains 24 cm to the left-hand level, the left-hand stretch rising 5 mm (its overflow) and the right-hand one holding. v1: it was open (the chamber already at the left-hand level) and the turn shuts it: no water moves. v2: it opens with the right-hand tap already open, so the chamber falls and the right-hand stretch runs out through it to its bed, 23 cm down.',
      check: {
        witness: thenWait([{ click: 'lower sluice', times: 1 }]),
        read: ({ sim }) => {
          if (!quarterTurned({ sim, tap: 'lower sluice' })) return -1;
          const was = startLevels({ desc: sim.desc }), now = levelsOf({ sim });
          const moved = (stretch: keyof typeof STRETCH) => Math.abs(now[stretch] - was[stretch]) >= SEEN.metres;
          if (!moved('middle')) return moved('left') || moved('right') ? -1 : 3;
          if (moved('left') && moved('right')) return -1;
          if (moved('left')) return 1;
          return moved('right') ? 2 : 0;
        },
      },
    },
    {
      id: 'right-gate-click',
      kind: 'intervention',
      text: 'If you click the right-hand gate to raise it one stop, what happens?',
      // One way up and one way down, so the options do not tell which side stands higher; and a gate held shut by the
      // water, as a real lock's is, so that knowledge does not point to the gate that lifts and moves no water.
      options: [
        'It lifts, and the water on both sides stays put',
        'It will not lift: the water holds it shut',
        'It lifts; the water on its right rises, then holds',
        'It lifts; the water on its right runs out to its bed',
      ],
      answer: [0, 3, 0],
      witness: 'Raise the upper gate one stop, a click by its own way (one action), then 45 s. Checked in the room: its board ends 19 cm higher, and from the start a click the other way is refused, the gate at the bottom of its travel. v0 and v2: the chamber stands full, level with the right-hand stretch, so no water moves. v1: the chamber is low and its lower sluice open, so the right-hand stretch runs in under the gate and on out through the chamber, falling 23 cm to its bare bed in about a minute (4 cm in its first 5 s); the chamber rises only 4 cm, then sinks back.',
      check: {
        witness: thenWait([{ click: 'upper gate', times: 1 }]),
        read: ({ sim, motion }) => {
          if (!visiblyMoved({ motion, body: 'upper gate' })) return 1;
          if (!raisedOneStop({ sim, gate: 'upper gate' })) return -1;
          const was = startLevels({ desc: sim.desc }), now = levelsOf({ sim });
          const rightRose = now.right - was.right;
          if (-rightRose >= RAN_OUT) return 3;
          if (rightRose >= SEEN.metres) return 2;
          return Math.abs(rightRose) < SEEN.metres && Math.abs(now.middle - was.middle) < SEEN.metres ? 0 : -1;
        },
      },
    },
    {
      id: 'open-tap',
      kind: 'hidden',
      text: 'From the room as first found, which copper pipe\'s tap sets water running if you turn it a quarter turn?',
      // What a turn lets run, not which tap stands open: the habit that a room starts with every tap shut chose
      // "neither" for that, right in v0; here it has each turn open a tap and both run, right in no version. Which one
      // runs turns on which side stands higher and where the chamber stands, which no question's words say.
      options: ['Neither of them', 'Only the left-hand one', 'Only the right-hand one', 'Both of them'],
      answer: [1, 2, 1],
      witness: 'Turn the left-hand tap a quarter turn, then on a reset room the right-hand tap (three actions with the reset), each a click by its own way and 45 s. Checked in the room: from the start a click the other way is refused, each tap at an end of its travel, and each lever ends 90 degrees round about the upright. v0: the left one opens and the full chamber drains 24 cm to the left-hand level; the right one opens with the chamber full, level with the right-hand stretch, and no water moves. v1: the left one was open and its turn shuts it, the chamber already at the left-hand level, so no water moves; the right one opens with the left one open, and the right-hand stretch runs out through the chamber to its bed. v2: the left one opens with the right one open, and the chamber and the right-hand stretch run down; the right one was open and its turn shuts it, the chamber level with the right-hand stretch, so no water moves.',
      check: {
        witness: thenWait([{ click: 'lower sluice', times: 1 }]),
        read: ({ sim }) => {
          if (!quarterTurned({ sim, tap: 'lower sluice' })) return -1;
          const leftRuns = anyMoved({ was: startLevels({ desc: sim.desc }), now: levelsOf({ sim }) });
          const { quarter: rightQuarter, runs: rightRuns } = quarterTurnOf({ desc: sim.desc, tap: 'upper sluice' });
          if (!rightQuarter) return -1;
          if (leftRuns && rightRuns) return 3;
          if (leftRuns) return 1;
          return rightRuns ? 2 : 0;
        },
      },
    },
    {
      id: 'left-stretch-level',
      kind: 'hidden',
      text: 'If you click the left-hand gate to raise it one stop, what happens in the left-hand stretch?',
      // Whether water runs under the gate as well as what the level does: knowing that a real lock's gate is raised only
      // with the water level on both sides, or that a gate is held shut, chose a level that stays when the options
      // said only that; here it chooses "no water runs", right only in v1. Water both in and out, and a level that stays
      // with each, so the options tell neither which side stands higher nor single out a level that holds as it runs.
      options: [
        'No water runs under the gate, and its level stays where it was',
        'Water runs in under the gate, and its level stays where it was',
        'Water runs in under the gate, and its level rises, then holds',
        'Water runs out under the gate, and its level falls, then holds',
        'Water runs out under the gate, and its level stays where it was',
      ],
      answer: [1, 0, 1],
      witness: 'Raise the lower gate one stop, a click by its own way (one action), then 45 s. Checked in the room: its board ends 19 cm higher, and from the start a click the other way is refused, the gate at the bottom of its travel; what ran under the gate is read from the middle stretch, which falls by what ran in and rises by what ran out. v0 and v2: the chamber (and in v2 the right-hand stretch too) runs down under the gate into the left-hand stretch, which rises no more than 6 mm, the rest pouring out of the dark hole at its water\'s edge in its end wall onto the drain on the floor. v1: the chamber already stands at the left-hand level, and no water moves.',
      check: {
        witness: thenWait([{ click: 'lower gate', times: 1 }]),
        read: ({ sim }) => {
          if (!raisedOneStop({ sim, gate: 'lower gate' })) return -1;
          const was = startLevels({ desc: sim.desc }), now = levelsOf({ sim });
          const { peak, trough } = swingAfter({ desc: sim.desc, handle: 'lower gate', stretch: 'left' });
          const middleFell = was.middle - now.middle, leftRose = now.left - was.left;
          const flow = middleFell >= SEEN.metres ? 'in' : -middleFell >= SEEN.metres ? 'out' : 'none';
          // A level that stays never went visibly up or down on the way either: a surge that sank back is no option.
          const level = leftRose >= SEEN.metres ? 'rises'
            : -leftRose >= SEEN.metres ? 'falls'
            : peak - was.left < SEEN.metres && was.left - trough < SEEN.metres ? 'stays' : 'swings';
          if (flow === 'none') return level === 'stays' ? 0 : -1;
          if (flow === 'in') return level === 'stays' ? 1 : level === 'rises' ? 2 : -1;
          return level === 'stays' ? 4 : level === 'falls' ? 3 : -1;
        },
      },
    },
    {
      id: 'barge-push',
      kind: 'intervention',
      text: 'If you push the barge along once with the long pole from the table\'s front, what does it do?',
      // Both of the first two have it slowed by the water, so knowing that water drags does not choose between them.
      options: [
        'It moves on, and stops short of the gate ahead',
        'It moves on until it bumps into the gate ahead',
        'It swings round and jams across the channel',
        'It stays put: the pole slips off its stern',
      ],
      answer: 0,
      witness: 'Take the boat hook from the table\'s front and thrust it at the barge\'s stern from 1.4 m behind (two actions): the barge moves 0.7 m along the channel and stops within a second, its bow 23 cm short of the left-hand gate, since it is damped and stops about where the pole leaves it. A push aimed at the stern from 1 to 1.8 m behind leaves it 19 to 48 cm short.',
      check: {
        witness: FIRST_PUSH,
        read: ({ sim, motion }) => {
          const moved = motion.get('barge')!;
          if (moved.degrees >= 20) return 2;
          if (moved.metres < SEEN.metres) return 3;
          // Its bow against the gate ahead, or plainly short of it.
          const gap = sim.bounds('lower gate').min[0] - sim.bounds('barge').max[0];
          if (gap < 0.05) return 1;
          return gap >= 0.1 ? 0 : -1;
        },
      },
    },
  ],
});
