//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Collars on posts' quiz: two blue collars ride loose on grey posts, each with an arm of three yellow pans a half and a
// dark iron ball fast on one half; a red fork on a carriage lifts the collar it is clicked under, and the arch over the
// carriage's home holds the carriage at a post while the fork is raised, so the collars must stay up on their own. The
// crux is that a weight in the end pan on the ball's half pinches its collar on the post. The versions change only which
// half each ball is on, which the first view shows; which end pan holds a collar takes five actions to show.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { quatAngle } from '../../src/core/math.ts';
import { SEEN, atStart, defineQuiz, play, tryPlay } from '../quiz.ts';

/** The carriage clicked from home to the left post: a right click on it there, as the room's solution makes it. */
const TO_LEFT_POST: SolutionStep = { click: 'carriage', times: -1 };
/** The fork raised as far as it goes, three stops, one action. */
const FORK_TO_TOP: SolutionStep = { click: 'fork', times: 3 };
/** How far a collar rises on the raised fork, at least, in metres (it rises 41 cm). */
const RAISED = 0.3;
/** Unturned, a collar sits level; it is built so, and leans about a degree on its post as first found. */
const UPRIGHT: [number, number, number, number] = [0, 0, 0, 1];

/** How far the left collar has risen from where it rested as first found, in metres. */
const leftCollarRise = ({ sim }: { sim: Sim }): number =>
  sim.position('left collar')[1] - atStart({ sim: new Sim(sim.desc) }).position('left collar')[1];

/** How far the left collar leans from upright, in degrees, whichever way. */
const leftCollarLean = ({ sim }: { sim: Sim }): number => (quatAngle(sim.rotation('left collar'), UPRIGHT) * 180) / Math.PI;

/** The id of the left collar's outline up its post, as the room draws it. */
const leftOutline = ({ sim }: { sim: Sim }): string => {
  const found = sim.desc.outlines.find((outline) => outline.body === 'left collar');
  if (!found) throw new Error('no outline for the left collar');
  return found.id;
};

/** How many single clicks of the fork, the carriage at the left post, bring the left collar into its outline, on a
 * fresh room clicked one stop at a time as a player clicking singly sees it: null where four do not (the fork goes no
 * further than its last stop, and a click past it is refused). */
function clicksToOutline({ sim }: { sim: Sim }): number | null {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps: [TO_LEFT_POST] });
  const outline = leftOutline({ sim: fresh });
  for (let clicks = 1; clicks <= 4; clicks++) {
    if (tryPlay({ sim: fresh, steps: [{ click: 'fork', times: 1 }] }).refused.length) return null;
    if (fresh.insideOutline(outline)) return clicks;
  }
  return null;
}

/** How many single clicks of the carriage, from where it starts, bring it beside the left post (its fork's tines under
 * that collar), on a fresh room clicked one stop at a time: null where four do not. */
function clicksToLeftPost({ sim }: { sim: Sim }): number | null {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  for (let clicks = 1; clicks <= 4; clicks++) {
    if (tryPlay({ sim: fresh, steps: [TO_LEFT_POST] }).refused.length) return null;
    if (fresh.position('carriage')[0] < -0.7) return clicks;
  }
  return null;
}

