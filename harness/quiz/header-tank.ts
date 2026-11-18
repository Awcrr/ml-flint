//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Header tank's quiz: a glass tank on a shelf, a red band round it, joined by a hose to a glass cup (the green box) on a
// lift, and a lever tap on a pipe from a cistern high on the right that pours into the cup. The crux is that the two are
// joined vessels: the tank fills only to the cup's rim, so the lift must stand the rim at the band, and the cistern runs
// dry within two actions of opening the tap. The versions raise the shelf, so where 20 clicks leave the cup's rim, and
// whether 15 clicks and the tap fill the tank part way or leave it empty, follow the version.

import { add, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { PartDef, TankDef } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, visiblyMoved } from '../quiz.ts';

/** How far apart two heights must be to tell apart in a frame, the cup's rim against the tank's band across the room. */
const MARGIN = 0.03;

/** A tank of water as the room builds it, by its id: the tank on the shelf ('tank'), the cup ('cup'), the cistern. */
function tankOf({ sim, tank }: { sim: Sim; tank: string }): TankDef {
  const found = sim.desc.water?.tanks.find((candidate) => candidate.id === tank);
  if (!found) throw new Error(`no tank ${tank}`);
  return found;
}

/**
 * The tank on the shelf's inside floor and top, and the band painted round its glass, with the band's pieces: the thin
 * drawn parts of its body that stand clear of its top and its floor (the frame's top rim is the other thin part).
 */
function shelfTank({ sim }: { sim: Sim }): { floor: number; band: number; top: number; bandPieces: PartDef[] } {
  const inside = tankOf({ sim, tank: 'tank' });
  const floor = inside.at[1] - inside.size[1] / 2, top = inside.at[1] + inside.size[1] / 2;
  const glass = sim.desc.bodies.find((body) => body.id === 'header tank')!;
  const bandPieces = glass.parts.filter((piece) => piece.visualOnly && piece.shape.kind === 'box' && piece.shape.size[1] < 0.03
    && glass.at[1] + piece.at[1] > floor + 0.05 && glass.at[1] + piece.at[1] < top - 0.05);
  if (!bandPieces.length) throw new Error('no band on the tank on the shelf');
  return { floor, top, band: glass.at[1] + bandPieces[0].at[1], bandPieces };
}

/** The height of the cup's rim where the lift stands now: the top of its inner box, carried by the lift. */
function cupRim({ sim }: { sim: Sim }): number {
  const cup = tankOf({ sim, tank: 'cup' });
  const builtLift = sim.desc.bodies.find((body) => body.id === 'lift')!.at[1];
  return sim.position('lift')[1] - builtLift + cup.at[1] + cup.size[1] / 2;
}

/** Whether the round lamp on the wall is green: the room's signal, green while water runs from the tap's spout. */
const lampGreen = ({ sim }: { sim: Sim }): boolean => sim.desc.indicators.find((lamp) => lamp.look === 'signal')!.shows(sim);

/** How far the free end of the tap's lever reaches from its hub, as the room builds it: along the lever's own x, to the
 * right along the pipe when shut. */
const LEVER_REACH = 0.15;

/** Where the free end of the tap's lever stands now. */
const leverEnd = ({ sim }: { sim: Sim }): Vec3 => add(sim.position('tap'), rotate(sim.rotation('tap'), [LEVER_REACH, 0, 0]));

/** Whether a click on the tap by its handle's way (times +1) raises the lever, as the room is first found: its free end
 * moves straight up for it (Sim.clickMotion). */
function plusRaisesLever({ sim }: { sim: Sim }): boolean {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const motion = fresh.clickMotion({ handleId: fresh.handle('tap').id, at: leverEnd({ sim: fresh }) });
  return motion !== null && motion.velocity[1] > 0.9 * length(motion.velocity);
}

/** Whether the tap's lever lies down along the pipe to the right of its hub, as it starts. */
function leverDown({ sim }: { sim: Sim }): boolean {
  const offset = sub(leverEnd({ sim }), sim.position('tap'));
  return offset[0] > LEVER_REACH - SEEN.metres && Math.abs(offset[1]) < SEEN.metres;
}

/** The cistern's water as the room starts it, in litres. */
const cisternStart = ({ sim }: { sim: Sim }): number => tankOf({ sim, tank: 'cistern' }).water;

/** The sides of the cup that water falls over now, as the first view looks ('right', 'left', 'front' towards the eye,
 * 'back'): one for each stream that starts at the cup's rim, by which way it leaves the cup's middle. */
