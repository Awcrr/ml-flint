//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Splitters and shutter's quiz: a lamp's beam through two glass plates on turntables, a dark plate between them, a
// mirror on a fourth, and three targets in front of, beside and behind the further glass plate, the front and side ones
// lit at the start. The crux is that a glass plate sends half of what reaches it straight on whichever way it faces, so
// the further plate lights the side target at every stop, and the dark plate, before it, puts out the front one too.
// The versions move the mirror and the front and back targets, so which way each glass plate must turn follows them.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

/** The plates' cranks, as the room names their handles (and the plates' bodies). */
const NEAR_PLATE = 'root splitter', FAR_PLATE = 'junction splitter', MIRROR = 'mirror', DARK_PLATE = 'shutter';

/**
 * The three targets by where they stand from the glass plate further from the lamp, as the first view shows them:
 * nearer you than it (in front), as far from you as it and to its right (beside it), and further (behind). Depth and
 * side are along and across the first view's line of sight. The front target stands a metre or more nearer than the
 * plate, the back one a metre or more further, and the side one within 10 cm of its depth and 1.2 m to its right, so
 * the margins here (half a metre, 30 cm) are wide.
 */
function targetsByPlace({ sim }: { sim: Sim }): { front: string; beside: string; behind: string } {
  const [startX, startZ] = sim.desc.spawn.at;
  const [lookX, lookZ] = [sim.desc.spawn.look[0] - startX, sim.desc.spawn.look[2] - startZ];
  const lookLength = Math.hypot(lookX, lookZ);
  const depthOf = (body: string): number => {
    const at = sim.position(body);
    return ((at[0] - startX) * lookX + (at[2] - startZ) * lookZ) / lookLength;
  };
  // To the right of the line of sight, seen from above with y up, is (-lookZ, lookX).
  const sideOf = (body: string): number => {
    const at = sim.position(body);
    return ((at[0] - startX) * -lookZ + (at[2] - startZ) * lookX) / lookLength;
  };
  const plateDepth = depthOf(FAR_PLATE), plateSide = sideOf(FAR_PLATE);
  const targets = sim.desc.receivers.map((receiver) => receiver.body);
  const front = targets.filter((target) => depthOf(target) < plateDepth - 0.5);
  const behind = targets.filter((target) => depthOf(target) > plateDepth + 0.5);
  const beside = targets.filter((target) => Math.abs(depthOf(target) - plateDepth) < 0.3 && sideOf(target) > plateSide + 0.5);
  if (targets.length !== 3 || front.length !== 1 || behind.length !== 1 || beside.length !== 1) {
    throw new Error(`targets not one in front of, one beside and one behind the further plate: ${targets.join(', ')}`);
  }
  return { front: front[0], beside: beside[0], behind: behind[0] };
}

/** Which targets are lit now, by where they stand from the further plate. */
function litTargets({ sim }: { sim: Sim }): { front: boolean; beside: boolean; behind: boolean } {
  const { front, beside, behind } = targetsByPlace({ sim });
  return { front: sim.lit(front), beside: sim.lit(beside), behind: sim.lit(behind) };
}

/** Which way a left click (+1) turns a plate, seen from above: -1 where it turns it anticlockwise (so a clockwise turn
 * is clicks of -1), +1 where it turns it clockwise; read from the room, a click on a fresh one. Seen from above, an
 * anticlockwise turn is a positive one about the room's y axis. */
function clockwiseClick({ sim, plate }: { sim: Sim; plate: string }): 1 | -1 {
  const trial = atStart({ sim: new Sim(sim.desc) });
  const before = turned({ sim: trial, body: plate, axis: [0, 1, 0] });
  play({ sim: trial, steps: [{ click: plate, times: 1 }] });
  const after = turned({ sim: trial, body: plate, axis: [0, 1, 0] });
  const change = ((after - before + 540) % 360) - 180;
  if (Math.abs(Math.abs(change) - 22.5) > 3) throw new Error(`a click turned ${plate} ${change.toFixed(1)} degrees`);
  return change > 0 ? -1 : 1;
}

/** A turn of a plate, seen from above, as single clicks of its crank: so many actions, a player's click a stop. */
const clicksOf = ({ sim, plate, clockwise, clicks }: { sim: Sim; plate: string; clockwise: boolean; clicks: number }): SolutionStep[] => {
  const times = (clockwise ? 1 : -1) * clockwiseClick({ sim, plate });
  return Array.from({ length: clicks }, () => ({ click: plate, times }));
};

