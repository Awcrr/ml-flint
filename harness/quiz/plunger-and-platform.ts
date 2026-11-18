//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Plunger and hoop's quiz: a spring launcher on a plinth, its column leaning right, a brass rod with the ball in its cup
// riding the column over an empty coil cup; a T-handle steps the rod down a stop a click and a small lever, the catch,
// lets it go. A hoop basket hangs high to the right, two spare coils stand on a bench, and a scale, a step and a press
// each stand on a coil of their own. The crux: a machine's coil is the launcher's spring; the bench's throw short. The
// versions hang the hoop at three heights, so which coil throws into it, and where the scale's coil throws, follow it.

import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

/** Where a seat takes its piece, as the room builds it (the launcher's coil cup, the collar round the brass rod). */
const seatAt = ({ desc, seat }: { desc: RoomDesc; seat: string }): Vec3 => {
  const found = desc.seats.find((candidate) => candidate.id === seat);
  if (!found) throw new Error(`no seat ${seat}`);
  return found.at;
};

/** Cocked all the way: the T-handle (the yoke's) clicked through its five stops, one Shift-click. */
const COCK: SolutionStep = { click: 'cocking handle', times: 5 };
/** Let go: the catch swung clear of the plate. */
const FIRE: SolutionStep = { click: 'catch', times: 1 };

/** A coil taken from where it stands, set in the launcher's cup, cocked all the way and let go: four actions. */
const throwWith = ({ desc, coil }: { desc: RoomDesc; coil: string }): SolutionStep[] =>
  [{ take: coil }, { put: coil, at: seatAt({ desc, seat: 'launcher seat' }) }, COCK, FIRE];

/** What the ball did once the catch let the rod go, watched step by step on a fresh room (a witness played through to
 * rest keeps where the ball ended, not how high it went or where it passed the basket). */
interface Flight {
  /** The ball's highest point, above where it sat as first found (metres). */
  peakAboveStart: number;
  /** How high the ball was as it passed under or over the basket's middle, or null where it never came so far out. */
  passingHeight: number | null;
  /** The basket's rim, and the bottom of its bag. */
  rim: number;
  bottom: number;
  inBasket: boolean;
  inCup: boolean;
}

function flightAfter({ desc, before }: { desc: RoomDesc; before: SolutionStep[] }): Flight {
  const sim = atStart({ sim: new Sim(desc) });
  const startHeight = sim.position('ball')[1];
  play({ sim, steps: before });
  if (!sim.click(sim.handle('catch').id, 1, 1).ok) throw new Error('the catch refused its click');
  const basketMiddle = sim.position('hoop basket')[0];
  const rim = sim.position('hoop basket')[1];
  // The basket body runs up its rods to the ceiling; its lowest point is the bottom of its bag.
  const bottom = sim.bounds('hoop basket').min[1];
  let peak = startHeight, passingHeight: number | null = null, last = sim.position('ball');
  const firedAt = sim.time;
  while (sim.time - firedAt < 5) {
    sim.step();
    const at = sim.position('ball');
    peak = Math.max(peak, at[1]);
    if (passingHeight === null && (last[0] - basketMiddle) * (at[0] - basketMiddle) <= 0 && last[0] !== at[0]) passingHeight = at[1];
    last = at;
  }
  sim.settle(12);
  return { peakAboveStart: peak - startHeight, passingHeight, rim, bottom, inBasket: goalHolds({ sim }), inCup: sim.seated('cup') === 'ball' };
}

/** The coils the which-coil question offers, by option: either of the bench's two, then each machine's. */
const COIL_OPTIONS = [['rack coil 1', 'rack coil 2'], ['scale coil'], ['step coil'], ['press coil']];

/** The coils that, thrown with, solve this room, each tried on a fresh room; worked out once a room. */
const solving = new WeakMap<RoomDesc, string[]>();
function solvingCoils({ desc }: { desc: RoomDesc }): string[] {
  const known = solving.get(desc);
  if (known) return known;
  const found = COIL_OPTIONS.flat().filter((coil) => {
    const sim = atStart({ sim: new Sim(desc) });
    play({ sim, steps: throwWith({ desc, coil }) });
    return goalHolds({ sim });
  });
  solving.set(desc, found);
  return found;
}

