//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cellar slab's quiz: a stone slab hinged along its back edge over a cellar hatch, a screw jack whose long bar reaches
// under its front edge, a chain hoist over the iron arm on the slab, and a long board on the wall as a shelf of tins.
// The crux is that the board is a lever: laid across the jack's bar under the arm's foot, the log on its far end, it
// lifts the slab, where the jack alone tops out short and the hoist's hook stops over the arm's ring. The versions move
// the arm's foot along the bar (near its end, about its middle, by the slab), so where the board must lie follows them.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import type { Vec3 } from '../../src/core/math.ts';
import { SEEN, atStart, defineQuiz, play, tryPlay } from '../quiz.ts';

/** Where a body was built, before anything moved it. */
const builtAt = ({ sim, body }: { sim: Sim; body: string }): Vec3 => sim.desc.bodies.find((candidate) => candidate.id === body)!.at;

/** A box part's size, by its body and its index among the body's parts. */
const boxSize = ({ sim, body, index }: { sim: Sim; body: string; index: number }): Vec3 => {
  const shape = sim.desc.bodies.find((candidate) => candidate.id === body)!.parts[index].shape;
  if (shape.kind !== 'box') throw new Error(`${body}'s part ${index} is no box`);
  return shape.size as Vec3;
};

/** How far the slab's front edge has risen from where it was built, resting on its kerb (m): the slab's origin is the
 * middle of its front edge, underneath. */
const slabRise = ({ sim }: { sim: Sim }): number => sim.position('slab')[1] - builtAt({ sim, body: 'slab' })[1];

/** How far out from the slab's front face the foot of the iron arm hangs (m), as built: the foot is the bottom of the
 * slab's solid part that reaches lowest of those standing out past its front face (the arm's drop bar). */
const footOut = ({ sim }: { sim: Sim }): number => {
  const outParts = sim.desc.bodies.find((candidate) => candidate.id === 'slab')!.parts
    .filter((piece) => !piece.visualOnly && piece.shape.kind === 'box' && (piece.at?.[2] ?? 0) > 0);
  const bottomOf = (piece: (typeof outParts)[number]) => piece.at![1] - (piece.shape as { size: Vec3 }).size[1] / 2;
  return outParts.reduce((lowest, piece) => (bottomOf(piece) < bottomOf(lowest) ? piece : lowest)).at![2];
};

/**
 * The places along the jack's long bar, as the player sees the bar run out from the slab's front face toward them, in
 * the order of the board-where question's options: at the bar's end nearest them (the board's near edge flush with the
 * bar's end), across the middle of the bar as it shows (from the slab's face to its end; a few centimetres more lie
 * hidden in the kerb's pocket), or at its end by the slab (the board's edge nearer the slab 4 cm off its face). How
 * far out from the slab's face the board's middle then lies (m), worked out from the room as built.
 */
const PLACES = ['end nearest you', 'middle', 'end by the slab'] as const;
type Place = (typeof PLACES)[number];
function placeOut({ sim, place }: { sim: Sim; place: Place }): number {
  const bar = builtAt({ sim, body: 'saddle' });
  const barEnd = bar[2] + boxSize({ sim, body: 'saddle', index: 0 })[2] / 2;
  const halfWidth = boxSize({ sim, body: 'shelf board', index: 0 })[0] / 2;
  const slabFace = builtAt({ sim, body: 'slab' })[2];
  const along = place === 'end nearest you' ? barEnd - halfWidth : place === 'middle' ? (slabFace + barEnd) / 2 : slabFace + 0.04 + halfWidth;
  return along - slabFace;
}

/** The board taken from its brackets and laid square across the jack's bar at a place, then the log set near the
 * board's right end (95 cm out from its middle, as the room's solution sets it): four actions. */
function leverAt({ sim, place }: { sim: Sim; place: Place }): SolutionStep[] {
  const bar = builtAt({ sim, body: 'saddle' });
  const top = sim.position('saddle')[1] + boxSize({ sim, body: 'saddle', index: 0 })[1] / 2;
  const at: Vec3 = [bar[0], top, builtAt({ sim, body: 'slab' })[2] + placeOut({ sim, place })];
  return [{ take: 'shelf board' }, { put: 'shelf board', at, yaw: 90 }, { take: 'log' }, { put: 'log', on: 'shelf board', offset: [0.95, 0] }];
}

/** Whether a lever just played lifted the slab: 1 where its front edge stands 2 cm or more up (the lever lifts it 4.5
 * to 6 cm), 0 where it stays within half a centimetre of its kerb, null between, or where the room refused a move. */
