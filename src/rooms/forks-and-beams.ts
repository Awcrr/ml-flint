//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Forks and beams: three crates in three channels, two pusher beams, two forks, and no way to push the
// middle crate on its own.
//
// Three channels run left to right across a waist-high table, 0.4 m apart, each with a crate near its left
// end. A pusher beam spans the table at each end, riding on a rail at the back, clear above the crates: the
// left beam is clicked rightward, four clicks, the right beam leftward, three, 0.15 m a click. A beam pushes
// nothing by itself. The left beam has four slots along it, the right beam two, one at each end, and a fork dropped
// into a slot hangs under the beam with two tines, 0.4 m apart, down in the channels: in a slot between two channels
// it reaches both crates, in an end slot it reaches the outer crate and its other tine hangs past the table's edge.
// A fork goes into a slot only with its tines toward the crates, so it is turned round for the right beam. A tine
// only pushes; drawn back, it leaves the crate where it is. In v0 the middle crate must go 0.6 m right, the front
// crate 0.3 m right, the back crate nowhere. No slot reaches the middle crate alone, so it
// has to go right together with the front crate, and then the right beam, forked in its front slot, pushes the front
// crate back from the far end. The right beam reaches no further than the front crate's outline, so the back crate,
// once pushed, cannot be brought home. And the left beam must be drawn back before the right one pushes, or its
// fork stands behind the front crate and the right beam stalls against it.
//
// Variants: the outlines move; the machine is the same in all three. In each the middle crate's outline is the
// farthest out, so the middle crate goes right with a partner, the left beam is drawn back (or its fork taken out),
// and the right beam pushes the partner back to the end of its travel, 0.3 m out, where the partner's outline is:
//   v0  back stays, middle 0.6 m, front 0.3 m: the middle four clicks with the front, from the slot between them,
//       and the front back from the right beam's front slot.
//   v1  back 0.3 m, middle 0.6 m, front stays: the same with the back crate, from the slot between the back and
//       middle channels, and back from the right beam's back slot.
//   v2  back 0.15 m, middle 0.45 m, front 0.3 m: the middle three clicks with the front, the front back to 0.3 m, and
//       the back one click on its own, from the left beam's back end slot. The back crate cannot be the partner: once
//       past its outline, nothing brings it back nearer than 0.3 m.
// No play of any kind opens two variants, so no answer lies on the way to another's. The right beam has slots only at
// its ends, so nothing ever pushes the middle crate back: it only goes right. v0 wants the back crate at its start and
// the front one moved, v1 the other way round, and nothing brings a crate home. v2 wants both outer crates moved, so
// once it opens v0 and v1 cannot; and v0 and v1 want the middle crate at 0.6 m, past v2's 0.45 m, so once either opens
// v2 cannot. No variant opens without a fork on the right beam. The right beam stands alike in every variant:
// standing apart in one, its fork would stop the crates in that room where it let them by in another's, so that a fixed
// play could open both; with one machine and only the outlines moving, every play does the same in all three rooms.
// A player tells the variants apart by looking: which crate sits in its outline at the start (the back one in v0,
// the front in v1, neither in v2), how far out the middle crate's outline is, and whether the back crate's stands a
// click out (in v2).
//
// The crates' friction is 1 and the beams' damping 8000. At 0.5 and 6000 a crate shoved by a beam sent four clicks at
// once would slide on as much as 24 cm when the beam stopped short or was drawn back, so with the partner stopped
// against the right beam's fork at the end of its travel, on its outline, the middle crate could be thrown on into v2's
// outline without the partner ever being pushed back. A middle crate thrown so goes on at most 3 cm, to 0.34 m, 10 cm
// short of v2's middle outline. Two beams driven into each other at once stop the middle crate and its partner wherever
// they meet, and the right beam pushes the partner back as the left one gives up: so timed, the middle crate can stop
// anywhere, in every variant alike, but never without its partner pushed back.
//
// The tines are long and low, so a fork only drops into a slot with its tines wholly behind the crates, never
// with a tine beyond one: neither beam can drag a crate back the other way. A fork goes into a slot or back
// onto its own marked place on the rack, nowhere else: set down anywhere but a slot, however it is turned, it
// returns to the rack.
// So a fork is never left loose on the table, where one leaning on a crate or lying on its back would stand
// taller than a beam's underside and let a bare beam shove the middle crate alone.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { SolutionStep } from '../core/types.ts';

