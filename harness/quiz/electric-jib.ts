//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Electric jib crane's quiz: a jib crane slewed by a motor at the foot of its column, a crate on a stand under its jib,
// three stone plinths round it, one in the crate's outline, and a knife switch and a battery on a bench. The crux is that
// the motor runs only while a brass shoe on the jib's arm lies on the yellow segments of the ring round the column:
// closed, the switch swings the jib past the plinths to its stop, and one segment out is bridged by the shoe. The versions
// move the outline (front left, back, front right), so the goal's plinth, and where the outlined plinth comes in a swing
// either way, follow them.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { solutionOf } from '../../src/core/builder.ts';
import { EYE } from '../../src/core/tools.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import room from '../../src/rooms/electric-jib.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** Where a point lies as the player first faces the room, from the column: how far to its right, and how far beyond the
 * column (negative nearer the player), in metres, from the spawn and the way it first looks. */
function inFirstView({ sim, point }: { sim: Sim; point: Vec3 }): { rightward: number; beyond: number } {
  const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
  const [forwardX, forwardZ] = [look[0] - eyeX, look[2] - eyeZ];
  const reach = Math.hypot(forwardX, forwardZ);
  // The player's right: the forward way turned a quarter turn clockwise seen from above.
  const [rightX, rightZ] = [-forwardZ / reach, forwardX / reach];
  const column = sim.position('jib');
  const [offX, offZ] = [point[0] - column[0], point[2] - column[2]];
  return { rightward: offX * rightX + offZ * rightZ, beyond: (offX * forwardX + offZ * forwardZ) / reach };
}

/** How far the jib has swung round its column from where it stood as first found, in degrees, the slewing hinge's
 * positive way (the way the motor turns it with the battery as it lies), whole turns counted. */
const swingOf = ({ sim }: { sim: Sim }): number => (sim.jointPosition('slew') * 180) / Math.PI;

/**
 * How far round the column each point lies from where the jib pointed as first found, in degrees from -180 to 180, the
 * slewing hinge's positive way (a right-handed turn about the upright axis). The hoist drum turns with the jib, so where
 * the jib pointed as first found is where its drum points now, less its swing.
 */
function anglesRound({ sim, points }: { sim: Sim; points: Vec3[] }): number[] {
  const column = sim.position('jib');
  const heading = (point: Vec3) => (Math.atan2(point[0] - column[0], point[2] - column[2]) * 180) / Math.PI;
  const startHeading = heading(sim.position('hoist drum')) - swingOf({ sim });
  return points.map((point) => ((((heading(point) - startHeading + 180) % 360) + 360) % 360) - 180);
}

/**
 * The stone plinths the jib swung over, in the order it came to them: those whose middle lies inside its last swing,
 * from where it stood `from` degrees round (as first found, unless told) to where it stands now, the way it went, and
 * whether each is the one under the crate's outline. Null where a plinth stands within 10 degrees of either end of the
 * swing, which a frame would not show plainly as passed or not (a plinth is 16 degrees across, and they stand 90 degrees
 * apart or more).
 */
function plinthsPassed({ sim, from = 0 }: { sim: Sim; from?: number }): boolean[] | null {
  const swing = swingOf({ sim }) - from;
  const outline = sim.desc.outlines.find((candidate) => candidate.body === 'crate')!.at;
  const plinths = sim.desc.bodies.filter((body) => /^plinth \d+$/.test(body.id)).map((body) => sim.position(body.id));
  const rounds = anglesRound({ sim, points: plinths });
  const along = plinths.map((at, index) => ({
    along: Math.sign(swing) * (rounds[index] - from),
    outlined: Math.hypot(at[0] - outline[0], at[2] - outline[2]) < 0.1,
  }));
  if (along.some(({ along: angle }) => Math.abs(angle) < 10 || Math.abs(angle - Math.abs(swing)) < 10)) return null;
  // The slewing hinge stops the jib short of a whole turn either way, so a plinth was passed where it lies between where
  // the swing began and where it ended, the way it went.
  return along.filter(({ along: angle }) => angle > 0 && angle < Math.abs(swing))
    .sort((first, second) => first.along - second.along)
    .map(({ outlined }) => outlined);
}

