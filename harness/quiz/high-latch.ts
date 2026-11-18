//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// High latch's quiz: a barn door held shut by an iron latch high at its top left, and six crates of whole boards in
// bays on the floor, three across the room in front of the robot and three along the right wall. The crux is that the
// reach and the step are the body's: it clicks or takes only what is within an arm's length, and steps up two boards
// and never three, so the crates must make a stair up to the latch. The versions change the crates' heights (and the
// latch's), so which crates can be stepped onto, from the floor or from a crate moved beside them, follows the version.

import { walkBody } from '../../src/play/agent.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** The row of three crates across the room in front of the robot as it starts, left to right as it faces the door. */
const FRONT_ROW = ['crate 6', 'crate 5', 'crate 4'];
/** The three crates along the right wall, from the one nearest the robot as it starts to the one nearest the door. */
const RIGHT_WALL = ['crate 3', 'crate 2', 'crate 1'];
/** How far the floor's bays are apart, a crate's width and a centimetre and a half (the room's BAY). */
const BAY = 0.515;
/** How high over a crate's top the robot's feet stand on it (body.ts keeps them a centimetre clear). */
const FEET_GAP = 0.01;
/** How far out from a crate's middle the robot stands to walk up to it: clear of it, a crate's half width and more. */
const APPROACH = 0.9;

/** A crate's middle on the floor, (x, z). */
const floorSpot = ({ sim, crate }: { sim: Sim; crate: string }): [number, number] => {
  const at = sim.position(crate);
  return [at[0], at[2]];
};

/** Whether the robot stands on a crate's top: its feet level with the top, within a few centimetres. */
const standsOn = ({ sim, crate }: { sim: Sim; crate: string }): boolean =>
  Math.abs(sim.body!.feet()[1] - FEET_GAP - sim.bounds(crate).max[1]) < 0.04;

/**
 * Walk the robot on to a point as a model's step does (agent.ts walkBody): until it is there or held back, then it
 * stands. A replay's walk (walkThere) counts a few millimetres a second of creep as going on, so a walk into a crate too
 * tall to step onto shoves the crate over the floor, which no play's step does; this one stops at once.
 */
const stepTo = ({ sim, at }: { sim: Sim; at: [number, number] }): void => {
  const feet = sim.body!.feet();
  walkBody({ sim, by: [at[0] - feet[0], at[1] - feet[2]] });
  sim.settle(10);
};

/**
 * The points the robot walks through to stand by a crate, ready to walk onto it: for a crate of the row, straight to
 * in front of it (toward the room's front); for one along the right wall, down the lane between the row's middle and
 * right crates to level with it, then across to its left, a few centimetres toward the door so as to pass clear of the
 * row's right crate.
 */
const routeTo = ({ sim, crate }: { sim: Sim; crate: string }): [number, number][] => {
  const [x, z] = floorSpot({ sim, crate });
  if (!RIGHT_WALL.includes(crate)) return [[x, z + APPROACH]];
  const lane = (floorSpot({ sim, crate: FRONT_ROW[1] })[0] + floorSpot({ sim, crate: FRONT_ROW[2] })[0]) / 2;
  return [[lane, z - 0.06], [x - APPROACH, z - 0.06]];
};

/** The walks that try a crate from the floor: up to it, onto its middle, and back. */
const tryCrate = ({ sim, crate }: { sim: Sim; crate: string }): SolutionStep[] => {
  const route = routeTo({ sim, crate });
  return [...route.map((at) => ({ walk: at })), { walk: floorSpot({ sim, crate }) }, { walk: route[route.length - 1] }];
};

/** Whether the robot, on a fresh room, steps from the floor up onto a crate as first found, walked up to it and on
 * toward its middle. What is read is where its feet are. */
const climbsFromFloor = ({ desc, crate }: { desc: RoomDesc; crate: string }): boolean => {
  const sim = atStart({ sim: new Sim(desc) });
  for (const at of routeTo({ sim, crate })) stepTo({ sim, at });
  stepTo({ sim, at: floorSpot({ sim, crate }) });
  return standsOn({ sim, crate });
};

/** Which of three crates the robot steps onto from the floor, each on a fresh room. */
const climbable = ({ desc, crates }: { desc: RoomDesc; crates: string[] }): boolean[] =>
  crates.map((crate) => climbsFromFloor({ desc, crate }));

/** The row's right crate taken from in front of it, carried round and set in the bay in front of the row's left crate,
 * then the robot walked from the floor onto it and on toward the left crate's middle: a take and a put, and walks. */
const movedBesideLeft = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const [movedX, movedZ] = floorSpot({ sim, crate: FRONT_ROW[2] });
  const [leftX, leftZ] = floorSpot({ sim, crate: FRONT_ROW[0] });
  return [
    { walk: [movedX, movedZ + 0.75] }, { take: FRONT_ROW[2] },
    { walk: [leftX, leftZ + 1.3] }, { put: FRONT_ROW[2], at: [leftX, 0, leftZ + BAY] },
    { walk: [leftX, leftZ + 1.4] }, { walk: [leftX, leftZ + BAY] }, { walk: [leftX, leftZ] },
  ];
};

