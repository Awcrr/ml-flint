//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Splitter and mirror: a lamp, a beam splitter and a mirror on two geared turntables, and two targets on the
// back wall. Light both targets at once.
//
// The lamp shines along the back of a long table. Its beam passes straight through the splitter, whatever
// way the splitter faces, and on to the mirror; part of it reflects off the splitter towards the back wall,
// and the mirror turns the rest there too. Each target hangs where one of the two reflections lands at one
// setting of its own turntable. The crank turns the splitter's turntable. The mirror's has no handle and a
// stiff pivot: a gear round each turntable and an idler gear between them make the pair turn the same way
// at the same rate. So cranking the pair round never changes the angle between them, and whenever one
// target lights the other beam is somewhere else: the two settings differ by more or less than the
// turntables do at the start, by an angle the variant sets. The idler turns on a collar that lifts it up
// its axle, clear of the other two gears. Lifted, it lets the crank turn the splitter alone while the
// mirror stays where it is; lowered, it meshes again from wherever the turntables stand, and the pair
// turns together at the new angle. Lift the idler, crank the splitter round by that angle, lower the
// idler and crank the pair round until both targets light; or crank the pair until the mirror lights its
// target, lift the idler and bring the splitter round.
//
// Variants: how far, and which way, the angle between the plates must change, and how far the pair turns
// after. The table, the gears and the targets are the same in every variant; only the way each plate faces
// at the start differs. Counted in clicks of the crank from the start, the pair turning together and left
// clicks counting up, the splitter lights the left target at one stop and the mirror the right one at
// another, and each again every 12 stops on, as a stop turns a reflection 30 degrees and each plate
// reflects from both faces:
//   v0  left target at +2, right at -2: the splitter gains 4 stops on the mirror. Lift the idler, 4 left clicks, lower
//       it, 2 right clicks.
//   v1  left at 6 either way, right at +4: the splitter gains 2. Lift, 2 left clicks, lower, 4 left clicks.
//   v2  left at -2, right at +2: the splitter loses 4. Lift, 4 right clicks, lower, 2 left clicks.
// The room has two settings, the angle between the plates and the mirror's stop, each round in 12 stops.
// The answers stand at angle +4 and mirror -2 in v0, +2 and +4 in v1, -4 and +2 in v2: each 6 stops of the
// two from the start and 8 from each other, round the 12 either way. Lifting the idler first, the mirror
// stands where it started while the splitter turns alone, and lights its target there in no variant; once
// the idler is down the angle is the solution's own, which lights both targets in no other variant however
// the pair is cranked. Cranking the pair first keeps the angle the start's, which lights both in no
// variant, and then the mirror stands at its own variant's stop, -2, +4 or +2, which lights its target in
// no other, while the splitter turns alone. So a route that sets one setting and then the other, either
// way round and however far, passes only the answer it ends on. No two answers sit on neighbouring stops:
// the angles differ by 2 or more, the mirror's stops too, and the splitter's by 4. Where two are 2 apart
// (v0's and v1's angles, v1's and v2's mirror stops), their other legs run opposite ways, so a route that
// turns a stop or two early or late and sweeps on past its end still opens only its own variant. Each target lights
// at one stop in 12; the stops either side swing its beam 30 degrees off it, where the target spans 12 seen from the
// plate.
// A player tells them apart by looking at where the two reflections land at the start: in v0 side by side
// in the middle of the back wall, between the targets; in v1 both come forward off the table, the mirror's
// to the front wall right of the middle and the splitter's to the right wall by the front corner; in v2
// both run out almost along the table, the splitter's back past the lamp to the left wall and the
// mirror's on to the right wall. Or by trying, cheaply and undoably: cranking the pair a few stops each way
// lights each target once, and the stops that light them tell how far the splitter must turn alone.
//
// Every stop is 15 degrees and each gear moves one tooth per stop, so the drawn teeth always interleave.
// The plates stand 7.5 degrees off square to the lamp's line at every stop, in every variant, so neither
// ever sends the beam straight back along the table. The pair follows a click within a third of a second,
// so a turn is over before a hand could move from the crank to the idler's lift bar.

import { defineRoom, part, type PartOpts } from '../core/builder.ts';

