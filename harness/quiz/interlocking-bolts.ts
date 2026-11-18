//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Interlocking bolts' quiz: a purple bolt (the bottom bar) across a cupboard flap on a board, held by a tall upright
// standing in it, the tall upright held by the end of a crossbar (the top bar) in its side, the crossbar held by a short
// upright whose top stands in a deep notch under it. The crux is that the short upright, the one bar free, drops its
// foot into the bolt as it frees the crossbar, and rises clear again only under a deep notch, so the crossbar must slide
// just far enough. The versions change which of the crossbar's three stops brings the deep notch over it (one, two or
// three clicks), so how far the short upright rises with the crossbar one click along, and where it rises all the way,
// follow the version. The questions name the bars as they look, since "bolt" and "crossbar" would say what each does.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, visiblyMoved } from '../quiz.ts';

/** The short upright's first click as first found (a right click; a left click on it, at its top stop, bounces to the
 * same in the player's hands), the crossbar clicked so many stops along, and the upright clicked back up: three
 * actions. */
const lowerSlideRaise = ({ clicks }: { clicks: number }): SolutionStep[] => [
  { click: 'right upright', times: -1 },
  { click: 'crossbar', times: clicks },
  { click: 'right upright', times: 1 },
];

/** The crossbar's slide, as the room builds it: its stops are the clicks along. */
const crossbarSlide = ({ desc }: { desc: RoomDesc }): { id: string; stops: number[] } => {
  const slide = desc.joints.find((joint) => joint.b === 'crossbar');
  if (!slide?.stops) throw new Error('no slide with stops carries the crossbar');
  return { id: slide.id, stops: slide.stops };
};

/** How far the short upright stands below where it stood as first found, in metres (0 back at its start). */
const shortUprightDown = ({ sim }: { sim: Sim }): number =>
  atStart({ sim: new Sim(sim.desc) }).position('right upright')[1] - sim.position('right upright')[1];

/** Within this of where it first stood, the short upright is back all the way: a shallow notch stops it 4.3 cm short,
 * the crossbar's solid edge 7.5 cm, and dropped it stands 12.5 cm down. */
const BACK_UP = 0.015;

const deepStops = new WeakMap<RoomDesc, number[]>();
/** The crossbar's stops past its start (by clicks along, 1 to 3) at which the short upright, lowered first and then
 * clicked back up, rises all the way: each tried on a fresh room. */
function stopsRisingFully({ desc }: { desc: RoomDesc }): number[] {
  if (!deepStops.has(desc)) {
    const slide = crossbarSlide({ desc });
    const found = slide.stops.slice(1).map((_, index) => index + 1).filter((clicks) => {
      const sim = atStart({ sim: new Sim(desc) });
      play({ sim, steps: lowerSlideRaise({ clicks }) });
      return sim.stop(slide.id) === clicks && shortUprightDown({ sim }) < BACK_UP;
    });
    deepStops.set(desc, found);
  }
  return deepStops.get(desc)!;
}

