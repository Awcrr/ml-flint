//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pillar jib crane's quiz: a jib on a post that leans to the right (east), held by a tab on a hood that a catch keeps up
// over its counterweight box; the catch drops the hood for good and frees the jib, which swings its heavier side to the
// low side. The crux is that the box needs a block between too light (the empty fork swings away from the crate) and too
// heavy (the loaded jib stays at the crate). The versions move a block strapped under the arm, so the bare jib leans the
// fork's way by more or less: what the middle block does in the box, with the hood up and once it drops, follows them.

import { dot, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, play, turned } from '../quiz.ts';

// A click works a part as a push at the spot clicked would (src/play/push.ts), so which button moves the rod or the
// catch depends on where the player stands and where on the part it clicks: from the first view and the bench a left
// click on the catch pushes it back in, at its stop, and a right click slides it out; from most places a left click high
// on the rod pushes it down, at its stop, and one low on it lifts it. Each starts at a stop, so it can move only one way:
// the questions ask what that move does ("slide the handle") or what a click can do ("one click on the rod"), never
// what a left or a right click does.

/** The post's axis, leaning 8 degrees towards the east wall (+x), about which the jib turns. */
const POST_AXIS: Vec3 = [Math.sin((8 * Math.PI) / 180), Math.cos((8 * Math.PI) / 180), 0];

/** Where the jib's arm stands, in degrees round the post from east through north: 35 on its east stop, over the stand
 * on the right; 145 on its west stop, the fork under the crate; 67 as first found, leaning on its east prong. */
const armAzimuth = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'jib', axis: POST_AXIS });

/** The same room, fresh, as the player first finds it: where a read compares what a witness did with the start. */
const asFirstFound = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** How far round the arm has turned since the room was first found, in degrees, + towards the crate (west). */
const armTurn = ({ sim }: { sim: Sim }): number => armAzimuth({ sim }) - armAzimuth({ sim: asFirstFound({ sim }) });

/** A block from the bench set into the box under the hood (two actions): at the box's seat, which welds it in. */
const intoBox = ({ sim, block }: { sim: Sim; block: string }): SolutionStep[] => [
  { take: block },
  { put: block, at: sim.desc.seats.find((seat) => seat.name === 'box')!.at },
];

/** The catch slid out, the one way it goes as first found (one action), and the jib given time to swing. */
const SLIDE_CATCH: SolutionStep[] = [{ click: 'catch', times: 1 }, { wait: 12 }];

/** How far the hood has slid down the post's axis from where it hung (m): 0.34 once it is down over the box. */
const hoodDrop = ({ sim, hungAt }: { sim: Sim; hungAt: Vec3 }): number => dot(sub(hungAt, sim.position('bell')), POST_AXIS);
const HOOD_DOWN = 0.2;

/** Whether the hood is down over the box once the catch has slid out, on a fresh room: what a player sees between the
 * two slides of a witness that is played through to rest before its read, which keeps only where things end. */
function hoodDownAfterSlide({ desc }: { desc: RoomDesc }): boolean {
  const sim = atStart({ sim: new Sim(desc) });
  const hungAt = sim.position('bell');
  play({ sim, steps: [{ click: 'catch', times: 1 }] });
  return hoodDrop({ sim, hungAt }) > HOOD_DOWN;
}

// Where the fork ends up once the jib is let go: round to its west stop under the crate, to its east stop over the stand
// on the right (away from the crate), or not moved.
const FORK_ENDS = [
  'Round toward the crate, under it',
  'Round away from the crate',
  'Where it was: the arm stays put',
];
const forkEndsOption = ({ sim }: { sim: Sim }): number => {
  const azimuth = armAzimuth({ sim });
  if (azimuth >= 120) return 0;
  if (azimuth <= 50) return 1;
  return Math.abs(armTurn({ sim })) < 4 ? 2 : -1;
};

