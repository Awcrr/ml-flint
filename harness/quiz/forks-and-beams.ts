//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Forks and beams' quiz: three crates in three channels across a table (blue at the back, purple in the middle, orange
// at the front), a red beam riding above them at each end, and two forks on a bench that drop into slots on the beams.
// The crux is that a fork's two tines reach two channels from any slot that reaches the purple crate, so it goes right
// with a neighbour, which the right beam, whose travel ends 0.3 m out, pushes back onto its outline. The machine is the
// same in all three versions and only the outlines move, so where a push leaves a crate against its outline follows it.

import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { defineQuiz, visiblyMoved, type Motion } from '../quiz.ts';

/** The crates, back to front as the player first faces the table: blue, purple, orange. */
const CRATES = ['back crate', 'middle crate', 'front crate'];

/** A fork from the bench into a beam's slot (by its place along the beam), turned round to face the crates on the
 * right beam, as the room's solution sets it: two actions. */
const forkIn = ({ beam, slot }: { beam: 'left beam' | 'right beam'; slot: number }): SolutionStep[] => [
  { take: 'fork A' },
  { put: 'fork A', on: beam, offset: [0, slot], ...(beam === 'right beam' ? { rot: [0, 180, 0] as [number, number, number] } : {}) },
];

/** A colour's hue (degrees) and saturation (0 to 1, as HSV has it), from a colour like '#c85f52'. */
const hueOf = ({ colour }: { colour: string }): { hue: number; saturation: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / most };
};

/** A beam's colour as the view draws it: its bar's own colour, or else its role's in the room's palette. */
const beamColour = ({ sim, beam }: { sim: Sim; beam: string }): string => {
  const palette = paletteById(sim.desc.palette);
  const body = sim.desc.bodies.find((candidate) => candidate.id === beam);
  if (!body) throw new Error(`no body ${beam}`);
  const bar = body.parts[0].color;
  if (bar !== undefined) return colourIn({ palette, colour: bar });
  return body.role === 'worked' ? palette.worked : body.role === 'fixed' ? palette.fixed : body.role === 'loose' ? palette.accents[2] : palette.cargo;
};

/** The outline a crate must end on. */
const outlineOf = ({ sim, crate }: { sim: Sim; crate: string }) => {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === crate);
  if (!outline) throw new Error(`no outline for ${crate}`);
  return outline;
};

// Where a push leaves a crate against its outline. The beams push crates rightward (the room's +x), so short of the
// outline is left of it; on it is within the goal's own reach of it (6 cm), and every push asked of here leaves its
// crate on its outline or 14 cm or more from it.
const AGAINST_OUTLINE = ['Short of its outline', 'On its outline', 'Past its outline'];
const againstOutline = ({ sim, motion, crate }: { sim: Sim; motion: Motion; crate: string }): number => {
  if (!visiblyMoved({ motion, body: crate })) return -1;
  const outline = outlineOf({ sim, crate });
  if (sim.insideOutline(outline.id)) return 1;
  return sim.position(crate)[0] < outline.at[0] ? 0 : 2;
};

