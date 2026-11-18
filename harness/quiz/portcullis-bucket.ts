//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Portcullis and bucket's quiz: an iron portcullis in an arch, its cable to a winch drum held to the crank's shaft by a
// pin that shears under far less than the portcullis weighs, and a cable over the left pulleys to a glass bucket filled
// from a cistern by one of four taps on four pipes, rising from left to right. The crux is that the water is a
// counterweight: too little and the crank shears the pin, too much and the bucket hauls the portcullis right up. The
// versions fill the cistern higher, so what the second and third taps do, and which tap lets the crank lift, follow it.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, massOf } from '../quiz.ts';

const GRAVITY = 9.81;

/**
 * The four taps from left to right as the first view shows them (the player faces the back wall, its right +x), each
 * with its handle and the litres that stand over its pipe's port in the cistern as the room starts: what that tap,
 * opened alone, runs into the bucket. The questions name the taps by this order, not by their pipes' heights, so that
 * their words do not say which tap has the most water over it; the first view shows it.
 */
function tapsFromLeft({ desc }: { desc: RoomDesc }): { handle: string; litres: number }[] {
  const cistern = desc.water!.tanks.find((tank) => tank.id === 'cistern')!;
  const floor = cistern.at[1] - cistern.size[1] / 2;
  const litresPerMetre = cistern.size[0] * cistern.size[2] * 1000;
  return desc.water!.pipes
    .filter((pipe) => pipe.from.tank === 'cistern' && pipe.valve)
    .map((pipe) => {
      const handle = desc.handles.find((candidate) => candidate.joint === pipe.valve!.joint)!;
      return {
        across: desc.bodies.find((body) => body.id === handle.body)!.at[0],
        handle: handle.name,
        litres: Math.max(0, cistern.water - (pipe.from.at[1] - floor) * litresPerMetre),
      };
    })
    .sort((left, right) => left.across - right.across)
    .map(({ handle, litres }) => ({ handle, litres }));
}

/** A tap's handle by its place from the left. */
const tapAt = ({ desc, place }: { desc: RoomDesc; place: number }): string => tapsFromLeft({ desc })[place].handle;

/**
 * The tap, by its place from the left, that by the room's own masses leaves the bucket holding enough that the
 * portcullis's pull, less the bucket's, puts less on the drum than its pin holds, and not so much that the bucket
 * outweighs the portcullis: the one the room's solution opens. Worked out from the room (its masses, pin, drum and
 * cistern), never from its version; the check then finds in the room that the crank lifts with it.
 */
function liftingTap({ sim }: { sim: Sim }): number {
  const desc = sim.desc;
  const portcullis = massOf({ sim, body: 'portcullis' }), bucket = massOf({ sim, body: 'bucket' });
  const pin = desc.pins[0];
  const radius = desc.cables.find((cable) => cable.drums.some((drum) => drum.joint === pin.joint))!.drums[0].radius;
  const capacity = (() => {
    const tank = desc.water!.tanks.find((candidate) => candidate.id === 'bucket')!;
    return tank.size[0] * tank.size[1] * tank.size[2] * 1000;
  })();
  const fits = tapsFromLeft({ desc }).flatMap(({ litres }, place) => {
    const water = Math.min(litres, capacity);
    const onDrum = (portcullis - bucket - water) * GRAVITY * radius;
    return onDrum < pin.breaks && bucket + water < portcullis ? [place] : [];
  });
  if (fits.length !== 1) throw new Error(`taps that fit: ${fits.length}`);
  return fits[0];
}

/** How far the portcullis stands above where it was first found, in metres. */
const risen = ({ sim }: { sim: Sim }): number =>
  sim.position('portcullis')[1] - atStart({ sim: new Sim(sim.desc) }).position('portcullis')[1];

/** How far the portcullis can rise, to its top stop, in metres: its slide's upper limit. */
const topOfSlide = ({ sim }: { sim: Sim }): number =>
  sim.desc.joints.find((joint) => joint.kind === 'slide' && joint.b === 'portcullis')!.limits![1];

/** The highest the portcullis rises over so many seconds after one click on a handle as first found, watched step by
 * step on a fresh room: one that rose and sank back rests where one that never rose does, which a witness played
 * through to rest cannot tell. */
