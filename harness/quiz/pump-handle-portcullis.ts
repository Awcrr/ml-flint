//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pump-handle portcullis's quiz: a gear board beside a portcullis on its sill, a lever on a big gear that rocks through
// three stops, two idlers on one side of it, four bare pins round the gear that turns the chain's drum, an orange gear
// on a shelf to set on a pin, and a pawl by the drum. The crux is that a full lift winds in only a quarter of the climb
// and the return stroke lets it out, so the drive must be swapped between pins at each end of the stroke, the pawl in.
// The versions change the idlers' side and the lever's, so what the lever turns and what each pin does follow them.

import { solutionOf } from '../../src/core/builder.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/pump-handle-portcullis.ts';
import { SEEN, bin, defineQuiz, play, turned, visiblyMoved, type Motion } from '../quiz.ts';

/** A full lift of the lever: the three stops from the bottom of its swing, where it starts, in one Shift-click. */
const LIFT: SolutionStep = { click: 'pump handle', times: 3 };

/** The orange gear taken from its shelf and set on a pin (`lower right`, `upper left`...), standing to face the board. */
const setOn = ({ sim, pin }: { sim: Sim; pin: string }): SolutionStep[] => {
  const seat = sim.desc.seats.find((candidate) => candidate.id === `${pin} axle`)!;
  return [{ take: 'loose gear' }, { put: 'loose gear', at: seat.at, rot: [0, 0, 0] }];
};

/** The move the room's own solution starts with: the orange gear set on the pin where a lift of the lever winds the
 * drum (two actions). */
const setWhereItLifts = ({ sim }: { sim: Sim }): SolutionStep[] => solutionOf(room, sim.desc.variant).slice(0, 2);

/** How far the portcullis has risen from where the room builds it, on its sill, in metres. */
const risen = ({ sim }: { sim: Sim }): number =>
  sim.position('portcullis')[1] - sim.desc.bodies.find((body) => body.id === 'portcullis')!.at[1];

/** How much of the dark doorway behind the portcullis (a dark panel on the works, from the floor up) stands clear
 * under the portcullis's foot when it sits in its outline, as a share of the doorway's height. */
const doorwayClearInOutline = ({ sim }: { sim: Sim }): number => {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === 'portcullis')!;
  const footBelowMiddle = sim.position('portcullis')[1] - sim.bounds('portcullis').min[1];
  const works = sim.desc.bodies.find((body) => body.id === 'works')!;
  const doorway = works.parts.find((candidate) => candidate.shape.kind === 'box' && candidate.color === '#33404a');
  if (!doorway || doorway.shape.kind !== 'box') return -1;
  const doorwayFoot = works.at[1] + doorway.at[1] - doorway.shape.size[1] / 2;
  return (outline.at[1] - footBelowMiddle - doorwayFoot) / doorway.shape.size[1];
};

/** How far the orange gear has turned on its pin, in degrees either way: from the turn the pin's seat sets it at. */
const orangeTurn = ({ sim, pin }: { sim: Sim; pin: string }): number => {
  const seat = sim.desc.seats.find((candidate) => candidate.id === `${pin} axle`)!;
  const turn = turned({ sim, body: 'loose gear', axis: [0, 0, 1] }) - seat.rot[2];
  return Math.abs(((turn % 360) + 540) % 360 - 180);
};

// What a lift of the lever does with the orange gear on a pin. Asked of two pins in the same words, so that neither
// question marks its pin as the one that lifts.
const ON_PIN = [
  'The orange gear turns, and the portcullis rises',
  'The orange gear turns, but the portcullis stays down',
  'The orange gear stays still, and so does the portcullis',
  'The lever will not lift, and nothing turns',
];
/** Which of ON_PIN's options a lift left: whether the lever went up (it swings 83 degrees), the orange gear turned on
 * its pin (144 degrees on a pin an idler drives, none on one it does not), and the portcullis rose (25 cm, or not at
 * all). */
