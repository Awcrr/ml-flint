//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Low bridge's quiz: a model barge afloat in a glass-sided canal, its gallows (a narrow frame on its deck) too tall for
// the footbridge half way along, a stone sill under the bridge, six iron pigs (dark blocks) on a bench and a pole. The
// crux is Archimedes': each pig in the ballast well amidships sinks the barge a seam of its planking, so the right load
// takes the gallows under the bridge without grounding the keel on the sill. The versions set the bridge and the sill
// lower (one pig, three, five), so where the barge stops pushed as found, and whether one pig takes it under, follow them.

import { Sim } from '../../src/core/sim.ts';
import type { PartDef, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, turned } from '../quiz.ts';

/** A box part's bottom and top, and its ends along the room's x, relative to its body; null for any other part, or a
 * turned one (the stern board's wings), whose extents its size alone does not give. */
function boxExtent({ part }: { part: PartDef }): { bottom: number; top: number; back: number; front: number } | null {
  if (part.shape.kind !== 'box' || part.rot.some((angle) => angle !== 0)) return null;
  const [sizeX, sizeY] = part.shape.size;
  return { bottom: part.at[1] - sizeY / 2, top: part.at[1] + sizeY / 2, back: part.at[0] - sizeX / 2, front: part.at[0] + sizeX / 2 };
}

/**
 * The barge as the room builds it, from its parts, relative to its origin at the middle of its flat bottom: the hull's
 * top (its deck, and so the hull's height), and the frame on the deck (the gallows: its top, and how far forward its
 * front post stands).
 */
function bargeShape({ sim }: { sim: Sim }): { deck: number; frameTop: number; frameFront: number } {
  const parts = sim.desc.bodies.find((body) => body.id === 'barge')!.parts;
  const solid = parts.filter((part) => !part.visualOnly).map((part) => boxExtent({ part })).filter((extent) => extent !== null);
  const deck = Math.max(...solid.filter((extent) => Math.abs(extent.bottom) < 1e-6).map((extent) => extent.top));
  const frame = solid.filter((extent) => extent.bottom >= deck - 1e-6);
  return {
    deck,
    frameTop: Math.max(...frame.map((extent) => extent.top)),
    frameFront: Math.max(...frame.map((extent) => extent.front)),
  };
}

/** What stands in the barge's way, in the room: the bridge's near face and its deck's underside, and the sill's near
 * face and its top. */
function obstacles({ sim }: { sim: Sim }): { face: number; underside: number; sillFace: number; sillTop: number } {
  const bridgeParts = sim.desc.bodies.find((body) => body.id === 'bridge')!.parts;
  // The deck is the lowest part that does not stand on the floor (the abutments do; the railings stand on the deck).
  const deckBottom = Math.min(...bridgeParts.map((part) => boxExtent({ part })).filter((extent) => extent !== null && extent.bottom > 0.05).map((extent) => extent!.bottom));
  const sill = sim.bounds('sill');
  return { face: sim.bounds('bridge').min[0], underside: sim.position('bridge')[1] + deckBottom, sillFace: sill.min[0], sillTop: sill.max[1] };
}

/** How near (metres) a part must have come to what it meets to be stopped by it, a frame showing the two together. */
const NEAR = 0.05;

/**
 * What the barge has been stopped by, as it rests now: its frame (gallows) against the bridge's face, its hull's front
 * end against it, its keel against the sill's face; or nothing, its frame gone on in under the bridge. Null where it
 * rests clear of all of them, short of the bridge.
 */
function stopOf({ sim }: { sim: Sim }): 'frame' | 'bow' | 'keel' | 'through' | null {
  const shape = bargeShape({ sim }), { face, underside, sillFace, sillTop } = obstacles({ sim });
  const [x, bottom] = sim.position('barge'), frameFront = x + shape.frameFront, bow = sim.bounds('barge').max[0], keel = sim.bounds('keel');
  if (frameFront > face + NEAR) return 'through';
  if (keel.min[1] < sillTop && Math.abs(keel.max[0] - sillFace) < NEAR) return 'keel';
  if (bottom + shape.frameTop > underside && Math.abs(frameFront - face) < NEAR) return 'frame';
  // The hull's front end at the bridge's face, or wedged a little way in under its edge.
  if (bottom + shape.deck > underside - 0.01 && bow > face - NEAR && bow < face + 0.15) return 'bow';
  return null;
}