const ZB = -1.98; // the beam's line along the table, through both turntables' axes
const TOP = 0.42; // table top
const YG = TOP + 0.07; // gear plane
const YB = YG + 0.28; // beam height
const XS = -0.6, XM = 0.6; // the splitter's and the mirror's axes
// Axis to idler is 0.965 of the two pitch radii summed, so the drawn teeth interleave. 24 and 16 teeth: one
// turntable stop turns the idler one tooth.
const PITCH = (XM - XS) / 2 / 0.965;
const R = PITCH * 0.6, RI = PITCH * 0.4;
const STEP = 15; // degrees per crank stop
const LIFT = 0.12; // the idler's collar lifts it this far, three times the depth at which gears stop meshing
const WALL_Z = -2.88; // the targets' faces, 0.9 m behind the beam line
// The plate normals, as yaws (degrees), at which the splitter's reflection lands on the left target and the
// mirror's on the right one. A stop turns a plate 15 degrees and its reflection 30, and each plate reflects from
// both faces, so each lights its target again every 12 stops.
const LIT_S = -22.5, LIT_M = -67.5;
const deg = (d: number) => (d * Math.PI) / 180;

/**
 * A version of the room: the crank stops, counted from the start with the pair turning together, at which the
 * splitter lights the left target (`left`) and the mirror the right one (`right`). They set where each plate stands
 * at the start; the splitter must turn `left - right` stops further than the mirror.
 */
interface Variant { left: number; right: number }

/** How many stops the splitter must turn alone: `left - right`, the short way round a half turn (12 stops). */
const alone = ({ left, right }: Variant) => {
  const change = (((left - right) % 12) + 12) % 12;
  return change > 6 ? change - 12 : change;
};

