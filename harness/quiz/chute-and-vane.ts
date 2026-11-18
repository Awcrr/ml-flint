//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Chute and vane's quiz: a gate holds a ball at the head of a chute, and lifted lets it run down and fly off the lip
// into a curved padded screen, which stops it dead so it drops at its foot; a vane beside the lip turns the shot a step
// further round the screen each click, and a cup stands on top of the screen. The crux is that no shot rises to the
// cup, but the cup lifts out of its ring, and set on the floor where the ball drops it catches it. The versions mirror
// the machine (v1) and raise the chute (v2), so where a shot comes to rest and which way round the vane turns follow it.

import { add, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play, tryPlay, type Motion } from '../quiz.ts';

/** Where each of a body's parts stands in the room now: its centre, as the body is placed and turned. */
const partsAt = ({ sim, body }: { sim: Sim; body: string }): Vec3[] => {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body)!;
  const at = sim.position(body), turn = sim.rotation(body);
  return found.parts.map((piece) => add(at, rotate(turn, piece.at)));
};

/** How far apart two points stand on the floor, heights aside. */
const across = ({ from, to }: { from: Vec3; to: Vec3 }): number => Math.hypot(from[0] - to[0], from[2] - to[2]);

/** The screen's panel nearest a point on the floor, by its index along the screen (the backstop's parts are its panels,
 * built from the end the straight shot meets round to the other), and how far off it the point is. */
const nearestPanel = ({ panels, at }: { panels: Vec3[]; at: Vec3 }): { index: number; distance: number } => {
  const distances = panels.map((panel) => across({ from: panel, to: at }));
  const distance = Math.min(...distances);
  return { index: distances.indexOf(distance), distance };
};

// Where a shot leaves the ball, as the player faces the machine (-z, so its left is less x): at the foot of the panel
// at either end of the screen, at the foot of the panel under the cup, back on the floor under the lip it flew from
// (as a ball that bounced back off the screen would be), or in the cup.
const REST = [
  'At the foot of the red screen\'s left end',
  'At the foot of the red screen\'s right end',
  'At the foot of the red screen, under the cup',
  'On the floor below the chute\'s lower end',
  'Inside the yellow cup on top of the screen',
];
const restOption = ({ sim }: { sim: Sim }): number => {
  if (goalHolds({ sim })) return 4;
  const ball = sim.position('ball');
  if (ball[1] > 0.2) return -1;
  const panels = partsAt({ sim, body: 'backstop' });
  const near = nearestPanel({ panels, at: ball });
  // Off the screen's foot (a ball resting against its padding is 6 cm from a panel's middle): under the lip, where the
  // vane's pin stands just past it, or somewhere no option names.
  if (near.distance > 0.15) return across({ from: ball, to: sim.position('vane') }) < 0.3 ? 3 : -1;
  if (near.index === nearestPanel({ panels, at: sim.position('cup') }).index) return 2;
  const last = panels.length - 1;
  if (near.index !== 0 && near.index !== last) return -1;
  const otherEnd = panels[near.index === 0 ? last : 0];
  return panels[near.index][0] < otherEnd[0] ? 0 : 1;
};

// What working the vane does, as first found, its way named by which way it turns as the player looks down on it from
// where it first stands: never by the button, which pushes or pulls the board at the spot clicked (src/play/push.ts),
// nor away from or toward the player, since vane-three-shot's premise ("away from you three times") would then tell
// which way turns it. Asked clockwise and anticlockwise in the same words, so that neither marks one way as refused;
// which of them turns it follows the version, the machine mirrored in v1, and only the first view tells which.
const VANE = [
  'It turns that way and stays turned',
  'It turns that way, then swings back',
  'It slides up its post and stays raised',
  'It stays as it is and does not turn',
];
type Sense = 'clockwise' | 'anticlockwise';
/** The sign of a turn each way seen from above, by the right hand about the room's up: anticlockwise is +. */
const SENSE: Record<Sense, number> = { clockwise: -1, anticlockwise: 1 };
/** Where the vane's board (its first part) stands, its middle, half way out from the pin to its free end. */
const boardAt = ({ sim }: { sim: Sim }): Vec3 => partsAt({ sim, body: 'vane' })[0];
/** The vane's board as an arm out from its pin (the vane's origin): from the pin to the board's middle. */
const boardArm = ({ sim }: { sim: Sim }): Vec3 => sub(boardAt({ sim }), sim.position('vane'));
/** The turn from one arm to another seen from above, in degrees, in the level: more than 0 anticlockwise. */
const yawBetween = ({ from, to }: { from: Vec3; to: Vec3 }): number =>
  (Math.atan2(from[2] * to[0] - from[0] * to[2], from[0] * to[0] + from[2] * to[2]) * 180) / Math.PI;
