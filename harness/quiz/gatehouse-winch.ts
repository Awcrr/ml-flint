//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gatehouse winch's quiz: a portcullis shuts a gateway in a low wall, a sledge with a stone stands before it on a rope
// to a capstan beyond, and one crank works all three through a pinion that a tall lever slides along to a yellow gear
// (the left chain, fast), a blue one (a worm and the right chain, slow) or a green one (the capstan). The crux is that a
// worm holds what it lifts and the yellow gear lets go: lifted fast, the portcullis drops as the lever moves on. The
// versions change which gear stands at each of the lever's stops, so which gear the crank turns follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, play, visiblyMoved, type Motion } from '../quiz.ts';

/** The three gears the pinion meets, as the room names them: yellow (the left chain), blue (the worm), green (the
 * capstan). */
const GEARS = ['yellow gear', 'blue gear', 'green gear'] as const;
type Gear = (typeof GEARS)[number];

/** How high the portcullis stands off its sill, in metres (it is built resting on it). */
const raisedBy = ({ sim }: { sim: Sim }): number => {
  const built = sim.desc.bodies.find((body) => body.id === 'portcullis')!.at[1];
  return sim.position('portcullis')[1] - built;
};

/** The lever's stop (0 at the front, where it starts, to 2 nearest the wall) at which the pinion meets a gear: the stop
 * that slides the pinion nearest the gear along the crank's shaft, as the room builds them. */
function stopOf({ sim, gear }: { sim: Sim; gear: Gear }): number {
  const slide = sim.desc.joints.find((joint) => joint.id === sim.handle('selector').joint)!;
  const pinionAt = sim.desc.bodies.find((body) => body.id === 'pinion')!.at[2];
  const gearAt = sim.desc.bodies.find((body) => body.id === gear)!.at[2];
  const off = slide.stops!.map((stop) => Math.abs(pinionAt + slide.axis[2] * stop - gearAt));
  return off.indexOf(Math.min(...off));
}

/** The lever clicked from its start to a gear's stop: no move where the pinion starts on it. */
const leverTo = ({ sim, gear }: { sim: Sim; gear: Gear }): SolutionStep[] => {
  const stop = stopOf({ sim, gear });
  return stop ? [{ click: 'selector', times: stop }] : [];
};

/** A Shift-click of the crank the way it winds (five clicks, one action): the solution's way. */
const CRANK_UP: SolutionStep = { click: 'crank', times: 5 };

// Which gear one click of the crank turns, where the lever stands: the pinion always turns with it, so only the gears
// tell the options apart (the blue gear's worm turns the wheel under it with it), and none, a pinion standing clear of
// them all, is the fourth.
const WHICH_GEAR = ['The yellow gear', 'The blue gear', 'The green gear', 'None of them'];
const whichGear = ({ motion }: { motion: Motion }): number => {
  const turned = GEARS.map((body) => visiblyMoved({ motion, body }));
  const count = turned.filter(Boolean).length;
  if (count === 0) return 3;
  return count === 1 ? turned.indexOf(true) : -1;
};

// What the portcullis does when the lever leaves the gear that cranked it up. Asked of the yellow gear and the blue in
// the same words, so that neither question marks one gear as the decoy.
const AFTER_LEVER = [
  'It drops back down to the sill',
  'It stays up where the crank left it',
  'It drops part way, then stops',
  'The lever will not move while it is up',
];
/** The portcullis cranked up five clicks on a gear, then the lever one stop on (or back, from the stop nearest the
 * wall): three actions at most. */
const liftThenLever = ({ sim, gear }: { sim: Sim; gear: Gear }): SolutionStep[] => [
  ...leverTo({ sim, gear }), CRANK_UP, { click: 'selector', times: stopOf({ sim, gear }) < 2 ? 1 : -1 },
];
/** Which of AFTER_LEVER's options the witness left: the lever refused, or the portcullis on its sill, where the crank
 * left it (within 2 cm), or between. How high the crank left it is the same lift played on a fresh room. */
