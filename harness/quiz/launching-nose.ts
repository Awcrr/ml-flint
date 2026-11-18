//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Girder and piers' quiz: a steel girder on free rollers, moved out over a pit a click at a time by a blue arm that only
// pushes, with three red lattices of three lengths and a heavy wooden beam on a table, one of which is fitted to its
// right end. The crux is that the piece must reach the far pier before the girder's middle passes the near pier's edge,
// and still fit in front of the raised block behind the far roller. The versions change the pit's width and the block's
// place, so what the longest lattice and the wooden beam do follow the version; the arm is the same in all.

import { Sim } from '../../src/core/sim.ts';
import { defineQuiz, turned } from '../quiz.ts';

/** Whether the girder has tipped over the near pier's edge: it turns about the room's z axis as its front goes down,
 * 17 to 30 degrees when it lies tipped, under a degree while it rides the rollers. */
const girderTipped = ({ sim }: { sim: Sim }): boolean => Math.abs(turned({ sim, body: 'girder', axis: [0, 0, 1] })) > 10;

/** The stops of the arm's rail, in metres from its start: a click moves it one, a Shift-click five. */
const armStops = ({ sim }: { sim: Sim }): number[] => {
  const slide = sim.desc.joints.find((joint) => joint.id === sim.handle('pusher').joint);
  if (!slide?.stops) throw new Error('the arm has no stops');
  return slide.stops;
};
/** Whether the arm stands at its rail's last stop, as far as it goes toward the pit. */
const armAtEnd = ({ sim }: { sim: Sim }): boolean =>
  sim.jointPosition(sim.handle('pusher').joint) > Math.max(...armStops({ sim })) - 0.1;

/** The face of the raised block on the far pier, toward the pit: the nearest face of the pier's parts that stand up
 * over the rollers' tops. */
const blockFace = ({ sim }: { sim: Sim }): number => {
  const pier = sim.desc.bodies.find((body) => body.id === 'far pier');
  if (!pier) throw new Error('no far pier');
  const rollerTop = sim.bounds('far roller').max[1];
  const faces = pier.parts.flatMap((pierPart) => (pierPart.shape.kind === 'box' && !pierPart.visualOnly
    && pierPart.at[1] + pierPart.shape.size[1] / 2 > rollerTop + 0.1 ? [pier.at[0] + pierPart.at[0] - pierPart.shape.size[0] / 2] : []));
  if (!faces.length) throw new Error('no raised block on the far pier');
  return Math.min(...faces);
};

/** A piece from the table fitted to the girder's right end, in its seat, where the room's solution puts it. */
const fit = ({ piece }: { piece: string }) => [
  { take: piece },
  { put: piece, on: 'girder', offset: [1.15, 0] as [number, number] },
];

