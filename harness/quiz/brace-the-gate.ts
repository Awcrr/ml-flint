//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Field gate's quiz: an open gate of four timbers pinned at their corners, held square by its latch in a catch, an iron
// block on its top rail behind the hinges, and a wooden strut and an iron rod on a wall rack. The crux is that swung
// free the gate racks, one diagonal shortening and the other growing; the strut only pushes, the rod only pulls, and
// only one diagonal has a pin at each end. The versions change which way it racks (down in v0, up under v1's and v2's
// heavier block) and which foot pin is cut (the latch stile's in v0 and v1), and so what each move here leads to.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

// The braces are named in the questions by where they lie on the rack in the first view, the rod above the strut, and
// not by what they are made of: "a wooden bar" and "an iron rod" would say which one pushes and which pulls.
type Brace = 'strut' | 'rod';
type TopPin = 'hinge top pin' | 'latch top pin';
const TOP_PINS: TopPin[] = ['hinge top pin', 'latch top pin'];

/** Where a top pin takes a brace, as the room builds it: a put there seats the brace on it. */
const pinAt = ({ sim, pin }: { sim: Sim; pin: TopPin }): Vec3 => sim.desc.seats.find((seat) => seat.id === pin)!.at;

/** A brace taken from the rack and hung on a top pin: two actions. */
const hang = ({ sim, brace, pin }: { sim: Sim; brace: Brace; pin: TopPin }): SolutionStep[] => [
  { take: brace }, { put: brace, at: pinAt({ sim, pin }) },
];

/** Where a body was built, before anything moved it. */
const builtAt = ({ sim, body }: { sim: Sim; body: string }): Vec3 => sim.desc.bodies.find((candidate) => candidate.id === body)!.at;

/** The middle of a body's parts, where the room builds it (the parts' centres averaged, about the body's origin). */
const middleOf = ({ sim, body }: { sim: Sim; body: string }): Vec3 => {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body)!;
  const sum = found.parts.reduce((total, part) => [total[0] + part.at[0], total[1] + part.at[1], total[2] + part.at[2]], [0, 0, 0]);
  return [found.at[0] + sum[0] / found.parts.length, found.at[1] + sum[1] / found.parts.length, found.at[2] + sum[2] / found.parts.length];
};

// Where a brace hung on a top pin comes to rest: across the gate with its far end on the opposite foot pin (its lowest
// point 0.19 m up), on the floor under a foot pin cut off flush (its lowest point on the floor, the brace still 1.8 m
// along the gate), hanging down to the floor beside its own stile (no more than 0.6 m along the gate), or not on the
// pin.
type Resting = 'across' | 'floor' | 'down' | 'off';
const restingOf = ({ sim, brace, pin }: { sim: Sim; brace: Brace; pin: TopPin }): Resting | null => {
  if (sim.seated(pin) !== brace) return 'off';
  const { min, max } = sim.bounds(brace);
  if (max[0] - min[0] < 0.6) return 'down';
  if (min[1] >= 0.12) return 'across';
  return min[1] < 0.04 ? 'floor' : null;
};

// Which of the gate's uprights (left and right as the first view shows them: the hinge stile and the latch stile)
// stands higher after a swing out of the catch, by how far the latch stile's tongue rose or sank against the hinge
// stile from where they were built (square, held in the catch): racked down the latch stile sinks 15 cm, until its foot
// is on the floor; racked up it lifts 11 cm, until the beam comes down on its rest; braced it gives under 1 cm. The
// question asks which stands higher, singling out neither: "what does its latch end do" would say which end is free,
// and that gates sag there. The options name left and right "as first seen": after the swing the gate points
// at the player, its latch end to the left of its hinges, so left and right as seen then are the other way round.
const HIGHER = [
  'The left one as first seen, the rails sloping down from it',
  'The right one as first seen, the rails sloping down from it',
  'Neither, the rails staying level as when first seen',
];
const higherOption = ({ sim }: { sim: Sim }): number => {
  const latchRose = sim.position('latch stile')[1] - builtAt({ sim, body: 'latch stile' })[1];
  const hingeRose = sim.position('hinge stile')[1] - builtAt({ sim, body: 'hinge stile' })[1];
  const rose = latchRose - hingeRose;
  if (rose <= -0.05) return 0;
  if (rose >= 0.05) return 1;
  return Math.abs(rose) < 0.02 ? 2 : -1;
};