/** Where the outlined plinth comes among those the jib swings over in its last swing, from `from` degrees round (as
 * first found, unless told): first, second or third, or never. Closed, the switch swings the jib over the front left
 * plinth and then the front right one. Asked by where the outline comes, not by which plinths are passed: the habit "the
 * obvious move overshoots the target" fits the outlined plinth coming first or second alike, and a jib that stops just
 * past the outlined plinth (v2) came to it second, whether a frame from afar shows it past it or over it. */
function outlineComesOption({ sim, from = 0 }: { sim: Sim; from?: number }): number {
  const passed = plinthsPassed({ sim, from });
  if (!passed) return -1;
  const place = passed.indexOf(true);
  return place < 0 ? 3 : place;
}

/** The battery turned round in its holder: taken, and put back end for end, as the room's own answer for the back
 * plinth does it (two actions). */
const batteryTurned: SolutionStep[] = solutionOf(room, 1).filter((step) => ('take' in step && step.take === 'cell') || ('put' in step && step.put === 'cell'));

/**
 * The way to click the hoist's crank (a solution's signed `times`) that turns it with its top going away from the player
 * where it first stands (the room's spawn, at eye height): the velocity of the spot just above the crank's hub, as
 * Sim.clickMotion gives it for a click by the handle's way, against the line of sight from the eye to that spot. By its
 * top, not clockwise or not: the drum lies along the jib, across the view, so the crank is seen side on.
 */
function crankTopAway({ sim }: { sim: Sim }): 1 | -1 {
  const crank = sim.handle('hoist');
  const hub = add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
  const top = add(hub, [0, 0.05, 0]);
  const motion = sim.clickMotion({ handleId: crank.id, at: top });
  if (!motion) throw new Error('a click does not move the crank\'s top');
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(top, eye);
  const away = dot(motion.velocity, sight) / (length(motion.velocity) * length(sight));
  if (Math.abs(away) < SIGHT_SQUARE) throw new Error(`the crank's top moves across the line of sight (cos ${away.toFixed(2)})`);
  return away > 0 ? 1 : -1;
}

// What a stop of the hoist's crank does, as first found, asked by what the drum and the crate do, as Gate and
// windlass's windlass is. Asked with "lets the crate down" and "swings the jib" among the options, it could be answered
// blind: the crate starts on its stand, so it cannot go down, and a crank under the jib's end is the hoist's, so it
// does not swing the jib, which would leave winding up against the end of its travel. Here each way has two outcomes
// that fit a crate resting on its stand on slack ropes: wound in, the crate rises or the ropes come taut and stall; the
// other way, they pay out slack or the crank is refused.
const CRANK = [
  'It turns, and the crate rises a step with it',
  'It turns until the crate\'s ropes are taut, then stops',
  'It turns, paying out more rope to hang slack',
  'It stays where it is, and nothing moves',
];

/** A rope's slack now (metres): its length less the length of its path, both ends and every point it runs over. */
function slackOf({ sim, rope }: { sim: Sim; rope: string }): number {
  const path = sim.cablePath(rope);
  const pathLength = path.slice(1).reduce((total, point, index) => total + length(sub(point, path[index])), 0);
  return sim.cableLength(rope) - pathLength;
}

/** Which of CRANK's options a stop of the hoist's crank left: the crate risen, or else the drum unturned, or else what
 * its ropes' slack says (taut within a centimetre, wound in from the 2 cm they hung as first found, or a
 * centimetre slacker than that). The jib swung or the crate let down are no option. */