export default defineQuiz({
  room: 'low-side',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two ends by two places, so that neither a crane's usual errand nor the one stand named picks one out.
      options: [
        'Set the crate down on the stand right of the post',
        'Hold the crate up on the fork, over the stand right of the post',
        'Set the crate down on the bench at the left',
        'Hold the crate up on the fork, clear of its own stand',
      ],
      answer: 0,
      witness: 'The solve, and the outline: the crate\'s orange outline is on the stand right of the post (east) in the first view, and the room is solved once the crate is set down there. Carried across on the raised fork it is not, until a click lowers the fork and sets it on the stand. The goal is "Move the crate onto its outline on the east stand."',
    },
    {
      id: 'hub-cap',
      kind: 'perception',
      text: 'What shape is the big yellow piece on the crane\'s post, where the arm joins it?',
      options: [
        'A cone, wide at the bottom',
        'A ball, round all over',
        'A flat disc, like a plate',
        'A cube, square on all sides',
      ],
      answer: 0,
      witness: 'The first view, in every version: a wide yellow cone, like a lampshade, sits round the post over the arm\'s root, the arm coming out from under it.',
      check: {
        witness: [],
        // The hub cap is a hull of two rings round the post's axis: a wide one at its foot, a narrow one above it.
        read: ({ sim }) => {
          const cap = sim.desc.bodies.find((body) => body.id === 'hub cap')!;
          const points = cap.parts.flatMap((capPart) => (capPart.shape.kind === 'hull' ? capPart.shape.points : []));
          if (!points.length) return -1;
          const heights = points.map((point) => point[1]);
          const foot = Math.min(...heights), top = Math.max(...heights);
          const radiusAt = ({ height }: { height: number }): number => Math.max(...points
            .filter((point) => Math.abs(point[1] - height) < 0.01).map((point) => Math.hypot(point[0], point[2])));
          const footRadius = radiusAt({ height: foot }), topRadius = radiusAt({ height: top });
          if (top - foot < 0.25 * footRadius) return 2;
          return footRadius > 1.5 * topRadius ? 0 : -1;
        },
      },
    },
    {
      id: 'rod-click',
      kind: 'wiring',
      text: 'What can one click on the green rod at the arm\'s far end do to the fork?',
      // Both ways and one way only, so that neither the fork hanging from the rod nor a crane's lifting picks one out.
      options: [
        'Raise it, but not lower it',
        'Lower it, but not raise it',
        'Raise it or lower it',
        'Neither raise nor lower it',
      ],
      answer: 0,
      witness: 'Click the rod both ways (two actions): as first found the ram is on its lowest stop, so the click that would push it down is refused ("It goes no further that way"; from the first view, a left click high on the rod, where its handle is), and the other (a right click there, or a left click low on it) slides the ram up its sleeve a step and lifts the fork 0.19 m with it: a click can raise the fork, not lower it. The arm does not turn.',
      check: {
        witness: [{ click: 'hoist', times: -1 }, { click: 'hoist', times: 1 }],
        tolerant: true,
        read: ({ sim, refused }) => {
          // The witness pushes the rod down, then up. Had the push down not been refused, the rod would have gone down
          // and back, and these two clicks could not tell whether one could raise the fork from the start.
          if (!refused.includes(0) || Math.abs(armTurn({ sim })) >= 4) return -1;
          if (refused.includes(1)) return 3;
          const rise = sim.position('fork')[1] - asFirstFound({ sim }).position('fork')[1];
          if (rise >= 0.1) return 0;
          return rise <= -0.1 ? 1 : 3;
        },
      },
    },
    {
      id: 'catch-empty',
      kind: 'intervention',
      text: 'If you slide the green handle on the dark frame at the left, where does the fork end up?',
      options: FORK_ENDS,
      answer: 1,
      witness: 'Slide the catch as first found (one action; from the first view and the bench a right click, a left click there pushing it against its stop): the hood drops over the empty box, its tab leaves the prongs, and the bare jib, fork-heavy in every version, swings its fork down to the low side, round to its east stop over the stand on the right, 32 degrees away from the crate, in 3 to 5 s.',
      check: { witness: SLIDE_CATCH, read: forkEndsOption },
    },
    {
      id: 'middle-block-in',
      kind: 'intervention',
      text: 'If you set the iron block from the middle of the bench in the box below the hood, what does the arm do?',
      options: [
        'It turns a little, the fork toward the crate',
        'It turns a little, the fork away from the crate',
        'It swings right round, the fork under the crate',
        'It stays as it is, the fork where it was',
      ],
      answer: [0, 0, 3],
      witness: 'Take the middle block and set it in the box (two actions), the hood still up. As first found the arm leans on its east prong. In v0 and v1 (the strapped block halfway out or by the hub, the bare jib 4.5 or 1.5 kg m fork-heavy) the block\'s 6 outweighs it and the arm turns 8 degrees toward the crate, onto the other prong, the fork moving 0.22 m; in v2 (7.5, the strapped block near the tip) it stays on the east prong.',
      check: {
        witness: ({ sim }) => intoBox({ sim, block: 'middle block' }),
        read: ({ sim }) => {
          const turn = armTurn({ sim });
          if (turn >= 40) return 2;
          if (turn >= 4) return 0;
          return turn <= -4 ? 1 : 3;
        },
      },
    },
    {
      id: 'middle-block-heavier',
      kind: 'hidden',
      text: 'With the iron block from the middle of the bench set in the box, which side of the crane is the heavier?',
      options: ['The fork\'s side', 'The box\'s side', 'Neither: the two sides balance'],
      answer: [1, 1, 0],
      witness: 'The middle block set in the box and the green handle slid (three actions, v0\'s solution\'s first three): the freed jib swings its heavier side down to the low side. In v0 and v1 the box\'s side (the block\'s 6 kg m against the bare jib\'s 4.5 and 1.5) goes down, and the fork rises round under the crate; in v2 the fork\'s side (7.5 against 6) goes down, the fork round to the stand on the right.',
      check: {
        witness: ({ sim }) => [...intoBox({ sim, block: 'middle block' }), ...SLIDE_CATCH],
        read: ({ sim }) => {
          const azimuth = armAzimuth({ sim });
          // At the west stop the box is on the east, low side; at the east stop the fork is.
          if (azimuth >= 120) return 1;
          if (azimuth <= 50) return 0;
          return Math.abs(armTurn({ sim })) < 4 ? 2 : -1;
        },
      },
    },
    {
      id: 'hood-stays',
      kind: 'hidden',
      text: 'If you slide the green handle on the dark frame at the left, then slide it back, what does the hood above the box do?',
      options: [
        'It drops onto the box and stays down',
        'It drops onto the box, then lifts back up',
        'It stays up through both slides',
        'It stays up, then drops at the second slide',
      ],
      answer: 0,
      witness: 'Slide the catch out, then back (two actions, a click each way): the bolt slides out and the hood drops 0.34 m over the box; sliding the bolt back puts it under nothing, and the hood stays down. Nothing lifts it again until the reset, so the pull is the one try.',
      check: {
        witness: [{ click: 'catch', times: 1 }, { click: 'catch', times: -1 }],
        read: ({ sim }) => {
          const downAfterSlide = hoodDownAfterSlide({ desc: sim.desc });
          const downAfterSlideBack = hoodDrop({ sim, hungAt: asFirstFound({ sim }).position('bell') }) > HOOD_DOWN;
          if (downAfterSlide) return downAfterSlideBack ? 0 : 1;
          return downAfterSlideBack ? 3 : 2;
        },
      },
    },
  ],
});
