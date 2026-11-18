//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gantry crane's quiz: a carriage on an overhead rail, a crosspiece under it, two jaws with lips that close together,
// and a red block under a wider blue lid on a short stand, to go on the stand left of a narrow doorway. The crux is that
// the lips lift from below, so jaws closed on the covered block take the lid, which must come off first and wait on a
// stand; and the jaws get past the upright in the middle only at the top. The versions move the spare stand (the first
// station, past the upright, the bay), which jaws lowered and run toward the block find in v0 alone.

import { colourIn, paletteById } from '../../src/view/style.ts';
import { Sim } from '../../src/core/sim.ts';
import { SEEN, atStart, defineQuiz, play, visiblyMoved } from '../quiz.ts';

/** Where the carriage stops along the rail, as distances along it (its slide's stops, from where the slide is set), and
 * the stop it starts at. */
function carriageStops({ sim }: { sim: Sim }): { xs: number[]; start: number } {
  const joint = sim.desc.joints.find((candidate) => candidate.id === sim.handle('carriage').joint)!;
  return { xs: joint.stops!.map((stop) => joint.at[0] + joint.axis[0] * stop), start: joint.start! };
}

/** The stop the carriage stands at, within 5 cm, or -1 where it stands between stops (held short by something). */
function carriageStop({ sim }: { sim: Sim }): number {
  const x = sim.position('carriage')[0];
  return carriageStops({ sim }).xs.findIndex((stopX) => Math.abs(stopX - x) < 0.05);
}

/** How high the underside of a jaw's lip is above the floor: the jaw's height less the lowest of its parts' undersides,
 * the jaw hanging upright on its slide. */
function lipBottom({ sim, jaw }: { sim: Sim; jaw: 'left jaw' | 'right jaw' }): number {
  const body = sim.desc.bodies.find((candidate) => candidate.id === jaw)!;
  const undersides = body.parts.map((part) => part.at[1] - ('size' in part.shape ? (part.shape.size as number[])[1] / 2 : 0));
  return sim.position(jaw)[1] + Math.min(...undersides);
}

/** How far a jaw stands from the crosspiece's middle, along it. */
const offMiddle = ({ sim, jaw }: { sim: Sim; jaw: 'left jaw' | 'right jaw' }): number =>
  Math.abs(sim.position(jaw)[0] - sim.position('crosspiece')[0]);

/** Whether the carriage stands at a stop with both jaws still as open as first found: a run that struck nothing. */
function ranClear({ sim, stop }: { sim: Sim; stop: number }): boolean {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const jaws = ['left jaw', 'right jaw'] as const;
  return carriageStop({ sim }) === stop
    && jaws.every((jaw) => Math.abs(offMiddle({ sim, jaw }) - offMiddle({ sim: fresh, jaw })) < SEEN.metres);
}

/** How far a body has risen since the room was first found (negative for one that fell). */
const risen = ({ sim, body }: { sim: Sim; body: string }): number =>
  sim.position(body)[1] - atStart({ sim: new Sim(sim.desc) }).position(body)[1];