const TOP = 0.8; // the channel floor
const CRATE = 0.25;
const CH = [-0.4, 0, 0.4]; // back, middle, front channel centres (z)
const X0 = -0.375; // where the crates start (centre x)
const STEP = 0.15;
const GAP = 0.01; // between a tine's tip and the crate it faces, at the start
const PUSHED = 0.6 - GAP; // how far right the left beam takes a crate, at most
const BACK = 0.3 + GAP; // how far right the right beam leaves a crate, at its end of travel
const RAIL_H = 0.015; // the low rails between the channels
// A fork, in its own frame: origin at the middle of its head, which sits under the beam, the tines pointing
// along +x (the right beam's slots turn it round). Seated, its tines ride 3 cm over the channel floor and its
// head 2 cm over the crates. Standing on the floor it is 3 cm lower than that, so a beam clears it.
const TINE = 0.4, TINE_H = 0.05, POST = 0.19, HEAD_H = 0.04;
const TINE_Y = TOP + 0.03 + TINE_H / 2;
const HEAD_Y = TINE_Y + TINE_H / 2 + POST + HEAD_H / 2;
const TIP = 0.02 + TINE; // the tines' tips, ahead of the head's middle
const BEAM = 0.08; // the beams' square section
const BEAM_Y = HEAD_Y + HEAD_H / 2 + BEAM / 2;
const BEAM_Z0 = -0.93, BEAM_Z1 = 0.88; // the beams' ends; the rail runs behind the back end
const RAIL_Z = -1.0;
const LEFT_SLOTS = [-0.6, -0.2, 0.2, 0.6]; // four along the left beam
const RIGHT_SLOTS = [-0.6, 0.6]; // the right beam's two, one at each end
const LEFT_X = X0 - CRATE / 2 - GAP - TIP; // the left beam's centre at the start

// The variants: how far right of where they start the back, middle and front crates' outlines lie, and the answer.
type Variant = { outlines: readonly [number, number, number]; solution: readonly SolutionStep[] };
// A fork faces the crates: as it stands on the rack for the left beam, turned round for the right.
const forkInSlot = ({ forkName, beamName, slot }: { forkName: string; beamName: string; slot: number }): SolutionStep[] =>
  [{ take: forkName }, { put: forkName, on: beamName, offset: [0, slot], rot: [0, beamName === 'right beam' ? 180 : 0, 0] }];
const clicks = ({ beamName, times }: { beamName: string; times: number }): SolutionStep => ({ click: beamName, times });
const VARIANTS: readonly Variant[] = [
  {
    // The back crate stays; the middle goes four clicks with the front, and the front is pushed back.
    outlines: [0, PUSHED, BACK],
    solution: [
      ...forkInSlot({ forkName: 'fork A', beamName: 'left beam', slot: 0.2 }),
      clicks({ beamName: 'left beam', times: 4 }), clicks({ beamName: 'left beam', times: -2 }),
      ...forkInSlot({ forkName: 'fork B', beamName: 'right beam', slot: 0.6 }), clicks({ beamName: 'right beam', times: 3 }),
    ],
  },
  {
    // The front crate stays; the middle goes four clicks with the back, and the back is pushed back.
    outlines: [BACK, PUSHED, 0],
    solution: [
      ...forkInSlot({ forkName: 'fork A', beamName: 'left beam', slot: -0.2 }),
      clicks({ beamName: 'left beam', times: 4 }), clicks({ beamName: 'left beam', times: -2 }),
      ...forkInSlot({ forkName: 'fork B', beamName: 'right beam', slot: -0.6 }), clicks({ beamName: 'right beam', times: 3 }),
    ],
  },
  {
    // The middle goes three clicks with the front, the front is pushed back, and the back goes one click on its own.
    outlines: [STEP - GAP, 3 * STEP - GAP, BACK],
    solution: [
      ...forkInSlot({ forkName: 'fork A', beamName: 'left beam', slot: 0.2 }),
      clicks({ beamName: 'left beam', times: 3 }), clicks({ beamName: 'left beam', times: -3 }),
      ...forkInSlot({ forkName: 'fork B', beamName: 'right beam', slot: 0.6 }), clicks({ beamName: 'right beam', times: 3 }),
      ...forkInSlot({ forkName: 'fork A', beamName: 'left beam', slot: -0.6 }), clicks({ beamName: 'left beam', times: 1 }),
    ],
  },
];

