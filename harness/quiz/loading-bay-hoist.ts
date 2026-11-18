//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Loading bay hoist's quiz: a light crate on the floor of the left bay under a sprung cover, an iron-banded crate on a
// bolted flap over the right bay, and a winch whose one drum winds four hook ropes, those that leave it from opposite
// sides going opposite ways. The crux is that the crate that must come down is the counterweight for the one that must
// go up: the winch alone cannot lift the left crate. The versions change which side of the drum each rope leaves, so
// which way the crank raises the purple-banded hook, and which two of the right crate's hooks go with the left crate's,
// follow them.

import type { Vec3 } from '../../src/core/math.ts';
import { add, dot, length, rotate, sub } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { SEEN, atStart, defineQuiz, play, visiblyMoved } from '../quiz.ts';

const LEFT_HOOK = 'hook left';
const RIGHT_HOOKS = ['hook inner', 'hook middle', 'hook outer'];
/** How many stops of the crank a "few clicks" witness turns: 15 cm of rope, one action. */
const FEW = 3;

/** Every body's height as the room is first found, on a fresh room come to rest. */
const startHeights = ({ desc }: { desc: RoomDesc }): Map<string, number> => {
  const fresh = atStart({ sim: new Sim(desc) });
  return new Map(desc.bodies.map((body) => [body.id, fresh.position(body.id)[1]]));
};

/** How far a body has risen (metres, negative for come down) from where it rests as first found. */
const risen = ({ sim, body, heights }: { sim: Sim; body: string; heights: Map<string, number> }): number =>
  sim.position(body)[1] - heights.get(body)!;

/** The hue (degrees), chroma (the largest channel less the smallest) and lightness (their mean), 0 to 1, of a colour
 * like '#d8b44a'. */
const hueOf = ({ color }: { color: string }): { hue: number; chroma: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), chroma = most - least;
  const lightness = (most + least) / 2;
  if (chroma === 0) return { hue: 0, chroma, lightness };
  const sector = most === red ? (green - blue) / chroma : most === green ? (blue - red) / chroma + 2 : (red - green) / chroma + 4;
  return { hue: (sector * 60 + 360) % 360, chroma, lightness };
};

type Band = 'red' | 'yellow' | 'purple' | 'white';
/** The colour of the band round a hook's shank, as the first view shows it: the one part of the hook not in the iron
 * of its shank (its first part). */
const bandOf = ({ desc, hook }: { desc: RoomDesc; hook: string }): Band | null => {
  const [shank, ...rest] = desc.bodies.find((candidate) => candidate.id === hook)!.parts;
  const band = rest.find((part) => part.color && part.color !== shank.color);
  if (band?.color === undefined) return null;
  // A part's colour is a '#rrggbb' string or the same as a number.
  const color = typeof band.color === 'number' ? `#${band.color.toString(16).padStart(6, '0')}` : band.color;
  const { hue, chroma, lightness } = hueOf({ color });
  // The white band is a warm off-white (#ece6d6): nearly grey, and light.
  if (chroma < 0.15 && lightness > 0.75) return 'white';
  if (hue < 20 || hue >= 340) return 'red';
  if (hue >= 35 && hue < 70) return 'yellow';
  return hue >= 250 && hue < 320 ? 'purple' : null;
};

/** The one of the right crate's hooks whose band is of a colour, found by its band as the first view shows it. */
const hookBanded = ({ desc, band }: { desc: RoomDesc; band: Band }): string => {
  const found = RIGHT_HOOKS.filter((hook) => bandOf({ desc, hook }) === band);
  if (found.length !== 1) throw new Error(`${found.length} hooks banded ${band}`);
  return found[0];
};

/** The way to click the crank (+1 left, -1 right) that raises the left crate's hook, found by trying a left click on a
 * fresh room: the room's own winding, never its version's number. */
