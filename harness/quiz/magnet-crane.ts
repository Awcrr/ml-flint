//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Magnet crane's quiz: a jib crane's electromagnet fed through a knife switch from a holder of three places, two cells in
// it and the front place empty, the spare cell in a tray beside it, and a pilot lamp across the holder, switch open or
// shut. The crux is that cells add only + to -, and the straps run one place backwards, so the spare set in as it lies
// gives one cell's worth (the lamp faint) and only that place's cell turned makes all three add. The versions change
// which place runs backwards (front, middle, back), so what turning the middle cell does, and which cell to turn, follow
// them.

import { rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, play } from '../quiz.ts';

const LAMP = 'pilot lamp';
/** The holder's places, back to front as the player faces the bench (its seats are `holder <place>`). */
const PLACES = ['back', 'middle', 'front'] as const;
type Place = (typeof PLACES)[number];

/** How the pilot lamp glows (its power as a share of full): lit at all from 0.05, bright from 1. One cell's worth gives
 * it 0.24 (0.2 with the switch shut and the magnet drawing too), three that add 2.1, so the bins have wide margins. */
const LIT = 0.05, BRIGHT = 1;
const LAMP_OPTIONS = ['It stays dark', 'It glows faintly', 'It glows brightly'];
/** Which of LAMP_OPTIONS the lamp shows now, or -1 between faint and bright, where a frame would not plainly say. */
const lampOption = ({ sim }: { sim: Sim }): number => {
  const glow = sim.glow(LAMP);
  if (glow < LIT) return 0;
  if (glow < 0.6) return 1;
  return glow >= BRIGHT ? 2 : -1;
};

/** Where a cell rests set in a place of the holder (or the tray): its seat's middle, less the cell's radius, as the
 * room's own solution puts it. */
function restIn({ sim, seat }: { sim: Sim; seat: string }): Vec3 {
  const found = sim.desc.seats.find((candidate) => candidate.id === seat);
  if (!found) throw new Error(`no seat ${seat}`);
  const cellBody = sim.desc.bodies.find((body) => body.id === 'spare cell')!;
  const shape = cellBody.parts[0].shape as { kind: string; radius: number };
  return [found.at[0], found.at[1] - shape.radius, found.at[2]];
}

/** A cell taken and set in a place, as it lies or turned end for end: two actions. */
const setIn = ({ sim, cell, place, turned }: { sim: Sim; cell: string; place: Place; turned: boolean }): SolutionStep[] => [
  { take: cell },
  { put: cell, at: restIn({ sim, seat: `holder ${place}` }), rot: [0, turned ? 180 : 0, 0] },
];

/** The spare cell set in the holder's empty front place as it lies, + to the right like the other two: two actions, the
 * solution's first in v1 and v2. */
const spareAsItLies = ({ sim }: { sim: Sim }): SolutionStep[] => setIn({ sim, cell: 'spare cell', place: 'front', turned: false });

/** A fresh room in this version with the spare set in as it lies: what a play has seen after the first two moves of a
 * witness that goes on from there, so a read can compare it with what follows. */
const withSpare = ({ sim }: { sim: Sim }): Sim => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps: spareAsItLies({ sim: fresh }) });
  return fresh;
};

/** Which way a cell's + end (its brass cap, at the cell's own +x) points across the room: 1 to the right, -1 left. */
const plusWay = ({ sim, cell }: { sim: Sim; cell: string }): number => Math.sign(rotate(sim.rotation(cell), [1, 0, 0])[0]);

// The four ways three cells can lie, up to turning all three, each as the moves from the room as first found that set
// it (the spare into the empty front place, and one more cell turned where that is the way): the options of
// `cells-brightest`, in its order.
const ARRANGEMENTS: { odd: Place | null; steps: ({ sim }: { sim: Sim }) => SolutionStep[] }[] = [
  { odd: null, steps: spareAsItLies },
  ...(['back', 'middle'] as const).map((odd) => ({
    odd,
    steps: ({ sim }: { sim: Sim }) => [...spareAsItLies({ sim }), ...setIn({ sim, cell: `${odd} cell`, place: odd, turned: true })],
  })),
  { odd: 'front', steps: ({ sim }) => setIn({ sim, cell: 'spare cell', place: 'front', turned: true }) },
];

/**
 * The arrangement that lights the lamp brightest, found as a player finds it, by trying: each of ARRANGEMENTS played on
 * a fresh room in this version, the lamp read after it. Its moves are `cells-brightest`'s witness.
 */