export default defineRoom<Variant>({
  id: 'forks-and-beams',
  number: 37,
  title: 'Forks and beams',
  group: 'Cams and linkages',
  abilities: [],
  goal: 'Push the three crates onto their outlines.',
  notes: 'Each beam slides along the rail at the back. A fork drops into any of the four slots on the left beam or the two on the right beam and hangs its two tines down into the channels; set down anywhere else, it goes back to its place on the rack. A tine pushes a crate; it never pulls one back.',
  palette: 'orchard',
  size: [7, 3, 6.4],
  spawn: { at: [1.2, 2.0], look: [-0.5, 0.8, -0.15] },
  variants: VARIANTS,
  solution: (v) => [...v.solution],
  build(r, v) {
    // The table: one unbroken top, low rails between the channels, an end stop across each end, four legs.
    const len = 2.0, half = len / 2, width = 1.36;
    r.body({
      name: 'table', at: [0, 0, 0], fixed: true, friction: 0.5,
      parts: [
        part.box([len, 0.06, width], { at: [0, TOP - 0.03, 0] }),
        ...[-0.6, -0.2, 0.2, 0.6].map((z) => part.box([len - 0.11, RAIL_H, 0.1], { at: [0, TOP + RAIL_H / 2, z] })),
        ...[-1, 1].map((s) => part.box([0.055, 0.08, width - 0.06], { at: [s * (half - 0.0275), TOP + 0.04, 0] })),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.07, TOP - 0.06, 0.07], { at: [sx * (half - 0.08), (TOP - 0.06) / 2, sz * (width / 2 - 0.08)] }))),
      ],
    });

    // The rail the beams ride on, behind the table, on two posts.
    r.body({
      name: 'rail', at: [0, 0, RAIL_Z], fixed: true,
      parts: [
        part.box([2.5, 0.05, 0.05], { at: [0, BEAM_Y, 0] }),
        ...[-1, 1].map((s) => part.box([0.08, BEAM_Y + 0.025, 0.08], { at: [s * 1.29, (BEAM_Y + 0.025) / 2, 0] })),
        ...[-1, 1].map((s) => part.box([0.24, 0.04, 0.24], { at: [s * 1.29, 0.02, 0] })),
      ],
    });

    // The crates, near the left ends of their channels, with the friction to stop within a few centimetres when a push
    // stops (see above).
    const crate = (name: string, z: number, color: number | string): BodyRef =>
      r.box({ name, at: [X0, TOP + CRATE / 2 + 0.001, z], size: [CRATE, CRATE, CRATE], mass: 2, friction: 1, color });
    const back = crate('back crate', CH[0], 3);
    const middle = crate('middle crate', CH[1], 4);
    const front = crate('front crate', CH[2], '#de8a4f');

    // The forks: a head that clips under a beam, two posts, and a long low tine under each.
    const fork = (name: string, at: Vec3) => r.body({
      name, at, mass: 1.5, carry: true, role: 'loose', friction: 0.4,
      parts: [
        part.box([0.1, HEAD_H, 0.46], { at: [0.01, 0, 0] }),
        ...[-0.2, 0.2].flatMap((z) => [
          part.box([0.04, POST, 0.05], { at: [0.04, -HEAD_H / 2 - POST / 2, z] }),
          part.box([TINE, TINE_H, 0.05], { at: [0.02 + TINE / 2, TINE_Y - HEAD_Y, z] }),
        ]),
        // Two clips that close round the beam's sides.
        ...[-0.12, 0.12].flatMap((z) => [-1, 1].map((s) => part.box([0.012, 0.035, 0.05], { at: [s * (BEAM / 2 + 0.006), HEAD_H / 2 + 0.0175, z], visualOnly: true }))),
      ],
    });

    // A beam, its carriage round the rail, and its slots marked on top.
    const beam = ({ name, x, stops, turn, slots }: { name: string; x: number; stops: number[]; turn: number; slots: number[] }) => {
      const b = r.body({
        name, at: [x, BEAM_Y, 0], mass: 6, role: 'worked',
        parts: [
          part.box([BEAM, BEAM, BEAM_Z1 - BEAM_Z0], { at: [0, 0, (BEAM_Z0 + BEAM_Z1) / 2] }),
          part.box([0.16, 0.14, 0.14], { at: [0, 0, RAIL_Z], visualOnly: true }),
          ...slots.map((z) => part.box([0.062, 0.004, 0.11], { at: [0, BEAM / 2 + 0.002, z], color: '#4a382b', visualOnly: true })),
        ],
      });
      r.slide(r.room, b, {
        at: [x, BEAM_Y, 0], axis: [1, 0, 0], stops,
        stiffness: 20000, damping: 8000, maxForce: 120,
        handle: { name, at: [0, 0, BEAM_Z1], normal: [0, 0, 1] },
      });
      // Each slot takes a fork aimed within half the distance to the next slot (20 cm on the left beam, 60 cm on the
      // right), so a fork aimed anywhere along a beam shows in the nearest slot: with the 12 cm a seat takes by
      // default, the pale copy shows a fork back on its rack unless it is aimed at a slot from close range.
      const radius = (slots[1] - slots[0]) / 2;
      for (const z of slots) r.seat({ name: `${name} slot ${z}`, body: b, at: [x, HEAD_Y, z], rot: [0, turn, 0], attach: 'weld', radius });
    };
    beam({ name: 'left beam', x: LEFT_X, stops: [0, 1, 2, 3, 4].map((i) => i * STEP), turn: 0, slots: LEFT_SLOTS });
    // The right beam stands three clicks from where it leaves a crate at the end of its travel.
    beam({ name: 'right beam', x: X0 + BACK + CRATE / 2 + 3 * STEP + TIP, stops: [0, 1, 2, 3].map((i) => -i * STEP), turn: 180, slots: RIGHT_SLOTS });

    // The rack the forks wait on: a bench by the table's front corner, each fork standing on its tines on its
    // own marked place. A fork set down anywhere but a slot goes back to its place, so none is ever loose on
    // the table: each place reaches across the whole room, and a slot within its reach of the crosshair is nearer. A
    // place takes its fork any way round, so one aimed at a slot the wrong way round goes back to the rack too.
    const RACK: Vec3 = [-1.85, 0.6, 0.9];
    const PLACES = [RACK[2] - 0.3, RACK[2] + 0.3];
    r.body({
      name: 'rack', at: [RACK[0], 0, RACK[2]], fixed: true,
      parts: [
        part.box([0.7, 0.05, 1.3], { at: [0, RACK[1] - 0.025, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.06, RACK[1] - 0.05, 0.06], { at: [sx * 0.29, (RACK[1] - 0.05) / 2, sz * 0.59] }))),
        // A dark mat under each fork's footprint (the footprint's middle is 0.19 m ahead of the fork's head).
        ...PLACES.map((z) => part.box([0.52, 0.002, 0.52], { at: [-0.22 + 0.19, RACK[1] + 0.001, z - RACK[2]], color: '#4a382b', visualOnly: true })),
      ],
    });
    const forkY = RACK[1] + (HEAD_Y - TINE_Y) + TINE_H / 2 + 0.002;
    ['fork A', 'fork B'].forEach((name, i) => {
      const at: Vec3 = [RACK[0] - 0.22, forkY, PLACES[i]];
      const f = fork(name, at);
      r.seat({ name: `${name} place`, at, accepts: [f], attach: 'rest', radius: 10, orient: 'any' });
    });

    r.goal(...[back, middle, front].map((crateBody, channel) =>
      r.outline(crateBody, { at: [X0 + v.outlines[channel], TOP + CRATE / 2, CH[channel]] })));
  },
});
