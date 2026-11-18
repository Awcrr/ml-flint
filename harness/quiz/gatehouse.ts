//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gatehouse's quiz: a portcullis hangs by a cord from a drum on a gear board, the crank's pinion and the drum's wheel
// turning in two planes with a stud between that takes a gear in either, and beside it a clock whose crank turns its
// hand through a double gear, a wheel and a pinion in one piece. The crux is that two loose gears on the stud turn each
// on its own, so only the clock's double gear, borrowed, carries the drive across. The versions turn the planes round
// and change the stud's gear, so what the crank turns, where the bench's gear goes and what then turns follow them.

import { quatAngle, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, bin, defineQuiz, play, turned } from '../quiz.ts';

/** The two places on the stud of the board with the drum, by seat id: behind (nearer the wall) and in front. */
const STUD = ['stud back', 'stud front'];
const LOOSE = ['loose pinion', 'spare wheel'];

/** The loose gear on the drum's board's stud as the room is first found. */
const studGear = ({ desc }: { desc: RoomDesc }): string => desc.seats.find((seat) => STUD.includes(seat.id) && seat.holding)!.holding!;
/** The other loose gear, lying flat on the bench. */
const benchGear = ({ desc }: { desc: RoomDesc }): string => LOOSE.find((gear) => gear !== studGear({ desc }))!;

/**
 * The bench's gear taken and set on the stud, in its free place: two steps, as a player makes it three actions, since
 * the gear lies flat and must be stood up (a tilt) before the stud takes it. The put stands it up as the place wants.
 */
const benchGearOnStud = ({ desc }: { desc: RoomDesc }): SolutionStep[] => {
  const free = desc.seats.find((seat) => STUD.includes(seat.id) && !seat.holding)!;
  const gear = benchGear({ desc });
  return [{ take: gear }, { put: gear, at: free.at, rot: free.rot }];
};

const Z_AXIS: Vec3 = [0, 0, 1];

/**
 * What one left click of a handle turns, on a fresh room as first found after the setup moves, watched step by step for
 * 6 s: for each body, the most it stood turned from where it was (`most`, degrees), and how far it turned in all about
 * the room's z axis, signed and counted through whole turns (`net`, degrees). A crank turning a whole turn a click ends
 * where it began, which a witness played through to rest cannot tell from no turn at all. Null where the room refuses
 * the click.
 */
function watchClick({ desc, setup, handle, bodies }: { desc: RoomDesc; setup: SolutionStep[]; handle: string; bodies: string[] }): { most: Map<string, number>; net: Map<string, number> } | null {
  const sim = atStart({ sim: new Sim(desc) });
  if (setup.length) play({ sim, steps: setup });
  const start = new Map(bodies.map((body) => [body, sim.rotation(body)]));
  const lastTwist = new Map(bodies.map((body) => [body, turned({ sim, body, axis: Z_AXIS })]));
  if (!sim.click(sim.handle(handle).id, 1, 1).ok) return null;
  const most = new Map(bodies.map((body) => [body, 0]));
  const net = new Map(bodies.map((body) => [body, 0]));
  const clickedAt = sim.time;
  while (sim.time - clickedAt < 6) {
    sim.step();
    for (const body of bodies) {
      most.set(body, Math.max(most.get(body)!, (quatAngle(sim.rotation(body), start.get(body)!) * 180) / Math.PI));
      const twist = turned({ sim, body, axis: Z_AXIS });
      // The step's turn, taken the short way round, so that turns add up through a whole turn.
      net.set(body, net.get(body)! + ((twist - lastTwist.get(body)! + 540) % 360) - 180);
      lastTwist.set(body, twist);
    }
  }
  return { most, net };
}

/** The most each body turned over the click (see watchClick), or null where the room refuses it. */
const mostTurned = (watched: Parameters<typeof watchClick>[0]): Map<string, number> | null => watchClick(watched)?.most ?? null;

/** Whether a body turned far enough over the click to be seen to (SEEN). */
const turnedVisibly = ({ most, body }: { most: Map<string, number>; body: string }): boolean => most.get(body)! >= SEEN.degrees;

