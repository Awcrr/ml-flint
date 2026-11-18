//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Stepped-jaw gripper: a small gantry on a floor track carries two slabs at once, one pinched between its jaws and one
// riding on shelves above them, and has to set each down at its own station.
//
// The track runs away from the player down the room, seven stations 0.4 m apart, numbered 0 to 6 from the far end; the
// gantry starts at the middle one, home. On it a crosspiece rises 26 cm and falls, and from the crosspiece hang two
// jaws that open and close together, each on its own motor, at one click. Each jaw is a C: along its foot a pressing
// face 10 cm tall, and above it, its top 20 cm over the foot, a shelf that reaches 5 cm less far in. Closed, the faces
// pinch the small slab (2 kg) off its low plinth by friction alone, and the shelves stand 8 cm in under the edges of
// the wide slab (4 kg), which rests 1 cm above them on two pedestals, front and back of a station, that the jaws pass
// in between. Between face and shelf the jaw's inside slopes up and out, so the jaw steps back from face to shelf.
// Lifted, the gantry carries both. One stop open, the faces part 8 cm and the small slab drops at once, while the
// shelves, 0.38 m apart, still carry the 0.46 m slab by 4 cm a side; fully open, faces and shelves alike stand clear of
// it. So no stop lets go of the wide slab and keeps the small one. One stop closed from open lifts the wide slab alone,
// and with it on the shelves the jaws can be let down round the small slab on its plinth and closed on it underneath.
// But closed, they never come at the wide slab on a pair of pedestals, nor get past it: lifted, the jaws' feet pass
// 2.5 cm over an empty pedestal and stand 3 cm below the top of a wide slab set down on one, so the gantry shoves it
// off. Only open do they pass it, and open they carry nothing.
//
// So the wide slab goes onto the shelves before the small slab and comes off after it, and wherever it stands on its
// pedestals it closes the track to the small slab. Each variant has two plinths and two pairs of pedestals, and the
// wide slab starts on the pair at home; where the small slab starts and where the outlines stand change, and with them
// the answer:
//     v0  the small slab at home, under the wide    both lifted at once and carried past station 4 to the end of the
//         one; outlines: the wide slab at           track, the small slab let go there, and the gantry back to 4 for
//         station 4, the small at 6                 the wide one
//     v1  the small slab on a plinth at station 1;  the wide slab lifted alone and carried down the room to station 1,
//         outlines: the wide slab at 2, the small   let down round the small slab and closed on it; both carried back
//         at 5                                      past home to 5, the small slab let go, and the gantry back to 2
//                                                   for the wide one
//     v2  the small slab on a plinth at station 4;  the wide slab lifted alone and carried a station toward the player,
//         outlines: the wide slab at 1, the small   let down round the small slab and closed on it; both carried down
//         at 0                                      the room past station 1 to the end of the track, the small slab let
//                                                   go, and the gantry back to 1 for the wide one
// In each the wide slab's outline lies between the small slab's start and its outline, and in v1 and v2 so does home,
// where the wide slab starts, so the small slab must pass both with the wide slab riding above it; there is no other
// way. In v1 and v2 the small slab taken first on its own is stopped by the wide slab at home. With the wide slab set
// down in its outline first, the small slab is stopped there. Stopping at the wide slab's outline on the way with both
// aboard, to set the top slab down, drops the small slab onto the floor between the pedestals, below where the jaws'
// feet reach.
//
// No variant's answer opens another: each takes the slabs to stations where the others have other stands or none.
// Played on another variant, each leaves the small slab where it started and the wide slab let down 0.4 to 1.2 m from
// its outline, on the floor or on the small slab. A wrong try spoils the room until it is reset, so the three answers
// played one after another open it only if its own comes first. A player tells the variants apart by looking: whether
// the small slab waits between the jaws under the wide one, or on a plinth of its own, two stations down the room or
// one toward the player; and where the two outlines stand.
//
// The room asks the engine for more solver passes (physics), as a load gripped by friction on a travelling carriage
// creeps otherwise; the jaws close together with `with`, each squeezing, and the crosspiece rises and falls slowly
// enough that the pinched slab does not slip in the jaws, nor much when they come down on a pedestal mid-run. The wide
// slab lands square however it is let go, down or from the top of the lift: fully open, the faces stand 3 cm outside
// its edges, and the slope above each face sheds an edge that falls on it inward rather than holding it; each pedestal
// has a low cheek outside each of the slab's edges, sloping up and away from it; and slab and pedestals are slick
// against each other (the slab still grips the shelves), so a slab that lands off centre slides back down the cheek
// between them. Pedestals that are pairs of posts leave the small slab in sight under the wide one. The plinth under
// the small slab's outline is 4 mm lower than the one it starts on, so the gantry coming down never jams the slab on
// it. The carriage's motor is held to 50 N, so a gantry run into a pedestal before its lift is done jolts the slabs it
// carries less.