const raisingWay = ({ desc }: { desc: RoomDesc }): 1 | -1 => {
  const heights = startHeights({ desc });
  const trial = atStart({ sim: new Sim(desc) });
  play({ sim: trial, steps: [{ click: 'crank', times: FEW }] });
  return risen({ sim: trial, body: LEFT_HOOK, heights }) >= SEEN.metres ? 1 : -1;
};

/**
 * Whether a click of the crank by the handle's own way (+1, a solution's `times`) turns it clockwise as the player sees
 * it from where it first stands (the room's spawn, at eye height), on a fresh room as first found: the crank's spin
 * then (Sim.clickMotion's, at its hub) against the line of sight from the eye to the hub, clockwise as the eye sees it
 * being a turn right-handed about that line (src/play/push.ts). Null where the crank is not seen near enough face on
 * (TURN_SQUARE) for clockwise or not to be plain.
 */
const crankClockwiseAsFaced = ({ desc }: { desc: RoomDesc }): boolean | null => {
  const fresh = atStart({ sim: new Sim(desc) });
  const crank = fresh.handle('crank');
  // The crank's hub: on the drum's axis, as far forward as the crank's grip.
  const hub = add(fresh.position(crank.body), rotate(fresh.rotation(crank.body), [0, 0, crank.at[2]]));
  const spin = fresh.clickMotion({ handleId: crank.id, at: hub })?.spin;
  if (!spin) return null;
  const sight = sub(hub, [desc.spawn.at[0], EYE, desc.spawn.at[1]]);
  const along = dot(spin, sight) / (length(spin) * length(sight));
  return Math.abs(along) >= TURN_SQUARE ? along > 0 : null;
};

/** Where a crate's ring takes a hook, as the room builds it. */
const ringAt = ({ desc, ring }: { desc: RoomDesc; ring: string }): Vec3 => desc.seats.find((seat) => seat.id === ring)!.at;

/** The right crate's three hooks from left to right as the first view shows them (the player faces the room's -z, so
 * the right is more x), where they hang on a fresh room come to rest. */
const hooksLeftToRight = ({ desc }: { desc: RoomDesc }): string[] => {
  const fresh = atStart({ sim: new Sim(desc) });
  return [...RIGHT_HOOKS].sort((first, second) => fresh.position(first)[0] - fresh.position(second)[0]);
};

// The pairs of the right crate's hooks that can go with the left crate's, by where they hang: 0 the left, 1 the
// middle, 2 the right.
const PAIRS: number[][] = [[0, 1], [0, 2], [1, 2]];

