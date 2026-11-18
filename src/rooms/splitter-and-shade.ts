//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Splitter and shade: a lamp, a glass splitter and a fixed mirror on an iron plinth, a mirror on a turntable, and two
// targets, one ringed in red and one in green, in a room where the robot is solid (body: true) and stops a beam as any
// solid does. Light the green target and keep the red one dark.
//
// The lamp on a stand at the left shines a level beam along the back of the room, at the robot's chest (1.25 m up),
// onto the splitter, a plate of blue glass 2.2 m on, standing on a round iron plinth too tall to step onto. Half the
// light goes straight through it, 1.9 m on to the turntable; half is turned forward and to the left onto the fixed
// mirror, 0.6 m away on the same plinth, which throws it out across the floor to the red target: the red beam. Under
// the red beam's first 75 cm runs a thin iron kerb, out from the plinth and as tall as it, turned with the mirror. The
// turntable's mirror is silvered on its face only, a board behind it, and a click turns it 7.5 degrees, round without
// end either way, swinging its beam 15; at one stop of its 48 it throws its beam onto the green target, 3.6 m away to
// the front left, 60 degrees left of straight ahead (directions as a player at the front of the room sees them). On its
// way the green beam passes 0.8 m in front of the fixed mirror and crosses the red beam just past the kerb's end. At
// the start the red target is lit and the green one dark.
//
// The crux: a body casts a shadow, so a person can be the shutter. Nothing turns the splitter or the fixed mirror and
// nothing in the room can be carried, so nothing turns the red target's light away; the robot stands across the red
// beam, beyond where the green beam crosses it, and turns the turntable onto the green target. One walk and seven to
// nine clicks.
//
// The trap is standing where the green light passes too: in the lamp's beam both targets go dark, in the beam on to the
// turntable or by the turntable the green one does, and on the red beam by the kerb's end, where the green beam crosses
// it, both. The distractor is the turntable: its other stops throw its beam round the walls or back into the splitter,
// and turned away its board stops it; none touches the red target.
//
// Variants: which way the fixed mirror, with its kerb, is turned, and so where the red beam runs and the red target
// stands; and how far the turntable stands from the green stop. The lamp, the plinth, the splitter, the turntable and
// the green target are the same in all three.
// - v0: the red beam leaves the fixed mirror 30 degrees right of straight ahead, 1.7 m to the red target. Stand on it
//   between the green beam and the red target, and seven right clicks (the turntable's beam starts on the right wall,
//   towards the front).
// - v1: 65 degrees right, 1.85 m. Stand on it past the green beam, and eight left clicks (its beam starts on the back
//   wall).
// - v2: 5 degrees left, nearly straight ahead, 1.85 m. Stand on it past the green beam, and nine right clicks (its beam
//   starts on the right wall, towards the back).
// Told apart by looking: the fixed mirror, its kerb, the red beam and the red target are in plain view, and the
// turntable's beam shows where it starts. No answer opens another, nor anything near one: each answer stands in its own
// variant's red beam, which in the other two is no beam at all, so there the red target stays lit whatever the
// turntable does. With the turntable at each variant's green stop, the robot keeps the red target dark with the green
// one lit on 0.19 m2 in v0, 0.15 m2 in v1 and 0.16 m2 in v2, each a strip of its own red
// beam from the green beam to the red target, and on no spot in two variants. Walked into from along its beam, the red
// target holds the robot in its own variant's place; from the front it holds it behind the target, out of the beam.
//
// Design choices, and why:
// - The fixed mirror stays where it is but is turned, with its kerb, and the red target moves with its beam, so each
//   variant's red beam runs somewhere else; the green target stays, and the turntable starts turned differently. With
//   one red beam and the green target moving instead, so that its beam crossed the red one at a different place in
//   each variant, the middle variant would have no place to stand of its own: the three green beams fan out from one
//   turntable across one red stretch, so wherever the middle one leaves the red beam clear, one of the outer ones does
//   too, and walking into the red target and clicking round would open two variants at once.
// - The splitter and the fixed mirror stand together on the plinth, and the kerb runs under the red beam's first
//   stretch, so that the robot cannot stand in the beam close to the mirror; the green beam crosses every variant's red
//   beam just past the kerb's end. The plinth is small and round, the kerb thin and the crossing there because a walk
//   the room holds back (a person's into a face) stops against what is in its way
//   at the point nearest where it was going: a walk aimed past the kerb's end stops at it, or wedged between it and the
//   plinth, and the kerb is long enough that either place is in the green beam, where the robot shades both targets (at
//   70 cm, a walk from the turntable towards the back left would wedge the robot by v1's kerb 2 cm outside the green
//   beam, grazing the red one). The red targets still catch walks aimed just behind them.
// - The room is 8 m by 7, larger than the machine needs, and the targets 16 cm across, their rings only drawn.
// - The turntable's mirror is silvered on one face, so one stop of 48 lights the green target, not two.
// - The turntable is hinged to its column, not the room: hinged to the room, its deck would rub on the column's top
//   and its clicks come to rest stops away.
// - The robot starts out of every red beam.
//
// With the goal hidden (default) the room shows its goal: the red target's disc lights red (look 'dark'), not in the
// goal's colour, so it reads as one to keep dark; the green target's lights in the goal's colour. The red target
// starts lit, and in the goal's colour it would read as already done. Its look is the same in every variant.