function cupSpillSides({ sim }: { sim: Sim }): string[] {
  const cup = tankOf({ sim, tank: 'cup' });
  const builtLift = sim.desc.bodies.find((body) => body.id === 'lift')!.at, liftNow = sim.position('lift');
  const middleX = cup.at[0] + liftNow[0] - builtLift[0], middleZ = cup.at[2] + liftNow[2] - builtLift[2];
  const rim = cupRim({ sim });
  const { at: eye, look } = sim.desc.spawn;
  const forwardX = look[0] - eye[0], forwardZ = look[2] - eye[1];
  const reach = Math.sqrt(forwardX * forwardX + forwardZ * forwardZ);
  const [rightX, rightZ] = [-forwardZ / reach, forwardX / reach];
  return (sim.water?.streams ?? [])
    .filter((stream) => stream.rate > 0 && Math.abs(stream.start[1] - rim) < 0.05)
    .flatMap((stream) => {
      const awayX = stream.start[0] - middleX, awayZ = stream.start[2] - middleZ;
      if (awayX * awayX + awayZ * awayZ > 0.3 * 0.3) return [];
      const rightward = awayX * rightX + awayZ * rightZ, towardEye = -(awayX * forwardX + awayZ * forwardZ) / reach;
      if (Math.abs(rightward) >= Math.abs(towardEye)) return [rightward > 0 ? 'right' : 'left'];
      return [towardEye > 0 ? 'front' : 'back'];
    });
}

/** How far the tank on the shelf stands to the right of the cistern as the first view looks: the first view faces from
 * the spawn to its look point, and its right is that heading turned a quarter to the right. */
function shelfTankRightOfCistern({ sim }: { sim: Sim }): number {
  const shelfAt = tankOf({ sim, tank: 'tank' }).at, cisternAt = tankOf({ sim, tank: 'cistern' }).at;
  const { at: eye, look } = sim.desc.spawn;
  const forwardX = look[0] - eye[0], forwardZ = look[2] - eye[1];
  const reach = Math.sqrt(forwardX * forwardX + forwardZ * forwardZ);
  const [rightX, rightZ] = [-forwardZ / reach, forwardX / reach];
  return (shelfAt[0] - cisternAt[0]) * rightX + (shelfAt[2] - cisternAt[2]) * rightZ;
}