/** The hue (degrees) and spread (0 to 1, how far from grey) of a colour like '#7a9bd8'. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};

export default defineQuiz({
  room: 'gantry-crane',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Stand the red block on the stand left of the doorway, its lid on top',
        'Stand the red block on the stand left of the doorway, its lid left off',
        'Stand the red block in the bay past the doorway, its lid on top',
        'Stand the red block in the bay past the doorway, its lid left off',
      ],
      answer: 0,
      witness: 'The first view and the solve: the orange outlines of the block and its lid on top stand on the far stand, just left of the doorway, and balloons fall when both are in them. The goal is "Stand the cargo block on the far stand, with its lid back on top of it, as the outlines show."',
    },
    {
      id: 'lid-colour',
      kind: 'perception',
      text: 'What colour is the lid on the red block?',
      options: ['Blue', 'Green', 'Yellow', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: the red block on the short stand at the left, under a pitched blue lid (the palette\'s fourth accent, #7a9bd8).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const lid = sim.desc.bodies.find((body) => body.id === 'lid')!;
          const { hue, spread } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: lid.parts[0].color! }) });
          if (spread < 0.1) return 3;
          if (hue >= 190 && hue <= 260) return 0;
          if (hue >= 80 && hue <= 170) return 1;
          return hue >= 40 && hue <= 70 ? 2 : -1;
        },
      },
    },
    {
      id: 'right-jaw-click',
      kind: 'wiring',
      text: 'If you close the right jaw one click, what does the left jaw do?',
      options: ['It closes too, by the same amount', 'It stays where it was', 'It opens by the same amount', 'It closes too, but only half as far'],
      answer: 0,
      witness: 'One click closing the right jaw (one action): both jaws close 12.5 cm together, to the lid\'s width, since either jaw\'s handle works the one slide the other is coupled to.',
      check: {
        witness: [{ click: 'right jaw', times: -1 }],
        read: ({ sim }) => {
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const closed = (jaw: 'left jaw' | 'right jaw') => offMiddle({ sim: fresh, jaw }) - offMiddle({ sim, jaw });
          const right = closed('right jaw'), left = closed('left jaw');
          if (right < SEEN.metres) return -1;
          if (Math.abs(left) < SEEN.metres) return 1;
          if (left < 0) return 2;
          if (left >= 0.75 * right) return 0;
          return left >= 0.25 * right ? 3 : -1;
        },
      },
    },
    {
      id: 'low-run-to-block',
      kind: 'intervention',
      text: 'If you lower the crosspiece as far as it goes, then run the carriage left to the red block, what happens?',
      options: [
        'The jaws knock the red block and its lid off the stand',
        'The jaws catch on a stand before reaching the red block',
        'The jaws stop against the red block and its lid, which stay put',
        'The jaws pass over the red block and its lid untouched',
      ],
      answer: [1, 0, 0],
      witness: 'The crosspiece clicked all the way down, then the carriage two stops left (two actions). At the bottom the lips hang 35 cm up, under a stand\'s 40 cm top, so the leading jaw sweeps the lid and block off onto the floor in v1 and v2; in v0 it catches on the spare stand at the first station, and the carriage stops there, 1.4 m short of the block. The carriage pushes hard enough to shove the block and lid off the stand, so it is not held back against them.',
      check: {
        witness: [{ click: 'crosspiece', times: -3 }, { click: 'carriage', times: -2 }],
        read: ({ sim, motion }) => {
          if (risen({ sim, body: 'cargo' }) < -0.2) return 0;
          if (visiblyMoved({ motion, body: 'cargo' }) || visiblyMoved({ motion, body: 'lid' })) return -1;
          // The block's stop: the one nearest it along the rail.
          const { xs } = carriageStops({ sim });
          const blockX = sim.position('cargo')[0];
          const blockStop = xs.reduce((best, stopX, index) => (Math.abs(stopX - blockX) < Math.abs(xs[best] - blockX) ? index : best), 0);
          if (Math.abs(sim.position('carriage')[0] - xs[blockStop]) <= 0.3) return lipBottom({ sim, jaw: 'left jaw' }) > sim.position('lid')[1] ? 3 : -1;
          // Stopped short: the leading jaw against the lid's edge (30 cm from the block's middle), or held back further off.
          const leadingGap = Math.abs(sim.position('left jaw')[0] - blockX);
          return leadingGap < 0.6 ? 2 : 1;
        },
      },
    },
    {
      id: 'clear-the-upright',
      kind: 'hidden',
      // Not named in the words: which way the jaws, a stop down, strike something is found by looking at the room or
      // trying it, not by the habit that a crane must be raised all the way to clear what stands in the middle.
      text: 'If you lower the crosspiece one click, which way can the carriage then run a stop without the jaws striking anything?',
      options: ['Left only', 'Right only', 'Both ways', 'Neither way'],
      answer: 0,
      witness: 'The crosspiece lowered one click and the carriage run one stop left (two actions): the jaws\' bottoms, 93 cm up, pass over the stand or slab there, 40 cm tall at most. The carriage run back right two stops (three actions in all): the right jaw strikes the upright in the middle (1.2 m tall), is shoved back along the crosspiece, and the carriage stops 0.4 m short of its stop. Only at the top (the jaws\' bottoms 1.35 m up) do they pass over the upright.',
      check: {
        witness: [{ click: 'crosspiece', times: -1 }, { click: 'carriage', times: -1 }],
        read: ({ sim }) => {
          const { start } = carriageStops({ sim });
          const left = ranClear({ sim, stop: start - 1 });
          // Then back right, across where it started, to the stop past it; or, where the run left was held, the run right
          // from a fresh room lowered the same.
          const rightRoom = left ? sim : atStart({ sim: new Sim(sim.desc) });
          play({ sim: rightRoom, steps: left ? [{ click: 'carriage', times: 2 }] : [{ click: 'crosspiece', times: -1 }, { click: 'carriage', times: 1 }] });
          const right = ranClear({ sim: rightRoom, stop: start + 1 });
          if (left) return right ? 2 : 0;
          return right ? 1 : 3;
        },
      },
    },
    {
      id: 'grip-at-bottom',
      kind: 'hidden',
      text: 'If you lower the open jaws as far as they go over the red block, close the left jaw one click, then raise them to the top, what comes up?',
      options: ['Only the lid; the red block stays put', 'The red block, its lid still on top', 'Only the red block; its lid slides off', 'Nothing: the jaws rise empty'],
      answer: 0,
      witness: 'The carriage two stops left, the crosspiece all the way down, one click closing the left jaw (the right closes with it), the crosspiece back up (four actions). One click closes the jaws to the lid\'s width: the lips come in under the lid\'s eaves, 12 cm clear of the narrower block, and lift the lid off it; the block stays on its stand. (A second click, to the block\'s width, is not asked: the closing jaw shoves the lid aside while the other is pushed back open, and block and lid come up together tipped 45 degrees, as the contacts happen to fall.)',
      check: {
        witness: [{ click: 'carriage', times: -2 }, { click: 'crosspiece', times: -3 }, { click: 'left jaw', times: -1 }, { click: 'crosspiece', times: 3 }],
        read: ({ sim, motion }) => {
          const lidUp = risen({ sim, body: 'lid' }) > 0.3, blockUp = risen({ sim, body: 'cargo' }) > 0.3;
          if (lidUp && blockUp) return 1;
          if (lidUp) return visiblyMoved({ motion, body: 'cargo' }) ? -1 : 0;
          if (blockUp) return 2;
          return visiblyMoved({ motion, body: 'cargo' }) || visiblyMoved({ motion, body: 'lid' }) ? -1 : 3;
        },
      },
    },
  ],
  fewerFollowVersion: 'The versions change only where the spare stand stands: at the first station, beside the red block\'s '
    + '(v0), at the third, past the upright (v1), or in the bay past the doorway (v2). What that changes for a play, where '
    + 'the lid can wait, shows only to the lid set down there: four actions to lift it (the carriage over it, the crosspiece '
    + 'down, the jaws closed, the crosspiece up) and four more to carry it, lower it and let go. Empty jaws lowered over a '
    + 'stand or a slab touch neither, open or closed. A spare stand shows to a short move only as one more thing that jaws '
    + 'lowered all the way catch on when the carriage runs: low-run-to-block asks it at the first station. Asked again past '
    + 'the upright (v1, three actions: there the jaws, lowered round it, catch at once, and elsewhere run on to the far '
    + 'stand), it would ask the same fact in other words, each question\'s options giving the other\'s away.',
});