const afterLever = ({ sim, refused, gear }: { sim: Sim; refused: number[]; gear: Gear }): number => {
  const steps = liftThenLever({ sim, gear });
  if (refused.includes(steps.length - 1)) return 3;
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps: steps.slice(0, -1) });
  const lifted = raisedBy({ sim: fresh }), now = raisedBy({ sim });
  // The crank must have lifted it plainly, or the question's premise failed.
  if (lifted < 0.05) return -1;
  if (now < 0.02) return 0;
  if (now > lifted - 0.02) return 1;
  return 2;
};

/** A Shift-click of the crank on the yellow gear, the lever slid to the blue gear's stop, and a Shift-click there: three
 * actions, four where the lever must first go to the yellow gear (v2). */
const bothLifts = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const yellow = stopOf({ sim, gear: 'yellow gear' }), blue = stopOf({ sim, gear: 'blue gear' });
  return [...leverTo({ sim, gear: 'yellow gear' }), CRANK_UP, { click: 'selector', times: blue - yellow }, CRANK_UP];
};

export default defineQuiz({
  room: 'gatehouse-winch',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do with the sledge?',
      // Every option hauls the sledge through the gateway, so that "a load is hauled through the gate to the far side"
      // picks none out (as it would pick the one through the gateway from among portcullis outlines and one in the
      // gateway); they differ in where beyond the wall its outline lies, which the first view shows through the bars.
      options: [
        'Haul it through the gateway into its outline, just past the wall',
        'Haul it through the gateway into its outline, halfway to the capstan',
        'Haul it through the gateway into its outline, right up at the capstan',
      ],
      answer: 1,
      witness: 'The first view, through the bars: the sledge\'s outline beyond the wall, its middle 1.55 m past the wall\'s and 1.35 m short of the capstan\'s: its near end some 0.9 m clear of the wall, its far end against a buffer some 0.7 m short of the capstan. The solve (the portcullis cranked up on the blue gear\'s worm, then the capstan cranked on the green gear) ends as the sledge comes into it. The goal is "Haul the sledge through the gateway into its outline."',
      // Where the outline's middle stands from the gateway's (the wall's middle, z = 0) to the capstan's: a sledge just
      // clear of the wall would stand a fifth of the way, one against the capstan four fifths; the outline is at 0.53.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((each) => each.body === 'sledge')!.at[2];
          const gate = sim.position('portcullis')[2], capstan = sim.position('capstan')[2];
          const along = (gate - outline) / (gate - capstan);
          if (along < 0.35) return 0;
          if (along > 0.4 && along < 0.65) return 1;
          return along > 0.72 ? 2 : -1;
        },
      },
    },
    {
      id: 'winch-side',
      kind: 'perception',
      text: 'Where does the winch with the crank stand, as you first face the gateway?',
      // The options do not ask which side of the wall: a crank the player works would be put on the player's side, so
      // that half of the answer would come from the words. Over the gateway is where a real gatehouse keeps its winch.
      options: [
        'To the left of the gateway',
        'To the right of the gateway',
        'Above the gateway, on its beam',
        'Beyond the gateway, by the far wall',
      ],
      answer: 0,
      witness: 'The first view, in every version: the winch\'s gears, crank and tall lever on a timber bed at the left, on the near side of the wall, the portcullis in the gateway to their right; nothing stands on the beam, and beyond the bars is only the green capstan.',
      // The player faces the room's -z, so its right is +x; the wall runs along z = 0 with the player on its +z side, and
      // the beam is some 1.8 m over the portcullis's middle.
      check: {
        witness: [],
        read: ({ sim }) => {
          const crank = sim.position('crank'), gate = sim.position('portcullis');
          if (crank[2] < gate[2] - 0.3) return 3;
          if (crank[1] > gate[1] + 1.2) return 2;
          if (crank[0] < gate[0] - 0.5) return 0;
          return crank[0] > gate[0] + 0.5 ? 1 : -1;
        },
      },
    },
    {
      id: 'crank-turns',
      kind: 'wiring',
      text: 'As the room is first found, which gear does the crank turn?',
      options: WHICH_GEAR,
      answer: [0, 0, 2],
      witness: 'One click of the crank as first found, either way (one action): the pinion stands at the lever\'s front stop, beside the yellow gear in v0 and v1, which turns, and beside the green in v2, which turns with its shaft and the capstan; the others stand still.',
      check: { witness: [{ click: 'crank', times: 1 }], read: whichGear },
    },
    {
      id: 'lever-one-stop',
      kind: 'wiring',
      text: 'If you move the tall lever one stop toward the wall, which gear does the crank then turn?',
      options: WHICH_GEAR,
      answer: [1, 2, 0],
      witness: 'The lever clicked one stop back, then the crank once (two actions): the pinion slides to the middle stop and turns the blue gear (and its worm) in v0, the green gear in v1, the yellow gear in v2.',
      check: { witness: [{ click: 'selector', times: 1 }, { click: 'crank', times: 1 }], read: whichGear },
    },
    {
      id: 'yellow-then-lever',
      kind: 'intervention',
      text: 'If you crank the portcullis up on the yellow gear, then move the tall lever, what does the portcullis do?',
      options: AFTER_LEVER,
      answer: 0,
      witness: 'The lever to the yellow gear\'s stop (v2 only: one stop back), a Shift-click of the crank the way that winds (a right click from in front of it: a left click there turns it clockwise as seen, letting the chain out), then the lever one stop on (two or three actions): the portcullis rises 75 cm on the left chain, the right chain sagging slack, and as the pinion leaves the yellow gear the drum runs back and the portcullis drops to its sill. The trap.',
      check: {
        witness: ({ sim }) => liftThenLever({ sim, gear: 'yellow gear' }),
        tolerant: true,
        read: ({ sim, refused }) => afterLever({ sim, refused, gear: 'yellow gear' }),
      },
    },
    {
      id: 'blue-then-lever',
      kind: 'hidden',
      text: 'If you crank the portcullis up on the blue gear, then move the tall lever, what does the portcullis do?',
      options: AFTER_LEVER,
      answer: 1,
      witness: 'The lever to the blue gear\'s stop (one stop back in v0, two in v1 and v2), a Shift-click of the crank, then the lever one stop on or back (three actions): the portcullis rises 9 cm on the right chain, and stays there as the pinion leaves, since the worm\'s wheel cannot turn the worm.',
      check: {
        witness: ({ sim }) => liftThenLever({ sim, gear: 'blue gear' }),
        tolerant: true,
        read: ({ sim, refused }) => afterLever({ sim, refused, gear: 'blue gear' }),
      },
    },
    {
      id: 'faster-gear',
      kind: 'hidden',
      text: 'Which gear raises the portcullis further for each click of the crank?',
      options: ['The yellow gear', 'The blue gear', 'Both raise it about the same'],
      answer: 0,
      witness: 'A Shift-click of the crank on the yellow gear, the lever to the blue gear\'s stop, and a Shift-click there (three actions; four in v2, the lever first to the yellow gear): five clicks lift the portcullis 75 cm on the yellow gear and 9 cm on the blue, where it had dropped back to the sill.',
      check: {
        witness: ({ sim }) => bothLifts({ sim }),
        read: ({ sim }) => {
          // How high the portcullis stood after the witness's first so many steps, replayed on a fresh room.
          const steps = bothLifts({ sim });
          const heightAfter = (count: number): number => {
            const fresh = atStart({ sim: new Sim(sim.desc) });
            play({ sim: fresh, steps: steps.slice(0, count) });
            return raisedBy({ sim: fresh });
          };
          // What each Shift-click raised it: the yellow one from the sill, the blue one from wherever the lever's move
          // left it (back on the sill), to where the witness ended.
          const last = steps.length - 1;
          const yellow = heightAfter(last - 1) - heightAfter(last - 2), blue = raisedBy({ sim }) - heightAfter(last);
          if (Math.max(yellow, blue) < 0.03) return -1;
          // "About the same" within half again either way; the two differ eightfold.
          if (yellow > 1.5 * blue) return 0;
          return blue > 1.5 * yellow ? 1 : 2;
        },
      },
    },
  ],
});
