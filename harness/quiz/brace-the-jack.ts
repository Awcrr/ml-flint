//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Seesaw and sluice's quiz: a gate on its sill in a glass booth hangs by a chain from the far end of a plank that rocks
// on a stone pillar; a screw jack, carried from its stand, fits a socket on a low stone block under the plank's right end
// or any of five along its top, under a fixed oak beam. The crux is that a jack on top of the plank, braced under the
// beam, drives its own end down and so raises the gate, while under the plank it only lifts that end. The versions
// change the gate's weight, so which sockets near the pillar leave the jack too little purchase to tip the plank at all.

import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { Shape, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, bin, defineQuiz, tryPlay, turned, type Motion } from '../quiz.ts';

/** The plank rocks about the room's z axis: its right end (the near arm, outside the glass) down is a negative turn. */
const PLANK_AXIS: Vec3 = [0, 0, 1];

/** Take the jack from its stand and set it in a socket (a seat of the room's, by its id), where the room builds it. */
function setIn({ sim, seat }: { sim: Sim; seat: string }): SolutionStep[] {
  const found = sim.desc.seats.find((candidate) => candidate.id === seat);
  if (!found) throw new Error(`no seat ${seat}`);
  return [{ take: 'jack' }, { put: 'jack', at: found.at }];
}

/** The jack set in a socket, then its crank left-clicked ten times (two Shift-clicks): four actions. */
const setAndCrank = ({ sim, seat }: { sim: Sim; seat: string }): SolutionStep[] => [
  ...setIn({ sim, seat }), { click: 'crank', times: 10 },
];

// What the jack, set in a socket and cranked, does to the plank and the gate. Asked in the same words of the socket on
// the low block and of three on the plank, so that no one question marks a socket as the decoy; every way the plank's
// right end can go is given with the gate rising and with it staying, so that the options do not say which end the gate
// hangs from, nor which way the jack drives the plank. All five are of one form, joined by "and", so that none frames the
// gate's rising as the good result (as a "but" would, pointing at the goal), and the stall is no odd one out.
const OUTCOMES = [
  'The plank\'s right end sinks, and the gate rises',
  'The plank\'s right end sinks, and the gate stays put',
  'The plank\'s right end rises, and the gate rises',
  'The plank\'s right end rises, and the gate stays put',
  'The plank\'s right end stays put, and the gate stays put',
];
/** Which of OUTCOMES the jack in `seat` left: the plank's turn (1.5 degrees is 5 cm at its right end) and whether the
 * gate, which only slides up from its sill, came up off it. A stall leaves the plank within half a degree. */
function outcomeOption({ sim, motion, seat }: { sim: Sim; motion: Motion; seat: string }): number {
  if (sim.seated(seat) !== 'jack') return -1;
  const tilt = turned({ sim, body: 'plank', axis: PLANK_AXIS });
  const gate = motion.get('gate')!.metres;
  const gateRose = gate >= SEEN.metres, gateStill = gate < 0.01;
  if (Math.abs(tilt) >= 1.5) {
    const sank = tilt < 0;
    if (gateRose) return sank ? 0 : 2;
    return gateStill ? (sank ? 1 : 3) : -1;
  }
  // Stalled: the jack has climbed its socket's screw until its top met the beam, and gone no further.
  if (Math.abs(tilt) < 0.5 && gateStill) return 4;
  return -1;
}

/** The hue (degrees) of a colour like '#3f8fc4', and the spread of its channels (0 to 1: 0 is a grey). */
function hueOf({ color }: { color: string }): { hue: number; spread: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
}

/** How much room a part's shape takes, for boxes and cylinders (the jack is made of nothing else); 0 for any other. */
function volumeOf({ shape }: { shape: Shape }): number {
  if (shape.kind === 'box') return shape.size[0] * shape.size[1] * shape.size[2];
  if (shape.kind === 'cylinder') return Math.PI * shape.radius ** 2 * shape.height;
  return 0;
}

/** A body's largest part, by the room its shape takes. */
function largestPart({ sim, body }: { sim: Sim; body: string }) {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body)!;
  return [...found.parts].sort((first, second) => volumeOf({ shape: second.shape }) - volumeOf({ shape: first.shape }))[0];
}