import { defineRoom, part } from '../core/builder.ts';
import type { SolutionStep } from '../core/types.ts';

const PITCH = 0.4;
const HOME = -0.8; // station 3, where the gantry starts; stations are numbered 0 to 6 from the far end
const zAt = (k: number) => HOME + (k - 3) * PITCH;

const P = 0.14; // a plinth's top: the small slab's underside
const P_END = P - 0.004; // the plinth under the small slab's outline
const FOOT = P - 0.01; // the jaws' feet, crosspiece down
const FACE_H = 0.1; // the pressing face
const SHELF_H = 0.2, SHELF_T = 0.03; // the shelf's top above the foot, and its thickness
const SMALL = [0.2, 0.08, 0.2] as const;
const WIDE = [0.46, 0.08, 0.4] as const;
const PED = FOOT + SHELF_H + 0.01; // the pedestals' tops: the wide slab's underside, 1 cm over the shelves
// Each pedestal pair has a low cheek outside each of the wide slab's edges, its top sloping up away from the slab, so
// a slab let down off centre slides back between them.
const CHEEK_IN = WIDE[0] / 2 + 0.005, CHEEK_OUT = CHEEK_IN + 0.025, CHEEK_H = 0.025;
// The lift: the jaws' feet go 2.5 cm clear over an empty pedestal's cheeks and stand 3 cm below the top of a wide slab
// on one.
const LIFT = SHELF_H + 0.06;
const CT = 0.06; // crosspiece thickness
const CB = PED + WIDE[1] + 0.05; // the crosspiece's underside, down: 5 cm over the wide slab on its pedestals
const JD = 0.2; // the jaws' depth along the track; pedestals stand 3 cm clear of them, front and back
const PED_IN = 0.13, PED_OUT = 0.19; // a pedestal's span along the track, out from its station

// Each face's distance from the centre line: open (3 cm outside the wide slab), one stop open, and gripping (the
// stop 16 mm inside the small slab, so each motor squeezes it).
const F_OPEN = 0.26, F_MID = 0.14, F_GRIP = 0.1 - 0.016;
const SHELF_IN = 0.05; // the shelf stops this much short of the face
const BACK = 0.15; // the spine's inner face, out from the face
const SPINE = 0.03;

const RAIL_X = 0.62;
const TOP = 0.95; // the gantry's top beam

/**
 * Where the stands are, by station. The gantry and the wide slab start at home, the wide slab on its pedestals there,
 * in every variant; the small slab starts on a plinth at home, under the wide slab, or at a station of its own.
 */
interface Variant {
  /** The plinth the small slab starts on. */
  small: number;
  /** The plinth the small slab's outline is on, 4 mm lower. */
  smallTo: number;
  /** The pedestals the wide slab's outline is on. */
  wideTo: number;
}

// The jaws' stops, and the crosspiece's.
const OPEN = 0, MID = 1, GRIP = 2;
const DOWN = 0, UP = 1;

/**
 * The answer: the wide slab onto the shelves first, if the small slab is not under it already (one stop closed, lifted,
 * carried to the small slab, let down round it and closed on it); then both lifted and carried to the small slab's
 * plinth, past the wide slab's pedestals, and the jaws opened a stop to let the small slab go; then back to the
 * pedestals to let the wide slab down.
 */
function solve(variant: Variant): SolutionStep[] {
  const steps: SolutionStep[] = [];
  const stops: Record<string, number> = { carriage: 3, crosspiece: DOWN, 'right jaw': OPEN };
  const clickTo = ({ handle, stop }: { handle: string; stop: number }) => {
    if (stop !== stops[handle]) steps.push({ click: handle, times: stop - stops[handle] });
    stops[handle] = stop;
  };
  if (variant.small !== 3) {
    clickTo({ handle: 'right jaw', stop: MID });
    clickTo({ handle: 'crosspiece', stop: UP });
    clickTo({ handle: 'carriage', stop: variant.small });
    clickTo({ handle: 'crosspiece', stop: DOWN });
  }
  clickTo({ handle: 'right jaw', stop: GRIP });
  clickTo({ handle: 'crosspiece', stop: UP });
  clickTo({ handle: 'carriage', stop: variant.smallTo });
  clickTo({ handle: 'crosspiece', stop: DOWN });
  clickTo({ handle: 'right jaw', stop: MID });
  clickTo({ handle: 'crosspiece', stop: UP });
  clickTo({ handle: 'carriage', stop: variant.wideTo });
  clickTo({ handle: 'crosspiece', stop: DOWN });
  clickTo({ handle: 'right jaw', stop: OPEN });
  return steps;
}

