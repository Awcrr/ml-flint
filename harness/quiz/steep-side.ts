//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ridge and trolleys' quiz: a red trolley on a steep run and a green one on a gentle run, joined by a cable over the
// peak, where a brass ball must reach a glass case. The crux is that only a slope's share of a weight pulls: the brass
// rides the green trolley down, and a small iron in the red one hauls it back up past a purple catch, which tips the
// green cup into the case if the cup's lever hangs in line with it. The versions change which of the lever's three
// pegs the catch is in line with (v0's is the first, where it starts), so whether the lever meets it follows them.

import { Sim } from '../../src/core/sim.ts';
import type { Vec3 } from '../../src/core/math.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, turned, visiblyMoved } from '../quiz.ts';

/** The three pegs along the green cup's arm, from the cup outwards; the lever starts on the first. */
const PEGS = ['cup peg 1', 'cup peg 2', 'cup peg 3'];

/** The brass ball taken from its stand and set in the green trolley's cup (two actions): it carries that trolley
 * down. */
const BRASS_IN_GREEN: SolutionStep[] = [{ take: 'brass ball' }, { put: 'brass ball', on: 'gentle cup' }];

/** An iron taken from the rack and set in the green trolley's cup (two actions), on one of its floor's strips: a put
 * looked down on at the cup's middle would pass through the slot between them and land on the chassis below. */
const DARK_IN_GREEN: SolutionStep[] = [
  { take: 'iron ball 1' },
  { put: 'iron ball 1', on: 'gentle cup', offset: [0, 0.05] },
];

/** Where a seat on the green cup's arm is, as the room builds it. */
function seatAt({ sim, seat }: { sim: Sim; seat: string }): Vec3 {
  const found = sim.desc.seats.find((candidate) => candidate.name === seat);
  if (!found) throw new Error(`no seat ${seat}`);
  return found.at;
}

/** The lever taken off its peg and hung on another (two actions), as the room's own solution moves it: set down on
 * the green cup as far out along its arm as the peg stands. Nothing where it hangs on the peg already. */
function leverOn({ sim, peg }: { sim: Sim; peg: number }): SolutionStep[] {
  if (sim.seated(PEGS[peg]) === 'cup lever') return [];
  const at = seatAt({ sim, seat: PEGS[peg] });
  const cup = sim.position('gentle cup');
  return [
    { take: 'cup lever' },
    { put: 'cup lever', on: 'gentle cup', offset: [at[0] - cup[0], at[2] - cup[2]] },
  ];
}

/** The peg the purple catch (the dog) stands in line with, as the room lays them out: the one nearest it, front to
 * back. */
function pegInLine({ sim }: { sim: Sim }): number {
  const dogDepth = sim.position('dog')[2];
  const offLine = PEGS.map((peg) => Math.abs(seatAt({ sim, seat: peg })[2] - dogDepth));
  return offLine.indexOf(Math.min(...offLine));
}

/** How far off the catch's line, front to back, a peg must stand for a lever on it to pass the catch by: the catch
 * stands 2.5 cm out from the peg it is in line with, so 7.5 cm or more from the others; this is midway. */
const OFF_LINE = 0.05;

/**
 * The most a body turns about the room's z axis (the axis the purple catch and the green cup both turn about), in
 * degrees, while moves are played on a fresh room as first found, watched at every step as a play's frames follow
 * it: the catch, knocked flat as the lever passes it, stands up again once the lever is by, and the green cup swings
 * back on its bob, so a witness played through to rest cannot tell either from one that never moved.
 */
function mostTurned({ desc, steps, body }: { desc: RoomDesc; steps: SolutionStep[]; body: string }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startAngle = turned({ sim, body, axis: [0, 0, 1] });
  let most = 0;
  // Every step the play takes, settling included, goes through sim.step: watch each.
  const step = sim.step.bind(sim);
  sim.step = () => {
    step();
    most = Math.max(most, Math.abs(turned({ sim, body, axis: [0, 0, 1] }) - startAngle));
  };
  play({ sim, steps });
  return most;
}

