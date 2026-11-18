//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Geared mirrors: two lamps shine at each other along a floor track, and two mirrors ride a carriage on the
// track between them, each turning one lamp's beam towards the back of the room. Light both targets at once.
//
// A crank on top of the left mirror turns it directly. A small gear on its shaft meshes with a gear twice its
// size on the right mirror's shaft, so the right mirror turns the other way at half the rate. Each click of the
// crank swings the left beam twice as far one way as the right beam the other, so the crank sets the
// angle between the beams; the carriage carries the whole set along the track and sets where they land.
// Turned one way the beams fan apart; turned the other they come parallel, then cross. Wherever the targets
// stand, the only spread that fits them is a crossed one, with the left mirror lighting the right target:
// one crank setting and one carriage stop light both.
//
// Variants: the targets stand somewhere else in each; the lamps, mirrors, gears, crank and carriage are the same.
// The crank clicks 5 degrees, so each click swings the left beam 10 degrees and the right 5 the other way, and goes
// twelve clicks right of the start and six left; the carriage has 15 stops, a quarter metre apart, seven either way.
// At the start the beams fan apart, at 120 and 75 degrees from the track. Right clicks narrow the fan, bring the
// beams parallel, straight back, at three, and from four on cross them, 15 degrees wider a click, until at ten they
// leave at 20 and 125 degrees (past that the left mirror stands edge-on to its lamp and throws the beam back along
// the track). So the beams can be crossed seven ways and carried to 15 places, 105 crossed settings, and which one
// fits depends on how far back the targets stand and how far apart:
//   v0  the left one 1.3 m behind the track and 1.4 m left of its middle, the right one 2.65 m behind, by the back
//       wall, just right of the middle: six right clicks of the crank, the carriage five stops left
//   v1  both right of the middle, half a metre apart, 1.9 and 1.55 m behind: five right clicks, the carriage six
//       stops right
//   v2  the left one 2.2 m behind and 0.6 m left, the right one 1.35 m behind and 2.6 m right: nine right clicks,
//       the carriage two stops right
// Each pair is lit together by its own setting only, of the 19 x 15 settings of crank and carriage; every other
// setting leaves a target with no beam within 18 cm of its centre (a target is 11 cm in radius). The fans and the
// parallel pair fit none, so each variant still needs the beams crossed. The answers stand at three crank settings
// and far apart: v0's and v1's with the carriage either side of the start, twelve clicks apart, and v2's ten and
// eight clicks from them. So clicking straight towards one, in any order, never stands the crank and carriage at
// another's, none is near another, and a run of clicks that passes all three takes at least 29, as many as their
// three solutions of 11 less four. None has the carriage at its start, where the crank alone would find it, or at an
// end of its travel, where running it there first would, and none is the narrowest crossing or the widest; a player
// who crosses the beams without looking at the targets has 105 settings to search. A player tells the variants
// apart by where the targets stand, how far back and how far apart; or by trying: as the crank clicks round, the
// beams show at once how far apart they land at the targets' depth, and the carriage carries them along.

import { defineRoom, part } from '../core/builder.ts';

const Z = -0.6; // the track's line across the room; both lamps shine along it, through the mirror shafts
const BEAM = 0.85; // beam height
const DECK = 0.17; // top of the carriage
const GEAR_Y = 0.42;
const PLATE = 0.22; // mirror height
const RA = 0.12, RB = 0.24; // 12 and 24 teeth
const MESH = 0.965 * (RA + RB); // shaft spacing at which the drawn teeth interleave
const YAW_A = 60, YAW_B = 127.5; // build angles: the left beam leaves at 120 degrees, the right at 75
const CLICK = 5; // degrees per crank stop
const CRANK_STOPS = 19, CRANK_START = 12; // twelve right clicks from the start, six left
const PITCH = 0.25, CARRIAGE_STOPS = 15, CARRIAGE_START = 7; // seven stops either way
const LAMP_X = 2.55; // the lamps stand at either end of the track
const deg = (d: number) => (d * Math.PI) / 180;

interface Variant {
  /** Where the left and right targets stand, [x, z]. */
  left: [number, number];
  right: [number, number];
  /** The answer: clicks of the crank, then of the carriage, from the start (negative for right clicks). */
  crank: number;
  carriage: number;
}
// Each pair of targets stands where its answer's beams cross their depths: the right mirror's beam lights the left
// target and the left mirror's the right.
const VARIANTS: Variant[] = [
  { left: [-1.42, -1.9], right: [0.11, -3.25], crank: -6, carriage: -5 },
  { left: [1.35, -2.5], right: [1.87, -2.15], crank: -5, carriage: 6 },
  { left: [-0.58, -2.8], right: [2.63, -1.95], crank: -9, carriage: 2 },
];