const lifted = ({ sim, refused }: { sim: Sim; refused: number[] }): number | null => {
  if (refused.length) return null;
  const rise = slabRise({ sim });
  return rise >= 0.02 ? 1 : rise < 0.005 ? 0 : null;
};

const TINS = ['tin 1', 'tin 2', 'tin 3'];

/** The hue of a colour like '#c7462f', in degrees: red 0, yellow 60, green 120, blue 240. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'cellar-slab',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Raise the slab\'s front edge a short way, and leave it there',
        'Raise the slab until it stands right open, and leave it there',
        'Raise the slab\'s back edge a short way, and leave it there',
        'Raise the whole slab level off its kerb, and leave it there',
      ],
      answer: 0,
      witness: 'The first view: the slab\'s outline floats over it, its front edge raised 6.1, 9.3 or 13.1 cm, its back edge on the hinge line. The solve: balloons fall when the slab\'s front edge comes into the outline and rests there, propped by the board. The goal is "Raise the front edge of the cellar slab to its outline."',
    },
    {
      id: 'far-tin-colour',
      kind: 'perception',
      text: 'What colour is the tin at the far end of the shelf, by the back wall?',
      options: ['Red', 'Blue', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: on the shelf along the left wall a red tin stands at its far end, by the back wall; the blue tin nearer is cut by the frame\'s edge and the yellow one is out of view.',
      check: {
        witness: [],
        // The player faces the room's -z, so the far end of the shelf is the least z.
        read: ({ sim }) => {
          const far = TINS.reduce((farthest, tin) => (builtAt({ sim, body: tin })[2] < builtAt({ sim, body: farthest })[2] ? tin : farthest));
          const given = sim.desc.bodies.find((body) => body.id === far)!.parts[0].color!;
          const hue = hueOf({ color: typeof given === 'number' ? `#${given.toString(16).padStart(6, '0')}` : given });
          if (hue < 20 || hue >= 340) return 0;
          if (hue >= 190 && hue < 260) return 1;
          if (hue >= 40 && hue < 70) return 2;
          return hue >= 90 && hue < 160 ? 3 : -1;
        },
      },
    },
    {
      // What the hoist's wheel drives, not which of the two machines can raise the slab: asked so, the board-where
      // question, which lays its lever on the jack's bar, would point to the screw jack.
      id: 'hoist-click',
      kind: 'wiring',
      text: 'From where it starts, what does one plain click on the chain hoist\'s wheel do?',
      options: ['Its hook goes down', 'Its hook goes up', 'The slab goes up', 'Nothing moves at all'],
      answer: 0,
      witness: 'One plain click on the hoist\'s wheel (one action), an early try on it: its hook comes down 27 cm on its chain, the slab and all else still. A click the other way is refused, "It goes no further that way": the hook starts wound right up under the beam.',
      check: {
        witness: [{ click: 'hoist', times: 1 }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          // Refused, nothing may have moved; taken, the slab or the hook moves, plainly up or down.
          if (refused.includes(0)) return [...motion.values()].every((moved) => moved.metres < SEEN.metres && moved.degrees < SEEN.degrees) ? 3 : -1;
          const rise = slabRise({ sim });
          if (rise >= 0.02) return 2;
          if (rise > 0.005) return -1;
          const hookMoved = sim.position('hook')[1] - builtAt({ sim, body: 'hook' })[1];
          return hookMoved <= -SEEN.metres ? 0 : hookMoved >= SEEN.metres ? 1 : -1;
        },
      },
    },
    {
      id: 'jack-clicks',
      kind: 'hidden',
      text: 'From where it starts, how many plain clicks wind the jack\'s crank as far as it will go?',
      options: ['Two', 'Four', 'Six', 'Ten'],
      answer: 2,
      witness: 'Wind the jack\'s crank up: a shift-click (five stops), a click, and a click more that the game refuses, "It goes no further that way" (three actions). Six quarter turns in all, the bar up 6 cm and the slab\'s front edge 4 cm; a player clicking one at a time counts six, and one shift-clicking sees it stop past five and short of ten.',
      check: {
        witness: [{ click: 'jack', times: 5 }, { click: 'jack', times: 1 }, { click: 'jack', times: 1 }],
        tolerant: true,
        read: ({ sim, refused }) => {
          // The last click refused, and none before it: the crank stood at its top after the first two.
          if (refused.length !== 1 || refused[0] !== 2) return -1;
          // How far one click raises the bar, on a fresh room, and so how many clicks the bar has risen.
          const once = atStart({ sim: new Sim(sim.desc) });
          const barAt = once.position('saddle')[1];
          play({ sim: once, steps: [{ click: 'jack', times: 1 }] });
          const perClick = once.position('saddle')[1] - barAt;
          const clicks = Math.round((sim.position('saddle')[1] - builtAt({ sim, body: 'saddle' })[1]) / perClick);
          return [2, 4, 6, 10].indexOf(clicks);
        },
      },
    },
    {
      id: 'take-tin',
      kind: 'hidden',
      text: 'If you pick up a tin from the shelf on the left wall, what happens?',
      options: ['It comes away in your hand', 'It cannot be picked up at all', 'It comes, and the others fall off', 'The board comes away with it'],
      answer: 1,
      witness: 'Try to take a tin from the shelf (one action): the game refuses it, and nothing on the shelf moves. The tins are pieces that cannot be carried, all three alike (the room gives none of them as carried), though they stand loose on the board and drop when it is taken.',
      check: {
        witness: [{ take: 'tin 1' }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          // Every tin alike, as the room gives them.
          const carried = TINS.map((tin) => sim.desc.bodies.find((body) => body.id === tin)!.carry);
          const boardMoved = motion.get('shelf board')!.metres >= 0.03;
          if (refused.includes(0)) return carried.every((carry) => !carry) && !boardMoved ? 1 : -1;
          if (sim.held() === 'shelf board') return 3;
          if (sim.held() !== 'tin 1' || !carried.every(Boolean)) return -1;
          return TINS.slice(1).some((tin) => motion.get(tin)!.metres >= 0.1) ? 2 : 0;
        },
      },
    },
    {
      id: 'board-where',
      kind: 'intervention',
      text: 'If you lay the shelf board across the jack\'s long bar and set the log on its right end, where on the bar must the board lie for the slab to rise?',
      options: ['At the bar\'s end nearest you', 'About the middle of the bar', 'At the bar\'s end by the slab', 'Nowhere along the bar'],
      answer: [0, 1, 2],
      witness: 'Four actions, the room\'s own lay: the board laid square across the bar under the arm\'s foot, then the log 95 cm out on its right; its right end comes down on the floor and its left lifts the foot and the slab 4.5 to 6 cm. The foot hangs over the bar\'s near end in v0 (59 cm out from the slab), about its middle in v1 (35 cm; the middle of the bar as it shows is 32.5 cm out) and at its end by the slab in v2 (10 cm). Laid at either other place the board tips as far and lifts nothing (the check tries all three, each on a fresh room, to be sure only the one lifts it).',
      check: {
        // The board laid at the place nearest the arm's foot, as a player who aims it under the foot lays it.
        witness: ({ sim }) => {
          const foot = footOut({ sim });
          const nearest = PLACES.reduce((best, place) => (Math.abs(placeOut({ sim, place }) - foot) < Math.abs(placeOut({ sim, place: best }) - foot) ? place : best));
          return leverAt({ sim, place: nearest });
        },
        read: ({ sim }) => {
          // The witness's own lay, and each of the three places tried on a fresh room, so that one place, and the one
          // under the foot, lifts the slab, or none does.
          const here = lifted({ sim, refused: [] });
          const tried = PLACES.map((place) => {
            const fresh = atStart({ sim: new Sim(sim.desc) });
            return lifted({ sim: fresh, ...tryPlay({ sim: fresh, steps: leverAt({ sim: fresh, place }) }) });
          });
          if (here === null || tried.includes(null)) return -1;
          const lifting = tried.flatMap((lift, index) => (lift === 1 ? [index] : []));
          if (lifting.length === 0) return here === 0 ? 3 : -1;
          return lifting.length === 1 && here === 1 ? lifting[0] : -1;
        },
      },
    },
  ],
  fewerFollowVersion: 'The versions change only how far out over the jack\'s bar the iron arm\'s foot hangs (59, 35 '
    + 'or 10 cm), how high it hangs, and how high the outline floats (6.1, 9.3 or 13.1 cm). A short move shows only the '
    + 'first, through the lever laid on the bar, and board-where asks it, a different place right in each version. The '
    + 'foot\'s height tells only when the jack is wound before the board is laid under it (refused at one to four stops '
    + 'in v0), and the outline\'s height only as how near the lever brings the edge to it, which no question can ask '
    + 'without naming the outline and so giving the goal away. The jack, the hoist and every piece are the same in all '
    + 'three, and so is every other first move.',
});
