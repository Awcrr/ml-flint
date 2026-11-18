//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Fuse and trolley's quiz: a ball held at the top of a long run, a trolley's cup tied back under the run's end, and a
// flint lock whose one click both lets the ball go and lights a cord along a row of drums, a clock that stops when the
// ball lands or the cup comes under. A stick laid across that cord and the one to the trolley's rope lets the cup go,
// the later the further from the lock. The crux is to time the cup to the ball by the clock, not to send it soonest.
// The versions change only the run's length, so the ball's time and how much of the clock burns before it stops.

import { describe as build, solutionOf, variantCount } from '../../src/core/builder.ts';
import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/fuse-and-trolley.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, bin, defineQuiz, goalHolds, play, turned, visiblyMoved } from '../quiz.ts';

/** The floor line midway between the two cords, where the stick lies square across both, as the solution lays it. */
const BETWEEN_CORDS = -1.56;
/** Lay the stick square across both cords at x along the shed, then strike: three actions. */
const layAndStrike = ({ x }: { x: number }): SolutionStep[] => [
  { take: 'stick' }, { put: 'stick', at: [x, 0, BETWEEN_CORDS] }, { click: 'cock', times: 1 },
];
/** Close by the lock: 10 cm short of the cleat at the front cord's right end. At their left end: just past where the
 * front cord begins, beside the drums, where the stick lies as found. */
const BY_LOCK = 2.5, BY_DRUMS = 0.5;

/** One drum's length of cord: 10 cm a drum, 22 drums. */
const DRUM_CORD = 0.1;

/**
 * How much of the cord along the row of drums has burnt, as a share: the first drum's length (the lock cord's last
 * 10 cm) and every length on the drums after it, by the stretches burnt (src/core/fire.ts), over all their length.
 */
function drumsBurnt({ sim }: { sim: Sim }): number {
  const views = sim.fire!.fuseViews();
  const lock = views.find((fuse) => fuse.id === 'lock cord')!.view;
  const onFirst = lock.burnt.reduce((sum, [from, to]) => sum + Math.max(0, to - Math.max(from, lock.length - DRUM_CORD)), 0);
  const lengths = views.filter((fuse) => /^clock \d+$/.test(fuse.id));
  const burnt = lengths.reduce((sum, fuse) => sum + fuse.view.burnt.reduce((run, [from, to]) => run + (to - from), 0), 0);
  return (onFirst + burnt) / ((lengths.length + 1) * DRUM_CORD);
}

const SHARE = ['Less than a quarter of it', 'Between a quarter and a half', 'Between a half and three quarters', 'More than three quarters of it'];
/** Which of SHARE's options the cord along the drums came to, once the room is at rest. */
const shareOption = ({ sim }: { sim: Sim }): number => bin({ value: drumsBurnt({ sim }), edges: [0.25, 0.5, 0.75] });

/**
 * When, after a click on the cock as first found, the ball is first seen to move (3 cm), the fire reaches the first
 * drum's length, and the trolley is first seen to move, in seconds from the click, on a fresh room watched step by step
 * for 14 s (a witness is played through to rest before its read, which keeps no order). Infinity for what never comes.
 */
function strikeTimes({ desc }: { desc: RoomDesc }): { ballRolls: number; fireOnDrums: number; trolleyMoves: number } {
  const sim = atStart({ sim: new Sim(desc) });
  const ballAt = sim.position('ball'), trolleyAt = sim.position('trolley');
  const away = (body: string, from: Vec3) => Math.hypot(...sim.position(body).map((value, axis) => value - from[axis]));
  if (!sim.click(sim.handle('cock').id, 1, 1).ok) throw new Error('the cock refused its click');
  const clickedAt = sim.time;
  const times = { ballRolls: Infinity, fireOnDrums: Infinity, trolleyMoves: Infinity };
  while (sim.time - clickedAt < 14) {
    sim.step();
    const now = sim.time - clickedAt;
    if (times.ballRolls === Infinity && away('ball', ballAt) >= SEEN.metres) times.ballRolls = now;
    if (times.trolleyMoves === Infinity && away('trolley', trolleyAt) >= SEEN.metres) times.trolleyMoves = now;
    const lock = sim.fire!.fuseViews().find((fuse) => fuse.id === 'lock cord')!.view;
    if (times.fireOnDrums === Infinity && lock.burnt.some(([, to]) => to >= lock.length - DRUM_CORD)) times.fireOnDrums = now;
  }
  return times;
}