/** The hue (degrees), the spread of the channels (0 to 1, how far from grey) and lightness (0 to 1) of a colour like
 * '#4fa8b8'. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, spread, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread, lightness: (most + least) / 2 };
};

/** How far the brass rod stands below where it stood as first found (metres, straight down). */
const rodSunk = ({ sim }: { sim: Sim }): number =>
  atStart({ sim: new Sim(sim.desc) }).position('plunger')[1] - sim.position('plunger')[1];

/** The furthest a body, the brass rod unless another is named, sank (metres, straight down, from where it stood as
 * first found) over 3 s after the last of a witness's moves, made again on a fresh room: the moves before it played as
 * the witness plays them, the last (a click, or a put at a point) watched step by step. A part that sinks and comes back
 * up ends where it began, so `motion` misses it. */
function deepestSink({ desc, steps, body = 'plunger' }: { desc: RoomDesc; steps: SolutionStep[]; body?: string }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startHeight = sim.position(body)[1];
  play({ sim, steps: steps.slice(0, -1) });
  const last = steps[steps.length - 1];
  let made = false;
  if (last && 'click' in last) made = sim.click(sim.handle(last.click).id, last.times > 0 ? 1 : -1, Math.abs(last.times)).ok;
  else if (last && 'put' in last && 'at' in last) made = sim.place(last.at).ok;
  if (!made) return 0;
  let deepest = 0;
  const movedAt = sim.time;
  while (sim.time - movedAt < 3) {
    sim.step();
    deepest = Math.max(deepest, startHeight - sim.position(body)[1]);
  }
  return deepest;
}

/** One click of the T-handle by its handle's way (+1), a stop down the column. */
const ONE_CLICK: SolutionStep[] = [{ click: 'cocking handle', times: 1 }];
/** The weight taken from the platform and set round the brass rod, on the collar under its cup. */
const WEIGHT_ON_ROD = ({ desc }: { desc: RoomDesc }): SolutionStep[] =>
  [{ take: 'weight' }, { put: 'weight', at: seatAt({ desc, seat: 'flange' }) }];