// Turns of a plate, seen from above, in clicks of 22.5 degrees: what the question on which turn lights the back target
// offers.
const TURNS = [
  { text: 'Two clicks clockwise', clicks: 2, clockwise: true },
  { text: 'Two clicks anticlockwise', clicks: 2, clockwise: false },
  { text: 'Three clicks clockwise', clicks: 3, clockwise: true },
  { text: 'Three clicks anticlockwise', clicks: 3, clockwise: false },
];

/** Which of TURNS, each played on a fresh room, does what `shows` looks for: its index where exactly one does, else -1. */
function turnThat({ sim, plate, shows }: { sim: Sim; plate: string; shows: ({ sim }: { sim: Sim }) => boolean }): number {
  const doing = TURNS.flatMap((turn, index) => {
    const trial = atStart({ sim: new Sim(sim.desc) });
    play({ sim: trial, steps: clicksOf({ sim, plate, clockwise: turn.clockwise, clicks: turn.clicks }) });
    return shows({ sim: trial }) ? [index] : [];
  });
  return doing.length === 1 ? doing[0] : -1;
}

/** Whether a point a beam reaches (a beam's points are where it starts and what it meets) is on a body: within its
 * bounds, 2 cm to spare across the floor, at the height of what stands there. */
function onBody({ sim, body, point }: { sim: Sim; body: string; point: readonly number[] }): boolean {
  const { min, max } = sim.bounds(body);
  return point[0] >= min[0] - 0.02 && point[0] <= max[0] + 0.02 && point[2] >= min[2] - 0.02 && point[2] <= max[2] + 0.02
    && point[1] >= min[1] && point[1] <= max[1];
}

/** Whether light reaches the mirror: a beam ends or turns on it. */
const lightOnMirror = ({ sim }: { sim: Sim }): boolean =>
  sim.beams.some((path) => path.slice(1).some((point) => onBody({ sim, body: MIRROR, point })));

/** The fewest clicks of the glass plate nearer the lamp, turned one way round, after which light reaches the mirror: a
 * fresh room clicked a stop at a time, seven at most (at eight a two-faced plate faces as it started); null if none. */
function clicksToMirror({ sim, clockwise }: { sim: Sim; clockwise: boolean }): number | null {
  const trial = atStart({ sim: new Sim(sim.desc) });
  const [click] = clicksOf({ sim, plate: NEAR_PLATE, clockwise, clicks: 1 });
  for (let clicks = 1; clicks < 8; clicks++) {
    play({ sim: trial, steps: [click] });
    if (lightOnMirror({ sim: trial })) return clicks;
  }
  return null;
}

/** Whether light goes from one body on towards another: a beam turns on the one and runs on within 10 cm of the other's
 * axis, met or not (a glass plate edge-on to a beam lets it by untouched). */
function lightFromTo({ sim, from, to }: { sim: Sim; from: string; to: string }): boolean {
  const axis = sim.position(to);
  const offAxis = ({ start, end }: { start: readonly number[]; end: readonly number[] }): number => {
    const [runX, runZ] = [end[0] - start[0], end[2] - start[2]];
    const share = Math.min(1, Math.max(0, ((axis[0] - start[0]) * runX + (axis[2] - start[2]) * runZ) / (runX * runX + runZ * runZ || 1)));
    return Math.hypot(start[0] + share * runX - axis[0], start[2] + share * runZ - axis[2]);
  };
  return sim.beams.some((path) => path.slice(1, -1).some((point, index) =>
    onBody({ sim, body: from, point }) && offAxis({ start: point, end: path[index + 2] }) < 0.1));
}

/** The room's answer, found in the room a plate at a time, as its solution makes it: the plate nearer the lamp turned
 * until light reaches the mirror, the mirror until it sends that into the further plate, the dark plate two clicks
 * across the straight beam, then the further plate until the goal holds. Four steps, a crank each. */
function solveSteps({ sim }: { sim: Sim }): SolutionStep[] {
  const trial = atStart({ sim: new Sim(sim.desc) });
  /** Clicks from the start, as one click of so many stops, the shorter way round (a plate faces 8 ways in 16 stops). */
  const shorter = ({ clicks }: { clicks: number }): number => ((clicks + 3) % 8) - 3;
  const sweep = ({ plate, until }: { plate: string; until: () => boolean }): SolutionStep => {
    for (let clicks = 1; clicks < 8; clicks++) {
      play({ sim: trial, steps: [{ click: plate, times: 1 }] });
      if (until()) return { click: plate, times: shorter({ clicks }) };
    }
    throw new Error(`no stop of ${plate} does it`);
  };
  const toMirror = sweep({ plate: NEAR_PLATE, until: () => lightOnMirror({ sim: trial }) });
  const intoFurther = sweep({ plate: MIRROR, until: () => lightFromTo({ sim: trial, from: MIRROR, to: FAR_PLATE }) });
  const shut: SolutionStep = { click: DARK_PLATE, times: 2 };
  play({ sim: trial, steps: [shut] });
  const shareOut = sweep({ plate: FAR_PLATE, until: () => goalHolds({ sim: trial }) });
  return [toMirror, intoFurther, shut, shareOut];
}