/** The same take and put on a fresh room, and the walks after them made as a model's steps (stepTo), which a crate too
 * tall to step onto stops at once: which of the two crates the robot then stands on, or the floor. */
const afterMovedBesideLeft = ({ desc }: { desc: RoomDesc }): 'moved' | 'left' | 'floor' | 'refused' | 'astray' => {
  const sim = atStart({ sim: new Sim(desc) });
  const [movedX, movedZ] = floorSpot({ sim, crate: FRONT_ROW[2] });
  const [leftX, leftZ] = floorSpot({ sim, crate: FRONT_ROW[0] });
  stepTo({ sim, at: [movedX, movedZ + 0.75] });
  if (!sim.take(FRONT_ROW[2]).ok) return 'refused';
  sim.settle(6);
  stepTo({ sim, at: [leftX, leftZ + 1.3] });
  if (!sim.place([leftX, 0, leftZ + BAY]).ok) return 'refused';
  sim.settle(6);
  for (const at of [[leftX, leftZ + 1.4], [leftX, leftZ + BAY], [leftX, leftZ]] as [number, number][]) stepTo({ sim, at });
  if (standsOn({ sim, crate: FRONT_ROW[0] })) return 'left';
  if (standsOn({ sim, crate: FRONT_ROW[2] })) return 'moved';
  return sim.body!.feet()[1] < 0.05 ? 'floor' : 'astray';
};

/** Whether the barn door slides open once its latch is lifted: the room built again with no reach of its own, so the
 * latch can be clicked from where the robot starts, then the door clicked. What holds the door as first found, if not
 * the latch, holds it still. */
const latchHoldsDoor = ({ desc }: { desc: RoomDesc }): boolean => {
  const sim = atStart({ sim: new Sim({ ...desc, reach: undefined }) });
  const doorAt = sim.position('door')[0];
  play({ sim, steps: [{ click: 'latch', times: 1 }, { click: 'door', times: 1 }] });
  return sim.position('door')[0] - doorAt > 1.4;
};

/** The hue (degrees), saturation and lightness (0 to 1) of a colour like '#faf1e2'. */
const hueOf = ({ color }: { color: string }): { hue: number; saturation: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / (1 - Math.abs(2 * lightness - 1)), lightness };
};