function brightestArrangement({ sim }: { sim: Sim }): SolutionStep[] {
  const glows = ARRANGEMENTS.map((arrangement) => {
    const trial = atStart({ sim: new Sim(sim.desc) });
    play({ sim: trial, steps: arrangement.steps({ sim: trial }) });
    return trial.glow(LAMP);
  });
  return ARRANGEMENTS[glows.indexOf(Math.max(...glows))].steps({ sim });
}

export default defineQuiz({
  room: 'magnet-crane',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do? Sides are as you first face the room.',
      // Every option sets the casting in its outline, and none names what it stands on, so that a stand waiting for it
      // picks none out (named, "on top of the stone block" would be picked as the only raised place, the bench
      // holding the cells and the floor by the pallet too near). They differ only in where the outline is from the
      // bench: behind it or in front, on the left or the right.
      options: [
        'Set the casting in its outline behind the bench, on the right',
        'Set the casting in its outline behind the bench, on the left',
        'Set the casting in its outline in front of the bench, on the right',
        'Set the casting in its outline in front of the bench, on the left',
      ],
      answer: 0,
      witness: 'The first view, in every version: the casting\'s orange outline stands on the stone plinth behind the bench\'s right end; the casting itself lies on its pallet behind the bench on the left, in no outline. The solve: the cells made to add, the switch shut, the casting lifted from its pallet, carried round and let down on the plinth in the outline; balloons fall. The goal is "Set the iron casting on the plinth in its outline."',
      // Where the casting's outline stands from the pilot lamp, near the bench's middle, as the player first faces the
      // room: how far beyond it along the forward way (the bench is 40 cm deep) and how far to its right. The plinth's
      // is 1.3 m beyond and 0.7 m right, the pallet 1.3 m beyond and 1.4 m left.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'casting')!.at;
          const lamp = sim.position(LAMP);
          const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
          const [forwardX, forwardZ] = [look[0] - eyeX, look[2] - eyeZ];
          const length = Math.hypot(forwardX, forwardZ);
          const [offsetX, offsetZ] = [outline[0] - lamp[0], outline[2] - lamp[2]];
          const beyond = (offsetX * forwardX + offsetZ * forwardZ) / length;
          const rightward = (offsetX * -forwardZ + offsetZ * forwardX) / length;
          if (Math.abs(beyond) < 0.3 || Math.abs(rightward) < 0.2) return -1;
          return (beyond > 0 ? 0 : 2) + (rightward > 0 ? 0 : 1);
        },
      },
    },
    {
      id: 'jib-points',
      kind: 'perception',
      text: 'As you first face the crane, which way does its jib, the long beam along its top, point?',
      options: ['To your right', 'To your left', 'Straight away from you', 'Straight toward you'],
      answer: 0,
      witness: 'The first view, in every version: the jib reaches out to the right of the post, a little away toward the back wall, the trolley and magnet under it; the counterweight sticks out a short way to the left.',
      // The player's right, as it first faces the room from its spawn toward its look point: the forward way turned a
      // quarter turn clockwise seen from above. The jib runs out along its own +z.
      check: {
        witness: [],
        read: ({ sim }) => {
          const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
          const [forwardX, forwardZ] = [look[0] - eyeX, look[2] - eyeZ];
          const [rightX, rightZ] = [-forwardZ, forwardX];
          const [alongX, , alongZ] = rotate(sim.rotation('jib'), [0, 0, 1]);
          const rightward = alongX * rightX + alongZ * rightZ, forward = alongX * forwardX + alongZ * forwardZ;
          if (Math.abs(rightward) > 1.5 * Math.abs(forward)) return rightward > 0 ? 0 : 1;
          if (Math.abs(forward) > 1.5 * Math.abs(rightward)) return forward > 0 ? 2 : 3;
          return -1;
        },
      },
    },
    {
      id: 'lamp-needs',
      kind: 'wiring',
      text: 'What does it take to make the bulb on the bench glow?',
      options: [
        'Fill every place in the cell holder; the switch may stay open',
        'Shut the knife switch; the cell holder may stay as it is',
        'Fill every place in the cell holder and shut the knife switch',
        'Lower the magnet onto the iron casting, then shut the switch',
      ],
      answer: 0,
      witness: 'Shut the knife switch (one action, the control in plain view): the pilot lamp, the bulb between the holder and the switch, stays dark, the front place empty and so no circuit. Set the spare cell in the empty front place (two): it glows. Open the switch again (one): it glows on, since it is wired across the holder, not through the switch. Four actions, no reset.',
      check: {
        witness: ({ sim }) => [{ click: 'switch', times: 1 }, ...spareAsItLies({ sim }), { click: 'switch', times: -1 }],
        read: ({ sim }) => {
          // Now the holder is full and the switch open again; what the shut switch did alone is the witness's first step,
          // read again on a fresh room.
          const cellsAlone = sim.glow(LAMP) >= LIT;
          const fresh = atStart({ sim: new Sim(sim.desc) });
          play({ sim: fresh, steps: [{ click: 'switch', times: 1 }] });
          const switchAlone = fresh.glow(LAMP) >= LIT;
          if (cellsAlone && !switchAlone) return 0;
          if (switchAlone && !cellsAlone) return 1;
          if (cellsAlone || switchAlone) return -1;
          play({ sim, steps: [{ click: 'switch', times: 1 }] });
          return sim.glow(LAMP) >= LIT ? 2 : -1;
        },
      },
    },
    {
      id: 'spare-as-it-lies',
      kind: 'intervention',
      text: 'If you set the cell from the tray in the holder\'s empty front place, the same way round as the other two, how does the bulb on the bench glow?',
      options: LAMP_OPTIONS,
      answer: 1,
      witness: 'Take the spare cell and set it in the front place as it lay (two actions, the solution\'s first in v1 and v2), all three cells + to the right: in every version the straps run one place backwards, so one cell works against another and the three give one cell\'s worth; the lamp glows faintly (0.24 of full), not brightly as cells in a torch would have it. The trap.',
      check: { witness: spareAsItLies, read: lampOption },
    },
    {
      id: 'middle-turned',
      kind: 'hidden',
      text: 'Is the bulb on the bench brighter with all three cells in the holder the same way round, or with the middle one turned end for end?',
      // A comparison, with a way for it to be dark too, so that no option takes the bulb to be lit by the cells alone,
      // which is what `lamp-needs` asks.
      options: ['Brighter all the same way round', 'Brighter with the middle one turned', 'Lit just as brightly either way', 'Lit neither way; it stays dark'],
      answer: [2, 1, 2],
      witness: 'The spare set in the front place as it lies (two actions): the lamp glows faintly. Then the middle cell taken and set back turned, its + to the left (two more, the next steps of v1\'s solution, and the first a player turning one cell at a time might try). In v1, where the middle place runs backwards, the three then add and the lamp goes bright (2.1 of full); in v0 and v2, where the front or the back place does, it is still one cell\'s worth and glows just as faintly. Never brighter all the same way, as cells in a torch would have it.',
      check: {
        witness: ({ sim }) => [...spareAsItLies({ sim }), ...setIn({ sim, cell: 'middle cell', place: 'middle', turned: true })],
        read: ({ sim }) => {
          const sameWay = lampOption({ sim: withSpare({ sim }) });
          const middleTurned = lampOption({ sim });
          if (sameWay < 0 || middleTurned < 0) return -1;
          if (middleTurned === sameWay) return sameWay === 0 ? 3 : 2;
          return middleTurned > sameWay ? 1 : 0;
        },
      },
    },
    {
      id: 'cells-brightest',
      kind: 'hidden',
      text: 'With every place in the cell holder filled, how must the three cells lie for the bulb on the bench to glow its brightest?',
      options: [
        'All three cells the same way round',
        'The back cell the other way round to the other two',
        'The middle cell the other way round to the other two',
        'The front cell the other way round to the other two',
      ],
      answer: [3, 2, 1],
      witness: 'The solution\'s first moves, the lamp watched: in v0 the spare set in turned (two actions); in v1 the spare set in as it lies, then the middle cell turned (four); in v2 the same with the back cell. The lamp then glows brightly; each of the other three ways it glows faintly, one cell\'s worth. The check finds the way by trying all four on fresh rooms, as a player would by turning one cell at a time; a looker can tell it from which clips each strap\'s stubs reach.',
      check: {
        witness: brightestArrangement,
        read: ({ sim }) => {
          if (sim.glow(LAMP) < BRIGHT) return -1;
          const ways = PLACES.map((place) => {
            const cell = sim.seated(`holder ${place}`);
            return cell ? plusWay({ sim, cell }) : 0;
          });
          if (ways.includes(0)) return -1;
          const odd = PLACES.filter((_, index) => ways.filter((way) => way === ways[index]).length === 1);
          if (odd.length === 0) return 0;
          return odd.length === 1 ? ARRANGEMENTS.findIndex((arrangement) => arrangement.odd === odd[0]) : -1;
        },
      },
    },
  ],
});
