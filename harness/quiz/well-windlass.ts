//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Well head and windlass's quiz: an oak bucket stands on a sprung lid in a stone well head, its rope run from a black
// handwheel's drum round a pulley block in a cage, where its slack hangs, to the bucket; a yellow paddle, pushed with the
// pole, lets the lid go. The crux is that the rope holds the bucket hanging but snaps when it falls onto it: wind the
// slack in first. The versions change the slack and the white band's depth, which no move of four actions tells apart,
// so no answer here follows the version (fewerFollowVersion).

import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/well-windlass.ts';
import { SEEN, atStart, defineQuiz, visiblyMoved } from '../quiz.ts';

type Click = Extract<SolutionStep, { click: string }>;
type Stroke = Extract<SolutionStep, { jab: string }>;

/** The way of a click (in the room's terms) that winds the rope in: the room's own solution starts by taking up the
 * slack. In the page a left click on the handwheel seen face on turns it clockwise as the player sees it, which lets the
 * rope out, so the questions name the way by what it does to the rope, never by the button. */
const WIND_IN = Math.sign(solutionOf(room).find((step): step is Click => 'click' in step)!.times);
/** So many clicks winding the rope in (negative: letting it out). */
const wind = ({ clicks }: { clicks: number }): SolutionStep[] => [{ click: 'windlass', times: clicks * WIND_IN }];
/** The room's own push of the pole at the yellow paddle, from in front of the well head. */
const PADDLE_JAB = solutionOf(room).find((step): step is Stroke => 'jab' in step)!;
/** The pole taken and the paddle pushed: two actions. */
const TRIP: SolutionStep[] = [{ take: 'pole' }, PADDLE_JAB];

/** Where the bucket stands as first found (its middle), from a fresh room. */
const bucketAtStart = ({ sim }: { sim: Sim }): number => atStart({ sim: new Sim(sim.desc) }).position('bucket')[1];