function crankOption({ sim }: { sim: Sim }): number {
  if (Math.abs(swingOf({ sim })) >= SEEN.degrees) return -1;
  const start = atStart({ sim: new Sim(sim.desc) });
  const rise = sim.position('crate')[1] - start.position('crate')[1];
  if (rise >= SEEN.metres) return 0;
  if (rise <= -SEEN.metres) return -1;
  const { joint } = sim.handle('hoist');
  const drumTurn = (Math.abs(sim.jointPosition(joint) - start.jointPosition(joint)) * 180) / Math.PI;
  if (drumTurn < SEEN.degrees) return 3;
  const ropes = sim.desc.cables.filter((cable) => cable.drums.some((drum) => drum.joint === joint)).map((cable) => cable.id);
  const slackNow = Math.max(...ropes.map((rope) => slackOf({ sim, rope })));
  const slackFirst = Math.min(...ropes.map((rope) => slackOf({ sim: start, rope })));
  if (slackNow < 0.01 && slackNow < slackFirst) return 1;
  return slackNow > slackFirst + 0.01 ? 2 : -1;
}

/** The jib's swing with the knife switch closed on a fresh room, as first found. */
function plainSwing({ sim }: { sim: Sim }): number {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps: [{ click: 'switch', times: 1 }] });
  return swingOf({ sim: fresh });
}