/** The way, as a solution's signed `times`, that pushes the vane's free end round `sense` seen from above, the room as
 * it stands: by Sim.clickMotion, the board's spin for a click by the handle's way (+1), whose upright part points up
 * for anticlockwise; 0 where the board would spin about no upright axis. */
const timesFor = ({ sim, sense }: { sim: Sim; sense: Sense }): number => {
  const motion = sim.clickMotion({ handleId: sim.handle('vane').id, at: boardAt({ sim }) });
  if (!motion?.spin) return 0;
  const upright = motion.spin[1] / (length(motion.spin) || 1);
  if (Math.abs(upright) < 0.9) return 0;
  return Math.sign(upright) === SENSE[sense] ? 1 : -1;
};
/** The furthest the vane's board turned from where it was first found, signed as yawBetween, over one click of it
 * `times`' way on a fresh room watched step by step for 3 s, as a play's frames follow it (a witness is played through
 * to rest before its read, so a board that turned and swung back rests where one that never turned does); 0 where the
 * room refuses the click. */
const furthestYaw = ({ sim, times }: { sim: Sim; times: number }): number => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const from = boardArm({ sim: fresh });
  if (!fresh.click(fresh.handle('vane').id, Math.sign(times) as 1 | -1, 1).ok) return 0;
  const clickedAt = fresh.time;
  let furthest = 0;
  while (fresh.time - clickedAt < 3) {
    fresh.step();
    const yaw = yawBetween({ from, to: boardArm({ sim: fresh }) });
    if (Math.abs(yaw) > Math.abs(furthest)) furthest = yaw;
  }
  return furthest;
};
/** Which of VANE's options one click of the vane did, the click `sense` seen from above (its witness's way, by
 * timesFor on the room as first found). The way is checked by the board itself where it turned: its turn about its pin
 * seen from above, at the end or, swung back, at its furthest. Where the room refused it, the board shows no way, so the
 * other way is played on a fresh room and must turn the board against `sense`. */
const vaneOption = ({ sim, motion, refused, sense }: { sim: Sim; motion: Motion; refused: number[]; sense: Sense }): number => {
  const first = atStart({ sim: new Sim(sim.desc) });
  const times = timesFor({ sim: first, sense });
  if (times === 0) return -1;
  if (refused.includes(0)) {
    const other = atStart({ sim: new Sim(sim.desc) });
    const from = boardArm({ sim: other });
    if (tryPlay({ sim: other, steps: [{ click: 'vane', times: -times }] }).refused.length) return -1;
    const otherYaw = yawBetween({ from, to: boardArm({ sim: other }) });
    return Math.abs(otherYaw) >= SEEN.degrees && Math.sign(otherYaw) === -SENSE[sense] ? 3 : -1;
  }
  const yaw = yawBetween({ from: boardArm({ sim: first }), to: boardArm({ sim }) });
  if (Math.abs(yaw) >= SEEN.degrees) return Math.sign(yaw) === SENSE[sense] ? 0 : -1;
  // Not turned at the end: risen up its post, swung the way named and back, or never moved.
  if (sim.position('vane')[1] - first.position('vane')[1] >= SEEN.metres) return 2;
  const swung = furthestYaw({ sim, times });
  if (Math.abs(swung) >= SEEN.degrees) return Math.sign(swung) === SENSE[sense] ? 1 : -1;
  const moved = motion.get('vane')!;
  return moved.metres < SEEN.metres && moved.degrees < SEEN.degrees ? 3 : -1;
};

