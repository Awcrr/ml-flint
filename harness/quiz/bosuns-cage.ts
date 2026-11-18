//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cage and loft's quiz: a timber cage at the foot of a lift shaft beside a loft, a weak hand winch riding on the cage,
// its cable up over a pulley at the top, down under a small wheel on the cage's right post and on to a blue hook held
// on a rack on the right rail, which goes into any of three eyes. The crux is that where the hook is made fast decides
// how many strands the cage hangs on, so whether the winch can lift it and how far. The versions change the iron
// ballast (and the loft's height), so whether winding lifts the cage as found, or hooked to its roof, follows them.

import { length, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz } from '../quiz.ts';

type Eye = 'high eye' | 'cage eye' | 'low eye';

/** Where a seat is now: one on the cage (its eye) has gone wherever the cage has. */
function seatNow({ sim, seat }: { sim: Sim; seat: string }): Vec3 {
  const seatDef = sim.desc.seats.find((candidate) => candidate.id === seat)!;
  const host = seatDef.body;
  if (host === null) return seatDef.at;
  const hostBuilt = sim.desc.bodies.find((body) => body.id === host)!.at;
  const hostNow = sim.position(host);
  return [0, 1, 2].map((axis) => seatDef.at[axis] + hostNow[axis] - hostBuilt[axis]) as Vec3;
}

/** The hook taken off its rack and put into an eye, then the winch wound so many clicks (a Shift-click five). */
const hookThenWind = ({ sim, eye, clicks }: { sim: Sim; eye: Eye; clicks: number }): SolutionStep[] => [
  { take: 'hook' },
  { put: 'hook', at: seatNow({ sim, seat: eye }) },
  { click: 'winch', times: clicks },
];

/** How many stops the winch has wound in from fully paid out, where it stands (fractional where it stalled between). */
function woundStops({ sim }: { sim: Sim }): number {
  const joint = sim.handle('winch').joint;
  const stops = sim.desc.joints.find((candidate) => candidate.id === joint)!.stops!;
  return (sim.jointPosition(joint) - stops[0]) / (stops[1] - stops[0]);
}

/** Whether the winch stands short of the stop its clicks sent it to: held back, which the player is told ("Something
 * is holding it back"). */
const heldBack = ({ sim, clicks }: { sim: Sim; clicks: number }): boolean => woundStops({ sim }) < clicks - 0.5;

/** How far the cage has risen from where it was built, resting on the shaft's floor (metres). */
const cageRise = ({ sim }: { sim: Sim }): number => sim.position('cage')[1] - sim.desc.bodies.find((body) => body.id === 'cage')!.at[1];

// What winding does with the hook where it starts, as a frame shows it: the cage up, or left on the floor, and the
// winch turning on its clicks or held back. Never of the loft, which would say what the room wants.
const WOUND = [
  'It rises up the shaft as you wind',
  'It rises a little, then the winch is held back',
  'It stays on the floor, the winch held back',
  'It stays on the floor, the winch turning freely',
];
/** Which of WOUND's options so many clicks left: the cage risen (3 cm or more, and 20 cm or more for "up the shaft"),
 * and the winch at its stop or held back short of it. */
function woundOption({ sim, clicks }: { sim: Sim; clicks: number }): number {
  const rise = cageRise({ sim }), held = heldBack({ sim, clicks });
  if (rise >= SEEN.metres) {
    if (held) return 1;
    return rise >= 0.2 ? 0 : -1;
  }
  return held ? 2 : 3;
}

// What winding does with the hook in the cage's eye. Hooking a cable to a cage and winding is the plain way to hoist
// it, so the cage rising is two options, told apart by where the winch goes, which a frame shows too: up with the cage,
// on its right post, or left at the foot of the shaft.
const CAGE_EYE_WOUND = [
  'It rises up the shaft, the winch going up with it',
  'It rises up the shaft, the winch staying below',
  'It stays on the floor, the winch held back',
  'It stays on the floor, the winch turning freely',
];
/** Which of CAGE_EYE_WOUND's options so many clicks left: the cage risen 20 cm or more with the winch at its stop, and
 * the winch's drum risen with it or not (3 cm), or the cage on the floor and the winch held back or not. */
function cageEyeOption({ sim, clicks }: { sim: Sim; clicks: number }): number {
  const rise = cageRise({ sim }), held = heldBack({ sim, clicks });
  if (rise < SEEN.metres) return held ? 2 : 3;
  if (held || rise < 0.2) return -1;
  const drumRise = sim.position('drum')[1] - sim.desc.bodies.find((body) => body.id === 'drum')!.at[1];
  if (drumRise >= rise - SEEN.metres) return 0;
  return drumRise < SEEN.metres ? 1 : -1;
}

/** How much slack the winch's cable hangs with, its length less the path it runs (metres): the view draws it sagging
 * by as much, and straight within a centimetre. */
function cableSlack({ sim }: { sim: Sim }): number {
  const cable = sim.desc.cables[0].id, path = sim.cablePath(cable);
  const pathLength = path.slice(1).reduce((sum, point, index) => sum + length(sub(point, path[index])), 0);
  return sim.cableLength(cable) - pathLength;
}

/** The crates on the loft: the room's fixed boxes at least 25 cm every way (deck, posts, rails and plates are thinner). */
const crateCount = ({ sim }: { sim: Sim }): number => sim.desc.bodies
  .filter((body) => body.fixed)
  .flatMap((body) => body.parts)
  .filter((part) => part.shape.kind === 'box' && part.shape.size.every((side) => side >= 0.25)).length;

