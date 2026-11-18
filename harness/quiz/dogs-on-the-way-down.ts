//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Dumbwaiter and cups' quiz: a crank winds a blue car up a glass shaft, its floor a tray whose arm reaches out through
// a slot past three red levers (dogs), one beside each of three chutes, and each chute runs on to a well and a cup. The
// crux is that a lever folds out of the arm's way as the car goes up, and holds it as the car comes down, tipping the
// tray, so the car empties at the first lever it comes down onto, never where it stops. The versions change which cup
// (lowest, middle or highest) stands under each well, so where a ball sent down the lowest chute lands follows them.

import { IDENTITY, add, cross, dot, length, normalize, quatAxisAngle, rotate, type Quat, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, turned } from '../quiz.ts';

/** How far the car's floor (the tray) is tipped from its stop, in degrees: it tips right about the room's -z. */
const floorTilt = ({ sim }: { sim: Sim }): number => Math.abs(turned({ sim, body: 'tray', axis: [0, 0, -1] }));
/** A tilt a frame shows plainly as the floor tipped: the arm on a lever holds it at 16 degrees, at most 29 in passing. */
const TIPPED = 10;

/** How a colour like '#e2b437' looks: its hue (degrees) and the spread of its channels (0 grey to 1 pure). */
const lookOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};

type Trim = 'silver' | 'gold' | 'none';

/**
 * The cups behind the cabinet's glass, found by their trims: the thin strip along the front glass from each cup's
 * floor up to its rim, silver (a pale grey), gold (a strong yellow) or the cabinet's own wood, which shows as no trim.
 * Where each cup's inside runs left to right, how high its floor and rim stand, and its trim.
 */
function cupsOf({ sim }: { sim: Sim }): { left: number; right: number; floor: number; rim: number; trim: Trim | null }[] {
  const cabinet = sim.desc.bodies.find((body) => body.id === 'cabinet');
  if (!cabinet) throw new Error('no cabinet');
  const origin = sim.position('cabinet');
  // The cabinet's own wood: the colour most of its parts are.
  const counts = new Map<string, number>();
  for (const piece of cabinet.parts) counts.set(String(piece.color), (counts.get(String(piece.color)) ?? 0) + 1);
  const wood = [...counts].reduce((most, entry) => (entry[1] > most[1] ? entry : most))[0];
  return cabinet.parts.flatMap((piece) => {
    if (piece.shape.kind !== 'hull') return [];
    const points = piece.shape.points.map((point) => add(add(origin, piece.at), point));
    const span = (axis: number) => [Math.min(...points.map((point) => point[axis])), Math.max(...points.map((point) => point[axis]))];
    const [front, back] = span(2);
    if (back - front > 0.02) return [];
    const [left, right] = span(0), [floor, rim] = span(1);
    const color = String(piece.color), { hue, spread } = lookOf({ color });
    const trim: Trim | null = color === wood ? 'none' : spread < 0.1 ? 'silver' : spread > 0.45 && hue >= 30 && hue <= 60 ? 'gold' : null;
    return [{ left, right, floor, rim, trim }];
  });
}

// Where a ball ends after a trip in the car: in one of the three cups, by its trim, or still on the car's floor at the
// foot of the shaft. Asked of two trips in the same words. The cups are named by their trims, not their heights, so
// that the words do not tie the lowest chute to the lowest cup.
const END = ['In the silver-trimmed cup', 'In the gold-trimmed cup', 'In the cup with no trim', 'Back on the car\'s floor'];
const TRIMS: Trim[] = ['silver', 'gold', 'none'];
const endOption = ({ sim, ball }: { sim: Sim; ball: string }): number => {
  const at: Vec3 = sim.position(ball);
  const cups = cupsOf({ sim });
  if (cups.length !== 3 || cups.some((cup) => cup.trim === null)) return -1;
  const inside = cups.find((cup) => at[0] > cup.left && at[0] < cup.right && at[1] > cup.floor - 0.02 && at[1] < cup.rim + 0.06);
  if (inside) return TRIMS.indexOf(inside.trim!);
  // On the floor: over the tray, a ball's radius or so above its pivot, the car back at the foot of the shaft.
  const floor = sim.position('tray');
  const onFloor = Math.abs(at[0] - floor[0]) < 0.2 && at[1] > floor[1] && at[1] < floor[1] + 0.1;
  const carHome = Math.abs(sim.position('car')[1] - atStart({ sim: new Sim(sim.desc) }).position('car')[1]) < SEEN.metres;
  return onFloor && carHome ? 3 : -1;
};

/** A ball set on the car's floor through the hatch, the car cranked up so many clicks and back down as many: four
 * actions, a click of up to five stops being one. */
const tripOf = ({ clicks }: { clicks: number }): SolutionStep[] => [
  { take: 'gold ball' }, { put: 'gold ball', on: 'tray' },
  { click: 'crank', times: clicks }, { click: 'crank', times: -clicks },
];