export default defineQuiz({
  room: 'forks-and-beams',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Which crates the goal has you move and which it has you leave. Put as every crate onto its outline with a
      // condition (all at once, or a beam or fork put back after), the right one would be picked blind by a crate
      // puzzle's usual win, the others reading as made up. Here that usual win, all three moved, is right only in v2,
      // and the purple one alone is the crux's impossible move.
      options: [
        'Push the purple and orange crates to their outlines, the blue unmoved',
        'Push the purple and blue crates to their outlines, the orange unmoved',
        'Push the purple crate to its outline, the blue and orange unmoved',
        'Push all three crates to their outlines, none of them left unmoved',
      ],
      answer: [0, 1, 3],
      witness: 'The first view and the solve: the room is solved, and the balloons fall, the moment all three crates stand on the green outlines in their own channels at once. In v0 the blue crate starts in its outline, in v1 the orange one, so that crate is left where it is (once pushed, nothing brings it back that far) and the other two pushed; in v2 no crate starts in its outline, and all three are pushed. The purple one goes out with a neighbour in every version (nothing pushes it alone). The goal is "Push the three crates onto their outlines."',
      check: {
        witness: [],
        // Which crates stand in their outlines as the room is first found: those the goal leaves where they are.
        read: ({ sim }) => {
          const inPlace = CRATES.filter((crate) => sim.insideOutline(outlineOf({ sim, crate }).id)).join(', ');
          const options: Record<string, number> = { 'back crate': 0, 'front crate': 1, 'back crate, front crate': 2, '': 3 };
          return options[inPlace] ?? -1;
        },
      },
    },
    {
      id: 'beam-colour',
      kind: 'perception',
      // Not how many forks, which "fewer tools than targets" would give as two, two forks for three crates.
      text: 'What colour are the beams across the two ends of the table?',
      options: ['Red', 'Yellow', 'Grey', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: the two long beams spanning the table at its left and right ends, from the rail behind it, are brick red (the orchard palette\'s worked colour, #c85f52), with darker ends; the forks on the bench are yellow and the outlines green.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colours = ['left beam', 'right beam'].map((beam) => hueOf({ colour: beamColour({ sim, beam }) }));
          if (Math.abs(colours[0].hue - colours[1].hue) > 10) return -1;
          const { hue, saturation } = colours[0];
          if (saturation < 0.15) return 2;
          if (hue >= 340 || hue < 20) return 0;
          if (hue >= 40 && hue < 70) return 1;
          return hue >= 90 && hue < 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'second-slot-pushes',
      kind: 'wiring',
      text: 'With a fork in the left beam\'s second slot from its front end, which crates does a click of the beam push?',
      options: ['The purple crate and no other', 'The purple and blue crates', 'The purple and orange crates', 'All three of the crates'],
      answer: 2,
      witness: 'A fork from the bench into the left beam\'s second slot from its front (handle) end, then one click of the beam (three actions): the slot lies between the purple and orange channels, a tine hangs in each, and both crates go one stop right, the blue one staying. No slot reaches the purple crate alone.',
      check: {
        witness: [...forkIn({ beam: 'left beam', slot: 0.2 }), { click: 'left beam', times: 1 }],
        read: ({ motion }) => {
          const moved = CRATES.filter((crate) => visiblyMoved({ motion, body: crate })).join(', ');
          const options: Record<string, number> = {
            'middle crate': 0, 'back crate, middle crate': 1, 'middle crate, front crate': 2, 'back crate, middle crate, front crate': 3,
          };
          return options[moved] ?? -1;
        },
      },
    },
    {
      id: 'purple-full-travel',
      kind: 'intervention',
      text: 'If you push the purple crate with the left beam as far as the beam goes, where does the crate end?',
      options: AGAINST_OUTLINE,
      answer: [1, 1, 2],
      witness: 'A fork in the left beam\'s second slot from its front end, then the beam clicked to the end of its travel, four stops (three actions): the purple crate goes 0.59 m right, onto its outline in v0 and v1, 15 cm past it in v2, where the outline is three stops out.',
      check: {
        witness: [...forkIn({ beam: 'left beam', slot: 0.2 }), { click: 'left beam', times: 4 }],
        read: ({ sim, motion }) => againstOutline({ sim, motion, crate: 'middle crate' }),
      },
    },
    {
      id: 'orange-one-click',
      kind: 'intervention',
      // The orange crate, not the blue: asked of the blue, whose push in v0 goes past, "past" could be taken from the
      // right-beam question's fork set to push the blue crate (so the blue must go too far), which says nothing of the
      // orange.
      text: 'If you push the orange crate with one click of the left beam, where does the crate end?',
      options: AGAINST_OUTLINE,
      answer: [0, 2, 0],
      witness: 'A fork in the left beam\'s front end slot, then one click of the beam (three actions): the orange crate goes one stop, 0.14 m, right, the fork\'s other tine hanging past the table\'s front edge. In v0 and v2 its outline is two stops out, so it stops short; in v1 its outline is where it started, so it goes past.',
      check: {
        witness: [...forkIn({ beam: 'left beam', slot: 0.6 }), { click: 'left beam', times: 1 }],
        read: ({ sim, motion }) => againstOutline({ sim, motion, crate: 'front crate' }),
      },
    },
    {
      id: 'right-beam-reach',
      kind: 'hidden',
      text: 'With a fork on the right beam where it would push the blue crate, where does the fork stop when you click the beam as far as it goes?',
      options: [
        'Short of the blue crate\'s outline',
        'At the edge of the blue crate\'s outline',
        'Inside the blue crate\'s outline',
        'Beyond the blue crate\'s outline',
      ],
      answer: [0, 1, 0],
      witness: 'A fork turned round and set in the right beam\'s back slot, then the beam clicked to the end of its travel, three stops (three actions as witnessCost counts them; five as the room counts a player\'s, with the two quarter turns that face the fork to the crates): its tine in the blue channel stops 0.3 m right of where the blue crate started. That is the right edge of the blue outline in v1, so the beam can push the blue crate back onto it; 0.3 m short of it in v0, where the outline is where the crate starts, and 0.15 m short in v2, so there a blue crate pushed past its outline never comes back onto it. The front slot\'s tine stops at the same place, the orange outline\'s edge in v0 and v2.',
      check: {
        witness: [...forkIn({ beam: 'right beam', slot: -0.6 }), { click: 'right beam', times: 3 }],
        read: ({ sim }) => {
          const fork = sim.seated('right beam slot -0.6');
          if (!fork) return -1;
          // The fork faces left, so its tines' tips are its leftmost point; the outline's edges lie half a crate either
          // side of its middle.
          const tip = sim.bounds(fork).min[0];
          const outline = outlineOf({ sim, crate: 'back crate' });
          const crate = sim.bounds('back crate'), half = (crate.max[0] - crate.min[0]) / 2;
          const nearEdge = outline.at[0] + half, farEdge = outline.at[0] - half;
          if (tip > nearEdge + 0.05) return 0;
          if (tip >= nearEdge - 0.05) return 1;
          return tip > farEdge ? 2 : 3;
        },
      },
    },
  ],
});