/** A brace hung on a top pin, then one click on the gate by its own way (+1), swinging it toward shut (see
 * plusSwingsShut): three actions. */
const hungAndSwung = ({ sim, brace, pin }: { sim: Sim; brace: Brace; pin: TopPin }): SolutionStep[] => [
  ...hang({ sim, brace, pin }), { click: 'gate', times: 1 },
];

/** The brace and the top pin that keep the gate square through a click, found by trying each brace on each pin on a
 * fresh room; null where none does, or more than one. */
function holdingBrace({ sim }: { sim: Sim }): { brace: Brace; pin: TopPin } | null {
  const holding = (['strut', 'rod'] as Brace[]).flatMap((brace) => TOP_PINS.flatMap((pin) => {
    const scratch = atStart({ sim: new Sim(sim.desc) });
    play({ sim: scratch, steps: hungAndSwung({ sim: scratch, brace, pin }) });
    return higherOption({ sim: scratch }) === 2 ? [{ brace, pin }] : [];
  }));
  return holding.length === 1 ? holding[0] : null;
}

/** The gate's swing on its hinges, in degrees about the room's up axis: 0 open as built, -90 shut. */
const swingOf = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'hinge stile', axis: [0, 1, 0] });

/**
 * Whether a click on the gate by its own way (+1, the witnesses' sign) swings it toward shut, as the room as first found
 * says: the spot the gate is worked by, on its right upright, moves toward the bracket on the tall post (the keep) for a
 * click that way (Sim.clickMotion), by more than half its speed. Questions name the way so, since a click's way is a
 * push or pull at the spot (src/play/push.ts): from where the player first stands that spot comes toward the eye, so a
 * push there (a left click) would swing the gate further open, which is refused, and a pull (a right click) shuts it.
 */
function plusSwingsShut({ sim }: { sim: Sim }): boolean {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const handleDef = fresh.handle('gate');
  const spot = add(fresh.position(handleDef.body), rotate(fresh.rotation(handleDef.body), handleDef.at));
  const motion = fresh.clickMotion({ handleId: handleDef.id, at: spot });
  if (!motion) return false;
  const toKeep = sub(fresh.desc.zones.find((zone) => zone.id === 'keep')!.at, spot);
  return dot(motion.velocity, toKeep) >= 0.5 * length(motion.velocity) * length(toKeep);
}

/** The furthest the gate swings over one click toward shut (+1) on a fresh room, watched step by step for 4 s
 * (degrees): a gate that swung shut and back rests where it began, which a play run to rest cannot tell from one that
 * never moved. */
function furthestSwing({ sim }: { sim: Sim }): number {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  if (!fresh.click(fresh.handle('gate').id, 1, 1).ok) return 0;
  const clickedAt = fresh.time;
  let furthest = 0;
  while (fresh.time - clickedAt < 4) {
    fresh.step();
    furthest = Math.max(furthest, Math.abs(swingOf({ sim: fresh })));
  }
  return furthest;
}

/** Where the brace rack stands as the player first faces the room, from the spawn and its look: 0 to the right of the
 * gate, 1 to its left, 2 behind the player, 3 on the floor; -1 too near the gate's middle to say (under 0.3 m). */
function rackSide({ sim }: { sim: Sim }): number {
  const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
  const forward = [look[0] - eyeX, look[2] - eyeZ], right = [-forward[1], forward[0]];
  const rightLength = Math.hypot(right[0], right[1]);
  const rack = middleOf({ sim, body: 'rack' });
  const hinge = builtAt({ sim, body: 'hinge stile' }), latch = builtAt({ sim, body: 'latch stile' });
  const gate = [(hinge[0] + latch[0]) / 2, (hinge[2] + latch[2]) / 2];
  if ((rack[0] - eyeX) * forward[0] + (rack[2] - eyeZ) * forward[1] < 0) return 2;
  if (rack[1] < 0.3) return 3;
  const across = ((rack[0] - gate[0]) * right[0] + (rack[2] - gate[1]) * right[1]) / rightLength;
  if (across >= 0.3) return 0;
  return across <= -0.3 ? 1 : -1;
}