function highestRise({ desc, handle, seconds }: { desc: RoomDesc; handle: string; seconds: number }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startHeight = sim.position('portcullis')[1];
  if (!sim.click(sim.handle(handle).id, 1, 1).ok) throw new Error(`${handle} refused its click`);
  const clickedAt = sim.time;
  let highest = 0;
  while (sim.time - clickedAt < seconds) {
    sim.step();
    highest = Math.max(highest, sim.position('portcullis')[1] - startHeight);
  }
  return highest;
}

/** A tap opened as first found, and its water left to run out (waiting costs nothing): one action. */
const openTap = ({ tap }: { tap: string }): SolutionStep[] => [{ click: tap, times: 1 }, { wait: 10 }];

// What the portcullis does once a tap is opened as first found and its water has run. Asked in the same words of three
// taps, so that no question marks one tap as the one that overfills.
const TAP_OUTCOMES = [
  'It stays down where it is',
  'It rises partway, then stops',
  'It rises all the way up',
  'It rises, then sinks back down',
];
/** Which of TAP_OUTCOMES a tap's witness left: the portcullis still on its sill, stopped plainly short of its top, up
 * within 10 cm of its top stop, or risen and come down again by 30 cm or more. */
function tapOutcome({ sim, tap }: { sim: Sim; tap: string }): number {
  const now = risen({ sim }), highest = highestRise({ desc: sim.desc, handle: tap, seconds: 25 });
  if (highest - now >= 0.3) return 3;
  if (highest < 0.01) return 0;
  if (now >= topOfSlide({ sim }) - 0.1) return 2;
  return now >= SEEN.metres && now <= topOfSlide({ sim }) - 0.2 ? 1 : -1;
}

/** The check of a question on the tap so many places from the left: opened alone, and what the portcullis does. */
const tapCheck = ({ place }: { place: number }) => ({
  witness: ({ sim }: { sim: Sim }) => openTap({ tap: tapAt({ desc: sim.desc, place }) }),
  read: ({ sim }: { sim: Sim }) => tapOutcome({ sim, tap: tapAt({ desc: sim.desc, place }) }),
});

/** The taps from the left, as the options of the question that asks which one lets the crank lift. */
const TAPS_FROM_LEFT = ['The leftmost tap', 'The second tap from the left', 'The third tap from the left', 'The rightmost tap'];