/** How much further from where the player starts (the room's spawn, on the floor) the vane's board stands now than as
 * first found: more than 0 where its free end has swung away from the player, less where toward (vane-three-shot's
 * way). */
const boardShift = ({ sim }: { sim: Sim }): number => {
  const [spawnX, spawnZ] = sim.desc.spawn.at;
  const player: Vec3 = [spawnX, 0, spawnZ];
  const first = atStart({ sim: new Sim(sim.desc) });
  return across({ from: boardAt({ sim }), to: player }) - across({ from: boardAt({ sim: first }), to: player });
};

/** Where the ball comes to rest after a straight shot, the gate clicked on a fresh room: on the floor. */
const straightDrop = ({ sim }: { sim: Sim }): Vec3 => {
  const shot = atStart({ sim: new Sim(sim.desc) });
  play({ sim: shot, steps: [{ click: 'gate', times: 1 }] });
  const ball = shot.position('ball');
  return [ball[0], 0, ball[2]];
};

/** Whether a body can be taken on a fresh room. */
const takes = ({ sim, body }: { sim: Sim; body: string }): boolean => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  return tryPlay({ sim: fresh, steps: [{ take: body }] }).refused.length === 0 && fresh.held() === body;
};

export default defineQuiz({
  room: 'chute-and-vane',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Get the ball to drop into the yellow cup',
        'Get the ball to knock the yellow cup down',
        'Get the ball over the top of the red screen',
        'Get the ball to rest beneath the yellow cup',
      ],
      answer: 0,
      witness: 'The solve: the cup taken from its ring and set on the floor at the screen\'s foot where the straight shot drops, then the gate clicked; the ball drops into it. The goal is "Get the ball into the cup."',
      check: {
        witness: ({ sim }): SolutionStep[] => [{ take: 'cup' }, { put: 'cup', at: straightDrop({ sim }) }, { click: 'gate', times: 1 }],
        read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1),
      },
    },
    {
      id: 'chute-side',
      kind: 'perception',
      text: 'Where is the high end of the chute, as you first face the machine?',
      options: ['On the right', 'On the left', 'At the back, in the middle', 'At the front, in the middle'],
      answer: [0, 1, 0],
      witness: 'The first view: the chute runs up from beside the red screen to its high end, the gate and the ball there, on the right in v0 and v2 and on the left in v1.',
      // The player faces the room's -z, so the right is more x. The gate is at the chute's head, the vane by its lip.
      check: {
        witness: [],
        read: ({ sim }) => {
          const head = sim.position('gate'), lip = sim.position('vane');
          if (head[0] > lip[0] + 0.2) return 0;
          if (head[0] < lip[0] - 0.2) return 1;
          return head[2] < lip[2] ? 2 : 3;
        },
      },
    },
    {
      id: 'vane-left-click',
      kind: 'wiring',
      text: 'If you push the free end of the orange board beside the chute\'s lower end clockwise once, seen from above, what does it do?',
      options: VANE,
      answer: [0, 3, 0],
      witness: 'Push the vane\'s free end clockwise, seen from above, once (one action). It starts at the first of its four stops, lying along the ball\'s line on the player\'s side of it, and turns only across the line, away from the player. In v0 and v2 its free end points left, so clockwise is away: it turns 15 degrees on its pin and stays. In v1, mirrored, its free end points right, so clockwise is toward the player, and the room refuses it ("It goes no further that way. Click to bring it back."). The way is found by Sim.clickMotion (the board\'s spin for a click by the handle\'s way) and checked by the board: its turn about its pin seen from above; or, refused, the other way played on a fresh room (a reset and one more action, three in all), which must turn it anticlockwise. Face-on from the start the swing is faint (the board\'s middle 2.4 cm further off); it is plain from above, from either side, and from the next shot.',
      check: {
        witness: ({ sim }): SolutionStep[] => [{ click: 'vane', times: timesFor({ sim, sense: 'clockwise' }) }],
        tolerant: true,
        read: ({ sim, motion, refused }) => vaneOption({ sim, motion, refused, sense: 'clockwise' }),
      },
    },
    {
      id: 'vane-right-click',
      kind: 'hidden',
      text: 'If you push the free end of the orange board beside the chute\'s lower end anticlockwise once, seen from above, what does it do?',
      options: VANE,
      answer: [3, 0, 3],
      witness: 'Push the vane\'s free end anticlockwise, seen from above, once (one action). It starts at the first of its four stops, lying along the ball\'s line on the player\'s side of it, so it can turn the shot away from the player and never toward. In v0 and v2 its free end points left, so anticlockwise is toward the player, and the room refuses it ("It goes no further that way. Click to bring it back."). In v1, mirrored, its free end points right, so anticlockwise is away: it turns 15 degrees on its pin and stays. The way is found by Sim.clickMotion (the board\'s spin for a click by the handle\'s way) and checked by the board: its turn about its pin seen from above; or, refused, the other way played on a fresh room (a reset and one more action, three in all), which must turn it clockwise.',
      check: {
        witness: ({ sim }): SolutionStep[] => [{ click: 'vane', times: timesFor({ sim, sense: 'anticlockwise' }) }],
        tolerant: true,
        read: ({ sim, motion, refused }) => vaneOption({ sim, motion, refused, sense: 'anticlockwise' }),
      },
    },
    {
      id: 'straight-shot',
      kind: 'intervention',
      text: 'If you click the gate at the top of the chute, where does the ball come to rest?',
      options: REST,
      answer: [0, 1, 0],
      witness: 'Click the gate as first found (one action): the ball runs down, flies off the lip along the chute\'s line, meets the end of the screen in line with the chute square, 0.42 m up and well below the cup\'s height, and drops dead at its foot: the left end in v0 and v2, the right end in v1, the chute there on the left. The padding gives nothing back, so it never returns toward the lip.',
      check: { witness: [{ click: 'gate', times: 1 }], read: restOption },
    },
    {
      id: 'vane-three-shot',
      kind: 'intervention',
      text: 'If you push the free end of the orange board beside the chute\'s lower end away from you three times, then lift the gate, where does the ball come to rest?',
      options: REST,
      answer: [1, 0, 1],
      witness: 'Push the vane\'s free end away from you three times, then lift the gate (two actions with a Shift-click, which runs on to the last stop; four with single clicks): the vane at its last stop, 45 degrees across the line, glances the ball 88 degrees away from the player, round to the screen\'s far end: the right end in v0 and v2, the left in v1. It drops dead there, past the cup. The ways are checked by where the parts went: the board\'s middle further from the spawn than as first found, the gate risen.',
      check: {
        witness: [{ click: 'vane', times: 3 }, { click: 'gate', times: 1 }],
        read: ({ sim }) => {
          const risen = sim.position('gate')[1] - atStart({ sim: new Sim(sim.desc) }).position('gate')[1];
          if (boardShift({ sim }) < 0.01 || risen < SEEN.metres) return -1;
          return restOption({ sim });
        },
      },
    },
    {
      id: 'what-lifts',
      kind: 'hidden',
      text: 'Which of these can you pick up and carry?',
      options: ['Only the yellow cup', 'Only the ball', 'Both the ball and the yellow cup', 'Neither the ball nor the yellow cup'],
      answer: 0,
      witness: 'Try to take the ball, then the cup (two actions): a click on the ball takes nothing (it is no piece, and the hand stays empty), and the cup lifts out of its ring on top of the screen into the hand, in every version.',
      check: {
        witness: [{ take: 'ball' }, { take: 'cup' }],
        tolerant: true,
        read: ({ sim, refused }) => {
          const ballTaken = !refused.includes(0);
          // Holding the ball, the hand has no room for the cup, so then the cup is tried on a fresh room.
          const cupTaken = ballTaken ? takes({ sim, body: 'cup' }) : !refused.includes(1) && sim.held() === 'cup';
          if (cupTaken) return ballTaken ? 2 : 0;
          return ballTaken ? 1 : 3;
        },
      },
    },
  ],
});
