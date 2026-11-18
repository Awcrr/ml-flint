//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Bank on a carriage's quiz: a gate lets a ball run down a table's left rail, a carriage carries a turnable board (the
// bank) along it, and a padded divider down the middle blocks every line from the lane to a gap in the right rail. The
// crux is that the end rail the divider stops short of is a mirror too; lifting the gate locks the aim until a reset.
// The versions stand the divider out from the near end (v0, v2) or the far end (v1) and move the gap, so whether the
// shallowest shot gets round the divider, and where the steepest but one goes after the near end rail, follow it.

import { DT, Sim } from '../../src/core/sim.ts';
import type { RoomDesc } from '../../src/core/types.ts';
import { atStart, defineQuiz, play, tryPlay, visiblyMoved } from '../quiz.ts';

/** Where the ball was at each step of a shot. */
type Sample = { x: number; y: number; z: number };

/**
 * A shot watched step by step, as a play's frames follow it: a fresh room, the board clicked so many steps round, the
 * gate lifted, and the ball followed until the room comes to rest (at most 30 s on). A check's witness is played through
 * to rest before its read, which keeps only where things end, not the ball's path.
 */
function shot({ desc, clicks }: { desc: RoomDesc; clicks: number }): { sim: Sim; samples: Sample[] } {
  const sim = atStart({ sim: new Sim(desc) });
  if (clicks) play({ sim, steps: [{ click: 'bank', times: clicks }] });
  if (!sim.click(sim.handle('gate').id, 1, 1).ok) throw new Error('the gate refused its click');
  const liftedAt = sim.time;
  const samples: Sample[] = [];
  while (sim.time - liftedAt < 30) {
    sim.step();
    const [x, y, z] = sim.position('ball');
    samples.push({ x, y, z });
    if (sim.time - liftedAt > 4 && sim.atRest()) break;
  }
  return { sim, samples };
}

/** The table as the room lays it out, across it (the room's x, from left to right as the player faces it): the ball's
 * lane, where it starts; the long divider's two faces; the ball's radius. */
function layout({ sim }: { sim: Sim }) {
  const ball = sim.bounds('ball'), divider = sim.bounds('baffle');
  return {
    lane: (ball.min[0] + ball.max[0]) / 2,
    radius: (ball.max[0] - ball.min[0]) / 2,
    dividerNear: divider.min[0],
    dividerFar: divider.max[0],
  };
}

// What a shot from the first stop does, after the board is clicked so many steps round: whether the ball gets past the
// long divider to the far half of the table, round its far end (away from the player) or its near end, runs into its
// side and stays this side of it, or never reaches it.
const PAST = ['Yes, round its far end', 'Yes, round its near end', 'No, it runs into its side', 'No, it never reaches it'];
function pastOption({ desc, clicks }: { desc: RoomDesc; clicks: number }): number {
  const { samples } = shot({ desc, clicks });
  const start = atStart({ sim: new Sim(desc) });
  const { radius, dividerNear, dividerFar } = layout({ sim: start });
  const divider = start.bounds('baffle');
  // Wholly beyond the divider's far face: past it, by the end it went round (the room's -z is down the table, away
  // from the player), or through or over it if it was alongside the divider then, which no option is.
  const beyond = samples.find((sample) => sample.x > dividerFar + radius + 0.03);
  if (beyond) {
    if (beyond.z < divider.min[2]) return 0;
    return beyond.z > divider.max[2] ? 1 : -1;
  }
  const touched = samples.some((sample) => sample.x >= dividerNear - radius - 0.03 && sample.z > divider.min[2] && sample.z < divider.max[2]);
  return touched ? 2 : 3;
}

/** Where the ball turned back along the table (the room's z), by 5 cm or more: each furthest point it reached going one
 * way before it went the other, and which way it was going (+1 towards the player, -1 away). */
function turnsAlong({ samples }: { samples: Sample[] }): { index: number; heading: number }[] {
  const TURN = 0.05;
  const points: { index: number; heading: number }[] = [];
  let heading = 0, furthest = 0;
  for (let index = 1; index < samples.length; index++) {
    const z = samples[index].z;
    if (heading === 0) {
      if (Math.abs(z - samples[0].z) >= TURN) { heading = Math.sign(z - samples[0].z); furthest = index; }
      continue;
    }
    if ((z - samples[furthest].z) * heading > 0) furthest = index;
    else if ((samples[furthest].z - z) * heading >= TURN) {
      points.push({ index: furthest, heading });
      heading = -heading;
      furthest = index;
    }
  }
  return points;
}