export default defineQuiz({
  room: 'launching-nose',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option takes the girder across the pit, so that a bridge's plain story picks none out; two end in the
      // outline, one with the girder in it and one with its piece, so that an outline's being a target picks neither
      // out, and neither adds a step ("then take its piece off" stood out as the only extra step); the other two end
      // where a girder pushed until it stops, or carried right over, would. "The outline", not "its outline", which
      // would say whose it is. (Not "resting across both piers", which the bridge story picked out, and which the
      // girder does some clicks before it reaches its outline.)
      options: [
        'Move the girder across the pit until it lies in the outline',
        'Move the girder across the pit until its piece lies in the outline',
        'Move the girder across the pit until its front meets the raised block',
        'Move the girder across the pit until it lies wholly on the far pier',
      ],
      answer: 0,
      witness: 'The solve: balloons fall as soon as the girder comes to rest in its outline, across the pit from the near pier\'s edge to the far roller (in v2 resting there on the long lattice), the lattice still fitted and reaching out past the outline\'s end; the girder\'s front stops well short of the raised block, and its tail stays on the near pier. The goal is "Push the girder across the pit until it rests in its outline on both piers."',
    },
    {
      id: 'far-rollers',
      kind: 'perception',
      text: 'How many rollers are there on the far pier, across the pit?',
      options: ['None', 'One', 'Two', 'Three'],
      answer: 1,
      witness: 'The first view, in every version: a single grey roller at the far pier\'s edge facing the pit, a raised block behind it. No other question names a roller on the far pier.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const nearEdge = sim.bounds('near pier').max[0];
          const beyond = sim.desc.bodies.filter((body) => /roller/.test(body.id) && sim.position(body.id)[0] > nearEdge).length;
          return beyond <= 3 ? beyond : -1;
        },
      },
    },
    {
      id: 'arm-click',
      kind: 'wiring',
      text: 'If you click the blue arm once toward the pit, what do the girder and the arm do?',
      // Two ways the girder could go and two the arm could, so that a click's moving a part a step, the genre's habit,
      // leaves two options, not one. arm-back offers an arm gone back by itself as well, so that its second click does
      // not say the arm stays out; and not "behind it", which would say the arm pushes on the girder's tail.
      options: [
        'The girder moves a little and stops; the arm stays out',
        'The girder moves a little and stops; the arm goes back by itself',
        'The girder moves a little and rolls on; the arm stays out',
        'The girder moves a little and rolls on; the arm goes back by itself',
      ],
      answer: 0,
      witness: 'One click of the arm toward the pit (one action): the arm runs one stop, 0.2 m along its rail, and stays there at its tail; the girder goes 0.18 m along the rollers and stops with it, the rollers\' bearings holding it.',
      check: {
        witness: [{ click: 'pusher', times: 1 }],
        read: ({ sim, motion }) => {
          if (girderTipped({ sim })) return -1;
          const girder = motion.get('girder')!.metres, arm = motion.get('pusher')!.metres;
          if (girder < 0.03) return -1;
          const stopped = girder < 0.35;
          if (arm > 0.1) return stopped ? 0 : 2;
          if (arm < 0.05) return stopped ? 1 : 3;
          return -1;
        },
      },
    },
    {
      id: 'arm-back',
      kind: 'hidden',
      text: 'If you click the blue arm once toward the pit, then once the other way, where is the girder?',
      // The girder left or drawn back, by an arm that the second click takes back or that went back by itself after the
      // first (the second click then refused at its start), so that the habit that a pusher does not pull leaves two,
      // and the second click's being asked of does not say that the arm stays out (arm-click asks that). "The other
      // way", not "back", which would say that the arm goes back.
      options: [
        'Where the first click left it; the arm goes back without it',
        'Back where it first lay; the arm draws it back with it',
        'Where the first click left it; the arm had gone back by itself',
        'Back where it first lay; the arm had drawn it back by itself',
      ],
      answer: 0,
      witness: 'Two clicks of the arm, out and back (two actions): the arm goes out a stop, pushing the girder 0.18 m, and stays there; then back to its start alone, since it only pushes on the girder\'s tail; the girder stays where it was pushed.',
      check: {
        witness: [{ click: 'pusher', times: 1 }, { click: 'pusher', times: -1 }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (girderTipped({ sim }) || refused.includes(0)) return -1;
          const girder = motion.get('girder')!.metres, arm = motion.get('pusher')!.metres;
          if (arm > 0.05) return -1; // the arm still out: no option says so
          const left = girder >= 0.08 && girder < 0.3, drawnBack = girder < 0.08;
          if (!left && !drawnBack) return -1;
          // The second click refused, the arm at its start already: it went back by itself after the first.
          if (refused.includes(1)) return left ? 2 : 3;
          return left ? 0 : 1;
        },
      },
    },
    {
      id: 'longest-lattice',
      kind: 'intervention',
      text: 'If you fit the red lattice at the back of the table to the girder\'s right end, then click the blue arm toward the pit as far as it goes, what happens?',
      // Named by its place on the table, as the first view shows it, not as "the longest", which said it was long
      // enough to reach the raised block. Two options in which the raised block stops the lattice, at two places plain
      // apart, so that the block's being there for a long piece leaves two.
      options: [
        'It goes all the way, the lattice\'s tip short of the raised block',
        'It stops most of the way, the lattice\'s tip at the raised block',
        'It stops soon after it starts, the lattice\'s tip at the raised block',
        'It tips over, the lattice\'s tip dropping into the pit',
      ],
      answer: [1, 2, 0],
      witness: 'Fit the 2 m lattice, the one at the back of the table, in the seat (two actions; "the longest must reach" is a likely first try), then click the arm toward the pit its whole rail, ten stops (two Shift-clicks). v0 (pit 2 m): the girder goes 1.5 m and the arm stalls at the eighth stop, the lattice\'s tip against the raised block, 0.49 m short of the outline. v1 (pit 1.54 m, the block near): its tip meets the block at the second stop, the girder 0.3 m out. v2 (pit 2.72 m): it runs all ten stops into its outline, the tip 0.16 m short of the block. It never tips.',
      check: {
        witness: ({ sim }) => [...fit({ piece: 'long nose' }), { click: 'pusher', times: armStops({ sim }).length - 1 }],
        read: ({ sim, motion }) => {
          if (girderTipped({ sim })) return 3;
          const gap = blockFace({ sim }) - sim.bounds('long nose').max[0];
          if (gap > 0.05) return armAtEnd({ sim }) ? 0 : -1;
          // Stalled with its tip at the block: how far the girder got first.
          const moved = motion.get('girder')!.metres;
          if (moved >= 0.9) return 1;
          return moved <= 0.6 ? 2 : -1;
        },
      },
    },
    {
      id: 'wooden-beam',
      kind: 'intervention',
      text: 'If you fit the wooden beam to the girder\'s right end, then click the blue arm once toward the pit, what happens?',
      options: [
        'It tips over, the beam\'s end dropping into the pit',
        'It moves out, the beam\'s end still short of the far pier',
        'It moves out, the beam\'s end butting the far pier\'s edge',
        'It moves out, the beam\'s end riding up onto the far pier',
      ],
      answer: [1, 2, 1],
      witness: 'Fit the wooden beam in the seat (two actions; the beam that looks made to bridge with is the brief\'s trap), then one click toward the pit (one action). v0 and v2: the girder goes 0.19 m and stays up, the beam\'s end 0.33 m (v0) or 1.05 m (v2) short of the far pier; the next click tips it, the 15 kg beam having drawn its balance point forward. v1 (pit 1.54 m): after 0.09 m the beam\'s deep end butts the face of the far roller at the pier\'s edge, below the roller\'s crown, and the arm stalls and creeps back.',
      check: {
        witness: [...fit({ piece: 'oak beam' }), { click: 'pusher', times: 1 }],
        read: ({ sim, motion }) => {
          if (girderTipped({ sim })) return 0;
          if (motion.get('girder')!.metres < 0.03) return -1;
          const beam = sim.bounds('oak beam'), pierEdge = sim.bounds('far pier').min[0];
          if (beam.max[0] < pierEdge - 0.15) return 1;
          if (beam.max[0] < pierEdge - 0.05) return -1;
          // At the far pier: up on its roller, or against its face.
          return beam.min[1] >= sim.bounds('far roller').max[1] - 0.01 ? 3 : 2;
        },
      },
    },
  ],
});
