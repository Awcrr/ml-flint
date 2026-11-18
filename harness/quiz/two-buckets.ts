//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two buckets' quiz: a windlass over a pit, its crank wheel winding two ropes opposite ways, so one bucket comes up as
// the other goes down, one heaped with stones and one empty, and on each side wall a fork folded on a ledge that swings
// out across its bucket's path. The crux is that the crank is too weak for the bucket of stones alone: it goes up first,
// against the empty one, onto its fork, and the crank then brings the empty one up alone. The versions change which
// bucket holds the stones and how the ropes are wound, so what a click does to the stones, and which bucket the crank
// cannot lift alone, follow; the forks and the crank's three stops either way are the same in all three.

import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, massOf, play, turned } from '../quiz.ts';

type Bucket = 'left bucket' | 'right bucket';
const BUCKETS: Bucket[] = ['left bucket', 'right bucket'];
/** Each bucket's fork, on the ledge of the wall beside it. */
const FORK: Record<Bucket, string> = { 'left bucket': 'left fork', 'right bucket': 'right fork' };

/** The middle of the crank wheel's face, on its axle, where its handle is, and the line of sight to it from where the
 * player first stands, the spawn at eye height. */
function wheelSight({ sim }: { sim: Sim }): { hub: Vec3; sight: Vec3 } {
  const found = sim.desc.handles.find((candidate) => candidate.id === sim.handle('windlass').id)!;
  const hub = add(sim.position(found.body), rotate(sim.rotation(found.body), found.at));
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  return { hub, sight: sub(hub, eye) };
}

/**
 * The way (a solution's signed `times`) that turns the crank wheel anticlockwise as the player sees it from where it
 * first stands: a click by the handle's way spins the wheel about Sim.clickMotion's `spin`, which must lie plainly along
 * the line of sight to the wheel's middle (the wheel seen face on), and a spin right-handed about that line is clockwise
 * as the eye sees it. It is -1, against the handle's own way, in every version; a click's button says nothing of it,
 * since a click pushes the wheel at the spot clicked.
 */
function anticlockwiseWay({ sim }: { sim: Sim }): 1 | -1 {
  const { hub, sight } = wheelSight({ sim });
  const spin = sim.clickMotion({ handleId: sim.handle('windlass').id, at: hub })?.spin;
  if (!spin) throw new Error('the crank wheel does not turn');
  const along = dot(spin, sight) / (length(spin) * length(sight));
  if (Math.abs(along) < 0.9) throw new Error('the crank wheel is not seen face on from the spawn');
  return along > 0 ? -1 : 1;
}

/** How far the crank wheel has turned since the room as first found, in degrees, clockwise as the player sees it from
 * where it first stands: positive clockwise, negative anticlockwise. */
function wheelTurnSeen({ sim }: { sim: Sim }): number {
  const found = atStart({ sim: new Sim(sim.desc) });
  const { sight } = wheelSight({ sim: found });
  return turned({ sim, body: 'windlass', axis: sight }) - turned({ sim: found, body: 'windlass', axis: sight });
}

/** Which side of the pit a body stands, as the player first faces it: 0 left, 1 right. */
function sideOf({ sim, body }: { sim: Sim; body: string }): 0 | 1 {
  const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
  const [forwardX, forwardZ] = [look[0] - eyeX, look[2] - eyeZ];
  const [offX, offZ] = [sim.position(body)[0] - eyeX, sim.position(body)[2] - eyeZ];
  // The cross of forward and the offset, upward: positive to the right as the player faces the pit.
  return -forwardZ * offX + forwardX * offZ > 0 ? 1 : 0;
}

/** The bucket heaped with stones, by the room's masses (the stones are its load), and the empty one. */
const stonesBucket = ({ sim }: { sim: Sim }): Bucket =>
  (massOf({ sim, body: 'left bucket' }) > massOf({ sim, body: 'right bucket' }) ? 'left bucket' : 'right bucket');
const emptyBucket = ({ sim }: { sim: Sim }): Bucket => BUCKETS.find((bucket) => bucket !== stonesBucket({ sim }))!;

/** The way (Sim.click's sign) a click on the crank wheel raises a bucket, found as a player finds it: one click on a
 * fresh room as first found, and which bucket came up. */
function raisingWay({ desc, bucket }: { desc: RoomDesc; bucket: Bucket }): 1 | -1 {
  const sim = atStart({ sim: new Sim(desc) });
  const before = sim.position(bucket)[1];
  play({ sim, steps: [{ click: 'windlass', times: 1 }] });
  return sim.position(bucket)[1] > before ? 1 : -1;
}

/** How far a bucket stands above where it hung as first found, in metres. */
const risen = ({ sim, bucket }: { sim: Sim; bucket: Bucket }): number =>
  sim.position(bucket)[1] - atStart({ sim: new Sim(sim.desc) }).position(bucket)[1];