export default defineQuiz({
  room: 'portcullis-bucket',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // The target the same in all four, the green outline the first view shows; four end states, one of them right.
      // Said as the outline against "as high as it goes", the outline was the target a reader picks; said as the pin
      // against the cable, the pin was the shear pin a reader expects in a winch; against every tap left open (which
      // "opened alone" rules out), the pin was the one end that left the crank work to do, as a bucket under half full
      // does too.
      options: [
        'Raise the portcullis into its outline, the winch\'s pin in place',
        'Raise the portcullis into its outline, the bucket full to the brim',
        'Raise the portcullis into its outline, the cistern drained dry',
        'Raise the portcullis into its outline, the bucket under half full',
      ],
      answer: 0,
      witness: 'The first view shows the portcullis\'s green outline 1.3 m up in the arch; the solve (the one tap that leaves the bucket about 31 of its 48 litres, then twelve clicks of the crank) ends with it in the outline and the pin in place, the bucket about two-thirds full, neither under half nor to the brim, and water still in the cistern. With the bucket under half full (24 litres or less) the crank shears the pin and lifts nothing; a bucket overfilled hauls it right up, 12 cm past the outline, and nothing is solved. The goal is "Raise the portcullis into its outline without breaking the winch\'s pin."',
    },
    {
      id: 'pulleys-count',
      kind: 'perception',
      text: 'How many pulleys hang from the wooden beam above the arch?',
      options: ['Two', 'Three', 'Four', 'Six'],
      answer: 2,
      witness: 'The first view, in every version: four grey pulleys under the head beam, two over the arch\'s left side carrying the bucket\'s cable, two over its right side carrying the winch\'s.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The pulleys are drawn on the fixed frame: discs of 5 to 10 cm radius under the beam, 2.9 m up or more.
          const pulleys = sim.desc.bodies.filter((body) => body.fixed).flatMap((body) => body.parts.filter((piece) =>
            piece.shape.kind === 'cylinder' && piece.shape.radius >= 0.05 && piece.shape.radius <= 0.1 && body.at[1] + piece.at[1] >= 2.9));
          return [2, 3, 4, 6].indexOf(pulleys.length);
        },
      },
    },
    {
      id: 'crank-click',
      kind: 'wiring',
      text: 'What does one click on the crank do?',
      // Two options in which the drive gives way (at once, or after a rise), so that a reader who takes the goal's pin
      // for a shear pin is left with two.
      options: [
        'The drum turns with it, and the portcullis rises a little',
        'It turns, but the drum and the portcullis stay still',
        'The drum turns, and the portcullis rises, then drops back',
        'It will not turn, and the drum and portcullis stay put',
      ],
      answer: 1,
      witness: 'Click the crank as first found (one action): it turns its sixth of a turn, but the bare portcullis pulls 37 kg on the drum, and before anything lifts the pin through the drum\'s flange shears and drops out; the drum and its yellow spoke stay where they were (under a degree), and the portcullis never leaves its sill, not even for a moment. The same in every version, the bucket empty.',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        read: ({ sim, motion }) => {
          const crankTurned = motion.get('crank')!.degrees >= SEEN.degrees, drumTurned = motion.get('drum')!.degrees >= SEEN.degrees;
          // Watched step by step on a fresh room: a portcullis that rose and dropped back rests where one that never
          // rose does.
          const highest = highestRise({ desc: sim.desc, handle: 'crank', seconds: 6 }), now = risen({ sim });
          if (!crankTurned) return drumTurned || highest >= SEEN.metres ? -1 : 3;
          if (highest < 0.01) return drumTurned ? -1 : 1;
          if (now >= SEEN.metres) return drumTurned ? 0 : -1;
          return highest - now >= SEEN.metres ? 2 : -1;
        },
      },
    },
    {
      id: 'bottom-tap',
      kind: 'intervention',
      text: 'If you open the leftmost of the four taps, what does the portcullis do?',
      options: TAP_OUTCOMES,
      answer: 2,
      witness: 'Click the leftmost tap, on the lowest pipe (one action): it runs 43 litres into the bucket in v0 and fills it to the brim and over in v1 and v2; at about 37 litres the bucket outweighs the portcullis, sinks to the foot of its rails and hauls it right up, 12 cm past its outline, where it hangs, the winch\'s cable slack. The same in every version: filling the bucket is too much.',
      check: tapCheck({ place: 0 }),
    },
    {
      id: 'second-tap',
      kind: 'intervention',
      text: 'If you open the second tap from the left, what does the portcullis do?',
      options: TAP_OUTCOMES,
      answer: [0, 2, 2],
      witness: 'Click the second tap from the left, on the second pipe up (one action). In v0 the cistern stands 31 litres over its pipe: the bucket takes them and stops, short of the portcullis\'s 40 kg, and the portcullis stays on its sill (this is v0\'s tap). In v1 (43 litres) and v2 (the bucket filled and over) the bucket outweighs it and hauls it right up past its outline.',
      check: tapCheck({ place: 1 }),
    },
    {
      id: 'third-tap',
      kind: 'intervention',
      text: 'If you open the third tap from the left, what does the portcullis do?',
      options: TAP_OUTCOMES,
      answer: [0, 0, 2],
      witness: 'Click the third tap from the left, on the third pipe up (one action). In v0 (19 litres over its pipe) and v1 (31, v1\'s tap) the bucket stops short of the portcullis\'s weight and the portcullis stays on its sill; in v2 (43 litres) the bucket outweighs it and hauls it right up past its outline.',
      check: tapCheck({ place: 2 }),
    },
    {
      id: 'lifting-tap',
      kind: 'hidden',
      text: 'Which tap, opened alone, lets the crank then lift the portcullis?',
      options: TAPS_FROM_LEFT,
      answer: [1, 2, 3],
      witness: 'Open the tap that leaves the bucket about 31 litres, then click the crank once (two actions, the solution\'s first): the bucket takes 34 of the portcullis\'s 40 kg, the pin holds, and the portcullis rises 11 cm a click (twelve to the outline, the solve). The second tap from the left in v0, the third in v1, the rightmost in v2. Any tap to its right leaves too little (the crank shears the pin at its first click), any to its left too much (the bucket hauls the portcullis up before the crank is touched, and the crank only winds in slack).',
      check: {
        witness: ({ sim }) => [...openTap({ tap: tapAt({ desc: sim.desc, place: liftingTap({ sim }) }) }), { click: 'crank', times: 1 }],
        read: ({ sim }) => {
          // One click lifts it about 11 cm, the pin whole; a bucket that hauled it up by itself leaves it 1.4 m up.
          const rose = risen({ sim });
          if (sim.broken(sim.desc.pins[0].id) || rose < SEEN.metres || rose > 0.4) return -1;
          return liftingTap({ sim });
        },
      },
    },
  ],
});
