//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Rope swing and loft's quiz: a crate of lamp glasses hangs on a swing in a barn, drawn back on a line from a winch on a
// post, its drum held to the crank by a small yellow block that the pole knocks off, so that the drum runs free and the
// crate swings across to a loft, where sprung arms at the lip catch it, under a log that cracks the glasses. The crux is
// that a swing rises on the far side a little less high than it fell: let go from a little higher than the arms, not
// hauled right back. The versions change the loft's height, so only in v0 does a let-go from ten clicks reach the loft.

import { solutionOf } from '../../src/core/builder.ts';
import { trig } from '../../src/core/exact-math.ts';
import { rotate } from '../../src/core/math.ts';
import { strokeEye } from '../../src/core/replay.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/rope-swing-loft.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

type Stroke = Extract<SolutionStep, { jab: string }>;

/** The room's own jab of the pole at the dog (the small yellow block on the winch), from in front of the winch. */
const DOG_JAB = solutionOf(room).find((step): step is Stroke => 'jab' in step)!;
/** The crank's clicks, drawing the crate back up its swing (a positive click winds the line in). */
const clicks = (times: number): SolutionStep[] => (times ? [{ click: 'tag winch', times }] : []);
/** So many clicks, the pole taken and the dog knocked off: two to four actions. */
const letGoFrom = (times: number): SolutionStep[] => [...clicks(times), { take: 'pole' }, DOG_JAB];

/** The drum's hinge and the crank's (the winch's handle), as the room builds them, found by the bodies they turn. */
const hingeOf = ({ sim, body }: { sim: Sim; body: string }): string => sim.desc.joints.find((joint) => joint.kind === 'hinge' && joint.b === body)!.id;
/** How far a hinge has turned since a reading, in degrees, counting whole turns. */
const turnedSince = ({ sim, hinge, from }: { sim: Sim; hinge: string; from: number }): number => ((sim.jointPosition(hinge) - from) * 180) / Math.PI;

/** The swing's pivot, the line through the two hooks under the ridge beam: over the barn's middle, 3 m up. */
const PIVOT = { x: 0, y: 3.0 };
/** Where a point stands on the swing's arc, in degrees from straight down, positive toward the loft. */
const arcAngle = ({ at }: { at: number[] }): number => (Math.atan2(at[0] - PIVOT.x, PIVOT.y - at[1]) * 180) / Math.PI;
/** Where the crate stands on its swing. */
const swingAngle = ({ sim }: { sim: Sim }): number => arcAngle({ at: sim.position('crate') });
/** Where the catch's arms stand on the swing's arc (the front arm's pivot; the back arm's stands at the same angle). */
const armsAngle = ({ sim }: { sim: Sim }): number => arcAngle({ at: sim.position('front arm') });

/** A stroke of the carried tool as a solution's step makes it, from its stand at its point, left to run on. */
function strike({ sim, step }: { sim: Sim; step: Stroke }): void {
  const eye = strokeEye({ sim, stand: step.stand });
  const { from, dir } = sim.tools!.line(eye, trig.atan2(eye[0] - step.at[0], eye[2] - step.at[2]), step.at);
  if (!sim.stroke('push', from, dir, step.long ?? false).ok) throw new Error('the pole refused its stroke');
}

/**
 * How the crate swings once let go from so many clicks, over 20 s: how far toward the loft (degrees on its swing, the
 * most it reaches) and how far it twists out of square with its swing (degrees its front-to-back axis turns from the
 * barn's, the most it reaches). The same moves as letGoFrom, played on a fresh room and watched step by step, since a
 * check's witness is played through to rest and a crate that falls short is then somewhere in a swing to and fro that
 * lasts minutes.
 */
function watchSwing({ desc, times }: { desc: RoomDesc; times: number }): { farthest: number; twisted: number } {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: [...clicks(times), { take: 'pole' }] });
  strike({ sim, step: DOG_JAB });
  const struckAt = sim.time;
  let farthest = -Infinity, twisted = 0;
  while (sim.time - struckAt < 20) {
    sim.step();
    farthest = Math.max(farthest, swingAngle({ sim }));
    const frontToBack = rotate(sim.rotation('crate'), [0, 0, 1]);
    twisted = Math.max(twisted, (Math.acos(Math.min(1, Math.abs(frontToBack[2]))) * 180) / Math.PI);
  }
  return { farthest, twisted };
}
/** How far toward the loft the crate swings once let go from so many clicks (watchSwing). */
const farthestAcross = ({ desc, times }: { desc: RoomDesc; times: number }): number => watchSwing({ desc, times }).farthest;