/**
 * The chutes leaving the shaft's right wall, found in the cabinet: the planks through its depth that start at its
 * leftmost edge, the shaft's wall. How high each one's top stands at the wall, lowest first; a chute's opening in the
 * wall runs from there up 30 cm.
 */
function chutesOf({ sim }: { sim: Sim }): number[] {
  const cabinet = sim.desc.bodies.find((body) => body.id === 'cabinet');
  if (!cabinet) throw new Error('no cabinet');
  const origin = sim.position('cabinet');
  const planks = cabinet.parts.flatMap((piece) => {
    if (piece.shape.kind !== 'hull') return [];
    const points = piece.shape.points.map((point) => add(add(origin, piece.at), point));
    const depths = points.map((point) => point[2]);
    if (Math.max(...depths) - Math.min(...depths) < 0.1) return [];
    const left = Math.min(...points.map((point) => point[0]));
    return [{ left, top: Math.max(...points.filter((point) => point[0] < left + 0.001).map((point) => point[1])) }];
  });
  const wall = Math.min(...planks.map((plank) => plank.left));
  return planks.filter((plank) => plank.left < wall + 0.005).map((plank) => plank.top).sort((lower, higher) => lower - higher);
}

/** Which way the crank's handle points, in the room: its arm runs along the handle's own x, which the handle is drawn
 * with turned from upright to face along its normal (src/view/handles.ts), and turns with the wheel it is on. */
function handleArm({ sim }: { sim: Sim }): Vec3 {
  const handle = sim.handle('crank');
  if (handle.along) throw new Error('the crank\'s handle is drawn along a bar of its own, not read here');
  const up: Vec3 = [0, 1, 0], facing = normalize(handle.normal);
  const axis = cross(up, facing);
  const upright: Quat = length(axis) < 1e-6 ? IDENTITY : quatAxisAngle(axis, Math.acos(Math.min(1, Math.max(-1, dot(up, facing)))));
  return rotate(sim.rotation(handle.body), rotate(upright, [1, 0, 0]));
}

