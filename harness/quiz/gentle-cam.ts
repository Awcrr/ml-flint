//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cams and shutter's quiz: a lamp shines at a target across the room, an iron shutter with a slot stands in the beam,
// a roller on the shutter's arm rests over a bare shaft that a weak crank turns, and three cams wait on a table to go
// on the shaft. The crux is that the steeper a cam climbs the harder the crank must push, so it turns only the cam that
// climbs to the slot least steeply, and only under a shutter light enough. The versions change the plate's thickness
// (its weight) and the slot's depth, so whether the crank turns the long cam up its flank follows the version.

import { solutionOf } from '../../src/core/builder.ts';
import { add, dot, length, quatFromEuler, rotate, scale, sub, type Quat, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import room from '../../src/rooms/gentle-cam.ts';
import { SEEN, atStart, defineQuiz, play, turned } from '../quiz.ts';

/** Where and how the room's own solution sets a cam on the shaft: stood up, its base circle under the roller. Any cam
 * goes on there. */
const ON_SHAFT = solutionOf(room, 0)[1] as { put: string; at: Vec3; rot: Vec3 };

/** The player's first view: where it stands, the way it faces along the floor, and its right hand, as (x, z). */
function viewOf({ sim }: { sim: Sim }): { at: [number, number]; forward: [number, number]; right: [number, number] } {
  const { at, look } = sim.desc.spawn;
  const run = [look[0] - at[0], look[2] - at[1]], size = Math.hypot(run[0], run[1]);
  const forward: [number, number] = [run[0] / size, run[1] / size];
  return { at, forward, right: [-forward[1], forward[0]] };
}

/** How far right of the player's first view a point stands, and how far ahead (metres). */
function asSeen({ sim, point }: { sim: Sim; point: Vec3 }): { across: number; ahead: number } {
  const { at, forward, right } = viewOf({ sim });
  const offset = [point[0] - at[0], point[2] - at[1]];
  return { across: offset[0] * right[0] + offset[1] * right[1], ahead: offset[0] * forward[0] + offset[1] * forward[1] };
}

/** The cams on the table, left to right as the first view shows them: by where the room builds them, so a cam since
 * moved to the shaft keeps its place. */
function camsLeftToRight({ sim }: { sim: Sim }): string[] {
  const cams = sim.desc.bodies.filter((body) => body.id.endsWith(' cam'));
  if (cams.length !== 3) throw new Error(`${cams.length} cams`);
  const across = ({ at }: { at: Vec3 }) => asSeen({ sim, point: at }).across;
  return cams.sort((first, second) => across({ at: first.at }) - across({ at: second.at })).map((body) => body.id);
}

/** The cam at a place on the table, as the player first sees it: its left end, its middle or its right end. */
const camAt = ({ sim, place }: { sim: Sim; place: 'left' | 'middle' | 'right' }): string =>
  camsLeftToRight({ sim })[{ left: 0, middle: 1, right: 2 }[place]];

/** That cam taken from the table and set on the shaft: two actions. */
const fitted = ({ cam }: { cam: string }): SolutionStep[] => [
  { take: cam },
  { put: cam, at: ON_SHAFT.at, rot: ON_SHAFT.rot },
];

/** Whether a cam is on the shaft now, in one of its seats. */
const onShaft = ({ sim, cam }: { sim: Sim; cam: string }): boolean =>
  sim.desc.seats.some((seat) => seat.id.startsWith('shaft seat') && sim.seated(seat.id) === cam);

/** How far the shaft has turned from as built, in degrees about the room's z axis, the way it runs. */
const shaftTurn = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'shaft', axis: [0, 0, 1] });

/** The hub of the crank, on the shaft's axis, in the room. */
function crankHub({ sim }: { sim: Sim }): Vec3 {
  const crank = sim.handle('crank');
  return add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
}

/** The line of sight from where the player first stands (the spawn, at eye height EYE) to the hub of the crank. */
const sightToCrank = ({ sim }: { sim: Sim }): Vec3 => sub(crankHub({ sim }), [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]]);