/** Nearer the arms than this (degrees on the arc) a swing nearly reaches the loft; farther than WELL_SHORT, well short. */
const NEARLY = 8, WELL_SHORT = 12;

// What the crate does once let go from ten clicks. Caught by the arms it hangs in its outline at the loft's edge (the
// goal); a knock on the log cracks its glasses; short of the arms it comes up to the loft and swings back, to and fro in
// the middle for minutes (in v1 it pushes the arms aside for a quarter second between frames, in v2 it turns back 6
// degrees short of them, its far side at their tips, which no frame tells apart); and while the dog holds the drum it
// stays drawn back. The first two both say it swings up to the loft, so that a swing drawn back higher rising higher
// picks neither: whether it stays there is what the version decides.
const LET_GO = [
  'It swings up to the loft and stays there',
  'It swings up to the loft, but swings back again',
  'It swings up into the log, and its glasses crack',
  'It stays where it is, still held on its line',
];
const letGoOption = ({ sim, times }: { sim: Sim; times: number }): number => {
  if (sim.broken('crate')) return 2;
  if (goalHolds({ sim })) return 0;
  // Drawn back it stands 22 degrees or more toward the post; a swing that comes up to the loft turns back no farther
  // than WELL_SHORT short of the arms, and one that never went stays on the post's side.
  const across = farthestAcross({ desc: sim.desc, times });
  if (armsAngle({ sim }) - across <= WELL_SHORT) return 1;
  return across < 0 ? 3 : -1;
};

// How far across the crate swings let go at once, against the arms at the loft's lip: so that a swing that rises about
// as high as it fell (school physics), or the obvious move failing (genre), is not the answer by itself, it splits
// falling short into well short and nearly there. And since let-go-from-ten's ten clicks tell a blind reader that the
// crate starts far below the loft, it splits well short again by whether the crate twists on its ropes as it swings,
// which the two ropes in a V from two hooks (plain in the first view) keep it from, so that a swing let go from low
// falling well short does not pick the answer either. Let go from where it starts, the crate swings to 20.6 degrees
// past straight down, 19 to 36 short of the arms (39.5 to 57 degrees), its front-to-back axis turning 0.02 degrees
// from square; a player, facing the winch for the jab, first sees it on turning to look, 18 to 30 s on, still swinging
// 13 to 9 degrees each way, square: well short either way.
const AT_ONCE = [
  'It swings across, well short of the loft, without twisting',
  'It swings across, well short of the loft, twisting on its ropes',
  'It swings across, and nearly reaches the loft',
  'It swings up to the loft and stays there',
];
/** Twisted farther than this from square (degrees), a crate plainly twists on its ropes. */
const TWISTS = 20;
const atOnceOption = ({ sim }: { sim: Sim }): number => {
  if (sim.broken('crate')) return -1;
  if (goalHolds({ sim })) return 3;
  const { farthest: across, twisted } = watchSwing({ desc: sim.desc, times: 0 });
  const short = armsAngle({ sim }) - across;
  if (short < NEARLY) return 2;
  // Drawn back it stands 22 degrees toward the post; one that never let go, or barely swung, is none of these.
  if (across < 5 || short <= WELL_SHORT) return -1;
  if (twisted < SEEN.degrees) return 0;
  return twisted > TWISTS ? 1 : -1;
};