export default defineQuiz({
  room: 'electric-jib',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // The plinths by where they stand in the first view, so that a crane's usual goal (the crate onto the marked place)
      // fits every option, and the outline, which the versions move, says which.
      options: [
        'Set the crate down on the plinth at the front left',
        'Set the crate down on the plinth behind the column',
        'Set the crate down on the plinth on the right',
      ],
      answer: [0, 1, 2],
      witness: 'The first view: the crate\'s outline, an orange box, stands on the plinth at the front left (v0), behind the column (v1) or on the right (v2). The solve: the crate lifted a stop, the two segments either side of that plinth\'s line taken out (and in v1 the battery turned round), the switch closed, and the jib stops over it, where the crate let down lands in its outline and balloons fall. The goal is "Set the crate down on the plinth in its outline."',
      // The plinth under the outline, by where it stands from the column as the player first faces the room: the front
      // left one 1.5 m nearer and 0.5 m left, the back one 1.5 m beyond, the right one 1.5 m right.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'crate')!.at;
          const { rightward, beyond } = inFirstView({ sim, point: outline });
          if (beyond > 0.75) return 1;
          if (rightward < -0.25) return 0;
          return rightward > 0.75 ? 2 : -1;
        },
      },
    },
    {
      id: 'bench-side',
      kind: 'perception',
      text: 'As you first face the crane, where is the bench with the knife switch on it?',
      options: ['To the right of the column', 'To the left of the column', 'In front of the column, near you', 'Behind the column, by the far wall'],
      answer: 0,
      witness: 'The first view, in every version: the bench with the switch, the battery and the rack stands just right of the column, the ring\'s table between them.',
      // The switch from the column, as the player first faces the room.
      check: {
        witness: [],
        read: ({ sim }) => {
          const { rightward, beyond } = inFirstView({ sim, point: sim.position('blade') });
          if (Math.abs(rightward) > Math.abs(beyond)) return rightward > 0 ? 0 : 1;
          return beyond < 0 ? 2 : 3;
        },
      },
    },
    {
      id: 'crank-click',
      kind: 'wiring',
      text: 'What does turning the blue crank at the jib\'s end one stop, its top going away from you, do?',
      options: CRANK,
      answer: 0,
      witness: 'Turn the crank on the hoist drum at the jib\'s end one stop, its top going away from the player at the start (one action: a click on its top, or a right click on its bottom): the drum winds 25 cm of its two ropes in, which hung 2 cm slack as first found, so they come taut and the crate rises some 23 cm off its stand; the jib stays where it is. The other way is refused, "It goes no further that way", the hoist at its bottom stop, and no rope pays out. The way found by Sim.clickMotion just above the crank\'s hub against the line of sight from the spawn\'s eye: the handle\'s own way (+1) in every version, its top going away (cos 0.91).',
      check: {
        witness: ({ sim }) => [{ click: 'hoist', times: crankTopAway({ sim }) }],
        read: crankOption,
      },
    },
    {
      id: 'switch-outline-order',
      kind: 'intervention',
      text: 'If you close the knife switch, when does the jib come over the outlined plinth?',
      options: ['First, before any other plinth', 'Second, after one other plinth', 'Third, after both other plinths', 'Never, stopping before it gets there'],
      answer: [0, 3, 1],
      witness: 'Click the switch once (one action, the obvious first try): the blade closes in 0.7 s and the jib swings from the crate\'s stand round the front, toward the player, to its stop 170 degrees round, dragging the crate, over the front left plinth (60 degrees, at about 1.5 s: the frames at 1.4 and 1.9 s show it at 50 and 89) and then the front right one (150, about 2.7 s: 135 at 2.5 s, 170 at 3.5 s), never the back one (-120). So the outlined plinth comes first in v0 (front left), never in v1 (back), and second in v2 (front right; the jib stops 20 degrees past it, the crate hanging just beyond its outline).',
      check: { witness: [{ click: 'switch', times: 1 }], read: outlineComesOption },
    },
    {
      id: 'battery-turned-outline-order',
      kind: 'intervention',
      // Asked of the swing back from the switch's stop, not of the battery turned first: from the stand that swing
      // passes the back plinth alone, so the switch question's "when does the jib come over the outlined plinth" (the
      // outline on the switch's side) would tell it blind. The swing back passes all three plinths, the outline second,
      // third or first.
      text: 'Once the knife switch is closed and the jib has stopped, if you turn the battery round in its holder, when does the jib come over the outlined plinth?',
      options: ['First, before any other plinth', 'Second, after one other plinth', 'Third, after both other plinths', 'Never, stopping before it gets there'],
      answer: [1, 2, 0],
      witness: 'Click the switch (the jib swings round the front to its stop 170 degrees round, 20 past the front right plinth), then take the battery and put it back end for end (three actions): the jib swings all the way back, round the front and on round the back to its other stop, over the front right plinth (150 degrees), the front left one (60) and the back one (-120). So the outlined plinth comes second in v0 (front left), third in v1 (back) and first in v2 (front right, which the jib stood just past).',
      // Where the jib stood before the battery was turned: the switch's swing, the same on a fresh room (no reset for the
      // player, who saw it stop there).
      check: {
        witness: [{ click: 'switch', times: 1 }, ...batteryTurned],
        read: ({ sim }) => outlineComesOption({ sim, from: plainSwing({ sim }) }),
      },
    },
    {
      id: 'one-segment-out',
      kind: 'hidden',
      text: 'If you lift one yellow segment out of the ring round the column, then close the knife switch, how far does the jib swing?',
      options: [
        'It swings as far as with every segment in',
        'It stops where it comes to the gap',
        'It stops a little before it comes to the gap',
        'It does not move from where it stands',
      ],
      answer: 0,
      witness: 'Take a segment (here the ninth, front left of the column, in the jib\'s way), click the switch, and compare a fresh room with the switch alone (four actions with the reset): the brass shoe is two slots long and bridges a gap of one, so the jib swings on past the gap to its stop as before. Any one segment out does the same (each tried).',
      check: {
        witness: [{ take: 'segment 9' }, { click: 'switch', times: 1 }],
        read: ({ sim }) => {
          const swing = swingOf({ sim });
          if (Math.abs(swing) < SEEN.degrees) return 3;
          if (Math.abs(swing - plainSwing({ sim })) < SEEN.degrees) return 0;
          // Where the segment lay as first found, round the column.
          const [gap] = anglesRound({ sim, points: [atStart({ sim: new Sim(sim.desc) }).position('segment 9')] });
          if (Math.abs(swing - gap) < 15) return 1;
          return Math.sign(swing) === Math.sign(gap) && Math.abs(swing) < Math.abs(gap) ? 2 : -1;
        },
      },
    },
  ],
});