export default defineQuiz({
  room: 'weight-far-out',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Which parts besides the collars have outlines, the carriage or the fork, with or without the weights: two by two,
      // so that neither the carriage's going home nor the weights' use picks one out.
      options: [
        'Bring both collars and the carriage into their outlines',
        'Bring both collars and the fork into their outlines',
        'Bring both collars, the carriage and both weights into their outlines',
        'Bring both collars, the fork and both weights into their outlines',
      ],
      answer: 0,
      witness: 'The first view shows three outlines: one high on each post, a collar\'s, and one round the carriage where it stands under the arch; none for the fork or the weights. The solve: balloons when both collars hold in their outlines and the carriage is back home under the arch, the fork down. The goal is "Raise both collars to their outlines on the posts, and bring the fork carriage home to its outline."',
      // Which bodies the room draws an outline for.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outlined = new Set(sim.desc.outlines.map((outline) => outline.body));
          if (!outlined.has('left collar') || !outlined.has('right collar')) return -1;
          const carriage = outlined.has('carriage'), fork = outlined.has('fork');
          const weights = outlined.has('weight 1') && outlined.has('weight 2');
          if (carriage === fork || (!weights && (outlined.has('weight 1') || outlined.has('weight 2')))) return -1;
          if (outlined.size !== 3 + (weights ? 2 : 0)) return -1;
          return (carriage ? 0 : 1) + (weights ? 2 : 0);
        },
      },
    },
    {
      id: 'ball-side',
      kind: 'perception',
      text: 'Where is the left collar\'s dark iron ball, as you first face the posts?',
      options: ['On its arm, on the half toward you', 'On its arm, on the half toward the back wall', 'On the collar itself, at the post'],
      answer: [0, 1, 1],
      witness: 'The first view: the left collar\'s ball sits on its arm in front of the post, toward the player, in v0, and behind it, between the back half\'s middle and end pans, in v1 and v2.',
      // The player first faces the room's -z, so toward the player is more z than the collar's.
      check: {
        witness: [],
        read: ({ sim }) => {
          const offset = sim.position('left knob')[2] - sim.position('left collar')[2];
          if (offset > 0.2) return 0;
          if (offset < -0.2) return 1;
          return Math.abs(offset) < 0.1 ? 2 : -1;
        },
      },
    },
    {
      id: 'carriage-clicks',
      kind: 'wiring',
      text: 'How many single clicks of the carriage take it from where it starts to beside a post?',
      options: ['One', 'Two', 'Three', 'Four'],
      answer: 0,
      witness: 'The carriage clicked once (one action): it runs 78 cm along the rail, out from under the arch, and stops beside the post it ran toward, the fork\'s tines under that collar\'s rim; a second click that way is refused, the carriage at the end of its travel.',
      check: {
        witness: [TO_LEFT_POST],
        read: ({ sim }) => {
          const clicks = clicksToLeftPost({ sim });
          return clicks === null ? -1 : clicks - 1;
        },
      },
    },
    {
      id: 'fork-clicks',
      kind: 'wiring',
      text: 'How many single clicks of the red fork raise a collar from where it rests into its outline?',
      options: ['One', 'Two', 'Three', 'Four'],
      answer: 2,
      witness: 'The carriage clicked to the left post, then the fork clicked once at a time (four actions): each click raises it a stop, 15 cm, the collar riding up on its tines by the rim at its foot, and the third brings the collar into its outline; a fourth is refused, the fork at the top of its travel.',
      check: {
        witness: [TO_LEFT_POST, { click: 'fork', times: 1 }, { click: 'fork', times: 1 }, { click: 'fork', times: 1 }],
        // The witness's end shows only that three clicks do it; which click did is read click by click on a fresh room.
        read: ({ sim }) => {
          const clicks = clicksToOutline({ sim });
          return clicks === null ? -1 : clicks - 1;
        },
      },
    },
    {
      id: 'carriage-with-fork-up',
      kind: 'intervention',
      text: 'If you raise the left collar on the fork, then click the carriage toward the other post, what happens?',
      // Two ways the carriage is stopped and two it goes on, so that neither "the move fails" nor "it falls" picks one.
      options: [
        'The collar stays on the fork, the carriage held at its post',
        'The collar stays on the fork, the carriage stopping part way',
        'The collar drops to its plinth, the carriage moving on',
        'The collar stays up its post, the carriage moving on',
      ],
      answer: 0,
      witness: 'The carriage clicked to the left post, the fork raised its three stops, and the carriage clicked toward the middle and the other post (three actions): the raised fork\'s inner tines stand 2.5 cm off the arch\'s side, so the carriage is held back at once ("held back" on the screen) and stays at the post, the collar still up on the fork.',
      check: {
        witness: [TO_LEFT_POST, FORK_TO_TOP, { click: 'carriage', times: 1 }],
        read: ({ sim }) => {
          // Where the carriage stood at the post, the fork raised: the witness's first two moves again, on a fresh room.
          const atPost = atStart({ sim: new Sim(sim.desc) });
          play({ sim: atPost, steps: [TO_LEFT_POST, FORK_TO_TOP] });
          const went = Math.abs(sim.position('carriage')[0] - atPost.position('carriage')[0]);
          const rise = leftCollarRise({ sim });
          // The next stop, home, is 78 cm on; "part way" is plainly off the post and plainly short of home.
          if (went < 0.1) return rise > RAISED ? 0 : -1;
          if (went < 0.6) return rise > RAISED ? 1 : -1;
          if (rise < SEEN.metres) return 2;
          return rise > RAISED ? 3 : -1;
        },
      },
    },
    {
      id: 'ball-holds',
      kind: 'hidden',
      text: 'If you raise a collar on the fork and lower it again, how is the collar left?',
      // Down or up, by level or tipped: gravity points to one half, a lopsided collar's lean to the other.
      options: [
        'Back down on its plinth, sitting level',
        'Back down on its plinth, tipped toward its ball',
        'Up where the fork left it, sitting level',
        'Up where the fork left it, tipped toward its ball',
      ],
      answer: 0,
      witness: 'The carriage clicked to the left post, the fork raised its three stops and lowered them again (three actions): the bare collar, leaning on its post toward its ball by about a degree (too little to see, or to pinch it), rides the fork all the way back down to its plinth and sits there level, as it was first found.',
      check: {
        witness: [TO_LEFT_POST, FORK_TO_TOP, { click: 'fork', times: -3 }],
        read: ({ sim }) => {
          const rise = leftCollarRise({ sim });
          const down = rise < SEEN.metres;
          if (!down && rise < RAISED) return -1;
          // Level is within the degree or so its play lets it lean, as first found; tipped is plainly so, its ball's
          // half lower.
          const lean = leftCollarLean({ sim });
          if (lean < 3) return down ? 0 : 2;
          if (lean < SEEN.degrees) return -1;
          const ballAbove = ({ room }: { room: Sim }) => room.position('left knob')[1] - room.position('left collar')[1];
          const ballDropped = ballAbove({ room: atStart({ sim: new Sim(sim.desc) }) }) - ballAbove({ room: sim });
          if (ballDropped <= 0) return -1;
          return down ? 1 : 3;
        },
      },
    },
  ],
  fewerFollowVersion: 'The versions change only which half of its arm each collar\'s iron ball is on, which the first view '
    + 'shows (ball-side), and with it which end pan\'s weight holds that collar up once the fork is lowered: the end pan '
    + 'on the ball\'s half holds it, the other end pan, the middle and the near pans do not. That shows only once a '
    + 'collar is raised loaded and let go: a weight taken and set in an end pan, the carriage clicked to the post, the '
    + 'fork raised and lowered, five actions, one past the four a witness may cost. Every move of four actions or fewer '
    + 'does the same in all three: a weight set in an end pan rocks its resting collar 2.6 degrees at most (none on the '
    + 'ball\'s half), its arm\'s end 4 cm, short of what a frame shows; the fork raises a loaded collar into its outline '
    + 'whichever pan the weight is in; and a bare collar comes back down with the fork.',
});