/** Knocked flat: the catch folds some 75 degrees as the lever's pin rides over it, and not at all when it misses. */
const KNOCKED = 45;

export default defineQuiz({
  room: 'steep-side',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option the brass ball into a place, so that neither the ball the other questions dwell on nor the case
      // picks one out where two cues meet; three of the places are where the green cup's ride in brass-then-dark ends
      // (tipped out at the top, still in it at the top, still in it at the bottom), so that its talk of tipping does
      // not point to the case alone.
      options: [
        'Get the brass ball into the glass case at the peak',
        'Get the brass ball into the red cup at the peak',
        'Get the brass ball into the green cup at the peak',
        'Get the brass ball into the green cup by the table',
      ],
      answer: 0,
      witness: 'The solve: the green cup, hauled up past the purple catch with the brass in it, tips and pours the brass into the trough under the glass, and the room is solved; the brass brought up to the peak in the green cup untipped (v0\'s answer played in v1 or v2) solves nothing, and nor does the brass ridden down to the table in it, or brought up in the red cup. The goal is "Get the brass ball into the glass case at the peak."',
    },
    {
      id: 'dark-balls',
      kind: 'perception',
      text: 'How many small dark balls lie on the low rack beside the brass ball\'s stand?',
      options: ['One', 'Two', 'Three', 'Four'],
      answer: 1,
      witness: 'The first view, in every version: two small dark iron balls side by side on a low wooden rack, right of the tall stand with the brass ball on it, at the front left.',
      check: {
        witness: [],
        // The options count from one.
        read: ({ sim }) => sim.desc.bodies.filter((body) => body.id.startsWith('iron ball')).length - 1,
      },
    },
    {
      id: 'dark-ball-in-green',
      kind: 'hidden',
      text: 'If you set a small dark ball in the green trolley\'s cup, what happens?',
      options: [
        'It stays in the cup, and the trolley stays put',
        'It stays in the cup, and the trolley rides down',
        'It falls through the cup to the rails below',
        'It tips the cup forward and rolls out over its lip',
      ],
      answer: 2,
      witness: 'Take an iron from the rack and set it in the green cup (two actions): the cup\'s floor is two strips either side of a slot the iron fits through, so it drops straight through within half a second, the cup never tipping, falls past the fork to the rails and rolls off to the floor; the trolley never moves. Only the brass, too big for the slot, rides in that cup.',
      check: {
        witness: DARK_IN_GREEN,
        read: ({ sim, motion }) => {
          const inCup = sim.position('iron ball 1')[1] > sim.position('gentle cup')[1] - 0.3;
          if (inCup) return visiblyMoved({ motion, body: 'gentle trolley' }) ? 1 : 0;
          // Out of the cup: through its floor with the cup left as it stood, or over its lip with the cup tipped (the
          // cup swings back on its bob once empty, so only a watch tells).
          return mostTurned({ desc: sim.desc, steps: DARK_IN_GREEN, body: 'gentle cup' }) < SEEN.degrees ? 2 : 3;
        },
      },
    },
    {
      id: 'brass-then-dark',
      kind: 'intervention',
      text: 'If you put the brass ball in the green trolley\'s cup, then a small dark ball in the red trolley\'s cup, what does the green cup do?',
      options: [
        'It comes back up and tips the brass ball out',
        'It comes back up, the brass ball still in it',
        'It stays down, the brass ball still in it',
        'It stays down and tips the brass ball out',
      ],
      answer: [0, 1, 1],
      witness: 'The room\'s own solution in v0 (four actions): the brass carries the green trolley 60 cm down its run and the red one up; an iron in the red cup, now near the peak, outpulls the brass on the gentle slope and hauls it back to the top. In v0 the lever, on the first peg, catches on the catch and tips the cup, which pours the brass into the case; in v1 and v2 the lever passes the catch untouched and the brass comes up untipped and stays in the cup at the top.',
      check: {
        witness: [...BRASS_IN_GREEN, { take: 'iron ball 1' }, { put: 'iron ball 1', on: 'steep trolley' }],
        read: ({ sim, motion }) => {
          // Back at the top it started from (it rode 60 cm down and up again), or still at the low end of its run.
          const up = motion.get('gentle trolley')!.metres < 0.1;
          const down = motion.get('gentle trolley')!.metres > 0.4;
          const [brass, cup] = [sim.position('brass ball'), sim.position('gentle cup')];
          const held = Math.hypot(brass[0] - cup[0], brass[1] - cup[1], brass[2] - cup[2]) < 0.15;
          if (up) return held ? 1 : 0;
          if (down) return held ? 2 : 3;
          return -1;
        },
      },
    },
    {
      id: 'catch-as-found',
      kind: 'intervention',
      // The dog named as it looks, a purple bar, not as what it does: "a catch" by the rails reads as a sprung ratchet,
      // knocked flat by a trolley going by and standing up again, which is v0's answer.
      text: 'If you put the brass ball in the green trolley\'s cup, what does the purple bar by its rails do?',
      options: [
        'It is knocked flat, then stands up again',
        'It is knocked flat and stays down',
        'It stays standing: nothing touches it',
        'It stays standing and holds the trolley up',
      ],
      answer: [0, 2, 2],
      witness: 'Put the brass in the green cup (two actions) and watch the catch as the trolley rides down past it, some 7 s: in v0 the pin at the foot of the lever, which hangs on the first peg in line with the catch, knocks it some 75 degrees flat for 2 s, then it stands up again; in v1 and v2 the lever passes 10 or 20 cm to one side and the catch never moves. The trolley rides all the way down in every version.',
      check: {
        witness: BRASS_IN_GREEN,
        read: ({ sim, motion }) => {
          const most = mostTurned({ desc: sim.desc, steps: BRASS_IN_GREEN, body: 'dog' });
          const startAngle = turned({ sim: atStart({ sim: new Sim(sim.desc) }), body: 'dog', axis: [0, 0, 1] });
          const down = Math.abs(turned({ sim, body: 'dog', axis: [0, 0, 1] }) - startAngle) >= KNOCKED;
          if (most >= KNOCKED) return down ? 1 : 0;
          if (most >= SEEN.degrees) return -1;
          return motion.get('gentle trolley')!.metres > 0.4 ? 2 : 3;
        },
      },
    },
    {
      id: 'peg-meets-catch',
      kind: 'hidden',
      // The dog called the purple bar, as catch-as-found calls it.
      text: 'Hung on which peg of the green cup\'s arm does the dark lever meet the purple bar?',
      options: ['The peg nearest the cup', 'The middle peg', 'The peg at the arm\'s outer end'],
      answer: [0, 1, 2],
      witness: 'The lever hung on the peg in line with the catch (the first, where it starts, in v0; the middle in v1; the outer end in v2), then the brass put in the green cup (two to four actions): the lever\'s pin knocks the catch some 75 degrees flat as the trolley rides down. The other pegs stand 7.5 cm or more to one side of the catch\'s line, and a lever on one passes it by, touching nothing, as brass-then-dark and catch-as-found show on the first peg in v1 and v2.',
      check: {
        witness: ({ sim }) => [...leverOn({ sim, peg: pegInLine({ sim }) }), ...BRASS_IN_GREEN],
        read: ({ sim }) => {
          const hung = PEGS.findIndex((peg) => sim.seated(peg) === 'cup lever');
          if (hung < 0) return -1;
          // The knock, watched over the witness's own moves on a fresh room: a ride down shows only where it ends.
          const steps = [...leverOn({ sim: atStart({ sim: new Sim(sim.desc) }), peg: hung }), ...BRASS_IN_GREEN];
          const knocked = mostTurned({ desc: sim.desc, steps, body: 'dog' }) >= KNOCKED;
          // One right answer: every other peg well off the catch's line, front to back (the lever's pin and the catch's
          // blade are 6 and 2 cm long, the pegs 10 cm apart), so that a lever there passes it by.
          const dogDepth = sim.position('dog')[2];
          const othersClear = PEGS.every((peg, index) => index === hung || Math.abs(seatAt({ sim, seat: peg })[2] - dogDepth) >= OFF_LINE);
          return knocked && othersClear ? hung : -1;
        },
      },
    },
  ],
});