export default defineQuiz({
  room: 'rope-swing-loft',
  fewerFollowVersion: 'The versions differ only in the loft\'s height (its arms and log with it), and so in the stop of the winch the crate must be let go from: 10, 13 or 16 clicks, so the solve itself is four, five and six actions. Within four (ten clicks, the pole taken, the jab) only v0\'s crate reaches the loft, which is the one question that follows the version; with fewer clicks the crate falls short in all three (from five clicks, 3 to 21 degrees short of the arms, between frames and not told apart once it has swung a few times), the crank, the yellow block, the drum and the line do the same in all three, and whether a swing that falls short touches the arms (v1 from ten clicks folds them 17 degrees, 8 or more for a quarter second, between the frames at 1.5 and 2.5 s) is over between frames.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two that end with the crate held across at the loft, so that the release questions' "stays there" picks out
      // neither, and none that a rope's fixed length rules out (landing on the deck); no other question names the arms.
      options: [
        'Swing the crate up to hang at the loft\'s edge, its glasses whole',
        'Swing the crate up to hang over the hay on the loft, its glasses whole',
        'Bring the crate to hang still under the ridge beam, its glasses whole',
        'Haul the crate up to the top of the winch\'s post, its glasses whole',
      ],
      answer: 0,
      witness: 'The first view shows the crate\'s green outline at the loft\'s lip, tilted along its rope; the solve (the crank clicked to the version\'s stop, 10, 13 or 16, the pole taken, the yellow block knocked off) swings the crate across, its handles ride over the arms at the lip, and it hangs back on them in its outline, the glasses whole. The goal is "Swing the crate of lamp glasses up into its outline at the loft."',
    },
    {
      id: 'loft-side',
      kind: 'perception',
      text: 'Where is the loft, as you first face the barn?',
      options: ['On the right', 'On the left', 'Straight ahead, at the far wall', 'Behind you'],
      answer: 0,
      witness: 'The first view, in every version: the loft\'s deck on its posts at the right of the frame, the hay and the log over it; the winch on its post at the left, the crate drawn back between.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // Where the loft's deck lies from where the player stands, against the way it first faces.
          const { at, look } = sim.desc.spawn;
          const { min, max } = sim.bounds('loft');
          const toLoft = [(min[0] + max[0]) / 2 - at[0], (min[2] + max[2]) / 2 - at[1]];
          const facing = [look[0] - at[0], look[2] - at[1]];
          const facingLength = Math.hypot(facing[0], facing[1]);
          const ahead = (toLoft[0] * facing[0] + toLoft[1] * facing[1]) / facingLength;
          // Facing -z, the right is +x: right is the facing turned a quarter clockwise seen from above.
          const right = (toLoft[0] * -facing[1] + toLoft[1] * facing[0]) / facingLength;
          if (ahead < 0 && Math.abs(right) < -ahead) return 3;
          if (right > 0.4 * Math.abs(ahead)) return 0;
          if (right < -0.4 * Math.abs(ahead)) return 1;
          return 2;
        },
      },
    },
    {
      id: 'crank-after-release',
      kind: 'wiring',
      // What the crank drives: the drum, only through the yellow block. A crank that winds its drum is the usual winch,
      // so the usual answer (the drum turns with it) is wrong here. Its options name neither the line nor the crate, so
      // that they say nothing of what the line does once the block is out (line-on-release).
      text: 'If you knock the small yellow block off the winch with the pole, then click the crank, what happens?',
      options: [
        'The crank turns, and the drum turns with it',
        'The crank turns, but the drum stays still',
        'The crank is locked fast, and will not turn',
      ],
      answer: 1,
      witness: 'Take the pole, jab the block from in front of the winch, then click the crank (three actions, the obvious try once the crate has fallen short): the block falls, the drum runs free and the crate swings off; the click turns the crank a stop, 58 degrees, and the spoked drum behind it does not move, nor the line, nor the crate, which swings on as before (before the block is knocked off, a click turns the drum 58 degrees with the crank and winds in 12 cm of line). The crank turns the drum only while the block is in, and it stays out until the reset.',
      check: {
        witness: [{ take: 'pole' }, DOG_JAB, { click: 'tag winch', times: 1 }],
        read: ({ sim }) => {
          // The click's own work, apart from the release before it: the same moves on a fresh room, read either side of it.
          const fresh = atStart({ sim: new Sim(sim.desc) });
          play({ sim: fresh, steps: [{ take: 'pole' }, DOG_JAB] });
          const crankHinge = hingeOf({ sim: fresh, body: 'crank' }), drumHinge = hingeOf({ sim: fresh, body: 'drum' });
          const [crankFrom, drumFrom] = [fresh.jointPosition(crankHinge), fresh.jointPosition(drumHinge)];
          play({ sim: fresh, steps: [{ click: 'tag winch', times: 1 }] });
          const crankTurn = Math.abs(turnedSince({ sim: fresh, hinge: crankHinge, from: crankFrom }));
          const drumTurn = Math.abs(turnedSince({ sim: fresh, hinge: drumHinge, from: drumFrom }));
          if (crankTurn < SEEN.degrees) return 2;
          if (crankTurn < 30) return -1;
          if (drumTurn < SEEN.degrees) return 1;
          return drumTurn >= 30 ? 0 : -1;
        },
      },
    },
    {
      id: 'line-on-release',
      kind: 'hidden',
      // What the block holds: the drum, which runs out line after the crate, and lets go of neither end of it. Two
      // options let one end go (at the winch, as a block on the winch might; at the crate, as a trip would), so that
      // the block's being on the winch does not pick the answer.
      text: 'If you take the pole and knock the small yellow block off the winch, what becomes of the winch\'s line to the crate?',
      options: [
        'It runs out after the crate, still tied at both ends',
        'It runs right off the drum, and trails from the crate',
        'It slips off the crate, and hangs from the post',
        'It stays taut, and holds the crate where it is',
      ],
      answer: 0,
      witness: 'Take the pole and jab the block from in front of the winch (two actions, the obvious first try with the pole): the block falls, the spoked drum spins two turns and 1.6 m of line runs off it as the crate swings away; the line still runs from the drum up the post, over the top and down to the eye on the crate\'s near side, slack as the crate swings back, as a player sees on turning to look.',
      check: {
        witness: letGoFrom(0),
        read: ({ sim }) => {
          const lineAtStart = atStart({ sim: new Sim(sim.desc) }).cableLength('tag line');
          const ranOut = sim.cableLength('tag line') - lineAtStart;
          // Its first point is at the drum, its last the eye on the crate's near side, as the room ties it.
          const line = sim.desc.cables.find((cable) => cable.id === 'tag line')!;
          const tiedAtBothEnds = line.points[0].body === null && line.drums.length > 0 && line.points[line.points.length - 1].body === 'crate';
          const across = farthestAcross({ desc: sim.desc, times: 0 });
          if (ranOut < SEEN.metres && across < -15) return 3;
          return tiedAtBothEnds && ranOut > 0.3 && across > 5 ? 0 : -1;
        },
      },
    },
    {
      id: 'let-go-at-once',
      kind: 'intervention',
      text: 'If you take the pole and knock the small yellow block off the winch, what does the crate do?',
      options: AT_ONCE,
      answer: 0,
      witness: 'Take the pole and jab the block from in front of the winch (two actions): it drops, the drum runs free and the crate swings across from 22 degrees drawn back to 20.6 degrees past straight down, 19 to 36 degrees short of the arms at the loft\'s lip in every version (39.5 to 57), and swings to and fro in the middle for minutes, still 13 to 9 degrees each way 18 to 30 s on, when a player who jabbed from in front of the winch first turns to look. It swings square in its plane, never twisting (0.02 degrees): it hangs on two ropes in a V from two hooks under the ridge beam, plain in the first view.',
      check: { witness: letGoFrom(0), read: atOnceOption },
    },
    {
      id: 'let-go-from-ten',
      kind: 'intervention',
      text: 'If you click the winch\'s crank ten times, then knock the small yellow block off the winch with the pole, what does the crate do?',
      options: LET_GO,
      answer: [0, 1, 1],
      witness: 'Ten clicks (two Shift-clicks), the pole taken, the block knocked off (four actions): from 54 degrees back the crate swings to 47 to 51 degrees past straight down. In v0, the lowest loft, that is the answer: its handles ride over the arms and it hangs on them in its outline, and the room is solved. In v1 it pushes the arms 17 degrees and falls back, in v2 it turns back 6 degrees short of them, its far side up at their tips, and in both it swings to and fro in the middle, its glasses whole.',
      check: { witness: letGoFrom(10), read: ({ sim }) => letGoOption({ sim, times: 10 }) },
    },
  ],
});
