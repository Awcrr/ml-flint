//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Plank bridges' quiz: a sled on a raised walkway, towed toward a drum on a post at the far end by a cable that only
// pulls, a quarter metre a click, across two wide trenches and a narrow one, with a long plank that fits only the wide
// ones and a short one that fits only the narrow one. The crux is that a plank the sled has passed is free again, and
// goes in under the sled's front. The versions move the wide pair along the walkway, so how soon the sled, wound on
// unbridged, falls into the first trench follows the version; the rest is the same in all three.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, bin, defineQuiz, play, turned, visiblyMoved, type Motion } from '../quiz.ts';

/** Each click of the drum winds in a quarter metre of cable (the room's notes). */
const STEP = 0.25;
/** The walkway's top: the sled stands on it with its centre 0.1 m higher, and lies on a trench's floor 0.45 m lower. */
const DECK = 0.45;
/** The walkway's width, across it. */
const WALK_WIDTH = 0.4;

/** A trench, by its walls along the sled's way: `near` the wall the sled comes to first (it is towed toward -x), `far`
 * the other. */
interface Trench { near: number; far: number }

/** The trenches as the room cuts the walkway (its floor marks, one a trench), in the order the sled comes to them. */
function trenchesOf({ sim }: { sim: Sim }): Trench[] {
  const walkway = sim.desc.bodies.find((body) => body.id === 'walkway')!;
  return walkway.parts
    .flatMap((part) => (part.visualOnly && part.shape.kind === 'box' && part.at[1] < 0.01
      ? [{ near: walkway.at[0] + part.at[0] + part.shape.size[0] / 2, far: walkway.at[0] + part.at[0] - part.shape.size[0] / 2 }]
      : []))
    .sort((one, other) => other.near - one.near);
}

/** The trench nearest the sled as first found, the first it comes to. */
const nearestTrench = ({ sim }: { sim: Sim }): Trench => trenchesOf({ sim })[0];
/** The narrow trench by the post, the only one less than half a metre across. */
const narrowTrench = ({ sim }: { sim: Sim }): Trench => trenchesOf({ sim }).find((trench) => trench.near - trench.far < 0.5)!;
/** The walkway's centre line, across the room. */
const walkwayLine = ({ sim }: { sim: Sim }): number => sim.desc.bodies.find((body) => body.id === 'walkway')!.at[2];
/** Where a crosshair on a trench's floor lands, half way between its walls, on the walkway's line. */
const trenchFloor = ({ sim, trench }: { sim: Sim; trench: Trench }): [number, number, number] =>
  [(trench.near + trench.far) / 2, 0, walkwayLine({ sim })];
/** The seat (rebates) a trench has, by where it stands between the trench's walls. */
const seatOf = ({ sim, trench }: { sim: Sim; trench: Trench }): string =>
  sim.desc.seats.find((seat) => seat.at[0] > trench.far && seat.at[0] < trench.near)!.id;
/** The sled's length along the walkway, runner tip to runner tip, as it stands when first found. */
const sledLength = ({ sim }: { sim: Sim }): number => {
  const { min, max } = atStart({ sim: new Sim(sim.desc) }).bounds('sled');
  return max[0] - min[0];
};
/** Where the sled's centre stands along the walkway as first found. */
const sledStart = ({ sim }: { sim: Sim }): number => atStart({ sim: new Sim(sim.desc) }).position('sled')[0];

// What some clicks of the drum, from the start with no plank laid, leave the sled doing, asked after two clicks and
// after five in the same words. The sled stands up on the walkway with its centre 0.55 m up, and lies on a trench's
// floor at 0.1 m, level or upside down; between, or tilted, is a sled caught on the trench's edge (four clicks leave it
// so in v1, at 0.23 m and 45 degrees). The trench nearest the sled is a wide one, and the third option is one a wide
// trench can do: "jams across it", which only a narrow trench could, would say that the sled falls to the bottom
// instead.
const SLED_AFTER = [
  'It slides along and stops, still up on the walkway',
  'It falls into the trench nearest it, down to the bottom',
  'It tips into the trench nearest it, its back caught on the edge',
  'It slides across the trench nearest it, held up by the cable',
];
const sledAfter = ({ sim, motion }: { sim: Sim; motion: Motion }): number => {
  if (!visiblyMoved({ motion, body: 'sled' })) return -1;
  const [x, y] = sim.position('sled');
  const pitch = Math.abs(turned({ sim, body: 'sled', axis: [0, 0, 1] }));
  const tilted = pitch > 20 && pitch < 160;
  if (y < DECK - 0.25 && !tilted) return 1;
  if (y < DECK + 0.05) return 2;
  return x > nearestTrench({ sim }).near ? 0 : 3;
};