/** The colour most of a body shows: its largest part's, as a CSS colour. */
function mainColour({ sim, body }: { sim: Sim; body: string }): string {
  return String(largestPart({ sim, body }).color);
}

/**
 * What five stops of the crank of the jack on its stand, `way` (1, the handle's own way), do on a fresh room: the
 * option of stand-crank's that the jack's rise shows, or null where the room refuses the click and the jack stays put,
 * so that the crank is not worked that way at all (screwed right down, as at the start, it will not go back).
 */
function standCrankOutcome({ sim, way }: { sim: Sim; way: 1 | -1 }): number | null {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const startHeight = fresh.position('jack')[1];
  const { refused } = tryPlay({ sim: fresh, steps: [{ click: 'crank', times: 5 * way }] });
  const rise = fresh.position('jack')[1] - startHeight;
  if (refused.length) return Math.abs(rise) < 0.01 ? null : -1;
  if (rise >= SEEN.metres) return 0;
  if (rise <= -SEEN.metres) return 2;
  return Math.abs(rise) < 0.01 ? 3 : -1;
}

/** How tall the gate stands: its slab, its largest part, is an upright box (NaN, and so no option, if it is not). */
function gateHeight({ sim }: { sim: Sim }): number {
  const slab = largestPart({ sim, body: 'gate' });
  return slab.shape.kind === 'box' ? slab.shape.size[1] : Number.NaN;
}