const CLICKS = 10; // two Shift-clicks: past the cage's eye's slack, so the winch either lifts the cage or is held back
const ALL_THE_WAY = 20; // the winch's stops, fully paid out to fully wound

export default defineQuiz({
  room: 'bosuns-cage',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option works the cage up to a height, so that the other questions, all about winding it, pick none of
      // them out; and three of them name the loft, which the crates' question names too, so that it picks none out.
      options: [
        'Bring the cage up level with the loft',
        'Bring the cage up past the loft, to the shaft\'s top',
        'Bring the cage up just clear of the floor',
        'Bring the cage up halfway to the loft',
      ],
      answer: 0,
      witness: 'The first view shows the cage\'s green outline in the shaft, its floor level with the loft\'s; the solve (the hook into the cage\'s eye in v0, the high eye in v1, the low eye in v2, then the winch wound all twenty clicks) brings the cage into it. The goal is "Bring the cage up level with the loft, into its outline."',
    },
    {
      id: 'crate-count',
      kind: 'perception',
      text: 'How many crates stand on the loft?',
      options: ['One', 'Two', 'Three', 'Four'],
      answer: 1,
      witness: 'The first view, in every version: two crates at the back of the loft, a small one and a larger one (from below, in v2, their tops show over the deck\'s edge).',
      check: { witness: [], read: ({ sim }) => crateCount({ sim }) - 1 },
    },
    {
      id: 'wind-as-found',
      kind: 'wiring',
      text: 'If you keep winding the red winch as first found, what does the cage do?',
      options: WOUND,
      answer: [2, 2, 0],
      witness: 'The winch wound all twenty clicks, the hook on its rack (four Shift-clicks, the obvious first try): below the small wheel the rack leaves the cage on one strand, so in v0 (52 kg) and v1 (93 kg) the winch takes in the 1.49 m of slack in nine clicks and is held back ("Something is holding it back"), the cage never leaving the floor; in v2 (30 kg) it lifts the cage 1.82 m, to 0.28 m short of the loft.',
      check: { witness: [{ click: 'winch', times: ALL_THE_WAY }], read: ({ sim }) => woundOption({ sim, clicks: ALL_THE_WAY }) },
    },
    {
      id: 'rack-holds-hook',
      kind: 'hidden',
      text: 'If you keep winding the red winch as first found, what does the blue hook do?',
      options: ['It stays where it was, on its rack', 'It is drawn up and off its rack', 'It slips off its rack and drops down'],
      answer: 0,
      witness: 'The winch wound all twenty clicks, the hook on its rack (four Shift-clicks, the obvious first try): the rack holds the hook fast under its strap, so once the slack is in the cable pulls on the cage, not the hook. The hook stays on its rack in every version, the winch held back over it in v0 and v1, and the cage rising past it in v2.',
      check: {
        witness: [{ click: 'winch', times: ALL_THE_WAY }],
        read: ({ sim }) => {
          const risen = sim.position('hook')[1] - seatNow({ sim, seat: 'rack' })[1];
          if (sim.seated('rack') === 'hook' && Math.abs(risen) < SEEN.metres) return 0;
          if (risen >= SEEN.metres) return 1;
          return risen <= -SEEN.metres ? 2 : -1;
        },
      },
    },
    {
      id: 'cage-eye-wind',
      kind: 'intervention',
      text: 'If you put the blue hook into the eye on top of the cage\'s roof beam, then wind the red winch, what does the cage do?',
      options: CAGE_EYE_WOUND,
      answer: [0, 2, 0],
      witness: 'The hook taken and put into the cage\'s eye, then ten clicks (four actions, v0\'s solution begun): on two strands the winch carries half the load, so in v0 (68% of its pull) and v2 (40%) the cage rises 0.67 m, the winch bolted to its right post going up with it; in v1 (120%) the winch takes in the 0.3 m of slack in two clicks and is held back, the cage on the floor.',
      check: { witness: ({ sim }) => hookThenWind({ sim, eye: 'cage eye', clicks: CLICKS }), read: ({ sim }) => cageEyeOption({ sim, clicks: CLICKS }) },
    },
    {
      id: 'high-eye-cable',
      kind: 'hidden',
      text: 'If you put the blue hook into the eye high on the right rail, what does its cable do?',
      options: [
        'It still hangs as slack as before',
        'It hangs a little less slack than before',
        'It draws taut, the cage still on the floor',
        'It draws taut and lifts the cage a little',
      ],
      answer: 2,
      witness: 'The hook taken and put into the high eye (two actions, v1\'s solution begun): the eye wants 1.58 m of the 1.6 m of cable the paid-out winch leaves beyond the small wheel, so the cable, sagging with 1.49 m of slack on the rack, is drawn straight with 2 cm to spare, the cage still on the floor, in every version. So a click wound in first (0.165 m) leaves it short of that eye: the put is refused ("Its cable does not reach that far").',
      check: {
        witness: ({ sim }) => [{ take: 'hook' }, { put: 'hook', at: seatNow({ sim, seat: 'high eye' }) }],
        read: ({ sim }) => {
          if (sim.seated('high eye') !== 'hook') return -1;
          if (cageRise({ sim }) >= SEEN.metres) return 3;
          const slackNow = cableSlack({ sim });
          if (slackNow < 0.06) return 2;
          return slackNow >= cableSlack({ sim: atStart({ sim: new Sim(sim.desc) }) }) - 0.15 ? 0 : 1;
        },
      },
    },
  ],
});