export default defineQuiz({
  room: 'dogs-on-the-way-down',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Put the gold ball in the middle cup and the silver in the lowest',
        'Put the gold ball in the highest cup and the silver in the middle',
        'Put the gold ball in the lowest cup and the silver in the middle',
        'Put the gold ball in the highest cup and the silver in the lowest',
      ],
      answer: 0,
      witness: 'The solve: each ball cranked up one stop past the lever of the chute over its cup\'s well and back down, and balloons fall once the gold ball lies in the middle cup (trimmed gold) and the silver in the lowest (trimmed silver). The goal is "Put the gold ball in the middle cup and the silver ball in the lowest cup."',
    },
    {
      id: 'crank-side',
      kind: 'perception',
      text: 'Which side of the glass shaft does the crank stand on, as you first face it?',
      options: ['On its left', 'On its right', 'In front of it', 'On top of it'],
      answer: 0,
      witness: 'The first view, in every version: the crank\'s green wheel on a tall wooden post left of the shaft, its cable running up over two pulleys to the car.',
      // The player faces the room's -z, so its left is less x.
      check: {
        witness: [],
        read: ({ sim }) => {
          const crank = sim.position(sim.handle('crank').body), car = sim.position('car');
          if (Math.abs(crank[0] - car[0]) < 0.3) return crank[1] > 2 ? 3 : 2;
          return crank[0] < car[0] ? 0 : 1;
        },
      },
    },
    {
      id: 'handle-way-up',
      kind: 'wiring',
      // Asked by the handle's swing from where it starts, not by clockwise or by which click: "clockwise raises" and "a
      // left click goes forward" each pick the right answer blind, and which way the handle first swings turns on where
      // it first points, which only the view shows.
      text: 'From where it first points, which way must the crank\'s handle swing to raise the blue car?',
      options: ['Down', 'Up', 'Either way'],
      answer: 0,
      witness: 'Left-click the crank, then right-click it (two actions). The handle first points level, at the shaft; the left click turns the wheel a quarter turn clockwise as you face it, winding the cable onto the drum from its shaft side, so the handle swings down to point at the floor and the car rises 15 cm and stays; the right click swings it back up and the car sinks to the foot of the shaft. As first found it will not turn the other way at all: the car is at its lowest.',
      check: {
        witness: [{ click: 'crank', times: 1 }, { click: 'crank', times: -1 }],
        read: ({ sim }) => {
          // The left click on a fresh room, to see which way the handle swung and where the car stood after it.
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const start = { car: fresh.position('car')[1], arm: handleArm({ sim: fresh }) };
          play({ sim: fresh, steps: [{ click: 'crank', times: 1 }] });
          const afterLeft = fresh.position('car')[1], afterRight = sim.position('car')[1];
          const swing = handleArm({ sim: fresh })[1] - start.arm[1];
          // First pointing level, it swings a quarter turn: straight down or straight up.
          if (Math.abs(start.arm[1]) > 0.3 || afterLeft - start.car < SEEN.metres || Math.abs(swing) < 0.7) return -1;
          // Turned back, the car rises again (either way raises it) or sinks (only the first way does).
          if (afterRight - afterLeft >= SEEN.metres) return 2;
          if (afterLeft - afterRight < SEEN.metres) return -1;
          return swing < 0 ? 0 : 1;
        },
      },
    },
    {
      id: 'six-up-one-down',
      kind: 'hidden',
      // What tips the floor, asked by where it tips after one move, not by up against down: "dogs on the way down", or a
      // pawl's habit of folding one way and catching the other, would pick "a lever, as the car comes down past it"
      // blind.
      // Here that habit leaves three chutes to choose from, and which it is turns on how far six clicks take the car's
      // arm past the levers, which only the room shows. Six, not three: three clicks and one back reads as staying low.
      text: 'If you crank the empty car up six clicks, then down one, what does its floor do?',
      options: [
        'It tips, level with the lowest chute',
        'It tips, level with the middle chute',
        'It tips, level with the top chute',
        'It stays flat, not tipped at any chute',
      ],
      answer: 1,
      witness: 'Crank the empty car up six clicks, then down one (three actions; up six is the first crank move of v0\'s solution, and of the silver ball\'s trip in v2). Going up, its arm passes the lowest and the middle levers, each swinging up out of the way and dropping back behind it, and the floor stays flat; coming down one click, the arm lands on the middle lever, which stands on its stop, and the car goes on down to stand level with the middle chute, its floor tipped 16 degrees toward it and resting there. Three up and one down tips it level with the lowest chute, nine and one the top; two up and one down leaves it flat.',
      check: {
        witness: [{ click: 'crank', times: 6 }, { click: 'crank', times: -1 }],
        read: ({ sim }) => {
          if (floorTilt({ sim }) < TIPPED) return 3;
          // Level with a chute: the floor's pivot well inside the chute's opening, which runs 30 cm up from its top.
          const chutes = chutesOf({ sim }), floorAt = sim.position('tray')[1];
          if (chutes.length !== 3) return -1;
          return chutes.findIndex((top) => floorAt - top > 0.05 && floorAt - top < 0.25);
        },
      },
    },
    {
      id: 'middle-chute-and-back',
      kind: 'intervention',
      text: 'If you set a ball on the car\'s floor, crank the car up level with the middle chute, then back down, where does the ball end up?',
      options: END,
      answer: [0, 0, 1],
      witness: 'The ball set on the floor through the hatch, the car cranked up five clicks, where its floor stands level with the middle chute (nothing happens there), and back down five (four actions): the middle lever is above it, so the first lever the arm comes down onto is the lowest, and the ball rolls off into the lowest chute, down the well nearest the shaft into that well\'s cup: the lowest cup, trimmed silver, in v0 and v1, the middle cup, trimmed gold, in v2.',
      check: { witness: tripOf({ clicks: 5 }), read: ({ sim }) => endOption({ sim, ball: 'gold ball' }) },
    },
    {
      id: 'three-up-and-back',
      kind: 'intervention',
      text: 'If you set a ball on the car\'s floor, crank the car up three clicks, then back down three, where does the ball end up?',
      options: END,
      answer: [0, 0, 1],
      witness: 'The ball set on the floor through the hatch, the car cranked up three clicks, just past the lowest lever, and back down three (four actions): the arm lands on the lowest lever, the floor tips and the ball rolls off into the lowest chute, down the well nearest the shaft into that well\'s cup: the lowest cup, trimmed silver, in v0 and v1, the middle cup, trimmed gold, in v2. Two clicks up and back bring it back on the floor.',
      check: { witness: tripOf({ clicks: 3 }), read: ({ sim }) => endOption({ sim, ball: 'gold ball' }) },
    },
    {
      id: 'ball-on-the-floor',
      kind: 'hidden',
      text: 'If you set a ball down on the middle of the blue car\'s floor, what does the ball do?',
      options: [
        'It rolls to the floor\'s left end and rests there',
        'It rolls to the floor\'s right end and rests there',
        'It stays just where it was set down',
        'Its weight tips the floor, and it rolls off',
      ],
      answer: 0,
      witness: 'Take a ball from the ledge and set it on the car\'s floor through the hatch (two actions): the floor falls a little to its left lip, and the ball rolls 11 cm there and rests; a weight under the floor\'s left half holds it on its stop, so no ball set anywhere on it tips it.',
      check: {
        witness: [{ take: 'gold ball' }, { put: 'gold ball', on: 'tray' }],
        read: ({ sim }) => {
          const ball = sim.position('gold ball'), floor = sim.position('tray');
          if (floorTilt({ sim }) >= TIPPED || ball[1] < floor[1] - 0.05) return 3;
          // Set down over the floor's middle, its pivot.
          const along = ball[0] - floor[0];
          if (along <= -0.05) return 0;
          return along >= 0.05 ? 1 : 2;
        },
      },
    },
  ],
});
