//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drop door's quiz: a heavy wooden door shuts a doorway in a stone wall, its rope over a pulley to a ring the winch's
// hook starts in, and a truck stands behind it on rails that run out to a wooden block by the winch. The crux is that
// the one hook cannot both hold the door up and haul the truck: the block, which looks as if it ends the rails, is
// loose, and set under the raised door it holds it. The versions change which face of the wall the door hangs on (the
// room's in v0, the store's in v1 and v2) and the crate on the truck (low in v0 and v1, boxy in v2).

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, visiblyMoved } from '../quiz.ts';

/**
 * A click on the winch as the page plays it. The drum has two stops, and the page takes a click at a two-stop part's
 * end as a switch's (Sim.bounces, Player.work): from the start, paid out, any click winds in, whichever button and
 * wherever on the drum or crank it lands.
 */
const WIND_IN: SolutionStep = { click: 'winch', times: 1 };

/** How high the door's foot stands over the floor, in metres (0.005 shut). */
const doorFoot = ({ sim }: { sim: Sim }): number => sim.bounds('door').min[1];

/** How high the doorway's top stands over the floor: the underside of the partition's part over the doorway. */
function doorwayTop({ sim }: { sim: Sim }): number {
  const partition = sim.desc.bodies.find((body) => body.id === 'partition')!;
  const lintel = partition.parts.find((wallPart) => wallPart.shape.kind === 'box' && Math.abs(wallPart.at[0]) < 0.01)!;
  return partition.at[1] + lintel.at[1] - (lintel.shape.kind === 'box' ? lintel.shape.size[1] / 2 : 0);
}

/** How far the door's foot has risen from where it stood as first found. */
const doorRise = ({ sim }: { sim: Sim }): number => doorFoot({ sim }) - doorFoot({ sim: atStart({ sim: new Sim(sim.desc) }) });

/** The hue (degrees) of a colour like '#5f8fb0'. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

/**
 * The crate on the truck, the box part of the truck whose top stands highest, and the truck's deck, its widest box part,
 * by their sizes (metres); or null, with no crate.
 */
function crateOf({ sim }: { sim: Sim }): { crate: [number, number, number]; deck: [number, number, number] } | null {
  const truck = sim.desc.bodies.find((body) => body.id === 'truck')!;
  const boxes = truck.parts.flatMap((truckPart) => (truckPart.shape.kind === 'box' && !truckPart.visualOnly ? [{ size: truckPart.shape.size, top: truckPart.at[1] + truckPart.shape.size[1] / 2 }] : []));
  const deck = boxes.reduce((widest, box) => (box.size[0] * box.size[2] > widest.size[0] * widest.size[2] ? box : widest));
  const above = boxes.filter((box) => box !== deck && box.top > deck.top + 0.05);
  if (!above.length) return null;
  const crate = above.reduce((highest, box) => (box.top > highest.top ? box : highest));
  return { crate: crate.size as [number, number, number], deck: deck.size as [number, number, number] };
}

