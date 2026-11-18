//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Carriage and portcullises' quiz: the left portcullis up on a lever, the right one down, and on a bench between them a
// coil spring holding a grey plate on its stop; a yellow peg in the plate's left hole joins it to the left one's cable.
// The crux is that the spring lifts the right portcullis only with what it took from the left one's fall, let down
// through it, the stretch held by the plate's lever while the peg moves to a right hole. The versions change only how
// high the right portcullis's outline stands, which the goal question follows, and so which hole floats it there.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, bin, defineQuiz, play, turned, visiblyMoved } from '../quiz.ts';

/** The peg (the room's pin) taken from its block and set in the plate's left hole, over the left slot: two actions. */
const PEG_LEFT: SolutionStep[] = [{ take: 'pin' }, { put: 'pin', on: 'carriage', offset: [-0.165, 0] }];
/** The lever on the left portcullis's frame (its pawl) lifted, a left click: one action. */
const LEFT_LEVER: SolutionStep = { click: 'left pawl', times: 1 };
/** The solution's start: the peg in the left hole and the left lever, three actions. */
const PEGGED_FALL: SolutionStep[] = [...PEG_LEFT, LEFT_LEVER];

/** How far the plate (the room's carriage) stands back from its stop, towards the wall, in metres: its slide's travel. */
const plateBack = ({ sim }: { sim: Sim }): number =>
  sim.jointPosition(sim.desc.joints.find((joint) => joint.b === 'carriage' && joint.kind === 'slide')!.id);

/**
 * How the left portcullis comes down over a click of its lever after `before`, on a fresh room watched step by step for
 * 6 s, as a play's frames follow it (a witness played through to rest keeps only where it ends): the deepest it went and
 * where it ended, both in metres below where it started.
 */
function leftFall({ desc, before }: { desc: RoomDesc; before: SolutionStep[] }): { deepest: number; final: number } {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: before });
  const startHeight = sim.position('left portcullis')[1];
  if (!sim.click(sim.handle('left pawl').id, 1, 1).ok) throw new Error('the left pawl refused its click');
  const clickedAt = sim.time;
  let deepest = 0;
  while (sim.time - clickedAt < 6) {
    sim.step();
    deepest = Math.max(deepest, startHeight - sim.position('left portcullis')[1]);
  }
  return { deepest, final: startHeight - sim.position('left portcullis')[1] };
}

/** The hue (degrees) of a colour like '#d07fa8'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

/** The five holes in a row over the right slot, from the front (the player's end) to the back: each one's place along
 * the bench (z) now, from where the plate stands and where the room put the hole on it. */
const rightHolesAlong = ({ sim }: { sim: Sim }): number[] => {
  const plateBuiltAt = sim.desc.bodies.find((body) => body.id === 'carriage')!.at[2];
  return [1, 2, 3, 4, 5].map((number) => {
    const seat = sim.desc.seats.find((candidate) => candidate.id === `right hole ${number}`)!;
    return sim.position('carriage')[2] + (seat.at[2] - plateBuiltAt);
  });
};