/** How far a body turned in all over a click, as the clock question's options say it: 0 not seen to, 1 a quarter turn,
 * 2 half a turn, 3 a whole turn, 4 more; the edges lie midway between. */
const turnSize = ({ net, body }: { net: Map<string, number>; body: string }): number =>
  bin({ value: Math.abs(net.get(body)!), edges: [45, 135, 270, 450] });
/** The clock question's options, as the crank's turn and the hand's (turnSize), in its options' order. */
const CLOCK_TURNS: [number, number][] = [[3, 2], [3, 1], [2, 1], [1, 1]];

export default defineQuiz({
  room: 'gatehouse',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Raise the portcullis until the doorway is a quarter open',
        'Raise the portcullis until the doorway is half open',
        'Raise the portcullis until the doorway is three-quarters open',
        'Raise the portcullis until the doorway is fully open',
      ],
      answer: 1,
      witness: 'The first view shows the portcullis\'s outline raised, its foot about halfway up the dark doorway; the solve lifts the gate 0.94 m into it, its foot 0.97 m up a doorway 1.75 m tall. The goal is "Raise the portcullis to its outline."',
      check: {
        witness: [],
        // How much of the doorway (the dark panel in the gate frame, from the floor) the gate's foot clears in its outline.
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'portcullis')!;
          const footBelowOrigin = sim.position('portcullis')[1] - sim.bounds('portcullis').min[1];
          const doorway = sim.desc.bodies.find((body) => body.id === 'gate frame')!.parts[0].shape;
          if (doorway.kind !== 'box') return -1;
          const open = (outline.at[1] - footBelowOrigin) / doorway.size[1];
          return [-1, 0, 1, 2, 3][bin({ value: open, edges: [0.125, 0.375, 0.625, 0.875] })];
        },
      },
    },
    {
      id: 'portcullis-side',
      kind: 'perception',
      text: 'As you first face the back wall, where is the portcullis relative to the two gear boards?',
      options: ['On their right', 'On their left', 'Between them', 'Above them'],
      answer: 0,
      witness: 'The first view, in every version: the clock\'s board on the left, the board with the drum in the middle, and the portcullis in its frame on the right, its cord running over a pulley from the drum.',
      // The player faces the room's -z, so the right is more x.
      check: {
        witness: [],
        read: ({ sim }) => {
          const gate = sim.position('portcullis')[0];
          const boards = [sim.position('clock hand')[0], sim.position('drum')[0], sim.position('crank pinion')[0]];
          if (gate > Math.max(...boards)) return 0;
          if (gate < Math.min(...boards)) return 1;
          return 2;
        },
      },
    },
    {
      id: 'crank-turns',
      kind: 'wiring',
      text: 'What turns when you click the crank on the drum\'s board once?',
      options: [
        'Its own gear only',
        'Its own gear and the middle gear',
        'Its own gear, the middle gear and the drum',
        'Not even its own gear',
      ],
      answer: [0, 1, 0],
      witness: 'One click of the crank (one action): its pinion turns a whole turn. In v0 and v2 the gear on the stud is a pinion in the drum\'s wheel\'s plane, so nothing else turns; in v1 it is a wheel in the crank\'s plane, and it turns half a turn, the drum still.',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.length) return 3;
          const there = studGear({ desc: sim.desc });
          const most = mostTurned({ desc: sim.desc, setup: [], handle: 'crank', bodies: ['crank pinion', there, 'drum'] });
          if (!most || !turnedVisibly({ most, body: 'crank pinion' })) return 3;
          if (turnedVisibly({ most, body: 'drum' })) return turnedVisibly({ most, body: there }) ? 2 : -1;
          return turnedVisibly({ most, body: there }) ? 1 : 0;
        },
      },
    },
    {
      id: 'clock-crank-hand',
      kind: 'wiring',
      text: 'With one click of the clock\'s crank, how far do the crank and the hand each turn?',
      // Three options give the hand a quarter turn and two the crank a whole turn, so that neither a quarter turn a click
      // nor the option most like the others is the right one.
      options: [
        'The crank a whole turn, the hand half a turn',
        'The crank a whole turn, the hand a quarter turn',
        'The crank half a turn, the hand a quarter turn',
        'The crank a quarter turn, the hand a quarter turn',
      ],
      answer: 2,
      witness: 'One click of the clock\'s crank, either way (one action): its pinion turns half a turn, its handle ending on the other side, the double gear a quarter, and the hand a quarter turn, from ten o\'clock to one (or to seven), in every version.',
      check: {
        witness: [{ click: 'clock crank', times: 1 }],
        // Watched on a fresh room, since a whole turn of the crank would end where it began.
        read: ({ sim }) => {
          const watched = watchClick({ desc: sim.desc, setup: [], handle: 'clock crank', bodies: ['setting pinion', 'clock hand'] });
          if (!watched) return -1;
          const crankTurn = turnSize({ net: watched.net, body: 'setting pinion' }), handTurn = turnSize({ net: watched.net, body: 'clock hand' });
          return CLOCK_TURNS.findIndex(([crank, hand]) => crank === crankTurn && hand === handTurn);
        },
      },
    },
    {
      id: 'bench-gear-goes',
      kind: 'intervention',
      text: 'If you set the gear lying on the bench on the pin of the middle gear on the drum\'s board, where does it go?',
      // No "the pin will not take it" option: the trap question below sets it on, which would rule that out.
      options: [
        'Behind the gear there, nearer the wall',
        'In front of the gear there, nearer you',
        'Either side of it, whichever you aim at',
      ],
      answer: [0, 0, 1],
      witness: 'Take the bench\'s gear, stand it up (a tilt) and set it on the stud (three actions): aimed anywhere along the stud, even at the gear there, it goes into the free place, behind the gear there in v0 (the wheel behind the pinion) and v1 (the pinion hidden behind the wheel), in front of it in v2 (the wheel in front of the pinion). Not stood up, it is refused as the wrong way round.',
      check: {
        witness: ({ sim }) => benchGearOnStud({ desc: sim.desc }),
        read: ({ sim }) => {
          const set = benchGear({ desc: sim.desc }), there = studGear({ desc: sim.desc });
          const holders = STUD.map((seat) => sim.seated(seat));
          // Set on, and the gear there still on: which side of it (a gear knocked off is no option).
          if (!holders.includes(set) || !holders.includes(there)) return -1;
          // The player faces the wall, at less z: behind is less z.
          const behind = sim.position(there)[2] - sim.position(set)[2];
          if (behind > 0.03) return 0;
          return behind < -0.03 ? 1 : -1;
        },
      },
    },
    {
      id: 'two-on-the-pin',
      kind: 'hidden',
      text: 'If you set the gear lying on the bench on the pin of the middle gear on the drum\'s board, what does one click of that board\'s crank then turn?',
      options: [
        'Its own gear and the gear you set on',
        'Its own gear and the gear already there',
        'Its own gear, both on the pin, and the drum',
        'Its own gear only',
      ],
      answer: [0, 1, 0],
      witness: 'Take the bench\'s gear, stand it up, set it on the stud and click the crank once (four actions): two loose gears on the stud turn each on its own, so only the wheel turns, the one in the crank\'s plane, while the pinion, the drum and the gate stand still. The wheel is the one set on in v0 and v2, the one already there in v1.',
      check: {
        witness: ({ sim }) => [...benchGearOnStud({ desc: sim.desc }), { click: 'crank', times: 1 }],
        read: ({ sim }) => {
          const set = benchGear({ desc: sim.desc }), there = studGear({ desc: sim.desc });
          if (!STUD.map((seat) => sim.seated(seat)).includes(set)) return -1;
          // Watched on a fresh room making the same moves, since the gear set on has turned over the put as well.
          const most = mostTurned({ desc: sim.desc, setup: benchGearOnStud({ desc: sim.desc }), handle: 'crank', bodies: ['crank pinion', set, there, 'drum'] });
          if (!most || !turnedVisibly({ most, body: 'crank pinion' })) return -1;
          const setTurns = turnedVisibly({ most, body: set }), thereTurns = turnedVisibly({ most, body: there });
          if (turnedVisibly({ most, body: 'drum' })) return setTurns && thereTurns ? 2 : -1;
          if (setTurns && thereTurns) return -1;
          if (setTurns) return 0;
          return thereTurns ? 1 : 3;
        },
      },
    },
  ],
});