export default defineRoom<Variant>({
  id: 'phase-the-pair',
  number: 36,
  title: 'Splitter and mirror',
  group: 'Light and mirrors',
  abilities: ['combined-mechanisms'],
  goal: 'Light both targets at the same time.',
  notes: 'The crank turns the splitter\'s turntable, and the idler gear between the turntables turns the mirror\'s with it. The idler rides on a collar that lifts it up its axle.',
  palette: 'harbour',
  size: [8, 3, 6],
  spawn: { at: [0, 0.2], look: [0, 0.55, ZB] },
  variants: [
    { left: 2, right: -2 }, // the splitter gains 4 stops on the mirror
    { left: 6, right: 4 }, // it gains 2
    { left: -2, right: 2 }, // it loses 4
  ],
  // Lift the idler, turn the splitter alone until the angle between the plates is right, lower the idler, and crank
  // the pair to where the mirror lights its target: the splitter then lights its own.
  solution: (variant) => [
    { click: 'idler', times: 1 },
    { click: 'crank', times: alone(variant) },
    { click: 'idler', times: -1 },
    { click: 'crank', times: variant.right },
  ],
  build(r, variant) {
    // The table, with a bearing boss under each turntable and the idler's axle between them (drawn only:
    // the idler turns on its collar, and the collar slides on the table).
    const tz = ZB + 0.05;
    const table = r.body({
      name: 'table', at: [0, 0, 0], fixed: true,
      parts: [
        part.box([2.7, 0.05, 0.9], { at: [0, TOP - 0.025, tz] }),
        ...[-1.27, 1.27].flatMap((x) => [-0.37, 0.37].map((dz) => part.box([0.06, TOP - 0.05, 0.06], { at: [x, (TOP - 0.05) / 2, tz + dz] }))),
        ...[XS, XM].map((x) => part.cylinder(0.07, YG - 0.02 - TOP, { at: [x, (TOP + YG - 0.02) / 2, ZB] })),
        part.cylinder(0.05, 0.012, { at: [0, TOP + 0.006, ZB] }),
        part.cylinder(0.014, 0.3, { at: [0, TOP + 0.15, ZB], visualOnly: true }),
        part.cylinder(0.024, 0.02, { at: [0, TOP + 0.3, ZB], visualOnly: true }),
      ],
    });

    // A turntable: a toothed platter, a stem, a frame holding a plate at beam height facing `yaw`, a cap on
    // top. The teeth are drawn at a fixed world phase so they interleave with the idler's at every stop.
    const turntable = (name: string, x: number, yaw: number, face: PartOpts) => r.body({
      name, at: [x, YG, ZB], rot: [0, yaw, 0], mass: 1.2, role: 'worked',
      parts: [
        part.gear(R, 0.04, 24, { rot: [0, -yaw, 0], color: 5, visualOnly: true }),
        part.cylinder(0.32, 0.03),
        part.cylinder(0.05, 0.05, { at: [0, 0.045, 0] }),
        part.cylinder(0.018, YB - 0.11 - YG - 0.07, { at: [0, (YB - 0.11 + YG + 0.07) / 2 - YG, 0] }),
        part.box([0.03, 0.03, 0.27], { at: [0, YB - 0.11 - 0.015 - YG, 0] }),
        part.box([0.016, 0.2, 0.25], { at: [0, YB - YG, 0], ...face }),
        part.box([0.03, 0.03, 0.27], { at: [0, YB + 0.11 + 0.015 - YG, 0] }),
        // Clips near the plate's ends, top and bottom, hold it in its frame.
        ...[-1, 1].flatMap((edge) => [-1, 1].map((end) => part.box([0.026, 0.014, 0.02], { at: [0, YB + edge * 0.105 - YG, end * 0.09], visualOnly: true }))),
        part.cylinder(0.04, 0.03, { at: [0, YB + 0.14 - YG, 0] }),
      ],
    });
    // Each plate starts as many stops short of lighting its target as the variant says.
    const splitter = turntable('splitter', XS, LIT_S - STEP * variant.left, { splitter: true });
    const mirror = turntable('mirror', XM, LIT_M - STEP * variant.right, { mirror: true });

    const tune = { stiffness: 300, damping: 14, maxForce: 30 };
    r.hinge(table, splitter, {
      at: [XS, YG, ZB], axis: [0, 1, 0], ...tune,
      stops: Array.from({ length: 49 }, (_, i) => deg((i - 24) * STEP)), start: 24, // a full turn either way
      handle: { name: 'crank', at: [0, YB + 0.155 - YG, 0] },
    });
    // The mirror's pivot is stiff: it turns only when the idler drives it, and stays where it is left.
    r.hinge(table, mirror, { at: [XM, YG, ZB], axis: [0, 1, 0], ...tune, friction: 3 });

    // The idler: a gear turning on a collar that slides up its axle, lifting the gear out of mesh. Its teeth
    // stand half a tooth round, so a gap faces each turntable's tooth.
    const collar = r.body({
      name: 'collar', at: [0, YG + 0.06, ZB], mass: 0.3, role: 'worked',
      parts: [part.cylinder(0.034, 0.05), part.cylinder(0.05, 0.012, { at: [0, 0.019, 0] })],
    });
    r.slide(table, collar, {
      at: [0, YG + 0.06, ZB], axis: [0, 1, 0], stops: [0, LIFT], start: 0,
      stiffness: 6000, damping: 700, maxForce: 60,
      handle: { name: 'idler', at: [0, 0, 0.034], normal: [0, 0, 1], look: 'slide' },
    });
    const idler = r.body({
      name: 'idler gear', at: [0, YG, ZB], mass: 0.6, role: 'worked', color: 2,
      parts: [
        part.gear(RI, 0.04, 16, { rot: [0, 360 / 32, 0], visualOnly: true }),
        part.cylinder(0.21, 0.03),
        part.cylinder(0.045, 0.07),
      ],
    });
    r.hinge(collar, idler, { at: [0, YG, ZB], axis: [0, 1, 0], ...tune, friction: 1 });

    // The lamp at the table's end, and the targets on the back wall, each facing its own turntable.
    r.emitter({ at: [-1.6, YB, ZB], dir: [1, 0, 0] });
    const h = ZB - WALL_Z;
    const a = r.receiver({ name: 'left target', at: [XS - h, YB, WALL_Z], facing: [1, 0, 1], radius: 0.13 });
    const b = r.receiver({ name: 'right target', at: [XM + h, YB, WALL_Z], facing: [-1, 0, 1], radius: 0.13 });
    r.goal(a.lit, b.lit);
  },
});