export default defineQuiz({
  room: 'store-the-fall',
  fewerFollowVersion: 'The versions change only how high the right portcullis\'s outline stands (35, 15 or 55 cm up its '
    + 'frame), which the first view shows and the goal question asks after (its answer follows the version), and so which '
    + 'of the five holes in a row floats it there. That shows only once the right portcullis rises: the peg in the left '
    + 'hole, the left lever, the plate\'s lever dropped, the peg moved to a right hole and the plate\'s lever lifted, seven '
    + 'actions. Every move of four actions or fewer does the same in all three (the right portcullis never leaves its '
    + 'sill), as checked in each version.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // How high the right one's outline stands, as a share of the portcullis's own height, so that the answer follows
      // the version and no option names the outline (the one option with an outline would read as the goal).
      // Every share is in fifths, so the five holes another question names point to none (with only two in fifths,
      // those two would read as the goal's).
      // The left clause of the goal is left out of every option: the right portcullis can rise only on the stretch the
      // left one's fall put in the spring, and nothing lifts the left one again, so it is on its sill whenever the right
      // one is up; said in every option, it would tell pegged-fall's answer.
      options: [
        'Raise the right portcullis by a fifth of its height',
        'Raise the right portcullis by two fifths of its height',
        'Raise the right portcullis by three fifths of its height',
        'Raise the right portcullis by four fifths of its height',
      ],
      answer: [1, 0, 2],
      witness: 'The first view: a green outline of the right portcullis stands partway up its frame, its foot 35 cm over the sill in v0 (two fifths of the 85 cm portcullis), 15 cm in v1 (a fifth) and 55 cm in v2 (nearest three fifths), below the stops at the frame\'s top (62 cm); a second outline lies on the left portcullis\'s sill. The solve (the peg in the left hole, the left lever, the plate\'s lever, the peg into the version\'s hole, the plate\'s lever lifted) ends with the right one floating in its outline, the left one on its sill. The goal is "Leave the left portcullis on its sill and raise the right portcullis into its outline."',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The outline's rise over the portcullis as first found, as a share of the portcullis's height (its lifting eye
          // and all, 91 cm, so one to four fifths of its 85 cm grille are 0.19, 0.37, 0.56 and 0.75 of it); the edges lie
          // midway.
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'right portcullis');
          if (!outline) return -1;
          const { min, max } = sim.bounds('right portcullis');
          const share = (outline.at[1] - sim.position('right portcullis')[1]) / (max[1] - min[1]);
          return bin({ value: share, edges: [0.28, 0.47, 0.65] });
        },
      },
    },
    {
      id: 'right-colour',
      kind: 'perception',
      text: 'What colour is the portcullis on the right?',
      options: ['Pink', 'Blue', 'Green', 'Orange'],
      answer: 0,
      witness: 'The first view, in every version: the right portcullis, down on its sill, is pink (the left one is blue, the levers orange, the outlines green).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const part = sim.desc.bodies.find((body) => body.id === 'right portcullis')!.parts[0];
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: part.color! }) });
          if (hue >= 290 && hue <= 350) return 0;
          if (hue >= 180 && hue <= 250) return 1;
          if (hue >= 90 && hue <= 160) return 2;
          return hue >= 10 && hue <= 45 ? 3 : -1;
        },
      },
    },
    {
      id: 'plate-lever',
      kind: 'wiring',
      text: 'What does a click on the lever on the grey plate\'s right side do?',
      // Crossed, so that the lever's not staying down is not the one odd option.
      options: [
        'It drops and stays down; the plate stays put',
        'It drops and stays down; the plate slides back',
        'It is held back and stays up; the plate stays put',
        'It is held back and stays up; the plate slides back',
      ],
      answer: 2,
      witness: 'Click the plate\'s lever (its pawl) as first found (one action): it dips a few degrees onto the smooth rail ahead of the rack\'s teeth, which lie only at the back, and lifts again, the screen saying "Something is holding it back"; nothing else moves. It bites only with the plate drawn back 79 cm or more.',
      check: {
        witness: [{ click: 'carriage pawl', times: 1 }],
        read: ({ sim, motion }) => {
          // Raised as first found (about 19 degrees up), down in the rack at 0.
          const raisedAt = turned({ sim: atStart({ sim: new Sim(sim.desc) }), body: 'carriage pawl', axis: [0, 0, 1] });
          const now = turned({ sim, body: 'carriage pawl', axis: [0, 0, 1] });
          const slid = visiblyMoved({ motion, body: 'carriage' });
          if (Math.abs(now - raisedAt) < SEEN.degrees) return slid ? 3 : 2;
          if (raisedAt - now < 2 * SEEN.degrees) return -1;
          return slid ? 1 : 0;
        },
      },
    },
    {
      id: 'pegged-fall',
      kind: 'hidden',
      text: 'If you set the yellow peg in the grey plate\'s left hole and click the left portcullis\'s lever, how far down does that portcullis go?',
      options: [
        'All the way down to its sill',
        'Partway down, then it stops and hangs',
        'Not at all: it stays up',
        'Partway down, then back up again',
      ],
      answer: 0,
      witness: 'The peg taken and set in the left hole, then the left lever (three actions), the solution\'s start: the peg joins the plate to the left cable\'s end, and the portcullis sinks over two to three seconds all the way to its sill, 86 cm, drawing the plate 82 cm back and stretching the spring from 240 N to about 487 N, still short of the portcullis\'s 540 N.',
      check: {
        witness: PEGGED_FALL,
        read: ({ sim, motion }) => {
          // The peg in the left hole, and the plate drawn back on it if the portcullis came down.
          if (sim.seated('left hole') !== 'pin') return -1;
          const { deepest, final } = leftFall({ desc: sim.desc, before: PEG_LEFT });
          if (deepest < SEEN.metres) return 2;
          if (!visiblyMoved({ motion, body: 'carriage' })) return -1;
          if (deepest - final >= 0.05) return 3;
          // Built 87 cm over its sill: within 7 cm of it is on it.
          return final >= 0.8 ? 0 : 1;
        },
      },
    },
    {
      id: 'holes-over-block',
      kind: 'intervention',
      text: 'If you set the yellow peg in the grey plate\'s left hole and click the left portcullis\'s lever, which right holes end up over the block in the right slot?',
      options: ['All five of them', 'Only those nearest the wall', 'Only those nearest you', 'None of them'],
      answer: 0,
      witness: 'The peg in the left hole, then the left lever (three actions): the falling portcullis draws the plate 82 cm back towards the wall, and its five holes in a row, which as first found lie ahead of the long pink block in the right slot, all stand over that block\'s long open eye, its front just showing ahead of the plate.',
      check: {
        witness: PEGGED_FALL,
        read: ({ sim }) => {
          // The long block (the right shuttle) along the bench, less a margin at each end.
          const { min, max } = sim.bounds('right shuttle');
          const over = rightHolesAlong({ sim }).map((along) => along > min[2] + 0.02 && along < max[2] - 0.02);
          const count = over.filter(Boolean).length;
          if (count === 5) return 0;
          if (count === 0) return 3;
          // The wall is at the back (less z): holes 4 and 5 are nearest it, 1 and 2 nearest the player.
          if (over[4] && !over[0]) return 1;
          return over[0] && !over[4] ? 2 : -1;
        },
      },
    },
    {
      id: 'spring-pulls',
      kind: 'hidden',
      text: 'Which way does the coil spring on the bench pull the grey plate?',
      options: ['Towards you, away from the wall', 'Towards the wall, away from you', 'Neither way: it lies slack'],
      answer: 0,
      witness: 'The peg in the left hole, the left lever, then the peg lifted out again (four actions): the left portcullis draws the plate 82 cm back against the spring, and with the peg out the spring snaps the plate forward to its stop at the front in half a second, the left portcullis left on its sill. It pulls so from the start, with 240 N, holding the plate on that stop.',
      check: {
        witness: [...PEGGED_FALL, { take: 'pin' }],
        read: ({ sim }) => {
          // Drawn back by the falling portcullis first (as a fresh room shows), then wherever the spring took it.
          const drawn = atStart({ sim: new Sim(sim.desc) });
          play({ sim: drawn, steps: PEGGED_FALL });
          const drawnBack = plateBack({ sim: drawn });
          if (drawnBack < 0.5) return -1;
          const now = plateBack({ sim });
          if (now < 0.05) return 0;
          if (now > drawnBack + 0.04) return 1;
          return Math.abs(now - drawnBack) < 0.03 ? 2 : -1;
        },
      },
    },
  ],
});