/**
 * A push of the pole at the barge's stern end as found, aimed 7 cm below the deck's edge, from 1.4 m behind it and just
 * beyond the canal: in every version it carries the barge on until something stops it (0.25 to 0.7 m), empty or with a
 * pig aboard. The strokes about it (1.3 to 1.6 m behind, 30 or 40 cm beyond the canal's middle, aimed 4 to 10 cm below
 * the deck as found) read the same, but for two of 48 with a pig aboard, which leave it short of the bridge. Worked out
 * from the barge as found, so a witness that loads a pig first pushes at the same point.
 */
const pushOf = ({ sim }: { sim: Sim }): SolutionStep => {
  const stern = sim.bounds('barge').min[0] + 0.03, [, bottom, middle] = sim.position('barge');
  return { jab: 'pole', stand: [stern - 1.4, middle - 0.4], at: [stern, bottom + bargeShape({ sim }).deck - 0.07, middle] };
};

/** A pig from the bench into the well, as the room's solution puts it, beside the frame's top bar. */
const LOAD: SolutionStep[] = [{ take: 'pig 1' }, { put: 'pig 1', on: 'barge', offset: [0, 0.05] }];

/** The hue (degrees) of a colour like '#e2686f'. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

/** How far the water stands up the barge's side (metres): the canal's level over the hull's flat bottom. */
const waterUpSide = ({ sim }: { sim: Sim }): number => sim.waterLevel('canal') - sim.position('barge')[1];