export default defineQuiz({
  room: 'drop-door',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // The truck in every option, as the rails and the truck behind the door make it the likeliest piece: only where
      // its outline lies differs, two places by the doorway and two by the block, so that neither a truck just come
      // through the door nor one run out to its rails' end picks the right one out; only the outline in the first view
      // does.
      options: [
        'Bring the truck out to its outline in front of the doorway',
        'Bring the truck out to its outline half through the doorway',
        'Bring the truck out to its outline just short of the wooden block',
        'Bring the truck out to its outline up against the wooden block',
      ],
      answer: 0,
      witness: 'The first view and the solve: the outline of the truck with its crate on it lies on the rails just in front of the doorway, wholly out of it, its back 0.6 m clear of the wall and its front 0.85 m (a truck\'s length) short of the block, and the balloons fall when the truck is hauled into it. The goal is "Bring the truck out of the store to its outline."',
    },
    {
      id: 'drum-colour',
      kind: 'perception',
      text: 'What colour is the drum of the winch?',
      options: ['Blue', 'Red', 'Green', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: the winch in the left foreground, its drum, flanges and crank a steel blue (the workshop palette\'s worked colour, #5f8fb0).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const drum = sim.desc.bodies.find((body) => body.id === 'winch drum')!, palette = paletteById(sim.desc.palette);
          // A part with no colour of its own takes its role's: the drum is worked.
          const colour = drum.parts[0].color;
          const hue = hueOf({ color: colour === undefined ? palette.worked : colourIn({ palette, colour }) });
          if (hue >= 185 && hue <= 250) return 0;
          if (hue < 20 || hue > 340) return 1;
          if (hue >= 90 && hue <= 160) return 2;
          return hue >= 40 && hue <= 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'ring-goes-where',
      kind: 'wiring',
      text: 'If you click the winch once, where does the iron ring hanging above the doorway end up?',
      // What the winch's cable draws, and how far: drawn toward the winch in each of the first three, by more each
      // time, so that neither a winch's pulling things to itself nor its winding a cable all in picks the right one out.
      options: [
        'Out over the rails, about halfway to the winch',
        'Out over the wooden block, most of the way to the winch',
        'Right at the winch, up against its drum',
        'Still by the wall, drawn up to the pulley above it',
      ],
      answer: 0,
      witness: 'One click on the winch (one action, the solution\'s first): the cable winds in to its stop and draws the ring, the hook still in it, out from the wall and a little down, the door\'s rope and the cable nearly in line, to 1.5 m in front of the wall, 1.7 m up, over the rails just past the outline\'s front: about halfway to the winch, 1.65 m short of it, and as far in every version; the door is 0.87 m up. There it hangs as long as the winch holds the door, the hook more than 2 m from the truck\'s eye.',
      check: {
        witness: [WIND_IN],
        read: ({ sim }) => {
          const wallFront = sim.bounds('partition').max[2], winch = sim.position('winch drum')[2], ring = sim.position('ring');
          // How far along from the wall's face (0) to the winch (1) the ring has come.
          const along = (ring[2] - wallFront) / (winch - wallFront);
          if (along >= 0.3 && along <= 0.65) return 0;
          if (along >= 0.7 && along <= 0.86) return 1;
          if (along > 0.9) return 2;
          return along < 0.15 && ring[1] > atStart({ sim: new Sim(sim.desc) }).position('ring')[1] + SEEN.metres ? 3 : -1;
        },
      },
    },
    {
      id: 'door-rises-where',
      kind: 'intervention',
      text: 'If you click the winch once, where does the door go?',
      // Which face of the wall it rises on, by how far: two by two, every one a straight slide, so that neither a
      // drop door's sliding in its guides nor the winch's standing on your side picks the right one out, and the door
      // that clears its doorway, as a door wound up to let a truck through might, is wrong in every version.
      options: [
        'Up in front of the wall, its foot stopping partway up the doorway',
        'Up behind the wall, its foot stopping partway up the doorway',
        'Up in front of the wall, its foot clearing the top of the doorway',
        'Up behind the wall, its foot clearing the top of the doorway',
      ],
      answer: [0, 1, 1],
      witness: 'One click on the winch (one action, the solution\'s first): the door slides 0.87 m straight up its guides, its foot stopping 0.53 m under the doorway\'s top (1.4 m), so the top third of the doorway stays shut. In v0 the guides stand on the wall\'s front face, so the door rises in full view in front of the wall, over the doorway; in v1 and v2 they stand on the store\'s face, so it rises behind the wall, only its foot showing at the top of the doorway, 0.45 m deep. Which face it hangs on is where the block must go to hold it.',
      check: {
        witness: [WIND_IN],
        read: ({ sim, motion }) => {
          if (doorRise({ sim }) < 0.3 || motion.get('door')!.degrees > 20) return -1;
          const doorMiddle = sim.position('door')[2], wall = sim.bounds('partition');
          // The player faces the room's -z: the wall's face on their side is its greatest z.
          const face = doorMiddle > wall.max[2] + 0.02 ? 0 : doorMiddle < wall.min[2] - 0.02 ? 1 : -1;
          const foot = doorFoot({ sim }), top = doorwayTop({ sim });
          if (face < 0) return -1;
          if (foot < top - 0.15) return face;
          return foot > top + SEEN.metres ? face + 2 : -1;
        },
      },
    },
    {
      id: 'truck-load',
      kind: 'hidden',
      text: 'What does the truck behind the door carry?',
      // How tall the crate is, by how much of the deck it covers: two by two, so that a low load's passing under a
      // door only partly up (which the door question's options speak of) picks out two options, not the right one.
      options: [
        'A low, flat crate, taking up half the deck',
        'A low, flat crate, taking up the whole deck',
        'A boxy crate, taking up half the deck',
        'A boxy crate, taking up the whole deck',
      ],
      answer: [0, 0, 2],
      witness: 'One click on the winch (one action) raises the door 0.87 m and shows the truck through the doorway: in v0 and v1 a crate 0.42 m square and 0.13 m tall, its top under the block\'s; in v2 one 0.3 m tall, its top over the block\'s, so the door propped on the block on the floor would stop it. In each it stands on about half the deck, 0.5 m by 0.8, nearly its width and half its length (the outline in front of the doorway shows the same crate, faintly).',
      check: {
        witness: [WIND_IN],
        read: ({ sim }) => {
          // The truck stands behind the door, seen only once it is up.
          if (doorRise({ sim }) < 0.5) return -1;
          const found = crateOf({ sim });
          if (!found) return -1;
          const { crate, deck } = found;
          const tallForWide = crate[1] / Math.max(crate[0], crate[2]), covers = (crate[0] * crate[2]) / (deck[0] * deck[2]);
          const height = tallForWide < 0.45 ? 0 : tallForWide > 0.6 && tallForWide < 1.4 ? 2 : -1;
          const cover = covers >= 0.3 && covers <= 0.65 ? 0 : covers > 0.85 ? 1 : -1;
          return height < 0 || cover < 0 ? -1 : height + cover;
        },
      },
    },
    {
      id: 'block-click',
      kind: 'hidden',
      // Named as it looks, lying across the rails' end like a buffer stop, so that neither a puzzle's loose piece nor
      // a stop's being fixed picks the answer out.
      text: 'What happens if you click the wooden block that ends the rails?',
      options: [
        'It lifts off the floor, into your hands',
        'It slides along the floor, away from you',
        'It stays put: it is fixed to the floor',
      ],
      answer: 0,
      witness: 'A click on the block (one action, the solution\'s second step): it is a loose 12 kg piece, and it comes into the hand, the rails\' end bare. It has no handle, so no click works it one way or the other, wherever on it the click lands: a click takes it, and that is all. It looks as if it belongs there, a stop for the truck, but it is the room\'s one loose piece, and set under the raised door it holds it up.',
      check: {
        witness: [{ take: 'stop block' }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          // A part a click works goes the way the spot clicked is pushed (src/play/push.ts), which the question does not
          // say: the answer stands only for a block no click works either way, which a click can only take.
          if (sim.handlesOn('stop block').length) return -1;
          if (sim.held() === 'stop block') return 0;
          if (refused.includes(0)) return visiblyMoved({ motion, body: 'stop block' }) ? -1 : 2;
          return visiblyMoved({ motion, body: 'stop block' }) ? 1 : -1;
        },
      },
    },
  ],
});