export default defineRoom<Variant>({
  id: 'stepped-jaw-gripper',
  number: 143,
  title: 'Stepped-jaw gripper',
  group: 'Cranes and grippers',
  abilities: ['planning'],
  goal: 'Leave each slab in its outline: the wide slab on a pair of pedestals, and the small slab on a plinth.',
  notes: 'The gantry runs along the track, the crosspiece rises and falls on it, and the two jaws open and close together. Each jaw is a C: its lower face presses a load between the jaws, and the shelf above it, set back from the face, carries a load laid across both shelves.',
  palette: 'workshop',
  size: [4, 2.6, 7],
  spawn: { at: [1.1, 1.9], look: [0, 0.3, -0.6] },
  physics: { pgsIterations: 12 },
  variants: [
    { small: 3, smallTo: 6, wideTo: 4 },
    { small: 1, smallTo: 5, wideTo: 2 },
    { small: 4, smallTo: 0, wideTo: 1 },
  ],
  solution: solve,
  build(r, variant) {
    const dark = '#6d6458';
    const JAW = '#3f6684';
    const steel = '#8f969c';

    // The track: two rails on sleepers, one sleeper at each station, and a buffer at each end.
    const z0 = zAt(0) - 0.35, z1 = zAt(6) + 0.35;
    r.body({
      at: [0, 0, (z0 + z1) / 2], fixed: true,
      parts: [
        ...[-RAIL_X, RAIL_X].map((x) => part.box([0.06, 0.03, z1 - z0], { at: [x, 0.015, 0], color: steel })),
        ...[0, 1, 2, 3, 4, 5, 6].map((k) => part.box([1.5, 0.012, 0.08], { at: [0, 0.006, zAt(k) - (z0 + z1) / 2], color: dark, visualOnly: true })),
        ...[-RAIL_X, RAIL_X].flatMap((x) => [z0 + 0.03, z1 - 0.03].map((z) => part.box([0.1, 0.09, 0.06], { at: [x, 0.045, z - (z0 + z1) / 2], color: dark, visualOnly: true }))),
      ],
    });

    // The gantry: a bogie on each rail, a post up from each and a beam across the top.
    const carriage = r.body({
      name: 'carriage', at: [0, 0, HOME], role: 'worked', mass: 20,
      parts: [
        ...[-RAIL_X, RAIL_X].flatMap((x) => [
          part.box([0.1, 0.08, 0.5], { at: [x, 0.075, 0] }),
          part.box([0.06, TOP - 0.115, 0.06], { at: [x, (TOP + 0.115) / 2, 0] }),
          ...[-0.17, 0.17].map((z) => part.cylinder(0.045, 0.03, { at: [x + Math.sign(x) * 0.065, 0.075, z], rot: [0, 0, 90], color: dark, visualOnly: true })),
          part.box([0.04, 0.3, 0.16], { at: [x, 0.25, 0], visualOnly: true }), // a gusset at the post's foot
        ]),
        part.box([2 * RAIL_X + 0.06, 0.08, 0.1], { at: [0, TOP + 0.04, 0] }),
        // The crosspiece's two hangers, drawn sliding up through the beam.
        ...[-0.3, 0.3].map((x) => part.cylinder(0.025, 0.06, { at: [x, TOP + 0.11, 0], color: dark, visualOnly: true })),
      ],
    });
    r.slide(r.room, carriage, {
      at: [0, 0.5, HOME], axis: [0, 0, 1], stops: [0, 1, 2, 3, 4, 5, 6].map((k) => (k - 3) * PITCH), start: 3,
      stiffness: 3000, damping: 1500, maxForce: 50,
      handle: { name: 'carriage', at: [RAIL_X + 0.03, 0.62, 0], normal: [1, 0, 0] },
    });

    // The crosspiece rides up and down between the posts, hung from the top beam on two rods.
    const crossY = CB + CT / 2;
    const rodLen = TOP + 0.14 - crossY;
    const crosspiece = r.body({
      name: 'crosspiece', at: [0, crossY, HOME], role: 'worked', mass: 4,
      parts: [
        part.box([2 * RAIL_X - 0.12, CT, 0.12]),
        ...[-RAIL_X, RAIL_X].map((x) => part.box([0.1, CT + 0.04, 0.1], { at: [x, 0, 0], visualOnly: true })), // sleeves round the posts
        ...[-0.3, 0.3].map((x) => part.cylinder(0.016, rodLen, { at: [x, rodLen / 2, 0], color: steel, visualOnly: true })),
      ],
    });
    r.slide(carriage, crosspiece, {
      at: [0, crossY, HOME], axis: [0, 1, 0], stops: [0, LIFT], start: 0,
      stiffness: 30000, damping: 12000, maxForce: 200,
      handle: { name: 'crosspiece', at: [0, 0, 0.06], normal: [0, 0, 1] },
    });

    // The jaws, built open. Each is one body: the pressing face along its foot, the shelf on top of it set back
    // from the face, the spine up the outside, and a shoe on the crosspiece.
    const OX = 0.09; // the jaw's origin, out from its face and up from its foot
    const OY = 0.05;
    const jaw = (s: -1 | 1, name: string) => {
      // A box from (x0, y0) to (x1, y1): out from the face, up from the foot.
      const box = (x0: number, x1: number, y0: number, y1: number, depth = JD, visualOnly = false) =>
        part.box([x1 - x0, y1 - y0, depth], { at: [s * ((x0 + x1) / 2 - OX), (y0 + y1) / 2 - OY, 0], visualOnly });
      return r.body({
        name, at: [s * (F_OPEN + OX), FOOT + OY, HOME], role: 'worked', color: JAW, mass: 1.5, friction: 0.8,
        parts: [
          // The face, and above it a slope up to the shelf's edge, so nothing comes to rest on the face's top.
          part.hull([[0, 0], [BACK, 0], [BACK, SHELF_H - SHELF_T], [SHELF_IN, SHELF_H - SHELF_T], [0, FACE_H]]
            .flatMap(([x, y]) => [-1, 1].map((z): [number, number, number] => [s * (x - OX), y - OY, (z * JD) / 2]))),
          box(SHELF_IN, BACK, SHELF_H - SHELF_T, SHELF_H),
          box(BACK, BACK + SPINE, 0, CB - FOOT),
          box(BACK - 0.04, BACK + SPINE + 0.01, CB - FOOT, CB - FOOT + CT + 0.02, 0.16, true), // the shoe on the crosspiece
        ],
      });
    };
    const left = jaw(-1, 'left jaw'), right = jaw(1, 'right jaw');
    const tune = { stiffness: 2500, damping: 300, maxForce: 120 };
    const closing = [F_OPEN, F_MID, F_GRIP].map((f) => F_OPEN - f);
    const handleAt = (s: -1 | 1): [number, number, number] => [s * (BACK + SPINE - OX), (FACE_H + SHELF_H) / 2 - OY, 0];
    const leftJaw = r.slide(crosspiece, left, {
      at: [-(F_OPEN + OX), FOOT + OY, HOME], axis: [1, 0, 0], stops: closing, start: 0, ...tune,
      handle: { name: 'left jaw', at: handleAt(-1), normal: [-1, 0, 0] },
    });
    r.slide(crosspiece, right, {
      at: [F_OPEN + OX, FOOT + OY, HOME], axis: [1, 0, 0], stops: closing.map((c) => -c), start: 0, with: leftJaw, ...tune,
      handle: { name: 'right jaw', at: handleAt(1), normal: [1, 0, 0] },
    });

    // The stations: a plinth for the small slab where it starts and where its outline is, and a pair of pedestals for the
    // wide slab at home and where its outline is.
    const plinth = (k: number, top: number) => r.box({ at: [0, top / 2, zAt(k)], size: [0.12, top, 0.12], fixed: true });
    const pedestals = (k: number) => {
      for (const s of [-1, 1]) {
        r.body({
          at: [0, 0, zAt(k) + s * (PED_IN + PED_OUT) / 2], fixed: true, friction: 0,
          parts: [
            ...[-0.15, 0.15].map((x) => part.box([0.07, PED, PED_OUT - PED_IN], { at: [x, PED / 2, 0] })),
            ...[-1, 1].map((sx) => part.hull([[CHEEK_IN, 0], [CHEEK_OUT, 0], [CHEEK_OUT, PED + CHEEK_H], [CHEEK_IN, PED]]
              .flatMap(([x, y]) => [-1, 1].map((z): [number, number, number] => [sx * x, y, (z * (PED_OUT - PED_IN)) / 2])))),
            part.box([0.4, 0.02, PED_OUT - PED_IN], { at: [0, 0.01, 0] }),
          ],
        });
      }
    };
    plinth(variant.small, P);
    pedestals(3);
    pedestals(variant.wideTo);
    plinth(variant.smallTo, P_END);

    const small = r.box({ name: 'small slab', at: [0, P + SMALL[1] / 2, zAt(variant.small)], size: [...SMALL], mass: 2, friction: 0.8, color: 5 });
    const wide = r.box({ name: 'wide slab', at: [0, PED + WIDE[1] / 2, HOME], size: [...WIDE], mass: 4, friction: 0.3, color: 3 });

    r.goal(
      r.outline(wide, { at: [0, PED + WIDE[1] / 2, zAt(variant.wideTo)] }),
      r.outline(small, { at: [0, P_END + SMALL[1] / 2, zAt(variant.smallTo)] }),
    );
  },
});