/** The hue (degrees) of a colour like '#a97fc0', or -1 for a grey. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread < 0.1) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'interlocking-bolts',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Slide the bottom bar right, into its outline, so the flap falls open',
        'Slide the bottom bar left, into its outline, so the flap falls open',
        'Slide the top bar right, into its outline, so the flap falls open',
        'Slide the top bar left, into its outline, so the flap falls open',
      ],
      answer: 0,
      witness: 'The first view shows one outline, the bottom bar\'s (the bolt\'s), 16 cm to its right, away from the flap on the left; the solve (five actions: the short upright down, the top bar to the deep notch, the short upright up, the tall upright up, the bolt) slides the bolt into it and the flap falls open. The goal is "Draw the bolt back into its outline, so the cupboard flap can fall open."',
    },
    {
      id: 'bolt-colour',
      kind: 'perception',
      text: 'What colour is the bottom bar, the long one under the two uprights?',
      // No orange: the bolt is seen through its orange outline, which lies over all but its left end.
      options: ['Purple', 'Blue', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: the bottom bar (the bolt) runs across the board\'s middle from the flap, under the blue uprights and pin, purple (#a97fc0), seen through the orange outline of where it goes, which reaches past its right end.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const bolt = sim.desc.bodies.find((body) => body.id === 'bolt')!;
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: bolt.parts[0].color ?? '#808080' }) });
          if (hue >= 260 && hue <= 320) return 0;
          if (hue >= 190 && hue < 250) return 1;
          if (hue >= 45 && hue <= 70) return 2;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'short-upright-click',
      kind: 'wiring',
      text: 'If you click the short upright on the right once, as first found, how far down does its lower end go?',
      // Three of the options have it go into the bottom bar, so that "a dropped bolt seats in a slot in the bar below"
      // does not pick the right one; they differ by how deep, against the tall upright's lower end beside it.
      options: [
        'Into the bottom bar, deeper than the tall upright\'s lower end',
        'Into the bottom bar, as deep as the tall upright\'s lower end',
        'Into the bottom bar, not as deep as the tall upright\'s lower end',
        'Onto the bottom bar\'s top, above the tall upright\'s lower end',
      ],
      answer: 0,
      witness: 'One click of the short upright (the right upright) as first found, either button (a left click at its top stop works it back down): it drops 12.5 cm, and its foot, which hovered 2.5 cm over the bottom bar (the bolt), goes 10 cm down into the empty notch in the bolt\'s top, where it will hold the bolt: twice as deep as the tall upright\'s foot, 5 cm down in its own notch, both plain in the frame. The small pin, left of it on the bolt, is not touched.',
      check: {
        witness: [{ click: 'right upright', times: -1 }],
        read: ({ sim, motion }) => {
          if (!visiblyMoved({ motion, body: 'right upright' }) || shortUprightDown({ sim }) < 0) return -1;
          if (visiblyMoved({ motion, body: 'pin' }) || visiblyMoved({ motion, body: 'left upright' })) return -1;
          const boltTop = sim.bounds('bolt').max[1];
          const footBelowTop = boltTop - sim.bounds('right upright').min[1];
          const tallFootBelowTop = boltTop - sim.bounds('left upright').min[1];
          if (footBelowTop < 0.01) return footBelowTop >= -0.01 ? 3 : -1;
          const deeperBy = footBelowTop - tallFootBelowTop;
          if (deeperBy >= 0.025) return 0;
          if (deeperBy <= -0.025) return 2;
          return Math.abs(deeperBy) < 0.015 ? 1 : -1;
        },
      },
    },
    {
      id: 'tall-upright-held',
      kind: 'hidden',
      text: 'What keeps the tall upright on the left from lifting, as first found?',
      // Two of the options have the top bar hold it, each by a tongue set into a notch, so that neither "the next bar in
      // the chain holds it" nor "bolts interlock" picks the right one: the first view and the witness tell the top
      // bar's end in the upright's side from the upright's top in the bar, as the short upright's is.
      options: [
        'The top bar, its end set into the upright\'s side',
        'The top bar, the upright\'s top end set into it',
        'The bottom bar, gripping its lower end',
        'Its own weight, too much for a click',
      ],
      answer: 0,
      witness: 'Four clicks: the short upright down (which frees the top bar, the crossbar), the tall upright (it rises 2 cm and drops back: still held), the crossbar one stop along, which draws its end out of the notch in the tall upright\'s side, and the tall upright again: it lifts 10 cm, out of the bottom bar and up through the grey strap (a staple fixed to the board) across its upper end. Neither the bottom bar nor the pin moves. The tall upright stands 13 cm above the crossbar\'s top, so its top end is not in the crossbar, as the short upright\'s is: plain in the first view too.',
      check: {
        witness: [
          { click: 'right upright', times: -1 },
          { click: 'left upright', times: 1 },
          { click: 'crossbar', times: 1 },
          { click: 'left upright', times: 1 },
        ],
        read: ({ sim, motion }) => {
          // Before the crossbar slid, the tall upright stayed down: the same first two clicks on a fresh room.
          const before = atStart({ sim: new Sim(sim.desc) });
          const early = play({ sim: before, steps: [{ click: 'right upright', times: -1 }, { click: 'left upright', times: 1 }] });
          if (visiblyMoved({ motion: early, body: 'left upright' })) return -1;
          const first = atStart({ sim: new Sim(sim.desc) });
          const lifted = sim.position('left upright')[1] - first.position('left upright')[1];
          if (!(lifted >= SEEN.metres && visiblyMoved({ motion, body: 'crossbar' }) && !visiblyMoved({ motion, body: 'pin' }) && !visiblyMoved({ motion, body: 'bolt' }))) return -1;
          // The top bar freed it: where it met it, as first found. Its end within the upright's width, the upright
          // standing on above it, is set into its side; the upright's top within the bar's height, under it, is in it.
          const upright = first.bounds('left upright'), topBar = first.bounds('crossbar');
          const endInSide = topBar.min[0] > upright.min[0] && topBar.min[0] < upright.max[0] && upright.max[1] > topBar.max[1] + SEEN.metres;
          if (endInSide) return 0;
          return topBar.min[0] <= upright.min[0] && upright.max[1] <= topBar.max[1] && upright.max[1] >= topBar.min[1] ? 1 : -1;
        },
      },
    },
    {
      id: 'one-click-rise',
      kind: 'hidden',
      text: 'With the top bar one click along, how far does the short upright on the right rise when clicked back up?',
      options: [
        'All the way back, as high as it first stood',
        'Partway, stopping short of where it first stood',
        'Not at all: it stays down where it is',
        'All the way, pushing the top bar back to its start',
      ],
      answer: [0, 1, 1],
      witness: 'Three clicks: the short upright down, the top bar (the crossbar) one stop along, the short upright up. In v0 the deep notch is over it and it rises all the way, clear of the bolt; in v1 and v2 a shallow notch stops its top, and it stands 4.3 cm short, its foot still 2 cm in the bolt.',
      check: {
        witness: lowerSlideRaise({ clicks: 1 }),
        read: ({ sim }) => {
          const down = shortUprightDown({ sim });
          if (down < BACK_UP) return sim.stop(crossbarSlide({ desc: sim.desc }).id) === 0 ? 3 : 0;
          return down < 0.1 ? 1 : 2;
        },
      },
    },
    {
      id: 'stop-rising-fully',
      kind: 'hidden',
      text: 'How many clicks along must the top bar go for the short upright on the right to rise all the way back up?',
      options: ['One click', 'Two clicks', 'Three clicks', 'Any of them'],
      answer: [0, 1, 2],
      witness: 'Three clicks: the short upright down, the top bar (the crossbar) along to the stop that brings the deep notch over it, the short upright up, and it rises all the way: one click in v0, two in v1, three (its last stop) in v2. At the other stops a shallow notch stops it 4.3 cm short, which a play that tries a stop too few sees first (three clicks more, after a lowering again).',
      check: {
        // The stop the deep notch is at, found by trying each on a fresh room.
        witness: ({ sim }) => lowerSlideRaise({ clicks: stopsRisingFully({ desc: sim.desc })[0] ?? 1 }),
        read: ({ sim }) => {
          const fully = stopsRisingFully({ desc: sim.desc });
          if (fully.length === 3) return 3;
          if (fully.length !== 1) return -1;
          // What the witness shows: at that stop it rose all the way.
          const stop = sim.stop(crossbarSlide({ desc: sim.desc }).id);
          return stop === fully[0] && shortUprightDown({ sim }) < BACK_UP ? stop - 1 : -1;
        },
      },
    },
  ],
});