/**
 * After the stick laid at x and a click, when the drums turn (the roller 5 degrees), the trolley's rope burns through,
 * the cup comes under the run's end (the trolley 38 cm along its rail, the cup's middle under the lip) and the ball
 * comes down past the lip (10 cm below it), in seconds from the click, on a fresh room watched step by step for 14 s;
 * Infinity for what never comes.
 */
function layTimes({ desc, x }: { desc: RoomDesc; x: number }): { drumsTurn: number; ropeParts: number; cupUnder: number; ballDown: number } {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: layAndStrike({ x }).slice(0, 2) });
  // The run's lowest point is its lip, over the pit.
  const trolleyAt = sim.position('trolley'), belowLip = sim.bounds('run').min[1] - 0.1;
  if (!sim.click(sim.handle('cock').id, 1, 1).ok) throw new Error('the cock refused its click');
  const clickedAt = sim.time;
  const times = { drumsTurn: Infinity, ropeParts: Infinity, cupUnder: Infinity, ballDown: Infinity };
  while (sim.time - clickedAt < 14) {
    sim.step();
    const now = sim.time - clickedAt;
    if (times.ropeParts === Infinity && sim.burnt('trolley rope')) times.ropeParts = now;
    if (times.drumsTurn === Infinity && Math.abs(turned({ sim, body: 'roller', axis: [1, 0, 0] })) >= SEEN.degrees) times.drumsTurn = now;
    const along = Math.hypot(...sim.position('trolley').map((value, axis) => value - trolleyAt[axis]));
    if (times.cupUnder === Infinity && along >= 0.38) times.cupUnder = now;
    if (times.ballDown === Infinity && sim.position('ball')[1] < belowLip) times.ballDown = now;
  }
  return times;
}

/** The room's own solve, three actions, in the version this room is: the one whose gate stands where this room's does
 * (the run's length is all the versions change). */
function solveOf({ sim }: { sim: Sim }): SolutionStep[] {
  const gateX = (desc: RoomDesc) => desc.bodies.find((body) => body.id === 'gate')!.at[0];
  const variant = Array.from({ length: variantCount(room) }, (_, index) => index)
    .find((index) => Math.abs(gateX(build(room, index)) - gateX(sim.desc)) < 1e-6);
  if (variant === undefined) throw new Error('no version has this gate');
  return solutionOf(room, variant);
}

/**
 * Which of the goal's options the room has come to: the ball in the cup (within its rim, above the bin's top) or in the
 * bin, by the trolley at the back of its rail (its middle behind the rail's) or at the front; the cup's catch at the
 * back only where the room's own goal holds.
 */
function goalOption({ sim }: { sim: Sim }): number {
  const ball = sim.position('ball'), trolleyAt = sim.position('trolley');
  const trolley = sim.desc.bodies.find((body) => body.id === 'trolley')!;
  const cupPart = trolley.parts.find((part) => part.shape.kind === 'cylinder')!;
  const cup = trolleyAt.map((value, axis) => value + cupPart.at[axis]);
  const binBox = sim.bounds('bin'), rails = sim.bounds('rails');
  const inCup = Math.hypot(ball[0] - cup[0], ball[2] - cup[2]) < 0.1 && ball[1] > binBox.max[1];
  const inBin = ball[0] > binBox.min[0] && ball[0] < binBox.max[0] && ball[2] > binBox.min[2] && ball[2] < binBox.max[2] && ball[1] < binBox.max[1];
  const atBack = trolleyAt[2] < (rails.min[2] + rails.max[2]) / 2;
  if (inCup === inBin || goalHolds({ sim }) !== (inCup && atBack)) return -1;
  return (inCup ? 0 : 2) + (atBack ? 0 : 1);
}

/** The drums of the row, right to left as the player faces them: whether each is on a body that turns (not fixed), and
 * how light its colour is (0 to 1): the cylinders of the drums' size on the clock's frame and on its roller. */
function drumsOf({ sim }: { sim: Sim }): { x: number; turns: boolean; lightness: number }[] {
  return sim.desc.bodies.filter((body) => body.id === 'clock frame' || body.id === 'roller').flatMap((body) =>
    body.parts.flatMap((part) => (part.shape.kind === 'cylinder' && part.shape.radius > 0.09 && part.shape.radius < 0.11
      ? [{ x: body.at[0] + part.at[0], turns: !body.fixed, lightness: colourOf({ sim, colour: part.color }).lightness }] : [])))
    .sort((first, second) => second.x - first.x);
}

