//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Dry channel bridge's quiz: a heavy bridge deck on a hinge, its crank far too weak to stir it, and behind the hinge an
// iron tail with three sockets a side for the two iron blocks on the bench, each holding its block raised above the
// rails, level or in a stirrup below. The crux is that the blocks balance the deck at every angle only centred on the
// rails' line as far back as the middle sockets: further back they float it up, below the line they stop it part way.
// The versions change how high each socket holds its block, so where a block sits follows the version.

import { quatConj, quatFromEuler, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, bin, defineQuiz, play, turned } from '../quiz.ts';

/** An iron block's side, as the room builds it. */
const BLOCK_SIDE = 0.14;
/** The deck turns about the room's z axis, raised positive, from 0 lying on the landing to its top stop at 80. */
const HINGE_AXIS: Vec3 = [0, 0, 1];
const deckAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'leaf', axis: HINGE_AXIS });

/** Where to set a block down to seat it in a socket, by the socket's name: on the top face of a block sitting there, as
 * the room's solution sets them, with the deck lying as first found. */
function overSocket({ sim, socket }: { sim: Sim; socket: string }): Vec3 {
  const seat = sim.desc.seats.find((candidate) => candidate.name === socket);
  if (!seat) throw new Error(`no socket ${socket}`);
  return [seat.at[0], seat.at[1] + BLOCK_SIDE / 2, seat.at[2]];
}

/** A block taken from the bench and set in a socket: two actions. */
const setIn = ({ sim, block, socket }: { sim: Sim; block: string; socket: string }): SolutionStep[] => [
  { take: block }, { put: block, at: overSocket({ sim, socket }) },
];

/** The two sockets furthest from the deck, at the tail's end, one a side, and the block each is given. */
const FURTHEST = [{ block: 'block 1', socket: 'near outer socket' }, { block: 'block 2', socket: 'far outer socket' }];
/** A block in each of the two sockets furthest from the deck: four actions. */
const bothFurthestFromDeck = ({ sim }: { sim: Sim }): SolutionStep[] => FURTHEST.flatMap(({ block, socket }) => setIn({ sim, block, socket }));

/** Where a point stands in a body's own frame now, however the body has turned. */
const inFrameNow = ({ sim, body, at }: { sim: Sim; body: string; at: Vec3 }): Vec3 => rotate(quatConj(sim.rotation(body)), sub(at, sim.position(body)));
/** Where a point stood in a body's own frame as the room was built. */
function inFrameBuilt({ sim, body, at }: { sim: Sim; body: string; at: Vec3 }): Vec3 {
  const built = sim.desc.bodies.find((candidate) => candidate.id === body);
  if (!built) throw new Error(`no body ${body}`);
  return rotate(quatConj(quatFromEuler(built.rot)), sub(at, built.at));
}

/**
 * The most the deck rose, and where it ended, over the moves on a fresh room watched step by step for 15 s after the
 * last put: a deck that rose and sank back rests where it began, which a witness played through to rest cannot tell
 * from one that never stirred.
 */
function deckCourse({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }): { most: number; last: number } {
  const sim = atStart({ sim: new Sim(desc) });
  const lastPut = steps[steps.length - 1];
  if (!('put' in lastPut) || !('at' in lastPut)) throw new Error('the course is watched from a put at a point');
  play({ sim, steps: steps.slice(0, -1) });
  if (!sim.place(lastPut.at).ok) throw new Error(`the room refused ${lastPut.put} there`);
  const putAt = sim.time;
  let most = deckAngle({ sim });
  while (sim.time - putAt < 15) {
    sim.step();
    most = Math.max(most, deckAngle({ sim }));
  }
  return { most, last: deckAngle({ sim }) };
}

/** The colour '#rrggbb' as a hue in degrees, and how bright its brightest channel is, 0 to 1. */
function hueOf({ color }: { color: string }): { hue: number; value: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return { hue: 0, value: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, value: most };
}

// Where a block set in a socket sits, against the tail's rails, which run on the deck's line at the hinge pin's height:
// raised 15 cm, level, or hung 15 or 30 cm below, as each version builds the socket. A seat raised 30 cm, which no
// version builds, mirrors the deep stirrup, so that two seats stand against two stirrups and the options do not say
// the sockets hang below the rails (two stirrups among four options would read as saying just that).
const SITS = [
  'On a seat well above the rails',
  'On a seat just above the rails',
  'Level with the rails, between them',
  'In a stirrup just below the rails',
  'In a stirrup well below the rails',
];
/** Which of SITS's options a block set in a socket shows, by its centre's height over the hinge pin's, the deck lying
 * as first found; binned halfway between the heights the options name (+30, +15, 0, -15 and -30 cm). */