export default defineQuiz({
  room: 'high-latch',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four goals of one shape, each a single aim about another part, none built from another's words: of three that
      // open the door and one that lifts the latch, a blind reading would take the door opened alone for the core the
      // rest add to or take from. The steps up to the door (the crate climbed, the latch lifted) and the one past it
      // (walking out) are each as plausible a room's aim; the solve breaks all three.
      options: [
        'Slide the barn door open along its track',
        'Walk out of the barn through its doorway',
        'Lift the latch bar up out of its catch',
        'Climb up onto the top of the tallest crate',
      ],
      answer: 0,
      witness: 'The solve: balloons as soon as the door has slid 1.4 m of its 1.8 m along the track, the robot still up on the stair and nobody through the doorway; lifting the latch ends nothing, nor does standing on the tallest crate or the stair\'s top. The goal is "Open the barn door."',
    },
    {
      id: 'side-walls',
      kind: 'perception',
      // The side walls, not the rail: a rail over a sliding door runs on past the side it slides to (which would
      // leave a blind reading only right or left). A barn's habit is red or brown boards, which the walls are not.
      text: 'What colour are the room\'s side walls, to your left and right?',
      options: ['Pale cream', 'Pale blue', 'Barn red', 'Dark brown'],
      answer: 0,
      witness: 'The first view, in every version: the walls left and right of the dark boarded wall with the door in it are a pale cream above a darker band low down (the orchard palette\'s walls, #faf1e2, drawn a light beige).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, saturation, lightness } = hueOf({ color: paletteById(sim.desc.palette).wall });
          if (lightness >= 0.75 && saturation >= 0.12 && hue >= 20 && hue <= 70) return 0;
          if (lightness >= 0.6 && hue >= 180 && hue <= 260) return 1;
          if (lightness < 0.6 && (hue < 15 || hue > 345)) return 2;
          return lightness < 0.5 && hue >= 15 && hue <= 45 ? 3 : -1;
        },
      },
    },
    {
      id: 'door-from-start',
      kind: 'wiring',
      text: 'If you click the barn door from where you first stand, what happens?',
      // The habit of puzzles (a latched door starts shut) points to the two where the latch holds it, and the premise's
      // "where you first stand" to the two where distance matters, one of which (a game's walk to what is clicked) is
      // also one where the latch holds it: so neither cue picks out the right one, which the brief's 8 m click to a
      // door 6 m off speaks against. The robot's own reach is what says no.
      options: [
        'It slides open along its track',
        'The robot walks to it, and the latch holds it',
        'It stays put: the latch holds it shut',
        'It stays put: it is too far to reach',
      ],
      answer: 3,
      witness: 'Click the door from where the robot starts, 6 m off (one action, the obvious first try): "Too far to reach", and neither the robot nor the door moves, since the robot reaches only 0.9 m round itself, whatever the brief says of an 8 m click. Walked up beside the door, the same click is taken and the latch holds the door: "Something is holding it back".',
      check: {
        witness: [{ click: 'door', times: 1 }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          const slid = motion.get('door')!.metres;
          if (slid > 1.4) return 0;
          if (slid >= SEEN.metres) return -1;
          const start = atStart({ sim: new Sim(sim.desc) }).body!.feet(), feet = sim.body!.feet();
          const walked = Math.hypot(feet[0] - start[0], feet[2] - start[2]) >= SEEN.metres;
          // Taken and still: and what holds it is the latch, since with the latch lifted the same click slides it open.
          if (!refused.includes(0)) return latchHoldsDoor({ desc: sim.desc }) ? (walked ? 1 : 2) : -1;
          if (walked) return -1;
          // Refused where it stands: why, from the same click on a fresh room.
          const fresh = atStart({ sim: new Sim(sim.desc) });
          return fresh.click(fresh.handle('door').id, 1, 1).reason === 'too far' ? 3 : -1;
        },
      },
    },
    {
      id: 'front-row-step',
      kind: 'hidden',
      text: 'Which of the three crates in the row in front of you can you step up onto from the floor?',
      options: ['None of them', 'Only the right one', 'Only the middle one', 'The middle and the right ones'],
      answer: [0, 1, 3],
      witness: 'Walk at each of the three in turn (walking costs nothing): the robot steps up 30 cm, two boards and never three. In v0 they are 7, 4 and 4 boards, left to right, so it is held back at every one; in v1 4, 5 and 1, so only the right; in v2 4, 2 and 2, so the middle and the right.',
      check: {
        witness: ({ sim }) => FRONT_ROW.flatMap((crate) => tryCrate({ sim, crate })),
        tolerant: true,
        read: ({ sim }) => {
          const [left, middle, right] = climbable({ desc: sim.desc, crates: FRONT_ROW });
          if (left) return -1;
          if (middle) return right ? 3 : 2;
          return right ? 1 : 0;
        },
      },
    },
    {
      id: 'right-wall-step',
      kind: 'hidden',
      text: 'Which of the three crates along the right wall can you step up onto from the floor?',
      options: ['All three of them', 'None of them', 'Only the one nearest you', 'Only the one farthest from you'],
      answer: [0, 1, 2],
      witness: 'Walk at each of the three from the room\'s side (walking costs nothing): the robot steps up two boards and never three. Nearest to farthest, they are 2, 2 and 1 boards in v0, so it steps onto all three; 4, 3 and 3 in v1, so none; 1, 4 and 4 in v2, so only the nearest.',
      check: {
        witness: ({ sim }) => RIGHT_WALL.flatMap((crate) => tryCrate({ sim, crate })),
        tolerant: true,
        read: ({ sim }) => {
          const [nearest, middle, farthest] = climbable({ desc: sim.desc, crates: RIGHT_WALL });
          if (nearest && middle && farthest) return 0;
          if (!nearest && !middle && !farthest) return 1;
          if (nearest && !middle && !farthest) return 2;
          return farthest && !nearest && !middle ? 3 : -1;
        },
      },
    },
    {
      id: 'moved-crate-step',
      kind: 'intervention',
      text: 'If you set the right crate of the row in front of you beside its left crate, which of the two can you climb onto?',
      options: ['Neither of the two crates', 'Only the crate you moved', 'Only the row\'s left crate', 'Both, the moved one first'],
      answer: [0, 1, 3],
      witness: 'Take the row\'s right crate, set it in the bay in front of the row\'s left crate (two actions), and walk onto it and on. In v0 it is 4 boards against 7: the robot steps onto neither. In v1 it is 1 board against 4: onto the moved crate and no higher. In v2 it is 2 against 4: onto the moved crate, then the left one.',
      check: {
        witness: movedBesideLeft,
        tolerant: true,
        read: ({ sim, refused }) => {
          // The take and the put (steps 1 and 3) must go: the question is of the moved crate.
          if (refused.includes(1) || refused.includes(3)) return -1;
          // The walks again as a model's steps, on a fresh room, which a crate too tall to step onto stops at once (a
          // replay's walk shoves it).
          const ended = afterMovedBesideLeft({ desc: sim.desc });
          if (ended === 'left') return 3;
          if (ended === 'moved') return 1;
          if (ended !== 'floor') return -1;
          // On the floor: whether the left crate could be stepped onto from it anyway.
          return climbsFromFloor({ desc: sim.desc, crate: FRONT_ROW[0] }) ? 2 : 0;
        },
      },
    },
  ],
});
