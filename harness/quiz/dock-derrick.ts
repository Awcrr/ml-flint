//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Dock derrick's quiz: a round granite block on the floor of a dry stone dock, a blue carriage on a girder over it with a
// winch whose thin cord is tied to the block, and a canal behind the dock's back wall that a wheel on the wall lets in.
// The crux is that the cord that snaps at the dry block's first lift holds it under water, 24 of its 62 kg borne there;
// the one question on that dry lift leaves school physics no option to pick out. The versions put the ledge on the left
// wall (v0, and v2, higher, the flood deeper) or the right (v1), so which way the carriage's clicks take it against the
// ledge follows the version; the height shows only in a lift of 18 clicks or more.

import { add, dot, length, normalize, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { SEEN, atStart, defineQuiz, turned } from '../quiz.ts';

const BLOCK = 'granite block';

/** The player's eye where it first stands: the room's spawn, at eye height. */
const eyeOf = ({ desc }: { desc: RoomDesc }): Vec3 => [desc.spawn.at[0], EYE, desc.spawn.at[1]];

/**
 * The sign of a click (a solution's `times`) that works a handle's part the way a question names it, as the player sees
 * it from where it first stands, by the room's own Sim.clickMotion at the handle's spot (how that spot moves, and the
 * part spins, for a click by the handle's way, `times` +1): `right` or `left` for a part sliding across the view, by
 * that spot's motion to the player's right as first faced; `clockwise` or `counterclockwise` for a part turning face on,
 * by its spin against the line of sight from the eye to the spot (along it, clockwise as the eye sees it). The
 * questions name the way by what the part does, never by a mouse button, which pushes or pulls at the spot clicked
 * (src/play/push.ts). Throws where the motion says neither plainly, so a check asking it of the wrong part fails.
 */
function timesFor({ sim, handle, way }: { sim: Sim; handle: string; way: 'right' | 'left' | 'clockwise' | 'counterclockwise' }): 1 | -1 {
  const found = sim.desc.handles.find((candidate) => candidate.id === sim.handle(handle).id)!;
  const spot = add(sim.position(found.body), rotate(sim.rotation(found.body), found.at));
  const motion = sim.clickMotion({ handleId: found.id, at: spot });
  if (!motion) throw new Error(`${handle}: a click moves nothing`);
  if (way === 'right' || way === 'left') {
    const speed = length(motion.velocity);
    const rightward = asFirstFaced({ sim, at: add(spot, motion.velocity) }).right - asFirstFaced({ sim, at: spot }).right;
    if (speed === 0 || Math.abs(rightward) < 0.7 * speed) throw new Error(`${handle} does not slide plainly across the view`);
    return (rightward > 0) === (way === 'right') ? 1 : -1;
  }
  if (!motion.spin) throw new Error(`${handle} does not turn`);
  const along = dot(normalize(motion.spin), normalize(sub(spot, eyeOf({ desc: sim.desc }))));
  if (Math.abs(along) < TURN_SQUARE) throw new Error(`${handle} does not turn face on to the eye`);
  return (along > 0) === (way === 'clockwise') ? 1 : -1;
}

/** How far a body has turned from unturned, in degrees, as the player sees it from where it first stands: about the
 * line of sight from the eye to it, clockwise as the eye sees it positive (the drum and the sluice wheel are built
 * unturned). */
const turnedAsSeen = ({ sim, body }: { sim: Sim; body: string }): number =>
  turned({ sim, body, axis: sub(sim.position(body), eyeOf({ desc: sim.desc })) });

/** How far a point lies to the right of the player's eye and ahead of it, as the player first faces the room. */
function asFirstFaced({ sim, at }: { sim: Sim; at: Vec3 }): { right: number; ahead: number } {
  const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
  const forwardLength = Math.hypot(look[0] - eyeX, look[2] - eyeZ);
  const [forwardX, forwardZ] = [(look[0] - eyeX) / forwardLength, (look[2] - eyeZ) / forwardLength];
  const [offX, offZ] = [at[0] - eyeX, at[2] - eyeZ];
  return { right: -forwardZ * offX + forwardX * offZ, ahead: forwardX * offX + forwardZ * offZ };
}

const middleOf = ({ min, max }: { min: Vec3; max: Vec3 }): Vec3 => [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];

/** The dock's inside, as the room builds its water: the tank's middle, its floor and its brim (world heights), and
 * half its length (x) and width (z). */
function dockOf({ desc }: { desc: RoomDesc }): { middle: Vec3; floor: number; brim: number; halfX: number; halfZ: number } {
  const tank = desc.water!.tanks.find((candidate) => candidate.id === 'dock water')!;
  return {
    middle: tank.at, floor: tank.at[1] - tank.size[1] / 2, brim: tank.at[1] + tank.size[1] / 2,
    halfX: tank.size[0] / 2, halfZ: tank.size[2] / 2,
  };
}

/** Which side of the dock's middle the ledge stands, as the player first faces it: 1 right, -1 left. */
const ledgeSide = ({ sim }: { sim: Sim }): 1 | -1 =>
  (asFirstFaced({ sim, at: middleOf(sim.bounds('ledge')) }).right > asFirstFaced({ sim, at: dockOf({ desc: sim.desc }).middle }).right ? 1 : -1);

/** How far the carriage has run from where it was built, in its stops, to the player's right as first faced (+) or
 * left (-). */
function carriageStopsRight({ sim }: { sim: Sim }): number {
  const handle = sim.desc.handles.find((candidate) => candidate.id === sim.handle('crab').id)!;
  const stops = sim.desc.joints.find((joint) => joint.id === handle.joint)!.stops!;
  const spacing = Math.abs(stops[1] - stops[0]);
  const built = sim.desc.bodies.find((body) => body.id === 'crab')!.at;
  return (asFirstFaced({ sim, at: sim.position('crab') }).right - asFirstFaced({ sim, at: built }).right) / spacing;
}

/** How far the carriage has run from where it was built, in its stops, signed toward the ledge (+) or away (-). */
const carriageStops = ({ sim }: { sim: Sim }): number => carriageStopsRight({ sim }) * ledgeSide({ sim });

/**
 * The block over a witness of clicks and waits, played on a fresh room as first found and watched step by step, as a
 * play's frames follow it (a check's witness is played through to rest before its read, and a block that rose and fell
 * back when its cord snapped rests where one that never rose does): how high it rose at most (metres), whether the cord
 * snapped, whether a click was refused, and how much cord the winch paid out at the end (metres; less than none where it
 * wound cord in).
 */
function liftWatched({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }): { highest: number; snapped: boolean; refused: boolean; paidOut: number } {
  const sim = atStart({ sim: new Sim(desc) });
  const floorY = sim.position(BLOCK)[1];
  const drums = desc.cables.find((cable) => cable.id === 'cord')!.drums;
  const woundIn = () => drums.reduce((sum, drum) => sum + drum.radius * sim.jointPosition(drum.joint), 0);
  const woundAtStart = woundIn();
  let highest = 0, refused = false;
  const watch = (seconds: number) => {
    const until = sim.time + seconds;
    while (sim.time < until) { sim.step(); highest = Math.max(highest, sim.position(BLOCK)[1] - floorY); }
  };
  for (const step of steps) {
    if ('wait' in step) { watch(step.wait); continue; }
    if (!('click' in step)) throw new Error(`liftWatched plays clicks and waits, not ${JSON.stringify(step)}`);
    const handleId = sim.handle(step.click).id;
    for (let clickIndex = 0; clickIndex < Math.abs(step.times); clickIndex++) {
      if (sim.click(handleId, Math.sign(step.times) as 1 | -1, 1).ok) watch(4);
      else refused = true;
    }
  }
  watch(4);
  return { highest, snapped: sim.broken('cord'), refused, paidOut: woundAtStart - woundIn() };
}

// What a click of the winch does to the dry block: three ways for it to fail and one for it to work, so that a reader
// who expects the obvious move to fail is left with three; and only one of them a snap, so that "the pull reaches the
// block's whole weight before it lifts" picks out none of the three (the cord's giving way, the winch's stalling, the
// crank's turning the way that lets cord out).
const WIND = [
  'The cord holds, and the grey block rises off the floor',
  'The cord snaps, and the grey block stays on the floor',
  'The cord pays out, and the grey block stays on the floor',
  'The cord draws taut, and the grey block stays on the floor',
];
/** Which of WIND's options a witness of winch clicks shows: the block risen 3 cm or more at most, the cord whole or
 * snapped, and, where it neither rose nor snapped, cord let out 3 cm or more or not; none where the room refused a click
 * or the block rose and the cord snapped after. */
function windOption({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }): number {
  const { highest, snapped, refused, paidOut } = liftWatched({ desc, steps });
  if (refused) return -1;
  const rose = highest >= SEEN.metres;
  if (snapped) return rose ? -1 : 1;
  if (rose) return 0;
  return paidOut >= SEEN.metres ? 2 : 3;
}

/** The crank on the carriage turned a stop counterclockwise as the player first faces it. */
const windOnce = ({ sim }: { sim: Sim }): SolutionStep[] => [{ click: 'winch', times: timesFor({ sim, handle: 'winch', way: 'counterclockwise' }) }];

/** The wheel on the back wall turned a stop counterclockwise as the player first faces it, a quarter of the way open,
 * and a minute for the water to run. */
const openWheel = ({ sim }: { sim: Sim }): SolutionStep[] => [{ click: 'sluice', times: timesFor({ sim, handle: 'sluice', way: 'counterclockwise' }) }, { wait: 60 }];

export default defineQuiz({
  room: 'dock-derrick',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four places to set the block down, three of them off the dock's floor it starts on: so neither "a crane sets its
      // load down" nor "lift it off the floor" picks one out (a derrick over a dock as often lifts its load out of it);
      // where the first view shows the outline does.
      options: [
        'Set the grey block down in the orange outline on the stone ledge',
        'Set the grey block down in the orange outline on the dock\'s rim',
        'Set the grey block down in the orange outline outside the dock',
        'Set the grey block down in the orange outline against the glass front',
      ],
      answer: 0,
      witness: 'The first view shows the block\'s orange outline resting on the ledge\'s top, none on the dock\'s walls, outside it or by its glass; the solve: balloons fall when the block, carried under water, is let down onto the ledge with the cord whole. The goal is "Set the granite block on the ledge in the dock."',
      check: {
        witness: [],
        // Where the goal's outline rests: in the dock, on the ledge's top or on the floor by the glass; out of it, on
        // the walls' tops (the brim and its coping) or on the room's floor.
        read: ({ sim }) => {
          const outline = sim.desc.outlines[0].at, ledge = sim.bounds('ledge'), block = sim.bounds(BLOCK);
          const bottom = outline[1] - (block.max[1] - block.min[1]) / 2, radius = (block.max[0] - block.min[0]) / 2;
          const { middle, floor, brim, halfX, halfZ } = dockOf({ desc: sim.desc });
          const restsAt = (height: number) => Math.abs(bottom - height) < 0.02;
          const inDock = Math.abs(outline[0] - middle[0]) < halfX && Math.abs(outline[2] - middle[2]) < halfZ;
          if (!inDock) {
            if (bottom > brim - 0.02 && bottom < brim + 0.08) return 1;
            return restsAt(0) ? 2 : -1;
          }
          if (outline[0] > ledge.min[0] - 0.05 && outline[0] < ledge.max[0] + 0.05) return restsAt(ledge.max[1]) ? 0 : -1;
          return restsAt(floor) && outline[2] + radius > middle[2] + halfZ - 0.05 ? 3 : -1;
        },
      },
    },
    {
      id: 'ledge-side',
      kind: 'perception',
      text: 'As you first face the dock, against which of its walls does the stone ledge stand?',
      options: ['The left wall', 'The right wall', 'The back wall', 'The glass front'],
      answer: [0, 1, 0],
      witness: 'The first view: a tall stone ledge, the block\'s orange outline on it, against the dock\'s left wall in v0 and v2 (higher in v2) and its right wall in v1, the grey block on the floor beside it.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const ledge = asFirstFaced({ sim, at: middleOf(sim.bounds('ledge')) });
          const dock = asFirstFaced({ sim, at: dockOf({ desc: sim.desc }).middle });
          if (Math.abs(ledge.right - dock.right) > 0.2) return ledge.right > dock.right ? 1 : 0;
          return ledge.ahead > dock.ahead ? 2 : 3;
        },
      },
    },
    {
      id: 'carriage-left-click',
      kind: 'wiring',
      text: 'If you slide the blue carriage one stop to your right, where does it come to rest?',
      options: ['One stop toward the stone ledge', 'One stop away from the stone ledge', 'Back where it started'],
      answer: [1, 0, 1],
      witness: 'One click on the lever at the carriage\'s left end that slides it a stop to the right as first faced (one action; its sign from sim.clickMotion, the lever\'s spot moving to the spawn\'s right, and the read checks the carriage ran right): it runs one stop (22.5 cm) along the girder and rests there, within the cord\'s slack, away from the ledge on the left wall in v0 and v2, toward it on the right wall in v1.',
      check: {
        witness: ({ sim }) => [{ click: 'crab', times: timesFor({ sim, handle: 'crab', way: 'right' }) }],
        tolerant: true,
        // Where the carriage rests, to the right as first faced: back where it started, or one stop right, and that
        // stop toward the ledge or away; none where it ran left, against the way the question names, or not a stop.
        read: ({ sim }) => {
          const stopsRight = carriageStopsRight({ sim }), whole = Math.round(stopsRight);
          if (Math.abs(stopsRight - whole) > 0.25) return -1;
          if (whole === 0) return 2;
          if (whole !== 1) return -1;
          return ledgeSide({ sim }) > 0 ? 0 : 1;
        },
      },
    },
    {
      id: 'crank-dry',
      kind: 'intervention',
      text: 'If you turn the crank on the blue carriage one stop counterclockwise, as you face it, what happens?',
      options: WIND,
      answer: 1,
      witness: 'One click turning the winch\'s crank on the carriage\'s front a stop counterclockwise as seen from the spawn (one action; its sign from sim.clickMotion\'s spin against the line of sight from the spawn\'s eye, and the read checks the drum turned that way as seen; clockwise is the way it does not go from the start): the drum winds in, taking up the cord\'s 2 cm of slack and the dry block\'s 62 kg, past the cord\'s 45, and the cord snaps at once, the block unmoved on the floor. The trap.',
      check: {
        witness: windOnce,
        // The drum turned counterclockwise as seen, the way the question names; then, watched on a fresh room, the same
        // move: whether the block rose, the cord snapped, or the drum let cord out.
        read: ({ sim }) => {
          if (turnedAsSeen({ sim, body: 'drum' }) > -SEEN.degrees) return -1;
          return windOption({ desc: sim.desc, steps: windOnce({ sim: atStart({ sim: new Sim(sim.desc) }) }) });
        },
      },
    },
    {
      id: 'wheel-open',
      kind: 'intervention',
      text: 'If you turn the wheel on the dock\'s back wall one stop counterclockwise, as you face it, and wait a minute, how much water comes into the dock?',
      // Where the water stands, in bands a frame tells apart: none, up the block's side, between the block's top and the
      // ledge's top, over the ledge. The wheel turns four clicks, and the question asks of one: "the block must go over
      // the ledge under water" says how high the whole flood must stand, not how much one click lets in.
      options: [
        'None, until the wheel is turned further',
        'Some, but it stays under the grey block\'s top',
        'Enough to cover the grey block, not the ledge\'s top',
        'Enough to cover the grey block and the ledge\'s top',
      ],
      answer: 3,
      witness: 'One click turning the sluice wheel a stop counterclockwise as seen from the spawn (one action; its sign from sim.clickMotion\'s spin against the line of sight from the spawn\'s eye, and the read checks the wheel turned that way as seen; clockwise is the way it does not go from the start): the paddle at the foot of the back wall rises a quarter of its lift, and the canal runs in through the culvert, slower than with the wheel turned the whole four clicks but just as far, until the dock and canal stand level: over the ledge\'s top within 17 s, and level within the minute, 30.7 cm over it in every version and 7 cm over the outline on it, 22 cm (v0, v1) or 8 cm (v2) under the dock\'s brim.',
      check: {
        witness: openWheel,
        read: ({ sim }) => {
          // The wheel turned counterclockwise as seen, the way the question names; then where the water stands.
          if (turnedAsSeen({ sim, body: 'sluice wheel' }) > -SEEN.degrees) return -1;
          const level = sim.waterLevel('dock water'), { floor } = dockOf({ desc: sim.desc });
          const blockTop = sim.bounds(BLOCK).max[1], ledgeTop = sim.bounds('ledge').max[1];
          if (level - floor < SEEN.metres) return 0;
          if (level < blockTop - SEEN.metres) return 1;
          if (level > blockTop + SEEN.metres && level < ledgeTop - SEEN.metres) return 2;
          return level > ledgeTop + SEEN.metres ? 3 : -1;
        },
      },
    },
    {
      id: 'carriage-right-thrice',
      kind: 'hidden',
      // Three clicks, and no option of three stops: so "a question of several clicks hides a stop short" leaves one stop
      // and two (where the track's ends would stop it) alike, either way.
      text: 'If you slide the blue carriage to your left with three clicks, a stop each, where does it come to rest?',
      options: ['Two stops toward the stone ledge', 'One stop toward the stone ledge', 'One stop away from the stone ledge', 'Two stops away from the stone ledge'],
      answer: [1, 2, 1],
      witness: 'Three clicks on the lever at the carriage\'s left end, each sliding it a stop to the left as first faced (one action; its sign from sim.clickMotion, the lever\'s spot moving to the spawn\'s left, and the read checks the carriage ran left): the carriage runs one stop left, then sets off toward the second, but 5 cm on the cord to the block on the floor draws taut, the carriage is too weak to drag the block, and it stalls and goes back; the third click the same. It rests one stop left of the middle: toward the ledge in v0 and v2, away from it in v1.',
      check: {
        witness: ({ sim }) => [{ click: 'crab', times: 3 * timesFor({ sim, handle: 'crab', way: 'left' }) }],
        read: ({ sim }) => {
          // None where the carriage ran right, against the way the question names.
          if (carriageStopsRight({ sim }) > 0) return -1;
          const stops = carriageStops({ sim }), whole = Math.round(stops);
          if (Math.abs(stops - whole) > 0.25 || whole === 0 || Math.abs(whole) > 2) return -1;
          return { 2: 0, 1: 1, [-1]: 2, [-2]: 3 }[whole]!;
        },
      },
    },
  ],
});