export default defineQuiz({
  room: 'loading-bay-hoist',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option raises the left crate to the landing, so that neither a hoist's usual goal nor the other questions
      // (which crank the left crate's hook) pick one out; they differ in what becomes of the right crate, each way one
      // a loading bay could want. The blue handle's options say only that the right crate drops to the floor, not
      // whether into its bay or the yard, so that they do not tell apart the two options that send it down.
      options: [
        'Raise the left crate to the landing, and lower the right into its bay',
        'Raise the left crate to the landing, and lower the right to the yard',
        'Raise the left crate to the landing, and keep the right where it is',
        'Raise the left crate to the landing, and lift the right to the beam',
      ],
      answer: 0,
      witness: 'The first view shows an orange outline standing in the hatch over the left bay and another on the right bay\'s floor. The solve: both crates hooked, the bolt drawn, twenty stops of the crank; the left crate comes up through the cover into its outline as the right one goes down into its own. The goal is "Swap the crates: one up into its outline in the hatch, the other down into its outline in the bay."',
    },
    {
      id: 'winch-where',
      kind: 'perception',
      text: 'Where does the winch stand, as you first see the room?',
      // Up or down by left or right, so that no two options stand out as a pair.
      options: [
        'Down in the yard, on the right',
        'Down in the yard, on the left',
        'Up on the landing, on the right',
        'Up on the landing, on the left',
      ],
      answer: 0,
      witness: 'The first view, in every version: the winch\'s grey drum and blue crank on a timber frame in the yard at the right, in front of the landing and under its right post, its ropes running up to the beam.',
      // The player faces the room's -z: the yard is in front of the landing's front face (more z) and below its deck,
      // and the right is more x.
      check: {
        witness: [],
        read: ({ sim }) => {
          const drum = sim.position('drum'), landing = sim.bounds('landing');
          const side = drum[0] > 0 ? 0 : 1;
          if (drum[2] > landing.max[2] && drum[1] < landing.max[1]) return side;
          return drum[1] > landing.max[1] ? 2 + side : -1;
        },
      },
    },
    {
      // Asked of the purple-banded hook, and by the way the crank turns as the player faces it from the yard, never by a
      // mouse button: a click pushes the crank at the spot clicked (src/play/push.ts), so a left click on its grip turns
      // it clockwise and one low on the drum's front counter-clockwise. Clockwise raises the purple-banded hook in v0 and
      // v1, counter-clockwise in v2 (the left crate's hook: counter-clockwise in v0 and v2, clockwise in v1).
      id: 'crank-raises-purple-hook',
      kind: 'wiring',
      text: 'Which way do you turn the winch\'s crank to raise the purple-banded hook over the right crate?',
      options: ['Clockwise, as you face the crank', 'Counter-clockwise, as you face the crank', 'Either way raises it', 'Neither way: the crank does not move it'],
      answer: [0, 0, 1],
      witness: 'Three stops of the crank counter-clockwise as the player faces it from the start (one action): the handle\'s own way, checked in the simulator by Sim.clickMotion\'s spin at the crank\'s hub against the line of sight from the spawn\'s eye (cos -0.82, the crank seen face on). The purple-banded hook over the right crate (the middle of the three) rises 15 cm in v2; in v0 and v1 its rope pays out, and the hook stays where it hangs, its rope slack, until three stops clockwise (a reset and one more, three actions in all) raise it.',
      check: {
        witness: [{ click: 'crank', times: FEW }],
        read: ({ sim }) => {
          const heights = startHeights({ desc: sim.desc });
          const purple = hookBanded({ desc: sim.desc, band: 'purple' });
          const handleWayRaises = risen({ sim, body: purple, heights }) >= SEEN.metres;
          const other = atStart({ sim: new Sim(sim.desc) });
          play({ sim: other, steps: [{ click: 'crank', times: -FEW }] });
          const otherWayRaises = risen({ sim: other, body: purple, heights }) >= SEEN.metres;
          const handleWayClockwise = crankClockwiseAsFaced({ desc: sim.desc });
          if (handleWayClockwise === null) return -1;
          const [clockwiseRaises, counterRaises] = handleWayClockwise ? [handleWayRaises, otherWayRaises] : [otherWayRaises, handleWayRaises];
          if (clockwiseRaises && counterRaises) return 2;
          if (clockwiseRaises) return 0;
          return counterRaises ? 1 : 3;
        },
      },
    },
    {
      id: 'hooks-with-left-hook',
      kind: 'wiring',
      text: 'When you turn the winch\'s crank, which of the hooks over the right crate go up and down with the hook over the left crate?',
      // By where the three hang, not by their bands: the crank question singles out the purple-banded hook, which
      // reads as the odd one out, and in v0 it is.
      options: ['The left and middle ones', 'The left and right ones', 'The middle and right ones', 'All three of them', 'None of them'],
      answer: [1, 0, 2],
      witness: 'The first view shows the three hooks over the right crate side by side, banded yellow, purple and white from left to right in every version. A left click of the crank, three stops (one action): every hook whose rope is wound one way rises 15 cm and the rest pay out, hanging where they were. Those that do as the left crate\'s red-banded hook does are the left and right in v0 (the middle goes the other way), the left and middle in v1 (the right), the middle and right in v2 (the left).',
      check: {
        witness: [{ click: 'crank', times: FEW }],
        read: ({ sim }) => {
          const heights = startHeights({ desc: sim.desc });
          const rose = (hook: string) => risen({ sim, body: hook, heights }) >= SEEN.metres;
          const together = hooksLeftToRight({ desc: sim.desc }).flatMap((hook, place) => (rose(hook) === rose(LEFT_HOOK) ? [place] : []));
          if (together.length === 3) return 3;
          if (together.length === 0) return 4;
          return together.length === 2 ? PAIRS.findIndex((pair) => pair.every((place) => together.includes(place))) : -1;
        },
      },
    },
    {
      id: 'blue-handle',
      kind: 'intervention',
      text: 'If you click the blue handle on the stone pillar between the two bays, what happens?',
      // Three of the four let something go. The right crate's says only that it drops, not where, so that it fits both
      // of the goal's options that send it down (its bay, the yard) and names no bay for it; the cover's fits every
      // goal option (each raises the left crate, under the cover). So neither a handle's look as a release nor the goal
      // question picks one out.
      options: [
        'The right crate drops down to the floor',
        'The cover over the left bay springs open',
        'The winch\'s drum runs free, and the hooks drop',
        'The handle slides out, and nothing else moves',
      ],
      answer: 0,
      witness: 'One click of the bolt\'s handle (one action): the bolt draws back into the pier, the flap under the right crate swings down on its outer hinge, and the crate drops a metre onto its bay\'s floor, into its outline, in every version. Nothing else moves; the hooks over it stay where they hang.',
      check: {
        witness: [{ click: 'bolt', times: 1 }],
        read: ({ sim, motion }) => {
          const heights = startHeights({ desc: sim.desc });
          // Down on the floor, wherever it lands: half a metre or more under where it stood, its foot near the floor.
          if (risen({ sim, body: 'crate B', heights }) < -0.5) return sim.bounds('crate B').min[1] < 0.2 ? 0 : -1;
          if (risen({ sim, body: 'cover', heights }) >= SEEN.metres) return 1;
          if ([LEFT_HOOK, ...RIGHT_HOOKS].some((hook) => risen({ sim, body: hook, heights }) <= -SEEN.metres)) return 2;
          return visiblyMoved({ motion, body: 'bolt' }) ? 3 : -1;
        },
      },
    },
    {
      id: 'what-stops-left-crate',
      kind: 'hidden',
      text: 'If you put the hook over the left crate into its ring and crank that hook\'s rope in, what stops the crate?',
      options: [
        'The winch, which cannot lift it off the floor',
        'The cover over its bay, once the crate meets it',
        'Its hook, which slips out of the crate\'s ring',
        'Nothing: it rises on up, pushing the cover open',
      ],
      answer: 0,
      witness: 'The red-banded hook into the left crate\'s ring, then five stops of the crank the way that raises it (three actions): the winch pulls 40 kg against the crate, its hook and the two hooks wound with it (46), and is held back ("held back" on the drum); the crate never leaves its floor, 38 cm under the cover, and the hook stays in its ring, in every version.',
      check: {
        witness: ({ sim }): SolutionStep[] => [
          { take: LEFT_HOOK },
          { put: LEFT_HOOK, at: ringAt({ desc: sim.desc, ring: 'ring A' }) },
          { click: 'crank', times: 5 * raisingWay({ desc: sim.desc }) },
        ],
        read: ({ sim }) => {
          const heights = startHeights({ desc: sim.desc });
          if (sim.seated('ring A') !== LEFT_HOOK) return 2;
          if (risen({ sim, body: 'crate A', heights }) < SEEN.metres) return 0;
          // It rose: crank on to the drum's end to see where it stops (the cover is 38 cm over the crate's lid).
          play({ sim, steps: [{ click: 'crank', times: 15 * raisingWay({ desc: sim.desc }) }] });
          return risen({ sim, body: 'cover', heights }) >= SEEN.metres ? 3 : 1;
        },
      },
    },
  ],
});
