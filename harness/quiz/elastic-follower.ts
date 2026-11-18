//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Elastic follower's quiz: an orange disc on the wall, clicked round, lifts a toothed bar until a stop on its foot
// meets its guide, and a spring pulls a blue spoked wheel round after it; a gear on the wheel's axle and one on the hub
// beside it lift a striped, weighted arm over the top onto its rest. The crux is that the spring passes only so much,
// so the arm must be geared down, but no further than the bar leaves the disc turns for. The versions change the weight
// and how far the bar lets the disc turn (24, 15 or 10 clicks), so how far round the disc goes follows the version.

import { colourIn, paletteById } from '../../src/view/style.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, bin, defineQuiz, turned } from '../quiz.ts';

const DRIVE = 'drive wheel', FOLLOWER = 'follower wheel', RACK = 'rack';
/** The axis the disc, the spoked wheel and the arm turn about: the room's x, out of the wall. */
const OUT_OF_WALL: [number, number, number] = [1, 0, 0];

/** How far the disc stands turned from its start, in degrees, by its hinge: from 0 on, the way it goes, to the end of
 * its rack. */
const driveTurned = ({ sim }: { sim: Sim }): number => (sim.jointPosition(sim.handle(DRIVE).joint) * 180) / Math.PI;

/** The disc clicked on five stops at a time, as a Shift-click works it, so many times. */
const shiftClicks = ({ count }: { count: number }): SolutionStep[] =>
  Array.from({ length: count }, () => ({ click: DRIVE, times: 5 }));

/**
 * Whether a turn of the disc's hinge by so many degrees (signed, right-handed about its axis) goes clockwise as the
 * player sees it from where it starts: clockwise where the axis points away from the eye, anticlockwise where toward.
 */
const clockwiseAsSeen = ({ sim, degrees }: { sim: Sim; degrees: number }): boolean => {
  const hinge = sim.desc.joints.find((joint) => joint.id === sim.handle(DRIVE).joint)!;
  const [eyeX, eyeZ] = sim.desc.spawn.at;
  const towardEye = hinge.axis[0] * (eyeX - hinge.at[0]) + hinge.axis[2] * (eyeZ - hinge.at[2]);
  return degrees * towardEye < 0;
};

/** The most the toothed bar rises over a click of the disc by so many stops (metres), on a fresh room watched step by
 * step for 4 s: a bar that rose and dropped back rests where it began, which a witness played to rest cannot tell from
 * one that never moved. */
function mostRise({ desc, steps }: { desc: RoomDesc; steps: number }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startHeight = sim.position(RACK)[1];
  if (!sim.click(sim.handle(DRIVE).id, 1, steps).ok) return 0;
  const clickedAt = sim.time;
  let most = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    most = Math.max(most, sim.position(RACK)[1] - startHeight);
  }
  return most;
}

/** The hue (degrees) of a colour like '#6fa8d0'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

/** The colour most of a body's parts are drawn in, as the room's palette gives it. */
const bodyColour = ({ sim, body }: { sim: Sim; body: string }): string => {
  const palette = paletteById(sim.desc.palette);
  const found = sim.desc.bodies.find((candidate) => candidate.id === body)!;
  const counts = new Map<string, number>();
  for (const part of found.parts) {
    if (part.color === undefined) continue;
    const colour = colourIn({ palette, colour: part.color });
    counts.set(colour, (counts.get(colour) ?? 0) + 1);
  }
  return [...counts.entries()].sort((first, second) => second[1] - first[1])[0][0];
};