/** Which way of clicking (the sign of `times`) turns the crank clockwise as the player first sees it, worked out in the
 * room: a click by the handle's way (+1) spins the shaft as Sim.clickMotion says, and clockwise as the eye sees it is a
 * turn right-handed about the line of sight (src/play/push.ts). Throws where the crank is not seen face on enough to
 * say. */
function clockwiseTimes({ sim }: { sim: Sim }): 1 | -1 {
  const sight = sightToCrank({ sim });
  const spin = sim.clickMotion({ handleId: sim.handle('crank').id, at: crankHub({ sim }) })?.spin;
  if (!spin) throw new Error('a click does not turn the crank');
  const along = dot(spin, sight) / (length(spin) * length(sight));
  if (Math.abs(along) < TURN_SQUARE) throw new Error('the crank is not seen face on from where the player starts');
  return along > 0 ? 1 : -1;
}

/** How far the shaft has turned clockwise as the player first sees it, in degrees: its turn about the room's z axis,
 * signed by which way that axis runs along the line of sight to the crank. */
const shaftClockwise = ({ sim }: { sim: Sim }): number => shaftTurn({ sim }) * Math.sign(dot([0, 0, 1], sightToCrank({ sim })));

/** Whether the room has told the player, since last asked, that something held the shaft back short of a click's stop
 * ("Something is holding it back"). */
const shaftHeldBack = ({ sim }: { sim: Sim }): boolean =>
  sim.takeNotices().some((notice) => notice.kind === 'held back' && notice.body === 'shaft');

// The knob on the crank's arm, as the view draws it (src/view/handles.ts): the arm runs along the shaft's own x axis
// (the handle's normal lies along the shaft), its knob 13.5 cm out from the hub and 8.5 cm forward of it.
const KNOB_OUT = 0.135, KNOB_FORWARD = 0.085;
/** Where the knob on the crank's arm is, in the room, with the shaft turned as given. */
function knobAt({ sim, shaftAt, shaftRotation }: { sim: Sim; shaftAt: Vec3; shaftRotation: Quat }): Vec3 {
  const crank = sim.desc.handles.find((handle) => handle.name === 'crank')!;
  const arm: Vec3 = crank.along ?? [1, 0, 0];
  const local = add(add(crank.at, scale(arm, KNOB_OUT)), scale(crank.normal, KNOB_FORWARD));
  return add(shaftAt, rotate(shaftRotation, local));
}
/** How far the knob on the crank's arm has risen since the room was built, in metres. */
function knobRise({ sim }: { sim: Sim }): number {
  const shaft = sim.desc.bodies.find((body) => body.id === 'shaft')!;
  const built = knobAt({ sim, shaftAt: shaft.at, shaftRotation: quatFromEuler(shaft.rot) });
  return knobAt({ sim, shaftAt: sim.position('shaft'), shaftRotation: sim.rotation('shaft') })[1] - built[1];
}

// What ten clicks of the crank one way do with a cam on the shaft, as the frames and the room's words show it: the
// crank goes round all ten (40 degrees), or is held back partway (the room says so), or at the first click.
const TEN_CLICKS = [
  'The crank turns all ten clicks',
  'The crank is held back partway',
  'The crank is held back at the first click',
  'The cam slips round on the shaft',
];
/** Which of TEN_CLICKS's options ten clicks of the crank one way show, a cam fitted: by the handle's way (way 1) or the
 * other (way -1). */
function tenClicksOption({ sim, cam, way }: { sim: Sim; cam: string; way: 1 | -1 }): number {
  if (!onShaft({ sim, cam })) return 3;
  const turn = way * shaftTurn({ sim }), held = shaftHeldBack({ sim });
  // Ten clicks of 4 degrees: all of them is 40, and a stall shows a click or more short of it.
  if (!held && turn >= 34) return 0;
  if (!held) return -1;
  return turn < SEEN.degrees ? 2 : turn < 34 ? 1 : -1;
}

/** For a question that names no way: the TEN_CLICKS option that the witness's ten clicks
 * (`way`, played on `sim`) show and ten the other way, on a fresh room, show too, or -1 where the two ways differ. */
function tenClicksEitherWay({ sim, cam, way }: { sim: Sim; cam: string; way: 1 | -1 }): number {
  const witnessed = tenClicksOption({ sim, cam, way });
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps: [...fitted({ cam }), { click: 'crank', times: -way * 10 }] });
  const otherWay = tenClicksOption({ sim: fresh, cam, way: way === 1 ? -1 : 1 });
  return witnessed === otherWay ? witnessed : -1;
}