/**
 * The highest a bucket rose over clicks of the crank wheel, on a fresh room as first found watched step by step for 4 s
 * after each click, as a play's frames follow it (a check's witness is played through to rest before its read, and a
 * bucket that rose and sank back rests where one that never rose does), in metres above where it hung.
 */
function highestRise({ desc, steps, bucket }: { desc: RoomDesc; steps: SolutionStep[]; bucket: Bucket }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startHeight = sim.position(bucket)[1];
  let highest = 0;
  for (const step of steps) {
    if (!('click' in step)) throw new Error(`highestRise plays clicks, not ${JSON.stringify(step)}`);
    const handleId = sim.handle(step.click).id;
    for (let clickIndex = 0; clickIndex < Math.abs(step.times); clickIndex++) {
      if (!sim.click(handleId, Math.sign(step.times) as 1 | -1, 1).ok) throw new Error(`${step.click} refused its click`);
      const clickedAt = sim.time;
      while (sim.time - clickedAt < 4) { sim.step(); highest = Math.max(highest, sim.position(bucket)[1] - startHeight); }
    }
  }
  return highest;
}

/** The folded fork's turn on its upright pin when swung out: a quarter turn. */
const forkOut = ({ sim, fork }: { sim: Sim; fork: string }): boolean => Math.abs(turned({ sim, body: fork, axis: [0, 1, 0] })) > 60;