export default defineQuiz({
  room: 'well-windlass',
  fewerFollowVersion: 'The versions change only the rope\'s slack (70, 93 or 117 cm, which hangs the pulley block 35, 47 '
    + 'or 58 cm below the top of its cage) and how deep the white band lies (0.51, 0.83 or 1.12 m below the lid). The '
    + 'block\'s height is in the first view; the band shows only in the mirror once the lid has gone, as a depth no frame '
    + 'sorts into a category; and the slack tells in a move only at the click that lifts the bucket (the 27th, 36th or '
    + '45th, six to nine actions as Shift-clicks). Every move of four actions or fewer does the same in all three: twenty '
    + 'clicks in leave the bucket on its lid and the block short of the top of its cage, the windlass lets out four '
    + 'clicks from the start and no more, and the paddle pushed with ten clicks or fewer taken in drops the bucket 43 cm '
    + 'or more onto its rope, which snaps.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option takes the bucket to the white band, since a painted band reads as a target, and none sets the
      // bucket's own rope against the coil, since a windlass's own rope reads as the one to use (by both, the words
      // would pick out the right option). Each adds a clause, two of them what lowering might seem to bring with it, so
      // none reads as the plain goal: the bucket out of its guide, the pulley block down too, a round trip, a cushion.
      options: [
        'Let the bucket down to the white band, out of the iron guide round it',
        'Let the bucket down to the white band, the pulley block down with it',
        'Let the bucket down to the white band, then wind it back up again',
        'Let the bucket down to the white band, the sack of straw below it',
      ],
      answer: 0,
      witness: 'The solve: the slack wound in until the bucket just lifts (27, 36 or 45 clicks), which brings the pulley block up to the top of its cage, the paddle pushed with the pole, and the rope let out until the bucket hangs in its outline with its foot at the white band painted round the shaft (20, 32 or 43 clicks), the rope taut and whole, the block held at the top of its cage, the iron guide left where it stands on the curb. The band and the outline show in the mirror over the shaft once the lid has gone (the trap, two actions, shows them, and the bucket dropping out of its guide). The sack of straw will not go down the shaft. The goal is "Let the bucket down the well to the water mark."',
      check: {
        witness: [],
        // The bucket's outline, against where the bucket stands as first found and the shaft's floor (the room's floor);
        // what it hangs by, the rope from the windlass's drum tied to its bail; and its guide, part of the fixed curb
        // round where it stands, which an outline wholly below the bucket's foot as first found leaves it out of.
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'bucket');
          const ownRope = sim.desc.cables.some((cable) => cable.drums.length > 0 && cable.points.at(-1)?.body === 'bucket');
          if (!outline || !ownRope) return -1;
          const start = bucketAtStart({ sim });
          const halfHeight = (sim.bounds('bucket').max[1] - sim.bounds('bucket').min[1]) / 2;
          // Wanted where it stands or higher, or on the shaft's floor: none of them.
          if (start - outline.at[1] <= SEEN.metres || outline.at[1] - halfHeight < 0.1) return -1;
          const guideFixed = sim.desc.bodies.find((body) => body.id === 'curb')?.fixed ?? false;
          return guideFixed && outline.at[1] + halfHeight < start - halfHeight ? 0 : -1;
        },
      },
    },
    {
      id: 'wheel-where',
      kind: 'perception',
      text: 'As you first face the well, where is the black handwheel?',
      // Two places, each on either side, so no mirrored pair stands out and a right hand's habit leaves two options (as
      // a pair alone, the left and right posts would give the right one, cranks being set for the right).
      options: ['On a post to the right of the well', 'On a post to the left of the well', 'On the stone curb\'s front, at its right', 'On the stone curb\'s front, at its left'],
      answer: 0,
      witness: 'The first view, in every version: the black handwheel with its green grip on a timber post to the right of the well head, under the iron cage of the pulley block, standing clear of the curb\'s side and back from its front.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // Where the wheel's drum lies from the shaft's middle (the bucket), against the way the player first faces.
          const { at, look } = sim.desc.spawn;
          const wheel = sim.position('drum'), well = sim.position('bucket');
          const facing = [look[0] - at[0], look[2] - at[1]];
          const facingLength = Math.hypot(facing[0], facing[1]);
          const toWheel = [wheel[0] - well[0], wheel[2] - well[2]];
          // Facing -z, the right is +x: the facing turned a quarter clockwise seen from above.
          const right = (toWheel[0] * -facing[1] + toWheel[1] * facing[0]) / facingLength;
          const towardPlayer = -(toWheel[0] * facing[0] + toWheel[1] * facing[1]) / facingLength;
          const curb = sim.bounds('curb');
          if (wheel[1] > curb.max[1]) return -1;
          // The curb's half width on its right, which has no lid box against it; the wheel off that is on a post of its
          // own, and within it on the curb's front only where it stands at that front.
          const curbHalf = curb.max[0] - well[0];
          if (Math.abs(right) >= curbHalf) return right > 0 ? 0 : 1;
          if (towardPlayer < curbHalf - 0.1) return -1;
          return right > 0 ? 2 : 3;
        },
      },
    },
    {
      id: 'wind-twenty',
      kind: 'wiring',
      text: 'If you wind the rope in twenty clicks on the black handwheel, what rises?',
      options: ['Only the pulley block in its iron cage', 'Only the bucket in its iron guide', 'The pulley block, and then the bucket', 'Neither: only the wheel itself turns'],
      answer: 0,
      witness: 'Twenty clicks winding the rope in (four Shift-clicks, four actions): the drum takes in 52 cm of rope and the pulley block rises 26 cm up its cage, the sheaves on the beams turning, while the bucket stays where it stands, in every version: the rope\'s slack (70, 93 or 117 cm) is the loop round the block, and the bucket lifts only once the block reaches the top of its cage, at the 27th, 36th or 45th click.',
      check: {
        witness: wind({ clicks: 20 }),
        read: ({ motion }) => {
          // The sheaves turn with the windlass whatever it moves, so only the block and the bucket tell the options apart.
          const block = visiblyMoved({ motion, body: 'pulley block' }), bucket = visiblyMoved({ motion, body: 'bucket' });
          if (block && bucket) return 2;
          if (block) return 0;
          return bucket ? 1 : 3;
        },
      },
    },
    {
      id: 'let-out-how-far',
      kind: 'hidden',
      text: 'What happens if you keep clicking the black handwheel the way that lets the rope out?',
      options: [
        'It will not turn that way at all',
        'It turns a few clicks, then goes no further',
        'It turns a few clicks, then slips back again',
        'It turns on for as long as you keep clicking',
      ],
      answer: 1,
      witness: 'A Shift-click letting the rope out, then one more click (two actions; a left click on the wheel seen from the front turns it clockwise, which is that way): the Shift-click turns it four clicks, not five, the pulley block dropping 5 cm and the wheel staying where it leaves it, and the next click is refused ("It goes no further that way"): the windlass starts four clicks from its end that way, in every version, so the slack cannot be paid out to give the bucket room.',
      check: {
        // As the page plays a Shift-click, five clicks one by one: here the fifth is refused and the step with it, as the
        // click after it is, which is where the page says so.
        witness: [...wind({ clicks: -5 }), ...wind({ clicks: -1 })],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          // A click is a twelfth of a turn: how many stayed turned, from how far the drum turned over the witness.
          const clicks = Math.round(motion.get('drum')!.degrees / 30);
          if (clicks === 0) {
            // Back where it began: whether a click that way turns it at all, on a fresh room.
            const fresh = atStart({ sim: new Sim(sim.desc) });
            return fresh.click(fresh.handle('windlass').id, -WIND_IN as 1 | -1, 1).ok ? 2 : 0;
          }
          if (refused.length) return clicks < 6 ? 1 : -1;
          return clicks === 6 ? 3 : -1;
        },
      },
    },
    {
      id: 'what-holds-bucket',
      kind: 'hidden',
      text: 'As you first find it, what holds the bucket up?',
      options: ['A plank lid across the shaft, under it', 'Its rope, from the black handwheel', 'The iron rings of the guide round it', 'Its bail, hooked over the pulley above it'],
      answer: 0,
      witness: 'Take the pole and push the paddle (two actions): the lid, a plank across the shaft under the bucket, is snatched away into its box on the left and the bucket drops at once, taking the rope\'s slack with it, while the guide stays on its brackets. Winding the rope in lifts only the pulley block (wind-twenty), so the rope bears none of the bucket as first found.',
      check: {
        witness: TRIP,
        read: ({ sim, motion }) => {
          // Gone with the lid, the bucket stood on it; left standing with the lid gone, something else held it.
          const dropped = bucketAtStart({ sim }) - sim.position('bucket')[1] > 0.3;
          return visiblyMoved({ motion, body: 'lid' }) && dropped ? 0 : -1;
        },
      },
    },
    {
      id: 'paddle-at-once',
      kind: 'intervention',
      text: 'If you take the pole and push the yellow paddle back with it, where does the bucket end up?',
      options: [
        'Down the shaft, its rope snapped',
        'Down the shaft, its rope run off the drum',
        'Down the shaft, hanging on its rope',
        'Just below where it stood, on its rope',
        'Still standing where it was',
      ],
      answer: 0,
      witness: 'Take the pole and push the paddle from in front of the well head (two actions): the latch lifts, the spring snatches the lid away into its box, and the bucket falls the rope\'s slack (70 to 117 cm) before the rope takes it; the jerk snaps the rope, the pulley block drops to the foot of its cage, a loose end hangs, and the bucket lies on the shaft\'s floor, in every version. The trap.',
      check: {
        witness: TRIP,
        read: ({ sim }) => {
          const drop = bucketAtStart({ sim }) - sim.position('bucket')[1];
          if (sim.broken('rope')) return drop > 0.3 ? 0 : -1;
          // Whole, the rope either let the bucket reach the floor (1.4 m down, run off its drum) or holds it hanging.
          if (drop > 1.25) return 1;
          if (drop >= 0.3) return 2;
          return drop >= SEEN.metres ? 3 : 4;
        },
      },
    },
  ],
});
