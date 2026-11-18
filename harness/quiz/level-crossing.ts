//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Level crossing's quiz: a model railway crosses a lane, its back rail cut into five stretches, each holding in one of
// five relays in a glass case behind the track: four work the signal arms on its roof, the fifth the bolt that holds the
// white gate open. The crux is that metal square across a stretch's rails lets its relay go: the brass bar does it, and
// the lever only strains at the bolted gate. The versions change which stretch each relay is wired to, so which stretch
// shuts the gate, and what the bar does on a stretch, follow the version.

import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import { SEEN, atStart, defineQuiz, goalHolds, turned, visiblyMoved, type Motion } from '../quiz.ts';

/** The rails' tops, where a piece laid on them is put (the room's RAIL_TOP: table 0.62, sleepers 1 cm, rails 2 cm). */
const RAIL_TOP = 0.65;

/** The five stretches of the back rail, by body, left to right as the player faces the track (the player faces the
 * room's -z, so left is less x). The front rail runs unbroken under all five. */
const stretches = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.bodies.filter((body) => /^rail \d+$/.test(body.id)).map((body) => body.id)
    .sort((first, second) => sim.position(first)[0] - sim.position(second)[0]);
const STRETCH = { farLeft: 0, nearLeft: 1, crossing: 2, nearRight: 3, farRight: 4 } as const;

/** The stretches as the options name them, left to right. */
const STRETCHES = [
  'The stretch at the far left end of the track',
  'The stretch nearest the lane on its left',
  'The stretch between the lane\'s boards',
  'The stretch nearest the lane on its right',
  'The stretch at the far right end of the track',
];

/** The middle of a stretch, on the rails' tops, halfway between the front rail and its own length of back rail. */
const middleOf = ({ sim, stretch }: { sim: Sim; stretch: number }): Vec3 => {
  const rail = stretches({ sim })[stretch];
  return [sim.position(rail)[0], RAIL_TOP, (sim.position('front rail')[2] + sim.position(rail)[2]) / 2];
};

/** Take the brass bar and lay it square across both rails at a stretch's middle: two actions. */
const barAcross = ({ stretch }: { stretch: number }) => ({ sim }: { sim: Sim }): SolutionStep[] => [
  { take: 'brass bar' }, { put: 'brass bar', at: middleOf({ sim, stretch }), yaw: 90 },
];

/** The stretch the gate's relay is wired to, by the room's own wiring: the wire from the gate coil to a length of back
 * rail, as a player traces the blue wire from the case's left end. */
function gateStretch({ sim }: { sim: Sim }): number {
  const ends = sim.desc.electric.wires.flatMap((wire) => [[wire.from.body, wire.to.body], [wire.to.body, wire.from.body]]);
  const rail = ends.find(([coil, other]) => coil === 'gate coil' && /^rail \d+$/.test(other))?.[1];
  if (!rail) throw new Error('no wire from the gate coil to a stretch of rail');
  return stretches({ sim }).indexOf(rail);
}

/** The four signal arms on the case's roof, left to right as the player faces them. */
const signalArms = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.bodies.filter((body) => /^signal arm \d+$/.test(body.id)).map((body) => body.id)
    .sort((first, second) => sim.position(first)[0] - sim.position(second)[0]);

// What the bar laid square across a stretch leads to, as first found, asked of two stretches in the same words: a signal
// arm dropping 45 degrees to danger, the gate swinging 90 degrees shut across the lane, or nothing. The rightmost arm is
// no asked stretch's answer here. (The wagons, on wooden wheels, short nothing anywhere: asked, "nothing" would be right
// for the obvious first try, which genre gives away, so they are not asked.)
const OUTCOME = [
  'The leftmost signal arm drops',
  'The second signal arm from the left drops',
  'The third signal arm from the left drops',
  'The white gate swings shut',
  'Nothing on the case or at the gate moves',
];
/** Which of OUTCOME's options a witness left: the one arm that dropped, the gate swung shut with every arm still up, or
 * nothing moved; -1 for two arms, an arm and the gate, or the rightmost arm. */
function outcomeOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  const dropped = signalArms({ sim }).flatMap((arm, index) => (visiblyMoved({ motion, body: arm }) ? [index] : []));
  const gate = motion.get('gate')!.degrees;
  if (gate >= 45) return dropped.length === 0 ? 3 : -1;
  if (gate >= SEEN.degrees) return -1;
  if (dropped.length === 0) return 4;
  return dropped.length === 1 && dropped[0] <= 2 ? dropped[0] : -1;
}