export default defineQuiz({
  room: 'elastic-follower',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Swing the striped arm over the top, to rest on the far side',
        'Swing the striped arm up level, to rest pointing out sideways',
        'Swing the striped arm straight up, to stand balanced there',
        'Swing the striped arm right round, to hang straight down again',
      ],
      answer: 0,
      witness: 'The solve, and the green outline in the first view: the arm lying over the top on the upper bracket, its weight beyond. The goal is "Swing the barrier arm over the top and onto its rest."',
    },
    {
      id: 'wheel-colour',
      kind: 'perception',
      text: 'What colour is the spoked wheel on the wall?',
      options: ['Blue', 'Orange', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: a pale blue spoked wheel in front of the orange disc (the sunroom palette\'s fourth accent, #6fa8d0).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const hue = hueOf({ color: bodyColour({ sim, body: FOLLOWER }) });
          if (hue >= 180 && hue <= 250) return 0;
          if (hue >= 10 && hue < 40) return 1;
          if (hue >= 40 && hue <= 65) return 2;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'disc-turns-wheel',
      kind: 'wiring',
      text: 'If you click the large disc on the wall round one step, what does the spoked wheel in front of it do?',
      options: [
        'It turns the same way, as far as the disc',
        'It turns the same way, but not as far as the disc',
        'It turns the other way from the disc',
        'It stays where it is',
      ],
      answer: 0,
      witness: 'One click of the disc the way it goes (one action): the disc turns 30 degrees and the spring between the pins pulls the bare spoked wheel round after it, 30 degrees the same way, no lag left once it comes to rest.',
      check: {
        witness: [{ click: DRIVE, times: 1 }],
        read: ({ sim }) => {
          const drive = driveTurned({ sim });
          const startAngle = turned({ sim: atStart({ sim: new Sim(sim.desc) }), body: FOLLOWER, axis: OUT_OF_WALL });
          const follower = turned({ sim, body: FOLLOWER, axis: OUT_OF_WALL }) - startAngle;
          if (Math.abs(drive) < 15) return -1;
          if (Math.abs(follower) < SEEN.degrees) return 3;
          if (Math.sign(follower) !== Math.sign(drive)) return 2;
          // Short of the disc by a third of a step or more is not as far; within a quarter of one, as far.
          const lag = Math.abs(drive) - Math.abs(follower);
          if (Math.abs(lag) <= 7.5) return 0;
          return lag >= 10 ? 1 : -1;
        },
      },
    },
    {
      id: 'disc-moves-bar',
      kind: 'intervention',
      text: 'If you click the large disc on the wall round a few steps from its start, what does the toothed bar below it do?',
      options: ['It rises and stays up', 'It sinks and stays down', 'It rises, then drops back down', 'It stays where it is'],
      answer: 0,
      witness: 'One Shift-click of the disc the way it goes (one action, five stops): the pinion on its axle lifts the toothed bar about 10 cm up its guide, the stop on its foot climbing toward the guide, and the bar stays there.',
      check: {
        witness: [{ click: DRIVE, times: 5 }],
        read: ({ sim }) => {
          const rise = sim.position(RACK)[1] - atStart({ sim: new Sim(sim.desc) }).position(RACK)[1];
          if (rise >= SEEN.metres) return 0;
          if (rise <= -SEEN.metres) return 1;
          // Back where it began at rest: whether it rose on the way and dropped back, or never moved.
          const most = mostRise({ desc: sim.desc, steps: 5 });
          if (most >= SEEN.metres) return 2;
          return most < SEEN.metres / 2 ? 3 : -1;
        },
      },
    },
    {
      id: 'how-far-round',
      kind: 'hidden',
      // Worded so that the disc does stop: asked only how far it can be clicked, a crank's habit of turning on without end
      // pointed to the open-ended bin, right only where the bar is longest.
      text: 'How far round does the large disc on the wall turn from its start before it will go no further?',
      options: [
        'Less than half a turn',
        'Between half a turn and one full turn',
        'Between one and one and a half turns',
        'More than one and a half turns',
      ],
      answer: [3, 2, 1],
      witness: 'Shift-click the disc on (four actions, twenty stops of 30 degrees): it goes no further once the stop on the toothed bar\'s foot meets its guide, after 10 stops (300 degrees) in v2 and 15 (450) in v1; in v0 it is still going after 20 (600 degrees), and stops at 24, two full turns.',
      check: {
        witness: shiftClicks({ count: 4 }),
        tolerant: true,
        read: ({ sim }) => bin({ value: driveTurned({ sim }), edges: [180, 360, 540] }),
      },
    },
    {
      id: 'which-way-round',
      kind: 'hidden',
      text: 'Which way round will the large disc on the wall turn from its start, as you face it?',
      options: ['Only clockwise', 'Only anticlockwise', 'Either way'],
      answer: 1,
      witness: 'Click the disc one way and then the other (two actions): it starts with its toothed bar at the bottom of its travel, so clockwise as seen from the room it is refused ("It goes no further that way"), and anticlockwise it turns on, the bar rising on the right of its axle. A left click at the spot that lights, the disc\'s near side, turns it clockwise (the player\'s instructions: a wheel seen face on turns clockwise), so a player likely meets the refusal first.',
      check: {
        witness: [{ click: DRIVE, times: -1 }, { click: DRIVE, times: 1 }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.length === 0) return 2;
          if (refused.length > 1) return -1;
          const turnedBy = driveTurned({ sim });
          if (Math.abs(turnedBy) < SEEN.degrees) return -1;
          return clockwiseAsSeen({ sim, degrees: turnedBy }) ? 0 : 1;
        },
      },
    },
  ],
  fewerFollowVersion: 'The versions change the iron weight on the arm (2.75, 1.44 or 0.62 kg) and how far the toothed bar '
    + 'lets the disc turn (24, 15 or 10 clicks). The bar shows in a short move, the disc clicked on until it stops '
    + '(how-far-round). The weight shows only once a gear is on each axle and the disc is clicked round: four actions to '
    + 'set the two gears and at least one more to click, past the four a witness may cost; with fewer gears on, the arm '
    + 'is never moved at all, in any version.',
});