export default defineQuiz({
  room: 'low-bridge',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option takes the barge or the dark blocks under the bridge to an end of the canal, so that a boat's getting
      // past a low bridge to the far end, the usual story, picks none of them out: no question's words say at which end
      // the barge starts. The first view does (the barge at the left, its orange outline at the right-hand end).
      options: [
        'Bring the barge under the bridge, to the canal\'s right-hand end',
        'Bring the barge under the bridge, to the canal\'s left-hand end',
        'Bring every dark block under the bridge, to the canal\'s right-hand end',
        'Bring every dark block under the bridge, to the canal\'s left-hand end',
      ],
      answer: 0,
      witness: 'The solve: the right number of pigs in the well (one, three or five), then the barge poled under the bridge into the orange outline of the barge at the canal\'s far end, which shows beyond the bridge at the right-hand end in the first view, the barge at the left; the room is solved there, the barge staying and its pigs aboard (not all six, which ground it). The goal is "Bring the barge to its berth beyond the bridge."',
    },
    {
      id: 'hull-colour',
      kind: 'perception',
      text: 'What colour is the barge\'s hull?',
      options: ['Red', 'Blue', 'Green', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: the barge\'s hull a coral red with dark lines along it, its deck cream (the harbour palette\'s fourth accent, #e2686f).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const hull = sim.desc.bodies.find((body) => body.id === 'barge')!.parts.find((part) => !part.visualOnly)!;
          const palette = paletteById(sim.desc.palette);
          const hue = hueOf({ color: typeof hull.color === 'number' ? palette.accents[hull.color] : (hull.color ?? palette.cargo) });
          if (hue >= 330 || hue < 20) return 0;
          if (hue >= 190 && hue < 260) return 1;
          if (hue >= 90 && hue < 170) return 2;
          return hue >= 40 && hue < 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'push-as-found',
      kind: 'intervention',
      text: 'If you push the barge, as first found, towards the footbridge with the pole, where does its front end stop?',
      // Asked of the front end, not of which part meets the bridge: a low bridge's story, that the barge is only just too
      // tall, picked v0's "top bar only" out by its words. No question names the frame (gallows) on the deck, which
      // would tell that the front end goes on in under the bridge before it.
      options: [
        'In under the bridge, part of the way',
        'Against the bridge\'s near face',
        'Out past the bridge\'s far side',
        'Short of the bridge, in open water',
      ],
      answer: [0, 0, 1],
      witness: 'Take the pole and push the barge\'s stern once (two actions; any push carries it 0.25 to 0.7 m, and a second takes it the rest of the way). In v0 and v1 the bridge\'s underside stands under the top of the frame (gallows) amidships, 2.6 and 9.1 cm, but over the hull\'s deck, so the hull\'s front end goes on in under the bridge until the frame meets the bridge\'s face; the barge comes back off it about 6 cm and rests with its front end 18 to 20 cm in under the 30 cm bridge. In v2 the underside is below the deck, and the hull\'s front end meets the bridge\'s face itself, resting within 1 cm of it. The push drives the barge at a steady 0.36 m/s until it meets the bridge.',
      check: {
        witness: ({ sim }) => [{ take: 'pole' }, pushOf({ sim })],
        read: ({ sim }) => {
          const bow = sim.bounds('barge').max[0], bridge = sim.bounds('bridge');
          if (bow < bridge.min[0] - NEAR) return 3;
          // Up to 8 cm in under the edge still reads as against the face; the frame stops the front end 18 cm in.
          if (bow < bridge.min[0] + 0.08) return 1;
          return bow > bridge.max[0] ? 2 : 0;
        },
      },
    },
    {
      id: 'one-block',
      kind: 'hidden',
      text: 'With one dark block from the bench in the hole in the barge\'s deck, how far can the pole push the barge?',
      // Not "frame and all": naming the frame would say what stops the empty barge, and so where its front end stops.
      options: [
        'On under the bridge, and out beyond it',
        'Up to the bridge, and no further',
        'Up to the dark stone under the water, and no further',
        'Hardly at all: it is too heavy to push',
      ],
      answer: [0, 1, 1],
      witness: 'A pig from the bench into the well, then the pole taken and the stern pushed once (four actions). One pig sinks the barge 3.2 cm against the bridge: in v0 that leaves the frame 0.6 cm under the bridge, and the push takes it 0.7 m on, in under the bridge, its front end out past the far side by about 18 cm (more pushes take it through to the berth); in v1 the frame still meets the bridge\'s edge (5.9 cm too tall); in v2 the hull\'s front end squeezes in under the edge (its deck 0.2 cm too tall) until the frame meets it (12 cm too tall), then slides slowly back out to a few cm in. In v1 and v2 the front end is in under the bridge but the barge has stopped at it, short of its far side.',
      check: {
        witness: ({ sim }) => [...LOAD, { take: 'pole' }, pushOf({ sim })],
        read: ({ sim, motion }) => {
          if (motion.get('barge')!.metres < 0.1) return 3;
          const stop = stopOf({ sim });
          if (stop === 'through') return 0;
          if (stop === 'frame' || stop === 'bow') return 1;
          return stop === 'keel' ? 2 : -1;
        },
      },
    },
    {
      id: 'block-sinks',
      kind: 'hidden',
      text: 'If you put one dark block from the bench in the hole in the barge\'s deck, how far up its side does the water climb?',
      // Measured against the hull's height, not the lines along its side: the lines are as far apart as a block sinks
      // it, and a ruler drawn to match the move's unit is a guess the words would give.
      options: [
        'Not visibly at all',
        'About an eighth of the hull\'s height',
        'About a quarter of the hull\'s height',
        'About half of the hull\'s height',
      ],
      answer: 1,
      witness: 'Take a pig from the bench and put it in the well (two actions): the water climbs the barge\'s side 4.0 cm of its 32 (the hull sinks 3.2 cm and the canal rises 0.8), from just over the first dark line (a seam of its planking, one of eight planks) to just over the second, in every version.',
      check: {
        witness: LOAD,
        read: ({ sim }) => {
          const before = waterUpSide({ sim: atStart({ sim: new Sim(sim.desc) }) });
          // The climb as a share of the hull's height, from its flat bottom to its deck: an eighth is 0.125.
          const share = (waterUpSide({ sim }) - before) / bargeShape({ sim }).deck;
          if (share < 0.04) return 0;
          if (share < 0.19) return 1;
          return share < 0.375 ? 2 : 3;
        },
      },
    },
    {
      id: 'block-on-deck',
      kind: 'intervention',
      text: 'If you set a dark block from the bench down on the barge\'s deck, at its end nearest the bridge, what happens?',
      options: [
        'It will not go down there: it stays in hand',
        'It goes down there, and that end dips',
        'It goes down there, and the barge stays level',
        'It goes into the hole in the deck instead',
      ],
      answer: 0,
      witness: 'Take a pig from the bench and aim it at the deck between the well and the bow (two actions): its pale copy shows red and the put is refused, the pig still in hand, since a pig goes down only in a seat (the well, or one on another) or flat on the floor, and the well\'s seat does not catch a put aimed that far from it, in every version; so the barge cannot be trimmed by the head.',
      check: {
        witness: [{ take: 'pig 1' }, { put: 'pig 1', on: 'barge', offset: [0.25, 0.05] }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(1)) return sim.held() === 'pig 1' ? 0 : -1;
          if (sim.seated('well') === 'pig 1') return 3;
          // Down loose, it must be on the deck for the barge's trim to say which option it is.
          if (sim.position('pig 1')[1] < sim.position('barge')[1] + bargeShape({ sim }).deck) return -1;
          // The barge's bow is its +x end: down is a negative turn about the room's z axis.
          const pitch = turned({ sim, body: 'barge', axis: [0, 0, 1] });
          if (pitch < -2) return 1;
          return Math.abs(pitch) <= 2 ? 2 : -1;
        },
      },
    },
  ],
});