export default defineRoom<Variant>({
  id: 'geared-mirrors',
  number: 16,
  title: 'Geared mirrors',
  group: 'Light and mirrors',
  abilities: ['combined-mechanisms'],
  goal: 'Light both targets at the same time.',
  notes: 'The crank turns the left mirror, and its gear turns the right one. The carriage carries both along the track.',
  palette: 'harbour',
  size: [8, 3, 7],
  spawn: { at: [0, 2.5], look: [0, 0.55, -1.2] },
  variants: VARIANTS,
  solution: (v) => [
    { click: 'crank', times: v.crank },
    { click: 'carriage', times: v.carriage },
  ],
  build(r, v) {
    // The floor track and the carriage that runs on it.
    for (const dz of [-0.12, 0.12]) r.box({ at: [0, 0.0175, Z + dz], size: [4.6, 0.035, 0.05], fixed: true });
    const carriage = r.body({
      name: 'carriage', at: [0, 0.11, Z], mass: 6, role: 'worked',
      parts: [
        part.box([0.9, 0.12, 0.36]),
        ...[-0.34, 0.34].flatMap((x) => [-0.12, 0.12].map((dz) =>
          part.cylinder(0.035, 0.04, { at: [x, -0.04, dz], rot: [90, 0, 0], visualOnly: true }))),
      ],
    });
    r.slide(r.room, carriage, {
      at: [0, 0.11, Z], axis: [1, 0, 0], start: CARRIAGE_START,
      stops: Array.from({ length: CARRIAGE_STOPS }, (_, i) => (i - CARRIAGE_START) * PITCH),
      stiffness: 1500, damping: 250, maxForce: 150, handle: { name: 'carriage', at: [0, 0, 0.18], normal: [0, 0, 1] },
    });

    // A mirror on a shaft standing on the carriage, with its gear partway up. The gears are drawn meshing; the
    // coupling below is what makes them turn together, so they carry no collider.
    const mirror = (name: string, x: number, yaw: number, radius: number, teeth: number, toothYaw: number) => r.body({
      name, at: [x, GEAR_Y, Z], rot: [0, yaw, 0], mass: 0.8, role: 'worked',
      parts: [
        part.gear(radius, 0.05, teeth, { rot: [0, toothYaw, 0], color: 5, visualOnly: true }),
        part.cylinder(0.05, 0.07),
        part.cylinder(0.018, BEAM - PLATE / 2 - DECK, { at: [0, (BEAM - PLATE / 2 + DECK) / 2 - GEAR_Y, 0] }),
        part.box([0.2, PLATE, 0.02], { at: [0, BEAM - GEAR_Y, 0], mirror: true }),
        part.cylinder(0.018, 0.05, { at: [0, BEAM + PLATE / 2 + 0.025 - GEAR_Y, 0] }),
      ],
    });
    // Tooth phases: a tooth of the small gear and a gap of the large one face each other across the mesh.
    const left = mirror('left mirror', -MESH / 2, YAW_A, RA, 12, -YAW_A);
    const right = mirror('right mirror', MESH / 2, YAW_B, RB, 24, 7.5 - YAW_B);

    const crank = r.hinge(carriage, left, {
      at: [-MESH / 2, GEAR_Y, Z], axis: [0, 1, 0],
      stops: Array.from({ length: CRANK_STOPS }, (_, i) => deg((i - CRANK_START) * CLICK)), start: CRANK_START,
      stiffness: 60, damping: 4, maxForce: 20,
      handle: { name: 'crank', at: [0, BEAM + PLATE / 2 + 0.05 - GEAR_Y, 0] },
    });
    const follower = r.hinge(carriage, right, { at: [MESH / 2, GEAR_Y, Z], axis: [0, 1, 0], stiffness: 60, damping: 4, maxForce: 20 });
    r.couple(crank, follower, -RA / RB);

    // The lamps at either end of the track, and the targets at the back, facing the carriage.
    r.emitter({ at: [-LAMP_X, BEAM, Z], dir: [1, 0, 0] });
    r.emitter({ at: [LAMP_X, BEAM, Z], dir: [-1, 0, 0] });
    const target = (name: string, [x, z]: [number, number]) =>
      r.receiver({ name, at: [x, BEAM, z], facing: [-x, 0, Z - z] });
    r.goal(target('left target', v.left).lit, target('right target', v.right).lit);
  },
});