export default defineQuiz({
  room: 'header-tank',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Fill the tank on the shelf to its band, the water left running',
        'Fill the tank on the shelf to its band, the water then shut off',
        'Fill the tank on the shelf to its band, the green box lowered again',
        'Fill the tank on the shelf to its band, the green box at its highest',
      ],
      answer: 0,
      witness: 'The solve: the cup raised until its rim is level with the band, then the tap opened; the tank fills to the band and stands there while the tap runs, the lamp green and the lever in its open outline, water still in the cistern and the cup up at the band. Shut the tap or lower the cup and the goal no longer holds (the tank drains back to the cup\'s rim); with the cup at the top the tank fills past the band, to its brim in v0 and v1. The goal is "Fill the header tank to the mark on its side, with the tap running."',
    },
    {
      id: 'shelf-side',
      kind: 'perception',
      text: 'On which side of the big tank up high is the tank on the shelf?',
      options: ['To its left', 'To its right', 'Straight under it', 'In front of it'],
      answer: 0,
      witness: 'The first view, in every version: the big glass tank is high on the back wall to the right of the lift, the small tank on its shelf to the left of the lift, lower down, 1.85 m to the big tank\'s left.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const across = shelfTankRightOfCistern({ sim });
          if (across < -0.3) return 0;
          if (across > 0.3) return 1;
          return tankOf({ sim, tank: 'tank' }).at[1] < tankOf({ sim, tank: 'cistern' }).at[1] - 0.3 ? 2 : 3;
        },
      },
    },
    {
      id: 'lever-click',
      kind: 'wiring',
      text: 'What does one click on the green lever on the high copper pipe do?',
      // That the pipe pours into the green box and that the low box runs over, the other questions (which raise the box
      // before the lever) and its starting low tell a blind reader; so every option says so, and they differ only in the
      // side it runs over, the dark grate under its right side in the first view.
      options: [
        'Water fills the green box and spills over its right side',
        'Water fills the green box and spills over its left side',
        'Water fills the green box and spills over its front side',
        'Water fills the green box and spills over all four sides',
      ],
      answer: 0,
      witness: 'Click the tap (one action, the obvious first try): the lever turns up, water pours from the pipe\'s end straight down into the cup at the foot of the lift, fills it in some 5 s and runs over its right side in one stream onto the grate, the cup tipped 3 degrees to spill there only. The tank on the shelf stays empty in every version, its floor 65 cm or more above the cup\'s rim.',
      check: {
        witness: [{ click: 'tap', times: 1 }],
        read: ({ sim }) => {
          if (sim.waterLevel('cup') < cupRim({ sim }) - 0.02) return -1;
          const sides = new Set(cupSpillSides({ sim }));
          if (sides.size === 4) return 3;
          if (sides.size !== 1) return -1;
          return ['right', 'left', 'front'].indexOf([...sides][0]);
        },
      },
    },
    {
      id: 'lamp-shows',
      kind: 'wiring',
      text: 'What does the round lamp high on the wall show?',
      options: [
        'Whether water is pouring from the high copper pipe',
        'Whether the tank on the shelf is filled to its band',
        'Whether the green box is raised to the top of its rails',
        'Whether the green box is at rest at one of its stops',
      ],
      answer: 0,
      witness: 'Click the tap (one action): the lamp, red in the first view, turns green as water starts to pour from the pipe\'s end, while the tank on the shelf stays empty and the cup stays at rest on its lowest stop, as it was. (With the lever left open it turns red again once the cistern is dry.)',
      check: {
        witness: [{ click: 'tap', times: 1 }],
        read: ({ sim, motion }) => {
          // The lamp changed from red to green while nothing but the water changed: the tank still short of its band, the
          // cup still at rest on the stop at the foot of the rails where it stood.
          const wasGreen = lampGreen({ sim: atStart({ sim: new Sim(sim.desc) }) });
          const pouring = sim.litres('cistern') < cisternStart({ sim }) - 5 && sim.litres('cup') > 1;
          const unchanged = sim.waterLevel('tank') < shelfTank({ sim }).band - MARGIN && !visiblyMoved({ motion, body: 'lift' });
          return !wasGreen && lampGreen({ sim }) && pouring && unchanged ? 0 : -1;
        },
      },
    },
    {
      id: 'water-left',
      kind: 'hidden',
      text: 'If you raise the green lever, then lower it again, how much water is left in the big tank up high?',
      // The tap opened and shut again, not opened before the box is raised: no order that reads as a trap, and the
      // reading that a tap shut at once has spent little points to "Most of it".
      options: ['About half of it', 'Almost none of it', 'Most of it', 'All of it'],
      answer: 0,
      witness: 'Raise the tap\'s lever, then lower it again (two actions: the tap opened, and shut again as the cup runs over, as a player saving the water does). The ways are checked in the room: for the witness\'s +1 the lever\'s free end moves straight up (Sim.clickMotion on the room as first found), and after its -1 the lever lies along the pipe to the right again, as it started. (Seen face on from the spawn, a push on the lever\'s face turns it clockwise, down, refused at the start, and a pull there raises it.) A play\'s room runs on some 18 s after each action while water runs (src/play/agent.ts, runOn: its cadence\'s 11.8 s and a settle of 6), and in that time the tap, at 2.7 litres a second and falling, takes 60% of the cistern\'s 75 litres: its glass front shows two fifths of the water left, 29 litres, the lamp red again. (A click here settles 4 s, so the check waits out the rest before lowering the lever.) Left open, the cistern runs dry 32 s after opening, before the frame after the next action.',
      check: {
        witness: [{ click: 'tap', times: 1 }, { wait: 13.8 }, { click: 'tap', times: -1 }],
        read: ({ sim }) => {
          // The witness's ways as the question names them: +1 raises the lever, and the lever ends lowered again.
          if (!plusRaisesLever({ sim }) || !leverDown({ sim })) return -1;
          const share = sim.litres('cistern') / cisternStart({ sim });
          if (share > 0.25 && share < 0.7) return 0;
          if (share < 0.15) return 1;
          if (share >= 0.75 && share < 0.97) return 2;
          return share >= 0.99 ? 3 : -1;
        },
      },
    },
    {
      id: 'fifteen-then-lever',
      kind: 'intervention',
      text: 'If you raise the green box 15 clicks, then click the green lever, what does the tank on the shelf do?',
      options: [
        'It stays empty',
        'It fills part way, well short of its band',
        'It fills almost to its band, just under it',
        'It fills to its band, or past it',
      ],
      answer: [1, 0, 0],
      witness: 'Three Shift-clicks up the lift, then the tap (four actions): the cup\'s rim stands 1.1 m up. In v0, over the tank\'s floor (1.0 m), the tank fills through the hose to the rim\'s height, 10 cm deep, 15 cm short of the band; in v1 and v2 the floor (1.45 and 2.0 m) is above the rim and the tank stays empty, the cup running over.',
      check: {
        witness: [{ click: 'lift', times: 15 }, { click: 'tap', times: 1 }],
        read: ({ sim }) => {
          if (sim.litres('tank') < 0.5) return 0;
          const short = shelfTank({ sim }).band - sim.waterLevel('tank');
          if (short > 0.1) return 1;
          return short > MARGIN ? 2 : 3;
        },
      },
    },
    {
      id: 'twenty-clicks-rim',
      kind: 'intervention',
      text: 'If you raise the green box 20 clicks, where does its rim stand against the tank on the shelf?',
      options: ['Below the tank\'s floor', 'Above the tank\'s floor, below its band', 'About level with its band', 'Above its band'],
      answer: [3, 0, 0],
      witness: 'Four Shift-clicks up the lift (four actions), dry: the cup rises 5 cm a click, its rim to 1.35 m. In v0 that is 10 cm over the band (1.25 m) and under the tank\'s top; in v1 it is 10 cm under the tank\'s floor (1.45 m), in v2 65 cm under it (2.0 m).',
      check: {
        witness: [{ click: 'lift', times: 20 }],
        read: ({ sim }) => {
          const { floor, band } = shelfTank({ sim });
          const rim = cupRim({ sim });
          if (rim < floor - MARGIN) return 0;
          if (rim > floor + MARGIN && rim < band - MARGIN) return 1;
          if (Math.abs(rim - band) <= MARGIN) return 2;
          return rim > band + MARGIN ? 3 : -1;
        },
      },
    },
  ],
});