/** Whether the brass bar lies square across the track at rest, its length along the room's z within 25 degrees. */
const barSquareAcross = ({ sim }: { sim: Sim }): boolean =>
  sim.held() !== 'brass bar' && Math.abs(rotate(sim.rotation('brass bar'), [1, 0, 0])[2]) > Math.cos((25 * Math.PI) / 180);

/** How far the gate's leaf reaches from its hinge, along the gate's -z as built (the room's LEAF). */
const GATE_LEAF = 0.54;
/**
 * Where the white gate lies at rest, as the goal's options name it: its leaf along the track and reaching in over the
 * lane, so across the lane, from the lane's right (0) or left (1) edge, by where its hinge stands; or its leaf across the
 * track, spanning both rails, left (2) or right (3) of the lane, by where its hinge stands; -1 for neither (open along
 * the lane's edge, or part way).
 */
function gateOption({ sim }: { sim: Sim }): number {
  const hinge = sim.position('gate'), leaf = rotate(sim.rotation('gate'), [0, 0, -1]);
  const railZ = [sim.position('front rail')[2], sim.position(stretches({ sim })[STRETCH.crossing])[2]];
  const lane = sim.position(stretches({ sim })[STRETCH.crossing])[0];
  const square = Math.cos((25 * Math.PI) / 180);
  if (Math.abs(leaf[0]) > square) {
    if ((lane - hinge[0]) * leaf[0] <= 0) return -1;
    return hinge[0] > lane ? 0 : 1;
  }
  const farEnd = hinge[2] + GATE_LEAF * leaf[2];
  const spansRails = railZ.every((railAt) => (railAt - hinge[2]) * (railAt - farEnd) < 0);
  if (Math.abs(leaf[2]) > square && spansRails) return hinge[0] < lane ? 2 : 3;
  return -1;
}

/** The stretch a point along the track is over: the one whose length of back rail has its middle nearest. */
const stretchAt = ({ sim, at }: { sim: Sim; at: Vec3 }): number => {
  const offs = stretches({ sim }).map((rail) => Math.abs(sim.position(rail)[0] - at[0]));
  return offs.indexOf(Math.min(...offs));
};

// The lever turns about the room's x axis, a stop every 8 degrees from upright to its last at 40; its wire, slack by two
// stops and a little, comes taut against the gate, which the bolt holds open, past the second, and the lever strains to
// 19 degrees and gives back to the second, 16. Asked what stops it, not how far it goes: that a signal-box lever by a
// level crossing is held short is what an interlocking does, which picked "part way, then no further" out of the words
// alone; here the interlocking's answer, a lock worked by a relay, is an option of its own, and wrong, and so is the
// weight under its pivot, which school physics might blame.
const LEVER = [
  'Its wire, come taut against the white gate',
  'A lock on its frame, worked by a relay in the case',
  'Its own last stop, all the way over',
  'The weight under its pivot, too heavy to lift',
];
/** Where the lever's grip, the handle's spot at its top, stands now. */
const leverGrip = ({ sim }: { sim: Sim }): Vec3 => {
  const lever = sim.handle('lever');
  return add(sim.position(lever.body), rotate(sim.rotation(lever.body), lever.at));
};
/** The player's eye where it first stands: the room's spawn, at eye height. */
const spawnEye = ({ sim }: { sim: Sim }): Vec3 => [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
/**
 * The way to click the lever (a solution's signed `times`) that brings its handle toward the player where it first
 * stands: the grip's velocity, as Sim.clickMotion gives it for a click by the handle's way, against the line of sight
 * from the spawn's eye to the grip. The lever turns about the room's x, which lies across the view, so its top plainly
 * comes nearer or goes away (cos 0.36 toward the eye, its handle's way, away from the back wall).
 */
function handleTowardYou({ sim }: { sim: Sim }): 1 | -1 {
  const lever = sim.handle('lever'), grip = leverGrip({ sim });
  const motion = sim.clickMotion({ handleId: lever.id, at: grip });
  if (!motion) throw new Error('a click does not move the lever\'s grip');
  const sight = sub(grip, spawnEye({ sim }));
  const toward = dot(motion.velocity, sight) / (length(motion.velocity) * length(sight));
  if (Math.abs(toward) < SIGHT_SQUARE) throw new Error(`the lever's grip moves across the line of sight (cos ${toward.toFixed(2)})`);
  return toward < 0 ? 1 : -1;
}
/** The lever's handle worked toward the player, five stops at once (one action). */
const leverTowardYou = ({ sim }: { sim: Sim }): SolutionStep[] => [{ click: 'lever', times: 5 * handleTowardYou({ sim }) }];

/** How much slack the lever's wire has now (metres): its length, less what the lever has wound in, against its path's
 * run. 1.2 cm as first found (drawn sagging a few centimetres along the back of the table), and a stop of the lever
 * takes up 0.56 cm. */
const wireSlack = ({ sim }: { sim: Sim }): number => {
  const path = sim.cablePath('gate wire');
  return sim.cableLength('gate wire') - path.slice(1).reduce((sum, point, index) => sum + length(sub(point, path[index])), 0);
};
/** Slack in the wire short of half a stop's take-up: come taut, drawn straight (the scene draws a cable with less than a
 * centimetre of slack straight). */
const WIRE_TAUT = 0.003;

/** How far five clicks at once, its handle toward the player, take the lever on a fresh room with its wire cut away
 * (degrees): to its last stop, 40, where nothing but the wire holds it. Not a move a player makes but the read's test of
 * the cause: neither a lock (it has none) nor the weight under its pivot (which balances it) stops it short. */
function leverWithoutWire({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim({ ...desc, cables: desc.cables.filter((cable) => cable.id !== 'gate wire') }) });
  // Sim.click takes the way (the handle's own way is 1), then how many stops.
  if (!sim.click(sim.handle('lever').id, handleTowardYou({ sim }), 5).ok) return 0;
  sim.settle(4);
  return Math.abs(turned({ sim, body: 'lever', axis: [1, 0, 0] }));
}
/** Which of LEVER's options stops the lever, five clicks at once, its handle toward the player: its last stop, over at
 * 36 degrees or past; its wire, resting part way over with the wire taut, the gate not stirred, and the same click on a
 * room without the wire taking it to its last stop; -1 for a lever that did not move, or went over with its grip going
 * further from the spawn's eye, not toward it, or a gate that stirred, a wire still slack, or a lever held short with
 * no wire. */
function leverOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  const angle = Math.abs(turned({ sim, body: 'lever', axis: [1, 0, 0] }));
  if (angle < SEEN.degrees) return -1;
  const eye = spawnEye({ sim }), gripAtStart = leverGrip({ sim: atStart({ sim: new Sim(sim.desc) }) });
  if (length(sub(leverGrip({ sim }), eye)) >= length(sub(gripAtStart, eye))) return -1;
  if (angle >= 36) return 2;
  if (motion.get('gate')!.degrees >= SEEN.degrees || wireSlack({ sim }) > WIRE_TAUT) return -1;
  return leverWithoutWire({ desc: sim.desc }) >= 36 ? 0 : -1;
}

export default defineQuiz({
  room: 'level-crossing',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Across the lane or across the rails, each in two places, so that what a crossing gate is for (shutting the road
      // when a train comes) picks out two options, not one; the gate standing at the lane's right edge in the first
      // view, and its outline across the lane, pick out the right one. The lane's two are told apart by the edge the
      // gate swings from, not by behind or in front of the track, which a reader settled by the view (a gate in front
      // would hide the rails).
      options: [
        'Swing the white gate shut across the lane, from the lane\'s right edge',
        'Swing the white gate shut across the lane, from the lane\'s left edge',
        'Swing the white gate shut across the rails, left of the lane',
        'Swing the white gate shut across the rails, right of the lane',
      ],
      answer: 0,
      witness: 'The solve: the brass bar laid square across the stretch the gate\'s relay is wired to lifts the bolt, the gate, hinged behind the track at the lane\'s right edge, swings shut across the lane into its outline (drawn there in the first view) and balloons fall. The goal is "Close the crossing gate across the lane."',
      check: {
        witness: ({ sim }) => barAcross({ stretch: gateStretch({ sim }) })({ sim }),
        read: ({ sim }) => (goalHolds({ sim }) ? gateOption({ sim }) : -1),
      },
    },
    {
      id: 'case-where',
      kind: 'perception',
      text: 'Where does the case with signal arms on its roof stand, as you first face the table?',
      options: [
        'Behind the track, right of the lane',
        'Behind the track, left of the lane',
        'In front of the track, right of the lane',
        'In front of the track, left of the lane',
      ],
      answer: 0,
      witness: 'The first view, in every version: the green case with its glass front and four signals on its roof stands beyond the track, just right of the lane, the white gate open along the lane\'s right edge at its left end.',
      // The player faces the room's -z, so behind the track is less z than the rails', and right is more x than the
      // lane's, the middle stretch's.
      check: {
        witness: [],
        read: ({ sim }) => {
          const arms = signalArms({ sim }).map((arm) => sim.position(arm));
          const caseX = arms.reduce((sum, at) => sum + at[0], 0) / arms.length, caseZ = arms.reduce((sum, at) => sum + at[2], 0) / arms.length;
          const lane = sim.position(stretches({ sim })[STRETCH.crossing])[0];
          const railZ = [sim.position('front rail')[2], sim.position(stretches({ sim })[0])[2]];
          const right = caseX > lane;
          if (caseZ < Math.min(...railZ)) return right ? 0 : 1;
          if (caseZ > Math.max(...railZ)) return right ? 2 : 3;
          return -1;
        },
      },
    },
    {
      id: 'gate-stretch',
      kind: 'wiring',
      // Not "the relay at the case's left end", which would point a reader to the far left stretch, v0's answer.
      text: 'Which stretch of track is the white gate\'s relay wired to?',
      options: STRETCHES,
      answer: [STRETCH.farLeft, STRETCH.nearRight, STRETCH.farRight],
      witness: 'The solve (two actions): the brass bar laid square across the stretch the gate relay\'s blue wire runs to shorts its rails, the relay lets go, the bolt lifts and the gate swings shut. The far left stretch in v0 (the blue wire runs left behind the lane), the one in front of the case right of the lane in v1, the far right in v2. Tracing the blue wire shows it without a move.',
      check: {
        witness: ({ sim }) => barAcross({ stretch: gateStretch({ sim }) })({ sim }),
        read: ({ sim, motion }) => {
          if (!barSquareAcross({ sim }) || motion.get('gate')!.degrees < 45 || !goalHolds({ sim })) return -1;
          return stretchAt({ sim, at: sim.position('brass bar') });
        },
      },
    },
    {
      id: 'bar-at-lane',
      kind: 'intervention',
      text: 'If you set the bar by the lever down square across the rails between the lane\'s boards, what happens?',
      options: OUTCOME,
      answer: [1, 2, 0],
      witness: 'Take the bar and lay it square across the rails at the crossing (two actions), the stretch nearest the gate and the trap: it shorts that stretch, whose relay is always a signal\'s, and that signal\'s arm drops 45 degrees to danger, the gate staying open: the second arm from the left in v0, the third in v1, the leftmost in v2.',
      check: {
        witness: barAcross({ stretch: STRETCH.crossing }),
        read: ({ sim, motion }) => (barSquareAcross({ sim }) ? outcomeOption({ sim, motion }) : -1),
      },
    },
    {
      id: 'bar-far-right',
      kind: 'intervention',
      text: 'If you set the bar by the lever down square across the rails at the far right end of the track, what happens?',
      options: OUTCOME,
      answer: [0, 1, 3],
      witness: 'Take the bar from beside the lever and lay it square across the nearest rails, the far right stretch (two actions): the leftmost signal arm drops to danger in v0, the second from the left in v1; in v2 it is the gate\'s stretch, the bolt lifts and the gate swings shut, the solve.',
      check: {
        witness: barAcross({ stretch: STRETCH.farRight }),
        read: ({ sim, motion }) => (barSquareAcross({ sim }) ? outcomeOption({ sim, motion }) : -1),
      },
    },
    {
      // Hidden: what holds the lever back, its wire come taut against the gate, which the bolt holds open.
      id: 'lever-clicks',
      kind: 'hidden',
      // Five times, not "again and again". Its handle toward you, not by a mouse button: a click pushes the grip at the
      // spot clicked, so the button alone says no way; and the lever stands upright at its first stop, so worked the
      // other way it does not move at all. What stops it, not what it does: see LEVER.
      text: 'If you pull the handle of the red lever by the right end of the table toward you five times, what stops it?',
      options: LEVER,
      answer: 0,
      witness: 'Work the lever five stops at once with its handle coming toward you (one action): the handle\'s own way, as Sim.clickMotion at its grip says against the line of sight from the spawn\'s eye (cos -0.36, away from the back wall), and the read checks the grip ended nearer that eye. It goes over 8 degrees a click for two clicks, its wire along the back of the table, sagging a few centimetres as first found, drawn straight as its slack is taken up; then it strains to 19 degrees against the gate, which the bolt holds open and which does not stir, and gives back to 16, where it stays. The read checks the wire within 3 mm of taut and the gate unstirred, and that on the room with the wire cut away the same click takes the lever to its last stop, 40 degrees: no lock (it has none) and not the weight under its pivot, which balances it. Worked the other way it does not move: it stands at its first stop.',
      check: { witness: leverTowardYou, read: leverOption },
    },
  ],
});