import { defineRoom, not, part } from '../core/builder.ts';
import type { PartDef, ReceiverLook } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

type XZ = [number, number];
const RADIANS = Math.PI / 180;
/** The point `distance` on from `from` along `heading` (degrees from +x towards +z, the front, seen from above). */
const out = ({ from, heading, distance }: { from: XZ; heading: number; distance: number }): XZ =>
  [from[0] + trig.cos(heading * RADIANS) * distance, from[1] + trig.sin(heading * RADIANS) * distance];

const BEAM = 1.25; // every beam runs level at this height, the robot's chest
/** The lamp shines along +x across the back of the room onto the splitter, which turns half of it onto TURNED. */
const LAMP_X = -3.4;
const SPLITTER: XZ = [-1.2, -1.6];
const TURNED = 135;
/** The fixed mirror, on the turned half, turns it onto the variant's red heading, to the red target. */
const MIRROR = out({ from: SPLITTER, heading: TURNED, distance: 0.6 });
/** A point given along a red beam leaving the fixed mirror on `heading`, and across it (positive to its right), in metres. */
const onRedBeam = ({ heading, along, across }: { heading: number; along: number; across: number }): XZ => [
  MIRROR[0] + trig.cos(heading * RADIANS) * along + trig.sin(heading * RADIANS) * across,
  MIRROR[1] + trig.sin(heading * RADIANS) * along - trig.cos(heading * RADIANS) * across,
];
/** The turntable stands on the straight-through beam, and lights the green target on GREEN_HEADING, GREEN_RUN on. */
const TURNTABLE: XZ = [SPLITTER[0] + 1.91, SPLITTER[1]];
const GREEN_HEADING = 150, GREEN_RUN = 3.6;
/** A click turns the turntable this far (degrees), round without end, and swings its beam twice as far. */
const CLICK = 7.5, BEAM_STEP = 2 * CLICK;
/** The round plinth under the splitter and the fixed mirror, midway between them. */
const PLINTH: XZ = [(SPLITTER[0] + MIRROR[0]) / 2, (SPLITTER[1] + MIRROR[1]) / 2], PLINTH_RADIUS = 0.45, PLINTH_TOP = 0.45;
/** The low kerb under the red beam's first stretch: from and to (metres along the beam from the mirror), how thick. */
const KERB_FROM = 0.06, KERB_TO = 0.75, KERB_THICKNESS = 0.06;
const DECK_TOP = 0.95, DECK_RADIUS = 0.15, DECK_DEPTH = 0.08;
const PLATE_WIDTH = 0.32, PLATE_HEIGHT = 0.26;
const TARGET_RADIUS = 0.08;

const IRON = '#4d5560', WOOD = '#6b4f3a', RED_PAINT = '#c4473f', GREEN_PAINT = '#4f9a58';