export default defineQuiz({
  room: 'plunger-and-platform',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four aim at the basket, which platform-coil's options place the ball's flight by, and two of them put the
      // ball into it, since a launcher under a basket, and that basket, would pick out an option alone in putting the
      // ball into it; the weight, which weight-on-rod sets on the rod, is in two.
      options: [
        'Get the ball from its cup into the hanging basket',
        'Get the ball from its cup up over the hanging basket',
        'Get the round iron weight into the hanging basket',
        'Get the ball and the iron weight into the hanging basket',
      ],
      answer: 0,
      witness: 'The solve: the right machine\'s coil set in the launcher\'s cup, cocked all the way and let go, lobs the ball into the hoop basket and the room opens; a ball thrown over it (the scale\'s coil in v2, the press\'s in v0 and v2) opens nothing. The goal is "Get the ball into the hoop basket."',
    },
    {
      id: 'ball-colour',
      kind: 'perception',
      text: 'What colour is the ball in the cup on top of the brass rod?',
      // No colour another question names (the yellow platform, the red T-handle and lever, the brown step, the dark
      // block, brass, iron), which a guess would strike off to leave the right one; and each one word, since one
      // compound among them would stand out.
      options: ['Teal', 'Lilac', 'Silver', 'Cream'],
      answer: 0,
      witness: 'The first view, in every version: a teal ball (the palette\'s second accent, #4fa8b8) in the brass cup at the top of the leaning launcher.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colour = sim.desc.bodies.find((body) => body.id === 'ball')?.parts[0]?.color;
          if (colour === undefined) return -1;
          const { hue, spread, lightness } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          if (spread < 0.15) {
            if (lightness >= 0.85) return 3;
            return lightness >= 0.35 ? 2 : -1;
          }
          if (hue >= 160 && hue < 215) return 0;
          return hue >= 260 && hue < 320 ? 1 : -1;
        },
      },
    },
    {
      id: 't-handle-click',
      kind: 'wiring',
      text: 'What does pushing the red T-handle on the leaning column down with one click do?',
      // "Down one stop" and the small red lever that empty-shot clicks would say that a catch holds the rod and ball
      // down until the lever lets them go. So the text names no stop, and two options hold the rod and ball down, with
      // the T-handle or with it sprung back up, as a ratchet's would; what goes with the T-handle, and what stays, is
      // what the click shows. No option says how far, since the Shift-clicks of empty-shot and platform-coil suggest
      // that a plain click goes less than all the way.
      options: [
        'The rod and ball go down with it, and all three stay there',
        'The rod and ball go down and stay, and the T-handle springs back up',
        'The T-handle goes down alone, and the rod and ball stay up',
        'The rod and ball go down with it, and all three spring back up',
      ],
      answer: 0,
      witness: 'One click of the T-handle, pushing it down (one action, the first move on the launcher): the yoke steps down its rail to the first of its five stops and stays there, and its catch, over the plate\'s edge, carries the brass plunger and the ball down with it, 5 cm of the 25 cm stroke, and holds them there. With the catch swung aside first, the yoke would go down alone. The way checked in the simulator: the handle\'s way (+1) takes the yoke 5 cm down, which the read requires, watched as the click is made since a T-handle that springs back is an option; the other way, from its top stop, goes no further.',
      check: {
        witness: ONE_CLICK,
        read: ({ sim, motion }) => {
          // The way the question names: the T-handle (the yoke) pushed down, watched on a fresh room as the click is
          // made, since one that springs back up ends where it began.
          if (deepestSink({ desc: sim.desc, steps: ONE_CLICK, body: 'yoke' }) < SEEN.metres) return -1;
          // Along the column, where the stroke is 25 cm and a stop 5; the whole stroke is no option's, nor a ball off
          // its cup.
          const rodMoved = motion.get('plunger')!.metres;
          if (rodMoved >= 0.15 || sim.seated('cup') !== 'ball') return -1;
          const handleStayed = atStart({ sim: new Sim(sim.desc) }).position('yoke')[1] - sim.position('yoke')[1] >= SEEN.metres;
          if (rodMoved >= SEEN.metres) return handleStayed ? 0 : 1;
          // The rod back where it stood: left up by a T-handle gone down alone, or sunk and sprung back up with it.
          const rodSankAndRose = deepestSink({ desc: sim.desc, steps: ONE_CLICK }) >= SEEN.metres;
          if (handleStayed) return rodSankAndRose ? -1 : 2;
          return rodSankAndRose ? 3 : -1;
        },
      },
    },
    {
      id: 'empty-shot',
      kind: 'intervention',
      // A Shift-click, not "until it stops", which told t-handle-click that one click goes only part way.
      text: 'If you Shift-click the red T-handle, then click the small red lever by the brass plate, what does the ball do?',
      options: [
        'It stays in its cup, as it was',
        'It rolls out of its cup to the floor',
        'It flies up high, over the column',
        'It flies up and drops back in its cup',
      ],
      answer: 1,
      witness: 'A Shift-click of the T-handle, then a click of the catch (two actions), the launcher\'s cup empty as first found: with no coil, only the rod\'s 15 N detent draws it back up its 25 cm stroke, and the ball comes up 5 cm past where it sat, off the cup\'s rim, and drops to the floor.',
      check: {
        witness: [COCK, FIRE],
        read: ({ sim }) => {
          // Watched again on a fresh room, the launcher's cup empty as in the witness; the two must agree on where the
          // ball ended.
          if (sim.seated('launcher seat') !== null) return -1;
          const flight = flightAfter({ desc: sim.desc, before: [COCK] });
          if (flight.inCup !== (sim.seated('cup') === 'ball')) return -1;
          if (flight.peakAboveStart >= 0.5) return flight.inCup ? 3 : 2;
          if (flight.peakAboveStart >= 0.3) return flight.inCup ? 3 : -1;
          return flight.inCup ? 0 : 1;
        },
      },
    },
    {
      id: 'weight-on-rod',
      kind: 'intervention',
      // Not "the weight from the yellow platform": the platform's load would rank its coil the middle one. Nor does any
      // question say the launcher's cup is empty, which would suggest the rod sinks.
      text: 'If you set the round iron weight on the brass rod, what does the rod do?',
      options: [
        'It sinks all the way to the bottom',
        'It sinks a little way, then stops',
        'It stays up, held by the small red lever',
        'It sinks, then springs back to the top',
      ],
      answer: 0,
      witness: 'Take the weight off the scale and set it on the collar round the rod (two actions): the plunger, 4.2 kg with the weight and the ball, overcomes the 15 N detent that holds it up without a coil and sinks the whole 25 cm stroke onto its low stop blocks.',
      check: {
        witness: ({ sim }) => WEIGHT_ON_ROD({ desc: sim.desc }),
        read: ({ sim }) => {
          if (sim.seated('flange') !== 'weight') return -1;
          const sunk = rodSunk({ sim });
          if (sunk >= 0.18) return 0;
          if (sunk >= SEEN.metres) return 1;
          return deepestSink({ desc: sim.desc, steps: WEIGHT_ON_ROD({ desc: sim.desc }) }) >= SEEN.metres ? 3 : 2;
        },
      },
    },
    {
      id: 'which-coil',
      kind: 'hidden',
      // The machines named by colour and shape, never by what they are made of or would weigh ("wooden step", "iron
      // press head"), from which the coils would rank weak, middle and strong and the middle be taken; and no
      // "set at the foot of the column", which would say the launcher's cup is empty.
      text: 'Which coil solves the room?',
      options: [
        'A coil from the bench by the left wall',
        'The coil under the yellow platform',
        'The coil under the brown step at the back',
        'The coil under the dark block by the right wall',
      ],
      answer: [1, 3, 2],
      witness: 'The solve (four actions): the coil taken from its machine, set in the launcher\'s cup, cocked all the way and let go, lobs the ball into the basket; no other coil, at any stop, does. The scale\'s in v0 (rim 2.36 m), the press\'s (the dark block by the right wall) in v1 (2.70 m), the step\'s in v2 (1.96 m); the bench\'s two fall short in every version.',
      check: {
        // The one coil that solves this room, found by throwing with each on a fresh room; with none, or more than one,
        // the witness makes no move, which the tests refuse.
        witness: ({ sim }) => {
          const found = solvingCoils({ desc: sim.desc });
          return found.length === 1 ? throwWith({ desc: sim.desc, coil: found[0] }) : [];
        },
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const thrower = sim.seated('launcher seat');
          return COIL_OPTIONS.findIndex((coils) => thrower !== null && coils.includes(thrower));
        },
      },
    },
    {
      id: 'platform-coil',
      kind: 'hidden',
      // Where the ball passes the basket, in plain places (into, under, over), not "falls short", which read as a miss
      // and so told the goal question that the basket is the target.
      text: 'Set in the leaning column and fired after a Shift-click of the T-handle, where does the coil from under the yellow platform throw the ball?',
      options: [
        'It drops into the hanging basket',
        'It passes under the hanging basket',
        'It passes over the hanging basket',
        'It hardly rises, and drops off its cup',
      ],
      answer: [0, 1, 2],
      witness: 'Take the scale\'s coil, set it in the launcher\'s cup, Shift-click the T-handle and click the catch (four actions): the ball rises 1.37 m over its seat. In v0 it drops into the basket; in v1 it peaks about level with the higher rim but 74 cm short of the basket\'s middle, and passes 1.4 m under it; in v2 it passes 66 cm over the low basket and lands beyond it.',
      check: {
        witness: ({ sim }) => throwWith({ desc: sim.desc, coil: 'scale coil' }),
        read: ({ sim }) => {
          // The coil the witness threw with, watched again on a fresh room; the two must agree on whether it landed.
          const thrower = sim.seated('launcher seat');
          if (thrower === null) return -1;
          const flight = flightAfter({ desc: sim.desc, before: throwWith({ desc: sim.desc, coil: thrower }).slice(0, 3) });
          if (flight.inBasket !== goalHolds({ sim })) return -1;
          if (flight.inBasket) return 0;
          if (flight.peakAboveStart < 0.3) return 3;
          if (flight.passingHeight === null || flight.passingHeight < flight.bottom - 0.1) return 1;
          return flight.passingHeight > flight.rim + 0.1 ? 2 : -1;
        },
      },
    },
  ],
});