export default defineQuiz({
  room: 'brace-the-jack',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option the gate's, raised, so that neither the gate's rising in every other question's options (which
      // would pick it out from among four parts' outlines) nor "gates are opened by raising" picks one out: they
      // differ in how far up, which the outline in the first view shows (its top above the gate's by that much of the
      // gate's height).
      options: [
        'Raise the gate by about four fifths of its height',
        'Raise the gate by about half its height',
        'Raise the gate by about a fifth of its height',
        'Raise the gate by about one and a half times its height',
      ],
      answer: [0, 1, 2],
      witness: 'The first view shows a pale outline of the gate above it in the glass booth, its top 35, 19.6 or 9 cm above the 42 cm gate\'s by version (four fifths, about half and a fifth of its height); the solve: the gate rises into it and the balloons fall. The goal is "Raise the sluice gate into its outline."',
      // The outline, from the room: how far above the gate as found, against the gate's height.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'gate');
          if (!outline) return -1;
          const rise = outline.at[1] - sim.position('gate')[1];
          return [2, 1, 0, 3][bin({ value: rise / gateHeight({ sim }), edges: [0.35, 0.65, 1.15] })];
        },
      },
    },
    {
      id: 'jack-colour',
      kind: 'perception',
      text: 'What colour is the screw jack, on its stand at the front right?',
      options: ['Blue', 'Red', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: a blue screw jack with its crank, on a dark iron stand at the front right of the room.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, spread } = hueOf({ color: mainColour({ sim, body: 'jack' }) });
          if (spread < 0.15) return -1;
          if (hue >= 190 && hue <= 250) return 0;
          if (hue < 20 || hue > 340) return 1;
          if (hue >= 40 && hue <= 70) return 2;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'stand-crank',
      kind: 'wiring',
      text: 'If you work the crank of the jack on its stand a few stops, what moves?',
      options: [
        'The whole jack rises, on a screw out of its stand',
        'Only the jack\'s top rises, on a screw out of its body',
        'The whole jack sinks a little into its stand',
        'Nothing: the crank turns, but nothing moves',
      ],
      answer: 0,
      witness: 'Work the crank five stops (one Shift-click): each quarter turn screws the stand\'s socket 1.55 cm up, and the whole jack, foot and all, rides 8 cm up on a threaded screw out of its stand, keeping its shape. Its crank turns the screw of whatever socket it stands in. The way was checked both ways on fresh rooms (a reset and a click more, three actions in all): the jack starts screwed right down, so the other way the room refuses the click ("It goes no further that way") and the crank is not worked at all; five stops is only the one way. The drawn crank does not turn on the jack (src/view/handles.ts), so there is no visible way to name; and since clickMotion is null for the seated jack, a click goes by its button, a left click the handle\'s way, +1, as before.',
      // Played both ways on fresh rooms: the ways the room lets the crank be worked must agree, and one must.
      check: {
        witness: [{ click: 'crank', times: 5 }],
        read: ({ sim }) => {
          const worked = ([1, -1] as const).map((way) => standCrankOutcome({ sim, way })).filter((outcome) => outcome !== null);
          return worked.length > 0 && worked.every((outcome) => outcome === worked[0]) ? worked[0] : -1;
        },
      },
    },
    {
      id: 'low-block',
      kind: 'intervention',
      text: 'If you set the jack in the socket on the low stone block and click its crank ten times, what happens?',
      options: OUTCOMES,
      answer: 3,
      witness: 'Take the jack, set it on the low stone block under the plank\'s right end, and click its crank ten times (four actions): it meets the plank\'s underside and lifts that end 17 cm (the plank turns 4.5 degrees); the far end dips in the booth, the chain goes slack and the gate stays on its sill, in every version. The trap.',
      check: {
        witness: ({ sim }) => setAndCrank({ sim, seat: 'plinth socket' }),
        read: ({ sim, motion }) => outcomeOption({ sim, motion, seat: 'plinth socket' }),
      },
    },
    {
      id: 'socket-nearest-pillar',
      kind: 'hidden',
      text: 'If you set the jack in the plank\'s socket nearest the stone pillar and click its crank ten times, what happens?',
      options: OUTCOMES,
      answer: [0, 4, 4],
      witness: 'Take the jack, set it in the first socket on the plank, 34 cm from the pillar, and click its crank ten times (four actions). Its top meets the oak beam after two clicks; in v0 the thin 28.5 kg gate is within what the jack\'s 1400 N lifts from there (37 kg), so it drives the plank\'s right end down 15 degrees and the gate rises 33 cm, into its outline. In v1 (77 kg) and v2 (165.5 kg) the gate is too heavy for so little purchase: the jack stalls under the beam, and the plank (within 0.03 degrees) and the gate stay put.',
      check: {
        witness: ({ sim }) => setAndCrank({ sim, seat: 'plank socket 1' }),
        read: ({ sim, motion }) => outcomeOption({ sim, motion, seat: 'plank socket 1' }),
      },
    },
    {
      id: 'third-socket',
      kind: 'hidden',
      text: 'If you set the jack in the third of the plank\'s five sockets, counting from the pillar, and click its crank ten times, what happens?',
      options: OUTCOMES,
      answer: [0, 0, 4],
      witness: 'Take the jack, set it in the third socket on the plank, 95 cm from the pillar, and click its crank ten times (four actions). From there it lifts a gate of up to 97 kg: in v0 and v1 it braces under the oak beam and drives the plank\'s right end down 7 degrees, and the gate rises 15 cm; in v2 the thick 165.5 kg gate is too heavy, and the jack stalls under the beam with the plank and the gate staying put.',
      check: {
        witness: ({ sim }) => setAndCrank({ sim, seat: 'plank socket 3' }),
        read: ({ sim, motion }) => outcomeOption({ sim, motion, seat: 'plank socket 3' }),
      },
    },
    {
      id: 'right-end-socket',
      kind: 'intervention',
      text: 'If you set the jack in the socket at the plank\'s right end and click its crank ten times, what happens?',
      options: OUTCOMES,
      answer: 0,
      witness: 'Take the jack, set it in the last socket on the plank, 2 m from the pillar, and click its crank ten times (four actions): its top meets the oak beam after two clicks, then it drives its own end of the plank down 3.4 degrees (12 cm at the end) and the gate rises 7 cm, in every version, since from there it lifts up to 208 kg. In v2 this is the solve, and the gate comes into its outline.',
      check: {
        witness: ({ sim }) => setAndCrank({ sim, seat: 'plank socket 5' }),
        read: ({ sim, motion }) => outcomeOption({ sim, motion, seat: 'plank socket 5' }),
      },
    },
  ],
});