/**
 * A variant: the heading the fixed mirror turns the red beam onto (degrees, as for `out`) and how far on the red target
 * stands; the heading the turntable's beam starts on; and where the robot stands in the solution.
 */
interface Variant { redHeading: number; redRun: number; startHeading: number; stand: XZ }
const VARIANTS: readonly Variant[] = [
  { redHeading: 60, redRun: 1.7, startHeading: 45, stand: [-1.0, -0.1] },
  { redHeading: 25, redRun: 1.85, startHeading: 270, stand: [-0.4, -0.5] },
  { redHeading: 95, redRun: 1.85, startHeading: 15, stand: [-1.65, 0.25] },
];

export default defineRoom<Variant>({
  id: 'splitter-and-shade',
  number: 240,
  title: 'Splitter and shade',
  group: 'Light and mirrors',
  abilities: ['embodiment'],
  goal: 'Light the green target and keep the red one dark.',
  notes: 'Your robot is solid here: it stops a beam as any solid does. The blue glass lets half the light straight through and turns the other half off its face. Both mirrors are silvered on their faces only. A click turns the turntable 7.5 degrees, swinging its beam 15.',
  palette: 'twilight',
  size: [8, 3, 7],
  spawn: { at: [2.5, 2.5], look: [-0.8, 1.1, -1.0] },
  body: true,
  variants: VARIANTS,
  // A left click turns the turntable anticlockwise seen from above, taking a step off its beam's heading.
  solution: ({ startHeading, stand }) => [
    { walk: stand },
    { click: 'turntable', times: (startHeading - GREEN_HEADING) / BEAM_STEP },
  ],
  build(r, { redHeading, redRun, startHeading }) {
    r.emitter({ name: 'lamp', at: [LAMP_X, BEAM, SPLITTER[1]], dir: [1, 0, 0] });

    // The plinth, too tall to step onto, and on it the splitter and the fixed mirror on posts.
    r.body({
      name: 'plinth', at: [PLINTH[0], 0, PLINTH[1]], fixed: true, color: IRON,
      parts: [part.cylinder(PLINTH_RADIUS, PLINTH_TOP, { at: [0, PLINTH_TOP / 2, 0] })],
    });
    const post = ({ height }: { height: number }): PartDef =>
      part.cylinder(0.02, height, { at: [0, -PLATE_HEIGHT / 2 - height / 2, 0], color: IRON });
    const postHeight = BEAM - PLATE_HEIGHT / 2 - PLINTH_TOP;
    // The splitter lies halfway between headings 0 and TURNED, so it turns the lamp's beam (heading 0) onto TURNED.
    r.body({
      name: 'splitter', at: [SPLITTER[0], BEAM, SPLITTER[1]], rot: [0, -TURNED / 2, 0], fixed: true,
      parts: [part.box([PLATE_WIDTH, PLATE_HEIGHT, 0.012], { splitter: true }), post({ height: postHeight })],
    });
    // The fixed mirror lies halfway between TURNED and the red heading, its glass on the face towards the splitter and
    // the red beam, a board behind it.
    r.body({
      name: 'mirror', at: [MIRROR[0], BEAM, MIRROR[1]], rot: [0, -(TURNED + redHeading) / 2, 0], fixed: true,
      parts: [
        part.box([PLATE_WIDTH, PLATE_HEIGHT, 0.008], { at: [0, 0, -0.004], mirror: true }),
        part.box([PLATE_WIDTH + 0.03, PLATE_HEIGHT + 0.03, 0.016], { at: [0, 0, 0.008], color: WOOD }),
        post({ height: postHeight }),
      ],
    });
    // The kerb: a thin iron rail as tall as the plinth, under the red beam's first stretch, out from the plinth.
    const kerbMiddle = onRedBeam({ heading: redHeading, along: (KERB_FROM + KERB_TO) / 2, across: 0 });
    r.body({
      name: 'kerb', at: [kerbMiddle[0], PLINTH_TOP / 2, kerbMiddle[1]], rot: [0, -redHeading, 0], fixed: true, color: IRON,
      parts: [part.box([KERB_TO - KERB_FROM, PLINTH_TOP, KERB_THICKNESS])],
    });

    // The turntable: an iron column, and on it a deck carrying the mirror, glass on one face and a board on the other,
    // between two wooden stiles that stop a beam meeting it edge on. Its mirror lying along heading h throws the beam
    // coming in along heading 0 onto heading 2h, so it is built lying along half the start's heading.
    const column = r.body({
      at: [TURNTABLE[0], 0, TURNTABLE[1]], fixed: true, color: IRON,
      parts: [
        part.cylinder(0.2, 0.03, { at: [0, 0.015, 0] }),
        part.cylinder(0.05, DECK_TOP - DECK_DEPTH - 0.03, { at: [0, 0.03 + (DECK_TOP - DECK_DEPTH - 0.03) / 2, 0] }),
      ],
    });
    const stemHeight = BEAM - PLATE_HEIGHT / 2 - DECK_TOP - 0.02;
    const glassHeight = BEAM - DECK_TOP;
    const deck = r.body({
      name: 'turntable', at: [TURNTABLE[0], DECK_TOP, TURNTABLE[1]], rot: [0, -startHeading / 2, 0], mass: 3, role: 'worked',
      parts: [
        part.cylinder(DECK_RADIUS, DECK_DEPTH, { at: [0, -DECK_DEPTH / 2, 0] }),
        part.cylinder(0.02, stemHeight + 0.02, { at: [0, stemHeight / 2, 0], color: IRON }),
        part.box([PLATE_WIDTH, PLATE_HEIGHT, 0.008], { at: [0, glassHeight, 0.004], mirror: true }),
        part.box([PLATE_WIDTH, PLATE_HEIGHT, 0.012], { at: [0, glassHeight, -0.006], color: WOOD }),
        ...[-1, 1].map((side) => part.box([0.02, PLATE_HEIGHT + 0.02, 0.024], { at: [side * (PLATE_WIDTH / 2 + 0.01), glassHeight, 0], color: WOOD })),
      ],
    });
    // Hinged to its column, not to the room, so that it does not rub on the column's top.
    r.hinge(column, deck, {
      at: [TURNTABLE[0], DECK_TOP, TURNTABLE[1]], axis: [0, 1, 0], wrap: true,
      stops: Array.from({ length: 360 / CLICK }, (_, stop) => stop * CLICK * RADIANS), start: 0,
      stiffness: 60, damping: 12, maxForce: 20,
      handle: { name: 'turntable', at: [0, -DECK_DEPTH / 2, DECK_RADIUS], normal: [0, 0, 1] },
    });

    // The targets, facing back along their beams, each with a painted ring behind it that is only drawn: it stops
    // neither a beam nor the robot. The red one, which the goal wants dark, lights red, not in the goal's colour.
    const target = ({ name, at, facingHeading, paint, look }: { name: string; at: XZ; facingHeading: number; paint: string; look: ReceiverLook }) => {
      const facing: Vec3 = [trig.cos(facingHeading * RADIANS), 0, trig.sin(facingHeading * RADIANS)];
      const receiver = r.receiver({ name, at: [at[0], BEAM, at[1]], facing, radius: TARGET_RADIUS, look });
      r.body({
        at: [at[0] - facing[0] * 0.035, BEAM, at[1] - facing[2] * 0.035], rot: [0, -facingHeading, 0], fixed: true, color: paint,
        parts: [part.cylinder(TARGET_RADIUS + 0.06, 0.01, { rot: [0, 0, 90], visualOnly: true })],
      });
      return receiver;
    };
    const red = target({ name: 'red target', at: onRedBeam({ heading: redHeading, along: redRun, across: 0 }), facingHeading: redHeading + 180, paint: RED_PAINT, look: 'dark' });
    const greenAt = out({ from: TURNTABLE, heading: GREEN_HEADING, distance: GREEN_RUN });
    const green = target({ name: 'green target', at: greenAt, facingHeading: GREEN_HEADING + 180, paint: GREEN_PAINT, look: 'goal' });
    r.goal(green.lit, not(red.lit));
  },
});