const onPinOption = ({ sim, motion, pin }: { sim: Sim; motion: Motion; pin: string }): number => {
  if (sim.seated(`${pin} axle`) !== 'loose gear') return -1;
  if (motion.get('pump handle')!.degrees < 40) return 3;
  const gearTurned = orangeTurn({ sim, pin }) >= 30, rose = risen({ sim }) >= SEEN.metres;
  if (gearTurned) return rose ? 0 : 1;
  return rose ? -1 : 2;
};

export default defineQuiz({
  room: 'pump-handle-portcullis',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four heights of one form, so that a portcullis's usual goal, the doorway fully open, picks out a wrong one: the
      // outline at the top of the frame leaves the portcullis's lowest crossbar hanging in the top of the doorway.
      options: [
        'Raise the portcullis until the dark doorway is mostly open',
        'Raise the portcullis until the dark doorway is fully open',
        'Raise the portcullis until the dark doorway is half open',
        'Raise the portcullis until the dark doorway is barely open',
      ],
      answer: 0,
      witness: 'The first view shows the portcullis\'s outline at the top of its frame, its lowest crossbar plainly over the top of the dark doorway behind it, so that in the outline the doorway is mostly open (87% of its height clear under the bars, 79% under the points); the solve, four full strokes with the orange gear moved between two pins at each end and the pawl in, brings the portcullis up into it, and it can rise no higher. The goal is "Raise the portcullis into its outline at the top of its frame."',
      check: {
        witness: [],
        // Barely open under a fifth of the doorway, fully open with its foot at the doorway's top (to 4 cm).
        read: ({ sim }) => {
          const clear = doorwayClearInOutline({ sim });
          if (clear < 0) return -1;
          return [3, 2, 0, 1][bin({ value: clear, edges: [0.2, 0.7, 0.97] })];
        },
      },
    },
    {
      id: 'pulley-count',
      kind: 'perception',
      text: 'How many pulley wheels does the portcullis\'s chain run over?',
      options: ['One', 'Two', 'Three', 'Four'],
      answer: 2,
      witness: 'The first view, in every version: the chain runs from the dark drum on the board down round a pulley at the board\'s right edge, up to two pulleys over the frame, and down to the portcullis\'s head.',
      check: { witness: [], read: ({ sim }) => sim.desc.bodies.filter((body) => body.id.startsWith('sheave')).length - 1 },
    },
    {
      id: 'lever-turns',
      kind: 'wiring',
      text: 'If you lift the lever on the big blue gear, which other gears turn?',
      options: [
        'The two smaller gears to its right',
        'The two smaller gears to its left',
        'The gear at the bottom, behind the dark wheel',
        'None: the big gear turns alone',
      ],
      answer: [0, 1, 1],
      witness: 'A full lift of the lever (one action): the big gear turns the idler beside it and the idler the small idler below, on the right in v0 and on the left in v1 and v2; the drum gear at the bottom, which only the orange gear set on a pin meshes, stays still.',
      check: {
        witness: [LIFT],
        read: ({ sim, motion }) => {
          const idlers = visiblyMoved({ motion, body: 'idler' }) && visiblyMoved({ motion, body: 'small idler' });
          const bottom = visiblyMoved({ motion, body: 'drum gear' });
          if (idlers && bottom) return -1;
          if (bottom) return 2;
          if (!idlers) return 3;
          // As the player first faces the board, its right is the room's +x.
          return sim.position('idler')[0] > sim.position('pump handle')[0] ? 0 : 1;
        },
      },
    },
    {
      id: 'lower-right-pin',
      kind: 'intervention',
      text: 'With the orange gear set on the lower right of the four steel pins, what does a full lift of the lever do?',
      options: ON_PIN,
      answer: [0, 2, 2],
      witness: 'The orange gear set from its shelf onto the lower right pin, then the lever lifted full (three actions). In v0 the small idler beside that pin turns it, and it the drum gear the winding way: the portcullis rises a quarter of its climb. In v1 and v2 the idlers stand on the left, so on that pin it meshes the drum gear alone, and nothing it touches is driven.',
      check: {
        witness: ({ sim }) => [...setOn({ sim, pin: 'lower right' }), LIFT],
        read: ({ sim, motion }) => onPinOption({ sim, motion, pin: 'lower right' }),
      },
    },
    {
      id: 'lower-left-pin',
      kind: 'intervention',
      text: 'With the orange gear set on the lower left of the four steel pins, what does a full lift of the lever do?',
      options: ON_PIN,
      answer: [2, 0, 1],
      witness: 'The orange gear set from its shelf onto the lower left pin, then the lever lifted full (three actions). In v0 the idlers stand on the right and nothing turns it. In v1 the small idler turns it, and it the drum gear the winding way: the portcullis rises. In v2, the lever on the right, the lift turns it and the drum gear the other way, the pin on the drum gear\'s arm swings back off the drum\'s dog, and the portcullis stays on its sill.',
      check: {
        witness: ({ sim }) => [...setOn({ sim, pin: 'lower left' }), LIFT],
        read: ({ sim, motion }) => onPinOption({ sim, motion, pin: 'lower left' }),
      },
    },
    {
      id: 'one-lift',
      kind: 'intervention',
      text: 'How far up its frame can one full lift of the lever raise the portcullis?',
      // Four parts of the climb, none the whole of it nor a mere nudge, so that a pump handle's several strokes fit
      // every option and pick out none.
      options: [
        'About a tenth of the way to the top',
        'About a quarter of the way to the top',
        'About half of the way to the top',
        'About three quarters of the way to the top',
      ],
      answer: 1,
      witness: 'The orange gear set on the pin the room\'s solution starts with, where a lift winds the drum (the lower right in v0, the lower left in v1, the upper left in v2), then the lever lifted full (three actions): the portcullis rises 25 cm of its metre\'s climb and stops.',
      check: {
        witness: ({ sim }) => [...setWhereItLifts({ sim }), LIFT],
        // Of a metre's climb: a tenth to 17 cm, a quarter to 37, a half to 62, three quarters to 90; no rise, or all of
        // it, is none of them.
        read: ({ sim }) => {
          const rise = risen({ sim });
          if (rise < SEEN.metres || rise >= 0.9) return -1;
          return bin({ value: rise, edges: [0.17, 0.37, 0.62] });
        },
      },
    },
    {
      id: 'what-holds-it',
      kind: 'hidden',
      text: 'Once the lever has raised the portcullis, what holds it up?',
      options: [
        'The gears, held by the lever at its stop',
        'A catch by the drum that drops in by itself',
        'A hidden weight on the chain that balances it',
        'Friction in the drum, which holds it where it stops',
      ],
      answer: 0,
      witness: 'The orange gear set where a lift winds the drum, the lever lifted full, then the orange gear taken off its pin (four actions): the portcullis, up a quarter of its climb while the gear was on, runs back down to its sill as the gear comes off, since the pawl starts up and only the gears, back to the lever on its stop, held it.',
      check: {
        witness: ({ sim }) => [...setWhereItLifts({ sim }), LIFT],
        read: ({ sim }) => {
          const raised = risen({ sim });
          if (raised < 0.1) return -1;
          const pawlBefore = turned({ sim, body: 'pawl', axis: [0, 0, 1] });
          play({ sim, steps: [{ take: 'loose gear' }] });
          // Back on its sill with the gear off: only the gears held it.
          if (risen({ sim }) < SEEN.metres) return 0;
          // Still up, the pawl dropped in on its own: the catch. Still up with the pawl where it was, a weight or
          // friction, which no frame tells apart; partway down, none of them.
          if (risen({ sim }) < raised - SEEN.metres) return -1;
          return Math.abs(turned({ sim, body: 'pawl', axis: [0, 0, 1] }) - pawlBefore) >= SEEN.degrees ? 1 : -1;
        },
      },
    },
  ],
});