function sitsOption({ sim, block }: { sim: Sim; block: string }): number {
  if (sim.held() === block || Math.abs(deckAngle({ sim })) > 2) return -1;
  const above = sim.position(block)[1] - sim.position('leaf')[1];
  return [4, 3, 2, 1, 0][bin({ value: above, edges: [-0.225, -0.075, 0.075, 0.225] })];
}

export default defineQuiz({
  room: 'balance-the-leaf',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option raises the deck, two nearly upright, so that "a bascule opens nearly upright", which would pick
      // out a right option alone nearly upright among three that stop short, leaves a choice of two: whether the deck
      // is to stay up, which the outline's lone pose in the first view and the balloons at the top in the solve show.
      options: [
        'Raise the bridge deck nearly upright and leave it standing there',
        'Raise the bridge deck about halfway up and leave it standing there',
        'Raise the bridge deck nearly upright, then lower it to the landing',
        'Raise the bridge deck about halfway up, then lower it to the landing',
      ],
      answer: 0,
      witness: 'The first view: the deck\'s orange outline stands 80 degrees up over the pier, and nothing marks the landing. The solve: the two blocks set in the version\'s balancing pair and the crank clicked eight stops, the deck comes into its outline, stays there, and the balloons fall. The goal is "Raise the bridge leaf to its outline at the top of its swing."',
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'leaf');
          if (!outline) return -1;
          // How far up the outline stands, about halfway or nearly upright (of 90 degrees); an outline the deck is to
          // be brought into is one it is left standing in.
          return [-1, 1, -1, 0][bin({ value: outline.rot[2], edges: [30, 55, 70] })];
        },
      },
    },
    {
      id: 'bench-rims',
      kind: 'perception',
      text: 'What colour are the painted rims the iron blocks stand in on the bench?',
      options: ['Red', 'Yellow', 'Blue', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: the two dark iron blocks on the bench at the front right, each in a brick-red rim (#8a4b3a), the same paint as the sockets\' rims on the tail.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const rims = sim.desc.bodies.find((body) => body.id === 'bench')!.parts.filter((part) => part.visualOnly);
          const colors = new Set(rims.map((part) => part.color));
          const [color] = [...colors];
          if (colors.size !== 1 || typeof color !== 'string' || !color.startsWith('#')) return -1;
          const { hue, value } = hueOf({ color });
          if (value < 0.2) return -1;
          if (hue <= 25 || hue >= 340) return 0;
          if (hue >= 40 && hue <= 70) return 1;
          if (hue >= 190 && hue <= 260) return 2;
          return hue >= 80 && hue <= 170 ? 3 : -1;
        },
      },
    },
    {
      id: 'crank-turns',
      kind: 'wiring',
      text: 'When the bridge deck turns up on its hinge, what does the crank on the iron post do?',
      options: [
        'It turns as far as the deck, the same way',
        'It turns as far as the deck, the other way',
        'It stays still on its post as the deck turns',
        'It spins round several times as the deck turns',
      ],
      answer: 0,
      witness: 'A block set in each of the two sockets furthest from the deck (four actions): the deck floats up 30 or 40 degrees by itself, and the crank, on the near end of the hinge pin, turns with it as far, its arm and knob swung round over the post. Clicked as first found the crank only strains (the room says something is holding it back), so within four actions the deck has to be lifted by the blocks to show what the crank is joined to.',
      check: {
        witness: bothFurthestFromDeck,
        read: ({ sim }) => {
          const deck = deckAngle({ sim });
          if (deck < 10) return -1;
          // The crank is drawn on the part its handle is on, and turns as that part does: how far that part turned about
          // the hinge's axis, against the deck. (A part spun round several times reads by its last turn, so falls to -1.)
          const crank = sim.desc.handles.find((handle) => handle.name === 'leaf');
          if (!crank) return -1;
          const crankTurn = turned({ sim, body: crank.body, axis: HINGE_AXIS });
          if (Math.abs(crankTurn - deck) < 3) return 0;
          if (Math.abs(crankTurn + deck) < 3) return 1;
          return Math.abs(crankTurn) < SEEN.degrees ? 2 : -1;
        },
      },
    },
    {
      id: 'stirrups-turn',
      kind: 'hidden',
      text: 'When the bridge deck turns up on its hinge, what do iron blocks set in the sockets on its tail do?',
      options: [
        'They tilt with the tail, held fast in their sockets',
        'They tilt with the tail, then slide out into the pit',
        'They stay upright, their sockets swinging free',
        'They stay upright, but fall out as their sockets swing',
      ],
      answer: 0,
      witness: 'A block set in each of the two sockets furthest from the deck (four actions), both stirrups below the rails in every version: the deck floats up 30 or 40 degrees, and the sockets tilt with the tail as far (the deck, tail and sockets are one body), each block held fast in its socket (set there, it is welded), never swinging to hang plumb nor sliding out. That the sockets do not swing free is why weight below the rails\' line pulls less as the deck rises.',
      check: {
        witness: bothFurthestFromDeck,
        read: ({ sim }) => {
          const deck = deckAngle({ sim });
          if (deck < 10) return -1;
          const outcomes = FURTHEST.map(({ block, socket }) => {
            const seat = sim.desc.seats.find((candidate) => candidate.name === socket)!;
            if (!seat.body) return -1;
            // How the socket turned: as the body it is on did, the deck's (tail and all) or a hanger of its own.
            const socketTilt = turned({ sim, body: seat.body, axis: HINGE_AXIS });
            const tilts = Math.abs(socketTilt - deck) < 3;
            if (!tilts && Math.abs(socketTilt) >= SEEN.degrees) return -1;
            // Whether the block is still where it was set, in its socket's frame, and square in it; or well out of it.
            const off = Math.hypot(...sub(inFrameNow({ sim, body: seat.body, at: sim.position(block) }), inFrameBuilt({ sim, body: seat.body, at: seat.at })));
            const square = Math.abs(turned({ sim, body: block, axis: HINGE_AXIS }) - socketTilt) < 3;
            if (off < 0.02 && square) return tilts ? 0 : 2;
            if (off > 0.1) return tilts ? 1 : 3;
            return -1;
          });
          return outcomes.every((outcome) => outcome === outcomes[0]) ? outcomes[0] : -1;
        },
      },
    },
    {
      id: 'furthest-pair',
      kind: 'intervention',
      text: 'If you set an iron block in each of the two sockets furthest from the deck, what does the bridge deck do?',
      options: [
        'It stays lying on the far landing',
        'It lifts by itself and stops part way up',
        'It lifts by itself all the way to the top',
        'It lifts a little, then sinks back down',
      ],
      answer: 1,
      witness: 'Four actions, a block in each socket at the tail\'s end: their pull, 48 cm back, outweighs the deck\'s, and it floats up by itself over two to four seconds; but both hang in stirrups below the rails, whose pull fades as the tail swings down, and the deck stops at 30 degrees (v0) or 40 (v1, v2), short of its outline at 80.',
      check: {
        witness: bothFurthestFromDeck,
        read: ({ sim }) => {
          const last = deckAngle({ sim });
          if (last >= 75) return 2;
          if (last >= SEEN.degrees) return 1;
          // Lying again at rest: whether it rose on the way and sank back, or never stirred.
          const { most } = deckCourse({ desc: sim.desc, steps: bothFurthestFromDeck({ sim: atStart({ sim: new Sim(sim.desc) }) }) });
          return most >= SEEN.degrees ? 3 : 0;
        },
      },
    },
    {
      id: 'crank-side-sits',
      kind: 'intervention',
      text: 'If you set an iron block in the socket nearest the deck on the crank\'s side of the tail, where does the block sit?',
      options: SITS,
      answer: [2, 4, 1],
      witness: 'Take a block and set it in the near rail\'s socket by the hinge (two actions): in v0 it sits level with the rails, in v1 it hangs in a stirrup 30 cm below them, in v2 it stands on a seat raised 15 cm above them. The deck stays lying in all three.',
      check: { witness: ({ sim }) => setIn({ sim, block: 'block 1', socket: 'near inner socket' }), read: ({ sim }) => sitsOption({ sim, block: 'block 1' }) },
    },
    {
      id: 'far-side-sits',
      kind: 'intervention',
      text: 'If you set an iron block in the socket nearest the deck on the side of the tail away from the crank, where does the block sit?',
      options: SITS,
      answer: [3, 1, 3],
      witness: 'Take a block and set it in the far rail\'s socket by the hinge (two actions): in v0 and v2 it hangs in a stirrup 15 cm below the rails, in v1 it stands on a seat raised 15 cm above them. The deck stays lying in all three.',
      check: { witness: ({ sim }) => setIn({ sim, block: 'block 1', socket: 'far inner socket' }), read: ({ sim }) => sitsOption({ sim, block: 'block 1' }) },
    },
  ],
});