// Where a shot from the first stop goes once the board has sent it on: the end rail it bounces off first (the near one,
// by the player, or the far one), and then whether it runs into the long divider's side or gets round an end of it.
const ROUTE = [
  'It bounces off the near end rail, then runs into the divider\'s side',
  'It bounces off the near end rail, then goes round the divider\'s end',
  'It bounces off the far end rail, then runs into the divider\'s side',
  'It bounces off the far end rail, then goes round the divider\'s end',
];
function routeOption({ desc, clicks }: { desc: RoomDesc; clicks: number }): number {
  const { samples } = shot({ desc, clicks });
  const start = atStart({ sim: new Sim(desc) });
  const { radius, dividerNear, dividerFar } = layout({ sim: start });
  const divider = start.bounds('baffle'), table = start.bounds('table');
  const middle = (table.min[2] + table.max[2]) / 2;
  const alongside = (sample: Sample) => sample.x >= dividerNear - radius - 0.03 && sample.z > divider.min[2] && sample.z < divider.max[2];
  const beyond = (sample: Sample) => sample.x > dividerFar + radius + 0.03;
  // An end rail turns it back on its own half of the table: the near one where it was coming towards the player, the
  // far one where it was going away. (The board, on the near half, turns it the other way: from going away to coming.)
  const bounce = turnsAlong({ samples }).find(({ index, heading }) => (heading > 0 ? samples[index].z > middle : samples[index].z < middle));
  if (!bounce || samples.slice(0, bounce.index).some((sample) => alongside(sample) || beyond(sample))) return -1;
  const after = samples.slice(bounce.index).find((sample) => alongside(sample) || beyond(sample));
  if (!after) return -1;
  return (bounce.heading > 0 ? 0 : 2) + (beyond(after) ? 1 : 0);
}

// What the ball does at the long divider, run straight into it: comes to rest against it (padded, it takes the ball's
// whole run across), bounces back at full speed or slower, or goes over it.
const DIVIDER = ['It comes to rest against it', 'It bounces back as fast as it came', 'It bounces back, but more slowly', 'It rolls up and over it'];
function dividerOption({ desc }: { desc: RoomDesc }): number {
  // Three steps round, the board stands at 45 degrees and sends the ball straight across the table into the divider.
  const { sim, samples } = shot({ desc, clicks: 3 });
  const { radius, dividerNear, dividerFar } = layout({ sim: atStart({ sim: new Sim(desc) }) });
  if (sim.position('ball')[0] > dividerFar + radius) return 3;
  const contact = samples.findIndex((sample) => sample.x >= dividerNear - radius - 0.01);
  if (contact < 6) return -1;
  // How fast the ball came across into it, and the fastest it went back away from it in the next 1.5 s.
  const speedIn = (samples[contact].x - samples[contact - 6].x) / (6 * DT);
  const after = samples.slice(contact, contact + 90);
  const backBy = samples[contact].x - Math.min(...after.map((sample) => sample.x));
  if (backBy < 0.1) return 0;
  const speedOut = Math.max(...after.slice(6).map((sample, index) => (after[index].x - sample.x) / (6 * DT)));
  return speedOut >= 0.75 * speedIn ? 1 : 2;
}

// Which of the three parts a click works still moves once the gate is lifted: all of them (the gate holds nothing),
// only the gate (the aim is held), only the aim (the gate is held up), or none. A lock on everything, which genre
// expects, is wrong here, and so is a free aim.
const STILL_MOVES = ['All three', 'Only the gate', 'Only the carriage and the board', 'None of them'];

/** The hue (degrees), saturation and lightness (0 to 1) of a colour like '#c96f5a'. */
function hslOf({ color }: { color: string }): { hue: number; saturation: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / (1 - Math.abs(2 * lightness - 1)), lightness };
}

