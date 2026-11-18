//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lamp and crate: a lamp shining along the room at a mirror on a post, a crate on a stool in the beam's way, a target at
// the back, and a side table with the crate's outline on it. A tutorial room, won in seconds, for learning the controls
// rather than a puzzle, and the tutorial's last: the only one that hides its goal, as every puzzle room after it does.
//
// It exercises reading a room by its marks alone, with controls the tutorial has taught already: a click takes the
// crate and puts it down (Crate and table), and a drag turns the mirror (Sliding block, and Flag winch for a part that
// turns), and it is the first mirror and beam the tutorial shows. Every room
// before it says what it wants in words; this one gives only its title and its lesson, which says that from here on the
// marks say it: an outline where a thing goes, a target to be lit, and that the room is solved once all of it is done.
// Both marks are seen from where the player starts, the outline on the side table to the left and the target at the
// back. The crate stands in the beam, so the beam ends on it and the mirror is dark; taken off its stool, the beam
// reaches the mirror and is thrown at the back wall, two stops short of the target. The crate's outline is off the
// beam, so putting it there and lighting the target can be done in either order; either alone leaves the room unsolved,
// which is the lesson: a room wants everything it marks.
//
// With the goal hidden (default) this room hides its goal, unlike every tutorial room before it (it has no keepsGoal):
// what it checks is all drawn, the crate's outline and the target's disc, so that it is found out from the room itself.

import { defineRoom, part } from '../core/builder.ts';
import { trig } from '../core/exact-math.ts';

/** The line the beam runs along from the lamp, across the room, and its height. */
const BEAM_Z = -1;
const BEAM = 0.9;
/** How far each stop turns the mirror (degrees). */
const MIRROR_STOP = 15;
const LAMP: [number, number, number] = [1.8, BEAM, BEAM_Z];
const MIRROR_X = -0.1;
const TARGET: [number, number, number] = [-1.7, BEAM, -2.3];
/** The stool the crate stands on in the beam, and its top: under the beam, so only the crate stops it. */
const STOOL_AT: [number, number] = [0.85, BEAM_Z];
const STOOL_TOP = 0.62;
/** The crate: on the stool it stands from 0.62 to 0.98 m, across the beam at 0.9. */
const CRATE: [number, number, number] = [0.32, 0.36, 0.32];
/** The side table the crate's outline is on, to the left of where the player starts, and its top. */
const SIDE_TABLE_AT: [number, number] = [-1.6, -0.3];
const SIDE_TABLE_TOP = 0.75;
const SIDE_TABLE_SIZE: [number, number] = [0.9, 0.6];

const degrees = (angle: number) => (angle * Math.PI) / 180;
const unit = (x: number, z: number) => [x / trig.hypot(x, z), z / trig.hypot(x, z)];
// The mirror's turn (degrees) that sends the beam to the target: its face's normal halves the angle between the beam
// coming in from the lamp and going out to the target. It is built two stops short.
const [inX, inZ] = unit(MIRROR_X - LAMP[0], BEAM_Z - LAMP[2]);
const [outX, outZ] = unit(TARGET[0] - MIRROR_X, TARGET[2] - BEAM_Z);
const AIMED = (trig.atan2(inX - outX, inZ - outZ) * 180) / Math.PI;
const MIRROR_START = AIMED - 2 * MIRROR_STOP;

export default defineRoom({
  id: 'diagnostic-marks',
  number: 12,
  title: 'Lamp and crate',
  group: 'Tutorial',
  abilities: [],
  goal: 'Put the crate on its outline on the side table, and light the target.',
  lesson: 'From now on, rooms do not tell you what to do. Instead, the marks in each room show you. An outline shows where something goes, and a target marks a spot that you must light. You solve a room only when you have done everything its marks show.',
  notes: 'The crate stands in the lamp\'s beam. A click turns the mirror one way, a right click the other; the mirror reflects the beam.',
  palette: 'harbour',
  size: [6, 3, 6],
  spawn: { at: [0.2, 2.6], look: [-0.2, 0.8, BEAM_Z] },
  solution: [{ take: 'crate' }, { put: 'crate', on: 'side table' }, { click: 'mirror', times: 2 }],
  build(r) {
    r.emitter({ at: LAMP, dir: [-1, 0, 0] });
    // The mirror on its post, which stands just short of it.
    r.body({ at: [MIRROR_X, 0.36, BEAM_Z], fixed: true, parts: [part.cylinder(0.03, 0.72), part.cylinder(0.14, 0.03, { at: [0, -0.345, 0] })] });
    const mirror = r.body({
      name: 'mirror', at: [MIRROR_X, BEAM, BEAM_Z], rot: [0, MIRROR_START, 0], mass: 0.6, role: 'worked',
      parts: [part.box([0.32, 0.3, 0.02], { mirror: true }), part.cylinder(0.015, 0.12, { at: [0, 0.21, 0] })],
    });
    r.hinge(r.room, mirror, {
      at: [MIRROR_X, BEAM, BEAM_Z], axis: [0, 1, 0], stops: Array.from({ length: 7 }, (_, stop) => degrees(stop * MIRROR_STOP)), start: 0,
      stiffness: 60, damping: 4, maxForce: 20, handle: { name: 'mirror', at: [0, 0.27, 0] },
    });
    const target = r.receiver({ name: 'target', at: TARGET, facing: [MIRROR_X - TARGET[0], 0, BEAM_Z - TARGET[2]] });

    // The stool in the beam's way, its top under the beam, and the crate on it, across the beam.
    r.body({
      name: 'stool', at: [STOOL_AT[0], STOOL_TOP, STOOL_AT[1]], fixed: true, friction: 0.9,
      parts: [
        part.box([0.4, 0.04, 0.4], { at: [0, -0.02, 0] }),
        ...[-0.16, 0.16].flatMap((legX) => [-0.16, 0.16].map((legZ) => part.box([0.04, STOOL_TOP - 0.04, 0.04], { at: [legX, -0.04 - (STOOL_TOP - 0.04) / 2, legZ] }))),
      ],
    });
    const crate = r.box({
      name: 'crate', at: [STOOL_AT[0], STOOL_TOP + CRATE[1] / 2 + 0.002, STOOL_AT[1]], size: CRATE, mass: 2, carry: true, color: 3, friction: 0.9,
    });

    // The side table, and the crate's outline on it, which a crate aimed anywhere near snaps into, as in Crate and table.
    r.body({
      name: 'side table', at: [SIDE_TABLE_AT[0], SIDE_TABLE_TOP, SIDE_TABLE_AT[1]], fixed: true, friction: 0.9,
      parts: [
        part.box([SIDE_TABLE_SIZE[0], 0.05, SIDE_TABLE_SIZE[1]]),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.05, SIDE_TABLE_TOP, 0.05], {
          at: [sideX * (SIDE_TABLE_SIZE[0] / 2 - 0.05), -SIDE_TABLE_TOP / 2, sideZ * (SIDE_TABLE_SIZE[1] / 2 - 0.05)],
        }))),
      ],
    });
    const home: [number, number, number] = [SIDE_TABLE_AT[0], SIDE_TABLE_TOP + 0.025 + CRATE[1] / 2 + 0.002, SIDE_TABLE_AT[1]];
    r.seat({ name: 'spot', at: home, accepts: [crate], radius: 0.2 });
    r.goal(r.outline(crate, { at: home }), target.lit);
  },
});