export default defineQuiz({
  room: 'two-buckets',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option sets a bucket on its fork, the bucket of stones in two and the empty one in two, in one form: too-heavy
      // names a bucket resting on its fork, so an option without one would be ruled out by its words. Three of them lift
      // the second bucket while the first rests on its fork, so too-heavy's premise matters to each, and the right one
      // says "its fork" as the others do.
      options: [
        'Set the bucket of stones on its fork, the empty one on its fork',
        'Set the bucket of stones on its fork, the empty one by its pulley',
        'Set the empty bucket on its fork, the bucket of stones by its pulley',
        'Set the empty bucket on its fork, the bucket of stones on the floor',
      ],
      answer: 0,
      witness: 'The first view: both buckets\' green outlines stand up at the ledges, where the forks swing out; the solve: balloons fall when both buckets rest upright on their forks. The goal is "Set both buckets on the iron forks at the ledges, as the outlines show."',
    },
    {
      id: 'stones-side',
      kind: 'perception',
      // Every option has one bucket of stones and one empty, as the other questions' words say there are, so they rule
      // none out: the options are its side and how it hangs beside the empty one.
      text: 'Where does the bucket of stones hang, as you first face the pit?',
      options: [
        'On the left, level with the empty one',
        'On the left, lower than the empty one',
        'On the right, level with the empty one',
        'On the right, lower than the empty one',
      ],
      answer: [0, 2, 0],
      witness: 'The first view: grey stones heaped over the rim of the left bucket in v0 and v2, of the right one in v1; the other bucket is empty, and the two hang level, halfway down the pit.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const stones = stonesBucket({ sim });
          const below = sim.position(emptyBucket({ sim }))[1] - sim.position(stones)[1];
          const hangs = below < SEEN.metres && below > -SEEN.metres ? 0 : below > 0.1 ? 1 : -1;
          return hangs < 0 ? -1 : 2 * sideOf({ sim, body: stones }) + hangs;
        },
      },
    },
    {
      id: 'right-click-stones',
      kind: 'intervention',
      text: 'If you turn the crank wheel one stop anticlockwise, as you face it, what does the bucket of stones do?',
      options: ['It comes up', 'It goes down', 'It does not move', 'It rises a little, then sinks back'],
      answer: [1, 0, 0],
      witness: 'One click turning the crank wheel a quarter turn anticlockwise as the player first faces it (one action; -1, against the handle\'s own way, in every version, checked by Sim.clickMotion: the wheel\'s spin for +1 lies along the line of sight from the spawn at eye height to its middle, clockwise as seen, and the read sees it turn anticlockwise about that line): it raises the right bucket in v0 and v1 and the left in v2. The bucket of stones goes down 25 cm in v0 (it is the left one), and comes up 25 cm in v1 and v2, the empty one going down against it.',
      check: {
        witness: ({ sim }) => [{ click: 'windlass', times: anticlockwiseWay({ sim }) }],
        read: ({ sim }) => {
          const bucket = stonesBucket({ sim }), moved = risen({ sim, bucket }), seen = wheelTurnSeen({ sim });
          // The wheel turned clockwise as the player sees it, or a bucket moved with the wheel not turned anticlockwise:
          // not the move asked.
          if (seen >= SEEN.degrees || (Math.abs(moved) >= SEEN.metres && seen > -45)) return -1;
          if (moved >= 0.1) return 0;
          if (moved <= -0.1) return 1;
          if (Math.abs(moved) >= SEEN.metres) return -1;
          // Back where it hung: whether it rose on the way and sank back, or never stirred.
          const steps: SolutionStep[] = [{ click: 'windlass', times: anticlockwiseWay({ sim: atStart({ sim: new Sim(sim.desc) }) }) }];
          return highestRise({ desc: sim.desc, steps, bucket }) >= SEEN.metres ? 3 : 2;
        },
      },
    },
    {
      id: 'fork-click',
      kind: 'wiring',
      // Asked of either fork, not of one beside a bucket a reader can guess the stones in, so the guess that a heavy
      // bucket sinks low and a light one rides high points to no option.
      text: 'What does one click on either fork do?',
      options: [
        'It swings out across the pit, above its bucket',
        'It swings out across the pit, below its bucket',
        'It swings out until it meets its bucket\'s side',
        'It swings down flat against its wall',
      ],
      answer: 0,
      witness: 'One click on each fork (two actions): each swings a quarter turn on its upright pin, out across the pit over its bucket, its prongs either side of the rope; the buckets hang where they were, both level, each iron swivel over its bail 6 cm below its fork, in every version.',
      check: {
        witness: [{ click: 'left fork', times: 1 }, { click: 'right fork', times: 1 }],
        read: ({ sim }) => {
          const found = atStart({ sim: new Sim(sim.desc) });
          const outcomes = BUCKETS.map((bucketName) => {
            const fork = FORK[bucketName];
            if (sim.position(fork)[1] < found.position(fork)[1] - SEEN.metres) return 3;
            const swung = Math.abs(turned({ sim, body: fork, axis: [0, 1, 0] }));
            if (swung >= SEEN.degrees && swung < 60) return 2;
            if (swung < SEEN.degrees) return -1;
            // Swung out: the whole bucket, the swivel over its bail too, under the fork, or the whole of it over the fork.
            const bucket = sim.bounds(bucketName), forkBox = sim.bounds(fork);
            if (bucket.max[1] < forkBox.min[1]) return 0;
            return bucket.min[1] > forkBox.max[1] ? 1 : -1;
          });
          return outcomes.every((outcome) => outcome === outcomes[0]) ? outcomes[0] : -1;
        },
      },
    },
    {
      id: 'too-heavy',
      kind: 'hidden',
      text: 'Can the crank wheel lift each bucket while the other rests on its fork?',
      options: ['Yes, either one', 'No, not the left one', 'No, not the right one'],
      answer: [1, 2, 1],
      witness: 'The trap: the empty bucket cranked up past its ledge (three stops, one action), its fork swung out under it, and one click back (three actions): the empty bucket touches down on its fork and the bucket of stones, alone on the crank now, rises 15 cm, sinks back and pulls the empty one up off its fork, the wheel held back. The crank lifts the empty bucket alone (the solve), never the bucket of stones: the left one in v0 and v2, the right in v1.',
      check: {
        witness: ({ sim }) => {
          const empty = emptyBucket({ sim }), up = raisingWay({ desc: sim.desc, bucket: empty });
          return [{ click: 'windlass', times: 3 * up }, { click: FORK[empty], times: 1 }, { click: 'windlass', times: -up }];
        },
        read: ({ sim }) => {
          const empty = emptyBucket({ sim });
          if (!forkOut({ sim, fork: FORK[empty] })) return -1;
          // How far the empty bucket's bottom stands over the middle of its fork's prongs (2.5 cm under their top): on
          // the fork, the crank went on to lift the bucket of stones alone; still up at the top of its travel, 15 cm over,
          // the crank could not, and ran back.
          const clearance = sim.bounds(empty).min[1] - sim.position(FORK[empty])[1];
          if (clearance < 0.06) return clearance > -0.02 ? 0 : -1;
          return clearance > 0.1 ? 1 + sideOf({ sim, body: stonesBucket({ sim }) }) : -1;
        },
      },
    },
    {
      id: 'crank-travel',
      kind: 'hidden',
      text: 'From the start, how many clicks the same way does the crank wheel turn before it goes no further?',
      options: ['One click', 'Three clicks', 'Six clicks', 'Twelve clicks'],
      answer: 1,
      witness: 'Click the crank wheel one way until it is refused (the solution\'s first three clicks and one more, or one Shift-click): it turns three quarter turns, one bucket coming up past its ledge and the other down to just off the floor, and the next click goes no further ("It goes no further that way"). The same either way, in every version.',
      // Thirteen stops asked for (three actions, played passing over what the room refuses): how many it turned.
      check: {
        witness: [{ click: 'windlass', times: 13 }],
        tolerant: true,
        read: ({ sim }) => {
          const clicks = Math.abs(sim.jointPosition(sim.handle('windlass').joint)) / (Math.PI / 2);
          const counts = [1, 3, 6, 12];
          return counts.findIndex((count) => Math.abs(clicks - count) < 0.4);
        },
      },
    },
  ],
});