export default defineQuiz({
  room: 'cushion-shot',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Send the ball through the gap in the right rail into the tray',
        'Send the ball round the divider to rest on its far side',
        'Send the ball back up the chute to rest behind the gate',
        'Send the ball to rest in the far right corner of the table',
      ],
      answer: 0,
      witness: 'The solve: the carriage clicked to its stop and the board to its angle, then the gate lifted; the ball comes off an end rail through the gap in the right rail and lies in the tray behind it. The goal is "Send the ball through the gap in the right rail into the basin."',
    },
    {
      // The ball's, not the divider's: a red divider on a green table is what genre expects, a cue ball white.
      id: 'ball-colour',
      kind: 'perception',
      text: 'What colour is the ball?',
      options: ['White', 'Grey', 'Red', 'Blue'],
      answer: 1,
      witness: 'The first view, in every version: a steel-grey ball (#7d878e) in the light grey chute behind the gate, at the table\'s near left corner, darker than the chute it lies in.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const color = sim.desc.bodies.find((body) => body.id === 'ball')!.parts[0].color;
          if (typeof color !== 'string') return -1;
          const { hue, saturation, lightness } = hslOf({ color });
          if (lightness > 0.85) return 0;
          if (saturation < 0.25) return lightness >= 0.2 ? 1 : -1;
          if (hue < 20 || hue >= 340) return 2;
          return hue >= 190 && hue < 250 ? 3 : -1;
        },
      },
    },
    {
      id: 'gate-holds',
      kind: 'wiring',
      text: 'After you lift the gate, which of these will a click move: the gate, the carriage, the board on it?',
      // Not when the hold ends, which genre's "locked until a reset" answered: which parts it holds, all of them as
      // genre has it being wrong.
      options: STILL_MOVES,
      answer: 1,
      witness: 'Lift the gate and wait for the ball to stop, click the board, click the carriage, then lower the gate (four actions): neither the board nor the carriage moves, and the gate goes down. The gate\'s frame lifts a rail along the carriage\'s track that pushes a pawl into the board\'s notched plate and the fence beside the track, and the pawl stays in, the gate up or down, until the room is reset.',
      check: {
        witness: [{ click: 'gate', times: 1 }, { wait: 40 }, { click: 'bank', times: 1 }, { click: 'carriage', times: 1 }],
        read: ({ sim, motion }) => {
          // A free click turns the board 15 degrees, a held one a quarter of a degree; it moves the carriage a stop,
          // 0.4 m, and lowers the gate 16 cm.
          const boardTurns = motion.get('bank')!.degrees >= 7.5;
          const carriageMoves = visiblyMoved({ motion, body: 'carriage' });
          if (boardTurns !== carriageMoves) return -1;
          const lowered = tryPlay({ sim, steps: [{ click: 'gate', times: -1 }] });
          const gateMoves = visiblyMoved({ motion: lowered.motion, body: 'gate' });
          if (boardTurns) return gateMoves ? 0 : 2;
          return gateMoves ? 1 : 3;
        },
      },
    },
    {
      id: 'gate-as-found',
      kind: 'intervention',
      text: 'If you lift the gate before touching anything else, what does the ball do at the board on the carriage?',
      options: [
        'It rolls past without touching it',
        'It glances off it, out across the table',
        'It stops dead against it',
        'It knocks it round on its pin and rolls on',
      ],
      answer: 0,
      witness: 'Lift the gate (one action): the ball runs down the lane past the board, which lies along the lane about 2 cm clear of the ball\'s line, off the far end and back up the lane, and comes to rest by the left rail.',
      check: {
        witness: [{ click: 'gate', times: 1 }],
        read: ({ sim, motion }) => {
          if (visiblyMoved({ motion, body: 'bank' })) return 3;
          const { samples } = shot({ desc: sim.desc, clicks: 0 });
          const { lane } = layout({ sim: atStart({ sim: new Sim(sim.desc) }) });
          if (Math.max(...samples.map((sample) => Math.abs(sample.x - lane))) > 0.15) return 1;
          // Past the board's far end (the room's -z is down the lane, away from the player).
          const boardFarEnd = sim.bounds('bank').min[2];
          return Math.min(...samples.map((sample) => sample.z)) < boardFarEnd - 0.1 ? 0 : 2;
        },
      },
    },
    {
      id: 'one-click-shot',
      kind: 'intervention',
      text: 'If you click the board on the carriage once, then lift the gate, does the ball get past the long divider?',
      options: PAST,
      answer: [0, 2, 0],
      witness: 'Click the board once (15 degrees), then lift the gate (two actions, the obvious first aim). The ball glances off at 30 degrees down the table. In v0 and v2 the divider stands out from the near end, so the ball passes its far end into the right half, strikes the far end rail and comes back to the right rail; in v1 it runs into the divider\'s side and slides along it, never getting by.',
      check: {
        witness: [{ click: 'bank', times: 1 }, { click: 'gate', times: 1 }],
        read: ({ sim }) => pastOption({ desc: sim.desc, clicks: 1 }),
      },
    },
    {
      id: 'five-click-shot',
      kind: 'intervention',
      text: 'If you click the board on the carriage five times, then lift the gate, where does the ball go?',
      // Not the one-click question's options: which end rail and what then, so that neither the one-click answer nor
      // expecting the divider to win picks one out.
      options: ROUTE,
      answer: [0, 1, 0],
      witness: 'Click the board five times (75 degrees, one Shift-click), then lift the gate (two actions). The ball glances back towards the player and bounces off the near end rail in every version. In v1 the divider stands out from the far end, so the ball goes on past its near end to the right rail (just beyond the gap); in v0 and v2 the divider runs to the near end rail and the ball runs into its side, then slides along it.',
      check: {
        witness: [{ click: 'bank', times: 5 }, { click: 'gate', times: 1 }],
        read: ({ sim }) => routeOption({ desc: sim.desc, clicks: 5 }),
      },
    },
    {
      id: 'divider-stops',
      kind: 'hidden',
      text: 'What does the ball do when it runs straight into the long divider down the middle of the table?',
      options: DIVIDER,
      answer: 0,
      witness: 'Click the board three times (45 degrees), then lift the gate (two actions): the ball crosses the table straight into the divider, which is padded, and stays against it, creeping a little along it; the rails and the board, springy, return it at full speed.',
      check: {
        witness: [{ click: 'bank', times: 3 }, { click: 'gate', times: 1 }],
        read: ({ sim }) => dividerOption({ desc: sim.desc }),
      },
    },
  ],
});