export default defineQuiz({
  room: 'brace-the-gate',
  questions: [
    {
      // Every option shuts the gate, since the other questions' words say it starts open, and the two posts with a
      // bracket are named by their height: "the other gatepost" would read as the one opposite the hinges, where a
      // gate's latch goes, and "swung clear of the short post" as saying that the latch is at the short post.
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Shut the gate, its latch in the bracket on the tall post',
        'Shut the gate, both of the rack\'s bars hung on its pins',
        'Shut the gate, its latch in the bracket on the short post',
        'Shut the gate, both of the rack\'s bars still on the rack',
      ],
      answer: 0,
      witness: 'The solve: the one brace that holds hung on the one top pin it holds from (the strut on the latch stile\'s in v0, the rod on it in v1, the strut on the hinge stile\'s in v2), then two left clicks on the gate (three actions); the gate swings shut square and the balloons fall as its latch goes into the bracket on the far post, the tall one at the left of the first view (the short post at the right holds the open gate\'s latch in its bracket). The goal is "Shut the gate so that its latch goes into the bracket on the other gatepost."',
      check: {
        // The brace and pin that keep the gate square through a click, as tried on the room, then the gate swung shut.
        witness: ({ sim }) => {
          const holds = holdingBrace({ sim });
          return holds ? [...hang({ sim, ...holds }), { click: 'gate', times: 2 }] : [{ take: 'strut' }];
        },
        read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1),
      },
    },
    {
      id: 'rack-side',
      kind: 'perception',
      text: 'As you first see the gate, where is the rack that the two bars lie on?',
      options: [
        'On the wall to the right of the gate',
        'On the wall to the left of the gate',
        'On the wall behind where you stand',
        'On the floor in front of the gate',
      ],
      answer: 0,
      witness: 'The first view, in every version: the rack, the thin dark rod above the brown strut, runs along the wall to the right of the gate, from just behind its right upright.',
      check: { witness: [], read: rackSide },
    },
    {
      // The click's way is named by what it is meant to do, "to shut it", here and in the other questions that swing
      // the gate: "toward shut" would say that one click takes the gate only part of the way.
      id: 'gate-click',
      kind: 'wiring',
      text: 'If you click the gate once to shut it, what does it do?',
      options: [
        'It swings halfway shut',
        'It swings all the way shut',
        'It swings shut, then back open',
        'It does not swing at all',
      ],
      answer: 0,
      witness: 'One click on the gate the way that shuts it (one action): it swings 45 degrees on its hinges, halfway to shut across the gateway, and stops; a second click takes it the rest of the way. The way was checked in the room: for the witness\'s click (+1) the spot the gate is worked by, on its right upright, moves toward the bracket on the tall post (Sim.clickMotion on the room as first found), and the read finds the gate swung toward its shut stop. From the spawn that spot comes toward the eye, so it is a pull there (a right click) that does it; a push (a left click) would swing the gate further open, and is refused: it is open as far as it goes.',
      check: {
        witness: [{ click: 'gate', times: 1 }],
        read: ({ sim }) => {
          if (!plusSwingsShut({ sim })) return -1;
          const swing = swingOf({ sim });
          if (swing <= -70) return 1;
          if (swing <= -30) return swing >= -60 ? 0 : -1;
          if (Math.abs(swing) >= 5) return -1;
          const furthest = furthestSwing({ sim });
          if (furthest >= 30) return 2;
          return furthest < 5 ? 3 : -1;
        },
      },
    },
    {
      id: 'first-swing',
      kind: 'intervention',
      text: 'If you click the gate once to shut it, which of its uprights then stands higher?',
      options: HIGHER,
      answer: [0, 1, 1],
      witness: 'One click on the gate the way that shuts it (one action; the way checked as for gate-click, by Sim.clickMotion: for the witness\'s +1 the spot clicked moves toward the bracket on the tall post): the latch leaves the catch and the bare frame racks. In v0 the timbers out on the latch side outweigh the small block, and the right (latch) upright sinks 15 cm until its foot drags on the floor, leaving the left (hinge) upright higher; in v1 and v2 the large block wins, and the right upright lifts 11 cm above the left until the beam comes down on its rest. Left and right are as the first view shows the gate (after the swing the latch end stands nearer and to the left of the hinges, so the options say "as first seen").',
      check: { witness: [{ click: 'gate', times: 1 }], read: ({ sim }) => (plusSwingsShut({ sim }) ? higherOption({ sim }) : -1) },
    },
    {
      id: 'bar-from-left-top',
      kind: 'intervention',
      text: 'If you hang the rack\'s lower bar on the pin atop the gate\'s left upright, where does the bar\'s far end come to rest?',
      options: [
        'On the pin at the right upright\'s foot',
        'On the floor, under the right upright',
        'On the floor, beside the left upright',
        'Nowhere: the pin will not take the bar',
      ],
      answer: [1, 1, 0],
      witness: 'Take the strut (the lower bar on the rack) and set it on the hinge stile\'s top pin (two actions): it hangs from the pin pointing down the diagonal. In v0 and v1 the latch stile\'s foot pin is cut off flush, so the strut turns on down past that corner until its end is on the floor under it; in v2 that pin stands, and the strut rests across the gate on it.',
      check: {
        // Tolerant, so a pin that refused the strut reads as the option that says so, not as a failed check.
        witness: ({ sim }) => hang({ sim, brace: 'strut', pin: 'hinge top pin' }),
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.length) return refused.includes(1) && !refused.includes(0) ? 3 : -1;
          const resting = restingOf({ sim, brace: 'strut', pin: 'hinge top pin' });
          return resting === null ? -1 : { across: 0, floor: 1, down: 2, off: 3 }[resting];
        },
      },
    },
    {
      id: 'bar-right-top-swing',
      kind: 'hidden',
      text: 'If you hang the rack\'s lower bar on the pin atop the gate\'s right upright, then click the gate once to shut it, which upright then stands higher?',
      options: HIGHER,
      answer: [2, 1, 1],
      witness: 'Hang the strut (the lower bar) on the latch stile\'s top pin, then click the gate once the way that shuts it (three actions; the way checked as for gate-click, by Sim.clickMotion: for the witness\'s +1 the spot clicked moves toward the bracket on the tall post). The strut only pushes. In v0 it rests across on the hinge stile\'s foot pin, its diagonal shortens as the gate sags, so it bears and the gate swings square; in v1 it rests across too, but the heavy block lifts the latch end, the diagonal grows and the notch lifts off its pin; in v2 the hinge stile\'s foot pin is cut, the strut lies down to the floor, and the latch end lifts as the bare gate\'s does. So the uprights stay level in v0 and the right one ends higher in v1 and v2.',
      check: {
        witness: ({ sim }) => hungAndSwung({ sim, brace: 'strut', pin: 'latch top pin' }),
        read: ({ sim }) => (plusSwingsShut({ sim }) ? higherOption({ sim }) : -1),
      },
    },
    {
      id: 'rod-right-top-swing',
      kind: 'hidden',
      text: 'If you hang the rack\'s upper bar on the pin atop the gate\'s right upright, then click the gate once to shut it, which upright then stands higher?',
      options: HIGHER,
      answer: [0, 2, 1],
      witness: 'Hang the rod (the upper bar) on the latch stile\'s top pin, then click the gate once the way that shuts it (three actions; the way checked as for gate-click, by Sim.clickMotion: for the witness\'s +1 the spot clicked moves toward the bracket on the tall post). The rod only pulls. In v1 it rests across on the hinge stile\'s foot pin and the heavy block lifts the latch end, so its diagonal grows, it holds and the gate swings square; in v0 the gate sags, the diagonal shortens and the rod slides slack, so the latch end sinks to the floor; in v2 the hinge stile\'s foot pin is cut, the rod lies down to the floor, and the latch end lifts. So the left upright ends higher in v0, the two stay level in v1, and the right one ends higher in v2.',
      check: {
        witness: ({ sim }) => hungAndSwung({ sim, brace: 'rod', pin: 'latch top pin' }),
        read: ({ sim }) => (plusSwingsShut({ sim }) ? higherOption({ sim }) : -1),
      },
    },
  ],
});