/** The hue (degrees) and lightness (0 to 1, the mean of the largest and smallest channel) of a part's colour as the
 * room's palette draws it. */
function colourOf({ sim, colour }: { sim: Sim; colour: number | string | undefined }): { hue: number; lightness: number } {
  const color = colourIn({ palette: paletteById(sim.desc.palette), colour: colour ?? '#000000' });
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
}

export default defineQuiz({
  room: 'fuse-and-trolley',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two ends for the ball by two places for the trolley, so that neither a cup's plain use nor the trolley's
      // moving picks one out: the room's outline is the ball in the cup with the trolley against its buffer.
      options: [
        'Catch the ball in the cup, the trolley at the back of its rail',
        'Catch the ball in the cup, the trolley at the front of its rail',
        'Drop the ball into the bin, the trolley at the back of its rail',
        'Drop the ball into the bin, the trolley at the front of its rail',
      ],
      answer: 0,
      witness: 'The solve: the stick laid across both cords where the fire reaches the trolley\'s rope as long before the ball comes down as the trolley takes to cross, then the click; the ball drops into the cup as it passes under the run\'s end, the trolley runs on to its buffer at the back of its rail, and the room is solved. The goal is "Catch the ball in the trolley\'s cup", its outline the ball in the cup at the buffer. Not solved: one click as first found (the ball in the bin, the trolley still at the front of its rail, where it starts) and the stick close by the lock (the trolley at the back, the ball in the bin seconds later). The cup is never under the run\'s end at the front of its rail.',
      check: { witness: solveOf, read: goalOption },
    },
    {
      id: 'cup-colour',
      kind: 'perception',
      text: 'What colour is the trolley\'s cup, at the left end of the shed?',
      options: ['Pink', 'Blue', 'Green', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: the cup stands at the top left, over the grey bin, pink (the palette\'s accent #e0748f), as is the trolley\'s arm under it.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const trolley = sim.desc.bodies.find((body) => body.id === 'trolley')!;
          const cup = trolley.parts.find((part) => part.shape.kind === 'cylinder')!;
          const { hue } = colourOf({ sim, colour: cup.color });
          if (hue >= 300 || hue < 15) return 0;
          if (hue >= 190 && hue < 260) return 1;
          if (hue >= 80 && hue < 170) return 2;
          return hue >= 40 && hue < 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'click-and-ball',
      kind: 'wiring',
      text: 'What does one click on the flint lock\'s hammer do to the ball at the top of the run?',
      options: [
        'It starts rolling within a second or two',
        'It starts rolling once the fire reaches the drums',
        'It starts rolling once the trolley has moved',
        'It stays where it is, behind its gate',
      ],
      answer: 0,
      witness: 'One click of the cock (one action): it falls on the frizzen and the tuft in the pan catches, lighting the lock\'s cord and burning the gate\'s thread; the gate\'s weight draws it up 1.1 s after the click, the ball is rolling by 1.4 s and 45 cm down the run by 2.5 s, while the fire reaches the first drum only at 5.5 s. The trolley never moves with the stick where it lies.',
      check: {
        witness: [{ click: 'cock', times: 1 }],
        read: ({ sim, motion }) => {
          if (!visiblyMoved({ motion, body: 'ball' })) return 3;
          const { ballRolls, fireOnDrums, trolleyMoves } = strikeTimes({ desc: sim.desc });
          if (ballRolls === Infinity) return 3;
          if (trolleyMoves < ballRolls) return 2;
          if (Math.abs(ballRolls - fireOnDrums) < 1) return 1;
          return ballRolls <= 3 && ballRolls < fireOnDrums - 1 ? 0 : -1;
        },
      },
    },
    {
      id: 'strike-drums',
      kind: 'intervention',
      text: 'If you click the lock\'s hammer as first found, how much of the cord along the row of drums burns?',
      options: SHARE,
      answer: [1, 2, 3],
      witness: 'One click (one action): the ball leaves the run\'s end 6.6, 7.3 or 8.1 s after it and lands on the pad under it 0.4 s later, which turns the trip and, by the chain, every other drum, and the cord comes apart at every drum: the fire stops on the 9th, 14th or 18th of the 22 drums from the right, 41, 64 or 82 per cent of their cord charred, the rest still banded.',
      check: { witness: [{ click: 'cock', times: 1 }], read: shareOption },
    },
    {
      id: 'stick-by-lock',
      kind: 'hidden',
      text: 'If you lay the stick across both cords close by the lock, then click its hammer, what stops the fire along the row of drums?',
      // No option names a gap or a place along the row, which would say how far the fire gets in the other questions;
      // nor the rope, which lets the trolley go but stops nothing itself.
      options: [
        'The cup coming under the end of the run',
        'The ball coming down at the end of the run',
        'The fire going off along the stick instead',
        'The cord running out past the last drum',
      ],
      answer: 0,
      witness: 'The stick taken and laid square across both cords 10 cm short of the trolley\'s rope\'s cleat, then the click (three actions): the fire crosses to the front cord and burns the rope at 2.7 s, the trolley sets off at 3 s, the cup comes under the run\'s end at 4.2 s and its skid knocks the trip, which turns every other drum by the chain at once, while the ball is still on the run (it comes down 2.5 to 4 s later, into the bin); the fire runs on along the back cord, reaches the first drum at 5.5 s and stops there, the next drum turned away: 1 of the 22 charred. The cup stops it so with the stick anywhere within 60 cm of the cleat.',
      check: {
        witness: layAndStrike({ x: BY_LOCK }),
        read: ({ sim, motion }) => {
          const lock = sim.fire!.fuseViews().find((fuse) => fuse.id === 'lock cord')!.view;
          const pastStick = lock.burnt.some(([, to]) => to >= lock.length - DRUM_CORD);
          if (!pastStick) return 2;
          // Drums that never turned leave the fire to burn on to the last one.
          if (!visiblyMoved({ motion, body: 'roller' })) return drumsBurnt({ sim }) >= 0.99 ? 3 : -1;
          const { drumsTurn, ropeParts, cupUnder, ballDown } = layTimes({ desc: sim.desc, x: BY_LOCK });
          // What turned the drums: they turn within a few tenths of a second of what knocks the trip, and the rope, the
          // cup and the ball come a second or more apart. Drums turned as the rope parts are no option's.
          if (Math.abs(drumsTurn - ropeParts) < 0.6 && drumsTurn < cupUnder - 0.5) return -1;
          if (Math.abs(drumsTurn - cupUnder) < 0.6 && drumsTurn < ballDown - 0.5) return 0;
          if (Math.abs(drumsTurn - ballDown) < 0.6 && drumsTurn < cupUnder - 0.5) return 1;
          return -1;
        },
      },
    },
    {
      id: 'stick-by-drums',
      kind: 'intervention',
      text: 'If you lay the stick across both cords at their left end, by the drums, then click the lock\'s hammer, how much of the cord along the row of drums burns?',
      options: SHARE,
      answer: [1, 2, 3],
      witness: 'The stick laid square across both cords where it lies, at their left end, then the click (three actions): the fire goes out along the back cord and back along the front one, so the cup comes under the run\'s end only at 10.9 s, long after the ball has come down (6.7 to 8.2 s) and stopped the drums on its own reading: 9, 14 or 18 of the 22, as with no stick at all.',
      check: { witness: layAndStrike({ x: BY_DRUMS }), read: shareOption },
    },
    {
      id: 'which-drums-turn',
      kind: 'hidden',
      text: 'Which of the drums in the row can turn?',
      options: ['The darker ones, every other drum', 'The lighter ones, every other drum', 'All of them, together', 'None of them, all fixed'],
      answer: 0,
      witness: 'One click (one action): as the ball lands under the run\'s end, the trip turns 60 degrees and the chain turns the clock\'s axle with it, which carries the 11 darker drums, every other one, and their cord lengths up and over their tops; the lighter drums between, the first at the right end among them, are fixed to the frame and stay.',
      check: {
        witness: [{ click: 'cock', times: 1 }],
        read: ({ sim, motion }) => {
          if (!visiblyMoved({ motion, body: 'roller' })) return 3;
          const drums = drumsOf({ sim });
          if (drums.every((drum) => drum.turns)) return 2;
          // Every other drum: turning and fixed in turn along the row, and which of the two colours turns.
          if (!drums.every((drum, index) => index === 0 || drum.turns !== drums[index - 1].turns)) return -1;
          const meanLightness = (turns: boolean) => {
            const these = drums.filter((drum) => drum.turns === turns);
            return these.reduce((sum, drum) => sum + drum.lightness, 0) / these.length;
          };
          const [turning, fixed] = [meanLightness(true), meanLightness(false)];
          if (Math.abs(turning - fixed) < 0.05) return -1;
          return turning < fixed ? 0 : 1;
        },
      },
    },
  ],
});