/** A colour's hue, in degrees, from one like '#d9645f'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

/** The moves that bring the sled up to the trench nearest it, its front out over the trench and its centre still on
 * the walkway: as many clicks as it takes short of its centre passing the trench's near wall. */
const toTheEdge = ({ sim }: { sim: Sim }): SolutionStep[] =>
  [{ click: 'drum', times: Math.floor((sledStart({ sim }) - nearestTrench({ sim }).near) / STEP) }];

export default defineQuiz({
  room: 'plank-bridges',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four tow the sled to the other end and none takes its box off, so that neither a towing room's usual goal
      // (the whole way to the winch, which a guess would take over the island) nor a delivery's (the load kept intact)
      // picks one out; each has a condition on another part, as Beam scale's does. The box is part of the sled and never
      // comes off, so every solve leaves it on; the solve breaks the three plank conditions.
      options: [
        'Tow the sled to the other end, by the post, its box still on it',
        'Tow the sled to the other end, by the post, every trench bridged',
        'Tow the sled to the other end, by the post, both planks riding on it',
        'Tow the sled to the other end, by the post, both planks on the bench',
      ],
      answer: 0,
      witness: 'The solve: the sled comes to rest on the orange outline at the walkway\'s far end, by the post, having crossed all three trenches, its box still on it (the box is part of the sled, and cannot be taken); balloons fall then, with the long plank in the second wide trench, the short one in the narrow trench and the first wide trench open (two planks for three trenches), and no plank on the sled (a plank goes down only into a trench). The first view shows the outline there, the sled\'s shape with its box. The goal is "Tow the sled across the trenches onto its outline."',
    },
    {
      id: 'crate-colour',
      kind: 'perception',
      text: 'What colour is the box on top of the sled?',
      options: ['Red', 'Blue', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: the sled at the walkway\'s right end carries a red box (the palette\'s accent #d9645f); the drum is blue and the planks yellow.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The box is the sled's largest part with a colour of its own.
          const sled = sim.desc.bodies.find((body) => body.id === 'sled')!;
          const volume = (size: number[]) => size[0] * size[1] * size[2];
          const box = sled.parts
            .filter((part) => part.shape.kind === 'box' && typeof part.color === 'number')
            .sort((one, other) => (other.shape.kind === 'box' ? volume(other.shape.size) : 0) - (one.shape.kind === 'box' ? volume(one.shape.size) : 0))[0];
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: box.color! }) });
          if (hue < 20 || hue > 340) return 0;
          if (hue >= 190 && hue <= 250) return 1;
          if (hue >= 40 && hue <= 65) return 2;
          return hue >= 80 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'one-click',
      kind: 'wiring',
      text: 'How far does one click on the drum on the post pull the sled?',
      // Three options under half a length and one of it, so that "the clicks must be fine, since the sled can stop
      // with its front over a trench" (from plank-under-front's premise) picks none of them out.
      options: ['About a tenth of its own length', 'About a quarter of its own length', 'About half its own length', 'About its own length'],
      answer: 2,
      witness: 'Click the drum once (one action): the drum turns once and winds in a quarter metre of cable, and the sled, 0.5 m long, slides a quarter metre toward the post and stops, in every version.',
      check: {
        witness: [{ click: 'drum', times: 1 }],
        read: ({ sim, motion }) => {
          if (!visiblyMoved({ motion, body: 'sled' }) || sim.position('sled')[0] > sledStart({ sim })) return -1;
          return bin({ value: motion.get('sled')!.metres / sledLength({ sim }), edges: [0.17, 0.35, 0.7] });
        },
      },
    },
    {
      id: 'two-clicks',
      kind: 'intervention',
      text: 'If you click the drum on the post two times as first found, what happens to the sled?',
      options: SLED_AFTER,
      answer: [1, 0, 0],
      witness: 'Click the drum two times (one action): the sled slides half a metre toward the post. In v0 the first wide trench begins 0.4 m ahead of its centre, so it tips in and lands on the trench\'s floor; in v1 and v2 (0.9 and 1.4 m) it stops on the walkway.',
      check: { witness: [{ click: 'drum', times: 2 }], read: sledAfter },
    },
    {
      id: 'five-clicks',
      kind: 'intervention',
      text: 'If you click the drum on the post five times as first found, what happens to the sled?',
      options: SLED_AFTER,
      answer: [1, 1, 0],
      witness: 'Click the drum five times, one Shift-click (one action): the cable winds in 1.25 m. In v0 and v1 the sled\'s centre passes the first wide trench\'s near wall (0.4 and 0.9 m ahead) at the second and fourth click and it falls to the trench\'s floor; in v2 (1.4 m) it stops on the walkway, its front out over the trench.',
      check: { witness: [{ click: 'drum', times: 5 }], read: sledAfter },
    },
    {
      id: 'long-plank-narrow',
      kind: 'hidden',
      text: 'If you set the longer plank down across the narrow trench by the post, what happens?',
      // No option says where a plank across a trench sits against the deck: "flush with the walkway" would say that a
      // plank goes in under the sled's front, which plank-under-front asks.
      options: [
        'It lies across the trench, bridging it',
        'It drops through to the trench\'s floor',
        'It slides off the walkway onto the floor',
        'It will not go down: you still carry it',
      ],
      answer: 3,
      witness: 'Take the long plank and put it down at the narrow trench (two actions): the room refuses it, and it stays in hand. The room\'s notes say a plank drops into a trench\'s rebates if it is long enough to span it, which the long plank is, but the simulator seats only the short plank there; nor will the long plank lie loose on the narrow trench\'s floor, which is too short for it.',
      check: {
        witness: ({ sim }) => [{ take: 'long plank' }, { put: 'long plank', at: trenchFloor({ sim, trench: narrowTrench({ sim }) }) }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === 'long plank' ? 3 : -1;
          const narrow = narrowTrench({ sim });
          if (sim.seated(seatOf({ sim, trench: narrow })) === 'long plank') return 0;
          const [x, y, z] = sim.position('long plank');
          // Loose: up at the deck, across the trench; down low between its walls and curbs; or down low anywhere else.
          if (y > DECK - 0.1) return 0;
          const inTrench = x > narrow.far - 0.1 && x < narrow.near + 0.1 && Math.abs(z - walkwayLine({ sim })) < WALK_WIDTH / 2;
          return inTrench ? 1 : 2;
        },
      },
    },
    {
      id: 'plank-under-front',
      kind: 'hidden',
      text: 'With the sled\'s front out over the trench nearest it, can the longer plank be laid across that trench?',
      // The right option says only that the sled is left as it was, not that "it slides in under the sled's front",
      // which a plank said to lie "flush with the walkway" would point to.
      options: [
        'Yes, and the sled stays just as it was',
        'Yes, but it lifts the sled\'s front as it goes in',
        'Yes, but the sled then tips into the trench',
        'No: the sled\'s front is in the way',
      ],
      answer: 0,
      witness: 'Click the drum until the sled\'s front is out over the first wide trench (once in v0, three times in v1, five in v2: one action), then take the long plank and lay it across that trench (two actions): it goes into its rebates 5 mm below the walkway, under the sled\'s front, and the sled stays as it was. So the long plank can be moved on ahead of the sled from the island.',
      check: {
        witness: ({ sim }) => [...toTheEdge({ sim }), { take: 'long plank' }, { put: 'long plank', at: trenchFloor({ sim, trench: nearestTrench({ sim }) }) }],
        tolerant: true,
        read: ({ sim, refused }) => {
          const trench = nearestTrench({ sim });
          // The clicks alone, on a fresh room, must leave the sled up, its centre short of the trench and its front out
          // over it by 3 cm or more: that is the sled the plank is laid under.
          const before = atStart({ sim: new Sim(sim.desc) });
          play({ sim: before, steps: toTheEdge({ sim }) });
          const [edgeX, edgeY] = before.position('sled');
          if (edgeY < DECK + 0.05 || edgeX < trench.near || edgeX - sledLength({ sim }) / 2 > trench.near - 0.03) return -1;
          if (refused.includes(0) || refused.includes(1)) return -1;
          if (refused.includes(2)) return 3;
          if (sim.seated(seatOf({ sim, trench })) !== 'long plank') return -1;
          const [x, y] = sim.position('sled');
          if (y < DECK + 0.05) return 2;
          const pitched = Math.abs(turned({ sim, body: 'sled', axis: [0, 0, 1] }) - turned({ sim: before, body: 'sled', axis: [0, 0, 1] }));
          if (pitched >= SEEN.degrees || y - edgeY >= SEEN.metres) return 1;
          return Math.abs(x - edgeX) < SEEN.metres ? 0 : -1;
        },
      },
    },
  ],
});