export default defineQuiz({
  room: 'gentle-cam',
  fewerFollowVersion: 'The versions change the shutter\'s weight and the slot\'s depth, which only a cam cranked a long '
    + 'way shows. In four actions (a cam fitted, ten clicks) only the long cam tells them apart, held back at the foot of '
    + 'its flank under the two heavier plates and turned on under the thinnest. The round cam is held back under the '
    + 'heavy plate only at its fifteenth click (five actions), no cam lifts the shutter 3 cm in ten clicks, and the slot '
    + 'reaches the beam only after some forty clicks or more.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four ways past the shutter, alike in form. The slot goes unnamed: named in one option, it would say which (the
      // slot's being there reads as the room's purpose), and the first view shows it plainly. Every option lets the
      // light through a gap: with "through" in the right one alone, the words would point to it as what opening a
      // shutter is for, where a shutter opened by lifting (a gap under it) or swinging (beside it) does as well.
      options: [
        'Light the target through a gap in the shutter',
        'Light the target through a gap under the shutter',
        'Light the target through a gap over the shutter',
        'Light the target through a gap beside the shutter',
      ],
      answer: 0,
      witness: 'The solve: the right cam on the shaft and cranked until the slot in the shutter stands on the beam, and the target lights through it. The goal is "Light the target through the slot in the iron shutter."',
    },
    {
      id: 'lamp-side',
      kind: 'perception',
      text: 'Where is the lamp, as you first see the room?',
      options: ['On the left', 'On the right', 'Straight ahead, by the back wall', 'Behind you'],
      answer: 0,
      witness: 'The first view, in every version: a blue lamp on a post at the left wall, its red beam running right to the shutter.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const lamp = sim.desc.emitters[0];
          const { across, ahead } = asSeen({ sim, point: sim.position(lamp.body) });
          if (ahead < 0) return 3;
          if (Math.abs(across) < 0.5) return 2;
          return across < 0 ? 0 : 1;
        },
      },
    },
    {
      id: 'left-click-way',
      kind: 'wiring',
      // Asked by where the crank's knob goes, the crank turned a way named as the player sees it, not by a mouse button:
      // a click pushes the crank at the spot clicked (src/play/push.ts), so which way it goes depends on where on it the
      // player clicks. The arm starts level and pointing right, as a guess without the view would have it, so how
      // far it goes is asked with which way: nothing in the words says how far a click turns the crank, short of the
      // bottom or past it. Clockwise, so that the one premise naming a way is not the way the right-hand cam turns.
      text: 'If you turn the crank five clicks clockwise, as you face it, which way does the knob at the end of its arm go?',
      options: [
        'It goes up, short of the top',
        'It goes up, over the top and down',
        'It goes down, short of the bottom',
        'It goes down, under the bottom and up',
      ],
      answer: 2,
      witness: 'Five clicks of the crank clockwise as the player first faces it (one Shift-click, one action): the crank\'s arm, pointing right at the start, turns 20 degrees clockwise with the bare shaft, so its knob drops about 5 cm, well short of the bottom of its round, the shutter staying where it is. The way is checked in the simulator: a click by the handle\'s way (times +1) spins the shaft, by Sim.clickMotion, about an axis pointing back along the line of sight from the spawn\'s eye to the crank\'s hub, so it turns anticlockwise as seen, and the witness clicks -5; the read wants the shaft turned clockwise as seen from there.',
      check: {
        witness: ({ sim }) => [{ click: 'crank', times: 5 * clockwiseTimes({ sim }) }],
        read: ({ sim }) => {
          const clockwise = shaftClockwise({ sim }), rise = knobRise({ sim });
          // The witness's way: clockwise as the player first sees the crank.
          if (clockwise < SEEN.degrees) return -1;
          // Within a quarter turn the knob, starting level, is short of the top or the bottom of its round.
          if (clockwise < 90) return rise >= SEEN.metres ? 0 : rise <= -SEEN.metres ? 2 : -1;
          // Past it, a turn clockwise as the player sees it has taken the knob, starting on the right, under the bottom.
          return 3;
        },
      },
    },
    {
      id: 'left-cam-ten-clicks',
      kind: 'intervention',
      text: 'If you put the cam from the table\'s left end on the crank\'s shaft, what do ten clicks of the crank, all one way, do?',
      options: TEN_CLICKS,
      answer: [1, 1, 0],
      witness: 'The long cam from the table\'s left end on the shaft, then ten clicks of the crank one way (four actions), either way alike: the check plays them both ways, each on a fresh room, and the two agree. Its base circle runs 30 degrees either side, then its flank climbs 7 cm in 24: under the two heavier plates the crank is held back at the flank\'s foot after seven or eight clicks ("Something is holding it back"); under the thinnest it turns all ten and the shutter starts up.',
      check: {
        witness: ({ sim }) => [...fitted({ cam: camAt({ sim, place: 'left' }) }), { click: 'crank', times: 10 }],
        read: ({ sim }) => tenClicksEitherWay({ sim, cam: camAt({ sim, place: 'left' }), way: 1 }),
      },
    },
    {
      id: 'middle-cam-ten-clicks',
      kind: 'intervention',
      // No way named, as in the left cam's question (the round cam is alike either way), so that the premises do not
      // hint which way the cam at the right end turns.
      text: 'If you put the cam from the middle of the table on the crank\'s shaft, what do ten clicks of the crank, all one way, do?',
      options: TEN_CLICKS,
      answer: 0,
      witness: 'The round cam from the table\'s middle on the shaft, then ten clicks of the crank one way (four actions), either way alike: the check plays them both ways, each on a fresh room, and the two agree. It climbs gently at first, and the crank turns all ten in every version, the shutter rising a few millimetres (under the heaviest plate it is held back only at the fifteenth click, 54 degrees round, a centimetre up).',
      check: {
        witness: ({ sim }) => [...fitted({ cam: camAt({ sim, place: 'middle' }) }), { click: 'crank', times: -10 }],
        read: ({ sim }) => tenClicksEitherWay({ sim, cam: camAt({ sim, place: 'middle' }), way: -1 }),
      },
    },
    {
      id: 'right-cam-which-way',
      kind: 'hidden',
      text: 'If you put the cam from the table\'s right end on the crank\'s shaft, which way, as you face the crank, will the crank turn it?',
      options: [
        'It turns anticlockwise; clockwise it is soon held back',
        'It turns clockwise; anticlockwise it is soon held back',
        'It turns either way, as far as you click',
        'It is held back at once, either way',
      ],
      answer: 0,
      witness: 'The stepped cam from the table\'s right end on the shaft, five clicks of the crank clockwise as the player first faces it, then five anticlockwise (four actions): turned clockwise, the roller meets the steep back of the thorn behind the snail\'s step and the crank is held back after about three clicks; turned anticlockwise, it climbs the gentle spiral and turns all five, in every version. The ways are checked in the simulator against the line of sight from the spawn\'s eye to the crank\'s hub, as in the knob\'s question: clockwise as seen is the handle\'s way back (times -1), the way the solution\'s clicks do not go.',
      check: {
        witness: ({ sim }) => [...fitted({ cam: camAt({ sim, place: 'right' }) }), { click: 'crank', times: 5 * clockwiseTimes({ sim }) }],
        read: ({ sim }) => {
          if (!onShaft({ sim, cam: camAt({ sim, place: 'right' }) })) return -1;
          // Five clicks of 4 degrees each way, clockwise and anticlockwise as the player first sees the crank: 20, and
          // held back where it falls 5 or more short.
          const clockwiseTurn = shaftClockwise({ sim });
          play({ sim, steps: [{ click: 'crank', times: -5 * clockwiseTimes({ sim }) }] });
          const anticlockwiseTurn = clockwiseTurn - shaftClockwise({ sim });
          const clockwiseOn = clockwiseTurn >= 15, anticlockwiseOn = anticlockwiseTurn >= 15;
          if (anticlockwiseOn && !clockwiseOn) return 0;
          if (clockwiseOn && !anticlockwiseOn) return 1;
          return anticlockwiseOn ? 2 : 3;
        },
      },
    },
  ],
});