/** The hue (degrees) of a colour like '#3f8fc4'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'splitters-and-shutter',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do? Its targets stand in front of, beside and behind the glass plate further from the lamp.',
      // Named by where they stand from the further plate, not as nearest, middle and farthest, which made the right
      // option the one symmetric pattern (the two ends lit, the middle dark). Every option lights the target behind,
      // which another question asks how to light.
      options: [
        'Light the targets in front and behind, leaving the one beside dark',
        'Light the targets beside and behind, leaving the one in front dark',
        'Light the target behind alone, leaving the other two dark',
        'Light all three targets at once, leaving none of them dark',
      ],
      answer: 0,
      witness: 'The solve: the plate nearer the lamp turned to throw its turned half onto the mirror, the mirror to send it into the further plate, which shares it between the targets in front of and behind it, and the dark plate swung across the straight beam (four steps): the target beside the plate goes dark and the room opens. The first view hints it too: the target beside the plate glows red, the one in front in the goal\'s colour. The goal is "Light the near target and the far target, and leave the middle target dark, all at once."',
      check: {
        witness: solveSteps,
        read: ({ sim }) => {
          const { front, beside, behind } = litTargets({ sim });
          if (front && behind && !beside) return goalHolds({ sim }) ? 0 : -1;
          if (beside && behind && !front) return 1;
          if (behind && !front && !beside) return 2;
          return front && beside && behind ? 3 : -1;
        },
      },
    },
    {
      id: 'platter-colour',
      kind: 'perception',
      text: 'What colour are the round platters that the plates turn on?',
      options: ['Blue', 'Orange', 'Red', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: each of the four plates stands on a blue platter (the harbour palette\'s worked colour, #3f8fc4) with a darker blue crank on top, on a pale grey pedestal.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const platter = sim.desc.bodies.find((body) => body.id === NEAR_PLATE)!;
          const given = platter.parts[0].color;
          const color = given === undefined && platter.role === 'worked' ? paletteById(sim.desc.palette).worked : null;
          if (!color) return -1;
          const hue = hueOf({ color });
          if (hue < 0) return -1;
          if (hue >= 190 && hue <= 250) return 0;
          if (hue >= 20 && hue <= 45) return 1;
          if (hue >= 345 || hue < 15) return 2;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'dark-plate-one-click',
      kind: 'hidden',
      // One click, not two: at two clicks both targets go dark, as a dark plate taken to stand across the lamp's beam
      // before the further plate would have it. It stands just behind the beam, where one click does not reach.
      text: 'If you turn the dark plate one click, which of the targets in front of and beside the glass plate further from the lamp stay lit?',
      options: ['Both of them', 'Only the one in front', 'Only the one beside it', 'Neither of them'],
      answer: 0,
      witness: 'One click of the dark plate (one action, the first try on it): lying along the lamp\'s beam 13 cm behind it, it swings 22.5 degrees and its end stops short of the beam, so the targets in front of and beside the further glass plate both stay lit; a second click the same way swings it across the beam and puts both out (the trap). Either way round, in every version: the read tries the other way on a fresh room.',
      check: {
        witness: [{ click: DARK_PLATE, times: 1 }],
        read: ({ sim }) => {
          const litNow = ({ sim: room }: { sim: Sim }): number => {
            const { front, beside, behind } = litTargets({ sim: room });
            if (behind) return -1;
            if (front) return beside ? 0 : 1;
            return beside ? 2 : 3;
          };
          const otherWay = atStart({ sim: new Sim(sim.desc) });
          play({ sim: otherWay, steps: [{ click: DARK_PLATE, times: -1 }] });
          const thisWay = litNow({ sim });
          return thisWay === litNow({ sim: otherWay }) ? thisWay : -1;
        },
      },
    },
    {
      id: 'turn-to-mirror',
      kind: 'wiring',
      // Which way only: with the number of clicks in the options, two clicks (the commonest guess at a turn that swings a
      // beam a right angle) would be right in two versions of three.
      text: 'Seen from above, which way round does the glass plate nearer the lamp take fewer clicks to send light to the mirror?',
      options: ['Clockwise takes fewer', 'Anticlockwise takes fewer', 'Both take as many'],
      answer: [0, 1, 0],
      witness: 'Turn the plate nearer the lamp a click at a time (two or three actions, the solution\'s first move) and watch the beam it turns aside sweep round: it reaches the mirror after two clicks clockwise in v0 (the mirror in front of it, on the left), two anticlockwise in v1 (the mirror behind it) and three clockwise in v2 (the mirror in front of the further plate, on the right); the other way round takes six or five. In v0 the mirror as first found lies almost along that beam, which meets it and goes on nearly straight to the front wall; a click of the mirror then swings it plainly.',
      check: {
        witness: ({ sim }) => {
          const [clockwise, anticlockwise] = [true, false].map((way) => clicksToMirror({ sim, clockwise: way }));
          if (clockwise === null || anticlockwise === null || clockwise === anticlockwise) return [{ click: NEAR_PLATE, times: 1 }];
          return clockwise < anticlockwise
            ? clicksOf({ sim, plate: NEAR_PLATE, clockwise: true, clicks: clockwise })
            : clicksOf({ sim, plate: NEAR_PLATE, clockwise: false, clicks: anticlockwise });
        },
        read: ({ sim }) => {
          if (!lightOnMirror({ sim })) return -1;
          const [clockwise, anticlockwise] = [true, false].map((way) => clicksToMirror({ sim, clockwise: way }));
          if (clockwise === null || anticlockwise === null) return -1;
          if (clockwise === anticlockwise) return 2;
          return clockwise < anticlockwise ? 0 : 1;
        },
      },
    },
    {
      id: 'turn-to-farthest',
      kind: 'wiring',
      text: 'Seen from above, which turn of the glass plate further from the lamp lights the target behind it?',
      options: TURNS.map((turn) => turn.text),
      answer: [3, 1, 2],
      witness: 'Turn the further plate a click at a time (two or three actions): the half of the lamp\'s beam it turns aside leaves the target in front of it and sweeps round, and lands on the target behind it after three clicks anticlockwise in v0, two anticlockwise in v1 and three clockwise in v2, where that target stands behind it on the left; the target beside it stays lit all the while. The other three turns leave it dark.',
      check: {
        witness: ({ sim }) => {
          const index = turnThat({ sim, plate: FAR_PLATE, shows: ({ sim: trial }) => litTargets({ sim: trial }).behind });
          if (index < 0) return [{ click: FAR_PLATE, times: 1 }];
          return clicksOf({ sim, plate: FAR_PLATE, clockwise: TURNS[index].clockwise, clicks: TURNS[index].clicks });
        },
        read: ({ sim }) => (litTargets({ sim }).behind
          ? turnThat({ sim, plate: FAR_PLATE, shows: ({ sim: trial }) => litTargets({ sim: trial }).behind }) : -1),
      },
    },
    {
      id: 'far-plate-to-mirror',
      kind: 'wiring',
      // Not which target stays lit at every stop of this plate, which follows from what any glass plate does (it
      // passes light straight on, however it faces) and from the target behind needing a turn.
      text: 'Seen from above, which way can one click of the glass plate further from the lamp send light onto the mirror?',
      options: ['Clockwise only', 'Anticlockwise only', 'Either way', 'Neither way'],
      answer: [0, 3, 1],
      witness: 'A click of the further plate each way (three actions: a click, a click back, a click the other way): the half of the lamp\'s beam it turns aside leaves the target in front of it and lands on the mirror after a click clockwise in v0 (the mirror in front of the nearer plate, on the left) and after a click anticlockwise in v2 (the mirror in front of the further plate, on the right). In v1 (the mirror behind the nearer plate) it reaches it neither way, running to the front wall one way and back along the lamp\'s line the other.',
      check: {
        witness: ({ sim }) => {
          const [clockwise] = clicksOf({ sim, plate: FAR_PLATE, clockwise: true, clicks: 1 });
          const [anticlockwise] = clicksOf({ sim, plate: FAR_PLATE, clockwise: false, clicks: 1 });
          return [clockwise, anticlockwise, anticlockwise];
        },
        read: ({ sim }) => {
          // The room is now a click anticlockwise of the start; a click clockwise, the witness's first, again on a
          // fresh room.
          const anticlockwise = lightOnMirror({ sim });
          const trial = atStart({ sim: new Sim(sim.desc) });
          play({ sim: trial, steps: clicksOf({ sim, plate: FAR_PLATE, clockwise: true, clicks: 1 }) });
          const clockwise = lightOnMirror({ sim: trial });
          if (clockwise && anticlockwise) return 2;
          return clockwise ? 0 : anticlockwise ? 1 : 3;
        },
      },
    },
  ],
});
