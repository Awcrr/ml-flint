//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lift and weight box: a crate goes up on a lift whose counterweight can only be loaded while the lift is up.
//
// The lift platform rides two rails on the back wall inside a glass case that is open only below the height
// of a crate standing on the platform at the bottom, so a load goes on only when the platform is down. The crate
// stands on a pallet by the lift and goes down only there or into its place on the deck, and that place stays at the
// foot of the case: set into it while the platform is down, the crate stands square in the middle of the deck; while
// the platform is up, it stands on the floor under it, and the winch hauls the platform down only onto the crate
// until it is taken out again. A cable from the crosshead over the platform runs over two ceiling pulleys and down to
// a counterweight box in a glass shaft, open only by a hatch at the floor. An iron brick is bolted under the deck. The
// box has five places, three of them holding 2 kg weights, enough to hold the empty platform at the top; three more
// weights, of 2, 4 and 6 kg, stand in a rack by the hatch that has a place for every weight. All the iron is cast
// alike, 9 by 20 cm and 2.5 cm tall for each kilogram, so the brick and each weight show what they weigh. A weight
// goes down only into a place, in the box or the rack, and the box's places stay at the foot of the shaft, where the
// box stands while it is down: so a weight goes into the box only through the hatch, while the box is down, which is
// while the platform is up. Set into a place while the box is up, a weight lies on the shaft floor below it, and the
// box comes down onto it: a 4 or 6 kg one holds the box up and the platform short of the top until it is taken out
// again through the hatch. (Places carried up on the box would be in reach while it is up: through the shaft's glass,
// which stands too near them to keep the crosshair off, and by a solution's put, which does not look. And a crate
// that could be set down loose could be put by a solution straight onto the raised deck inside the case, turned
// square to the kerb, with the box loaded beyond every variant's answer, so it would go up without the winch.) A winch
// beside the lift winds a second cable that runs along the floor and up under the platform: it hauls the platform
// down and pays it back out, but it cannot push it up, and it hauls only so hard: against a box more than 8 kg
// heavier than the platform it does not turn at all.
//
// Two things must be found. First, the order. With only its three weights the box is too light to lift
// the crate in any variant, so the spare must go in while the box is down, before the platform comes down.
// Winched down first and loaded with the crate, the platform stays at the bottom with the box up out of reach
// until the crate comes off again. Taking weights out so the platform comes down by itself sends the box up out of
// reach too light for the crate, and only the reset recovers it. Second, which spare. The box must outweigh the
// platform and the crate, but not by so much that the winch cannot haul the empty platform down against it: box
// and weights must come to between 6 and 8 kg more than the platform, and the iron comes in 2 kg steps, so one
// load does, 7 kg more, which lifts the crate with 1 kg to spare and leaves the winch 1 kg in hand. The bare
// platform with the crate (15 kg) is just outweighed by the box with its three weights (16 kg), so the spare that
// goes in is the one as heavy as the brick under the deck, and the brick is what changes:
//     v0  a 4 kg brick, platform 13 kg   the 4 kg spare, 10 kg of weights in the box
//     v1  a 2 kg brick, platform 11 kg   the 2 kg spare, 8 kg in the box
//     v2  a 6 kg brick, platform 15 kg   the 6 kg spare, 12 kg in the box
// Every way of filling the box that comes to the same weight does as well (in v0 the 6 kg spare with one of the
// box's weights taken out, or the 4 and 6 kg spares alone), and nothing else: 2 kg lighter, the winch hauls the
// platform down but the crate stays at the bottom with it; 2 kg heavier, the winch will not turn and the platform
// stays at the top. So no load opens two variants, and each variant's is 2 or 4 kg off in the others: v1's leaves
// the crate down in v0 and v2, v2's stalls the winch in v0 and v1, and v0's does one in each. Nor does any answer
// lie on the way to another, and no load is ever added once the winch has the platform: the box takes a weight
// only at the foot of the shaft, so the winch hauls against the whole load, and each load is tried with the whole
// round of winch, crate and winch. A player tells the variants apart by the brick under the deck, at eye level
// while the platform is up, which is cast like one of the spares in the rack; or by trying, cheaply and undoably: a
// load too heavy shows at once, as the winch will not turn, and a weight taken out of the box puts it right; a load
// too light shows when the crate stays down, and the crate taken off again lets the platform rise and the box come
// back down.
//
// Masses (kg): weights 2, 2 and 2 in the box and 2, 4 and 6 in the rack, box 10, platform 9 with its brick of 2,
// 4 or 6, crate 6. Box and weights against platform: 16 to 13, 11 or 15 at the start; with the crate on and the
// answer in the box, 20 to 19, 18 to 17 or 22 to 21. The winch's motor holds 8 kg over the platform at its drum, so
// it hauls against the answer's 7 at its usual pace and cannot move against 9, however it is clicked; near its
// limit a click gives up when the drum gains too slowly, so it lags from about 7.6 and stalls from 7.7. The crate
// rises from 0.15 kg over balance. The weights ride in the box by contact, which the cable does not see, so the box
// is heavy beside its load to keep the cable from giving under it, and each cable is tied straight over or under
// its body's centre of mass: the brick hangs straight under it, with the winch's cable tied under the brick. Each
// weight stands on its underside, so each place takes any of them. A kerb on the deck and dividers in the box keep
// the crate and the weights from creeping out of place while they ride.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const WALL = -2.75; // the back wall
const H = 3.0;

// The lift: a deck on a carriage plate that rides two rails on the back wall, and a crosshead over the deck.
const LX = -1.35;
const PLATE_Z = WALL + 0.125; // the carriage plate's centre
const DECK: Vec3 = [0.62, 0.06, 0.56];
const LZ = PLATE_Z + 0.015 + DECK[2] / 2; // deck centre: the deck runs forward from the plate's face
const UP = 1.9; // deck top at the top of its travel
const DROP = 1.58; // travel
const DOWN = UP - DROP; // deck top at the bottom
const CRATE = 0.38;
const TRAY = CRATE / 2 + 0.015; // half the inside of the kerb round the crate's place on the deck
const KERB = 0.04;
const HEAD = CRATE + 0.04; // the crosshead's underside, above the deck top
const PANE_LOW = 0.76; // the glass case starts here: just above a crate standing on the deck at the bottom
const CASE_TOP = UP + HEAD + 0.12;
// The pallet the crate stands on at the start, on the floor to the left of the lift.
const PALLET_X = -2.15;
const PALLET_Z = WALL + 0.95;
const PALLET_W = 0.5;
const PALLET_H = 0.08;
const PALLET_YAW = 12;

// The counterweight: a box in a glass shaft with a hatch at the floor.
const BX = 0.95;
const BZ = WALL + 0.155;
const BOX_Y0 = 0.05; // the box's underside when it is down
const HATCH = 0.5;
const SHAFT_TOP = 2.2;
const SLOT = 0.11; // weights lie side by side in the box, this far apart
const FLOOR_T = 0.03;
const PLACE_Y = BOX_Y0 + FLOOR_T + 0.002; // a weight's underside in its place in the box
const BAIL = 0.3; // the bail's bar, where the cable is tied, above the box's underside
const RACK_PLACES = 6; // the rack by the hatch: a place for every weight
const RACK_SLOT = 0.12;
const RACK_T = 0.015; // the rack's tray
const RACK_OUT = 0.34; // the rack's middle, out in front of the shaft

// The iron: the weights and the brick under the deck are all cast alike, 9 by 20 cm and 2.5 cm tall for each
// kilogram, so each is as heavy as it looks.
const brick = (kg: number): Vec3 => [0.09, 0.025 * kg, 0.2];

// Masses (kg).
const BOX = 10;
const PLATFORM = 9; // without its brick
const CRATE_KG = 6;
const HAUL = 8; // the most the winch hauls against: how much heavier than the platform the box and its load are

interface Variant {
  /** The iron brick under the deck, kg: 2, 4 or 6, as the spare weights by the hatch are. */
  ballast: 2 | 4 | 6;
}
const VARIANTS: Variant[] = [{ ballast: 4 }, { ballast: 2 }, { ballast: 6 }];
const SPARES = [['weight 4', 2], ['weight 5', 4], ['weight 6', 6]] as const;
const spareOf = (v: Variant) => SPARES.find(([, kg]) => kg === v.ballast)![0];

// Ceiling pulleys.
const PY = 2.72;
const RP = 0.08;

// The winch: a drum on a stand beside the lift. One turn winds in 0.42 m.
const WX = -0.55;
const WY = 0.42;
const PER_TURN = 0.42;
const R = PER_TURN / (2 * Math.PI);
const RS = 0.035; // floor sheaves
const SY = 0.045;
const TURN = 2 * Math.PI;
const OVERHAUL = 0.06; // the last turn hauls this far past the platform's lowest point, so it sits hard down

const pathLength = (pts: Vec3[]) => pts.slice(1).reduce((n, p, i) => n + trig.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]), 0);

/** Centre of mass of a body's solid box parts, in body coordinates (the engine spreads mass by volume). */
function centreOfMass(parts: PartDef[]): Vec3 {
  let v = 0;
  const c: Vec3 = [0, 0, 0];
  for (const p of parts) {
    if (p.visualOnly || p.shape.kind !== 'box') continue;
    const vol = p.shape.size[0] * p.shape.size[1] * p.shape.size[2];
    v += vol;
    for (let i = 0; i < 3; i++) c[i] += vol * p.at[i];
  }
  return [c[0] / v, c[1] / v, c[2] / v];
}

export default defineRoom<Variant>({
  id: 'counterweight-first',
  number: 65,
  title: 'Lift and weight box',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'planning'],
  goal: 'Bring the crate up on the lift platform to its outline at the top.',
  notes: 'The lift platform and the counterweight box hang from the two ends of one cable over the ceiling pulleys. The winch hauls the platform down and pays it back out; it cannot push it up, and it hauls only so hard. The iron is all cast alike: a bigger piece is heavier.',
  palette: 'meadow',
  size: [6.5, H, 5.5],
  spawn: { at: [-0.15, 0.8], look: [-0.3, 1.3, WALL] },
  variants: VARIANTS,
  solution: (v) => [
    { take: spareOf(v) },
    { put: spareOf(v), at: [BX - SLOT, BOX_Y0 + FLOOR_T, BZ] },
    { click: 'winch', times: 4 },
    { take: 'crate' },
    { put: 'crate', at: [LX, DOWN, LZ] },
    { click: 'winch', times: -4 },
  ],
  build(r, v) {
    const iron = '#59626d';
    const steel = '#8d949b';

    // --- the lift -----------------------------------------------------------------------------------
    r.body({
      at: [LX, 0, WALL], fixed: true,
      parts: [
        ...[-0.2, 0.2].map((dx) => part.box([0.04, CASE_TOP, 0.05], { at: [dx, CASE_TOP / 2, 0.025], color: steel })),
        part.box([0.5, 0.05, 0.05], { at: [0, CASE_TOP + 0.025, 0.025], color: steel }),
      ],
    });

    const py = UP - DECK[1] / 2; // the platform's origin: the deck's centre at the top
    const dz = (z: number) => z - LZ;
    const plateH = DECK[1] + HEAD + 0.05;
    const headFront = DECK[2] / 2 - 0.18; // the crosshead reaches over the crate's middle and beyond
    const headBack = dz(PLATE_Z + 0.015);
    const solid: PartDef[] = [
      part.box(DECK),
      part.box([0.5, plateH, 0.03], { at: [0, -DECK[1] / 2 + plateH / 2, dz(PLATE_Z)] }),
      part.box([0.16, 0.05, headFront - headBack], { at: [0, DECK[1] / 2 + HEAD + 0.025, (headFront + headBack) / 2] }),
      // A low kerb round the crate's place, so it rides up square in the middle.
      ...[-1, 1].flatMap((s) => [
        part.box([2 * TRAY + 0.04, KERB, 0.02], { at: [0, DECK[1] / 2 + KERB / 2, s * (TRAY + 0.01)] }),
        part.box([0.02, KERB, 2 * TRAY], { at: [s * (TRAY + 0.01), DECK[1] / 2 + KERB / 2, 0] }),
      ]),
    ];
    const com = centreOfMass(solid);
    const AX = LX + com[0], AZ = LZ + com[2]; // where both cables meet the platform, over and under its centre of mass
    // The ballast: an iron brick bolted under the deck straight below the centre of mass, the winch's cable tied under it.
    const ballast = brick(v.ballast);
    const platform = r.body({
      name: 'lift platform', at: [LX, py, LZ], mass: PLATFORM + v.ballast, friction: 0.8,
      parts: [
        ...solid,
        part.box(ballast, { at: [com[0], -DECK[1] / 2 - ballast[1] / 2, com[2]], color: iron }),
        // Shoes round the rails, and the eyes the cables are tied to.
        ...[-0.2, 0.2].flatMap((x) => [0.03, plateH - 0.1].map((y) => part.box([0.08, 0.09, 0.075], { at: [x, y, dz(WALL + 0.07)], color: steel, visualOnly: true }))),
        part.cylinder(0.025, 0.02, { at: [com[0], DECK[1] / 2 + HEAD + 0.07, com[2]], rot: [90, 0, 0], color: steel, visualOnly: true }),
        part.box([0.05, 0.02, 0.04], { at: [com[0], -DECK[1] / 2 - ballast[1] - 0.01, com[2]], color: steel, visualOnly: true }),
      ],
    });
    r.slide(r.room, platform, { at: [LX, py, LZ], axis: [0, 1, 0], limits: [-DROP, 0], friction: 15 });

    // The glass case round the lift, open below PANE_LOW.
    const caseH = CASE_TOP - PANE_LOW;
    const caseY = (CASE_TOP + PANE_LOW) / 2;
    const front = LZ + DECK[2] / 2 + 0.05;
    const depth = front - WALL;
    r.body({
      name: 'lift case', at: [LX, 0, 0], fixed: true, role: 'glass',
      parts: [
        part.box([0.72, caseH, 0.012], { at: [0, caseY, front], clear: true }),
        ...[-1, 1].map((s) => part.box([0.012, caseH, depth - 0.02], { at: [s * 0.37, caseY, WALL + (depth - 0.02) / 2], clear: true })),
      ],
    });
    r.body({
      at: [LX, 0, 0], fixed: true,
      parts: [
        ...[-1, 1].map((s) => part.box([0.035, CASE_TOP + 0.02, 0.035], { at: [s * 0.37, (CASE_TOP + 0.02) / 2, front] })),
        ...[PANE_LOW - 0.015, CASE_TOP].flatMap((y) => [
          part.box([0.775, 0.03, 0.03], { at: [0, y, front], visualOnly: true }),
          ...[-1, 1].map((s) => part.box([0.03, 0.03, depth], { at: [s * 0.37, y, WALL + depth / 2], visualOnly: true })),
        ]),
      ],
    });

    // --- the counterweight -----------------------------------------------------------------------------
    // The shaft: glass all round except a hatch at the floor in front, with a glass roof.
    const shaftFront = BZ + 0.155;
    r.body({
      name: 'shaft', at: [BX, 0, 0], fixed: true, role: 'glass',
      parts: [
        ...[-1, 1].map((s) => part.box([0.012, SHAFT_TOP, shaftFront - WALL], { at: [s * 0.325, SHAFT_TOP / 2, (WALL + shaftFront) / 2], clear: true })),
        part.box([0.64, SHAFT_TOP - HATCH, 0.012], { at: [0, (SHAFT_TOP + HATCH) / 2, shaftFront], clear: true }),
        part.box([0.68, 0.02, shaftFront - WALL + 0.02], { at: [0, SHAFT_TOP + 0.01, (WALL + shaftFront) / 2 + 0.01], clear: true }),
      ],
    });
    r.body({
      at: [BX, 0, 0], fixed: true,
      parts: [
        ...[-1, 1].map((s) => part.box([0.03, SHAFT_TOP + 0.04, 0.03], { at: [s * 0.335, (SHAFT_TOP + 0.04) / 2, shaftFront] })),
        part.box([0.7, 0.04, 0.035], { at: [0, HATCH, shaftFront] }),
        part.box([0.7, 0.03, 0.035], { at: [0, SHAFT_TOP + 0.035, shaftFront], visualOnly: true }),
      ],
    });

    // The box: five places side by side, parted by low dividers, the front wall low so the weights show.
    const boxSolid: PartDef[] = [
      part.box([0.58, FLOOR_T, 0.26], { at: [0, FLOOR_T / 2, 0] }),
      part.box([0.58, 0.17, 0.02], { at: [0, 0.085, -0.12] }),
      part.box([0.58, 0.1, 0.02], { at: [0, 0.05, 0.12] }),
      ...[-1, 1].map((s) => part.box([0.02, 0.17, 0.26], { at: [s * 0.28, 0.085, 0] })),
      ...[-1.5, -0.5, 0.5, 1.5].map((k) => part.box([0.01, 0.035, 0.22], { at: [k * SLOT, FLOOR_T + 0.0175, 0] })),
    ];
    const bz = centreOfMass(boxSolid)[2];
    const box = r.body({
      name: 'counterweight box', at: [BX, BOX_Y0, BZ], mass: BOX, color: '#b9654f', friction: 0.8,
      parts: [
        ...boxSolid,
        // The bail: a bar over the box's centre of mass on two uprights.
        ...[-1, 1].map((s) => part.box([0.02, BAIL - 0.17, 0.03], { at: [s * 0.28, (BAIL + 0.17) / 2, bz] })),
        part.box([0.58, 0.03, 0.03], { at: [0, BAIL, bz] }),
        part.cylinder(0.02, 0.02, { at: [0, BAIL + 0.03, bz], rot: [90, 0, 0], color: steel, visualOnly: true }),
      ],
    });
    r.slide(r.room, box, { at: [BX, BOX_Y0, BZ], axis: [0, 1, 0], limits: [-0.04, DROP + 0.06], friction: 15 });

    // The rack by the hatch: a low tray with six places side by side, where weights out of the box are set down.
    const rackPlaceAt = (place: number): Vec3 => [BX + (place - (RACK_PLACES - 1) / 2) * RACK_SLOT, RACK_T + 0.002, shaftFront + RACK_OUT];
    r.body({
      at: [BX, 0, shaftFront + RACK_OUT], fixed: true, color: steel,
      parts: [
        part.box([RACK_PLACES * RACK_SLOT + 0.02, RACK_T, 0.25], { at: [0, RACK_T / 2, 0] }),
        ...Array.from({ length: RACK_PLACES + 1 }, (_, divider) => part.box([0.01, 0.03, 0.23], { at: [(divider - RACK_PLACES / 2) * RACK_SLOT, RACK_T + 0.015, 0] })),
      ],
    });

    // Six iron weights: three of 2 kg in the box, and in the rack one each of 2, 4 and 6 kg. Each stands on its
    // underside, so that any place takes any of them, and goes down only into a place.
    const weight = ({ name, kg, at }: { name: string; kg: number; at: Vec3 }) => {
      const size = brick(kg);
      return r.body({ name, at, mass: kg, carry: true, seatsOnly: true, color: iron, parts: [part.box(size, { at: [0, size[1] / 2, 0] })] });
    };
    const placeAt = (place: number): Vec3 => [BX + place * SLOT, PLACE_Y, BZ];
    const startingPlaces = [-2, 0, 2];
    const inBox = startingPlaces.map((place, index) => weight({ name: `weight ${index + 1}`, kg: 2, at: placeAt(place) }));
    const spareRackPlaces = [0, 2, 4];
    const spares = SPARES.map(([name, kg], index) => weight({ name, kg, at: rackPlaceAt(spareRackPlaces[index]) }));
    const weights = [...inBox, ...spares];
    // The box's five places are where they stand while the box is down, fixed at the foot of the shaft and not carried
    // up with it: a weight goes into the box only through the hatch, while the box is down. Set into a place while the
    // box is up, it lies on the shaft floor below it.
    for (const place of [-2, -1, 0, 1, 2]) {
      r.seat({ at: placeAt(place), radius: 0.14, accepts: weights, holding: inBox[startingPlaces.indexOf(place)] });
    }
    for (let place = 0; place < RACK_PLACES; place++) {
      r.seat({ at: rackPlaceAt(place), radius: 0.1, accepts: weights, holding: spares[spareRackPlaces.indexOf(place)] });
    }

    // --- cable and pulleys -----------------------------------------------------------------------------
    const BZC = BZ + bz;
    r.body({
      at: [0, 0, 0], fixed: true,
      parts: [
        part.cylinder(RP, 0.03, { at: [AX + RP, PY, AZ], rot: [90, 0, 0], color: steel }),
        part.cylinder(RP, 0.03, { at: [BX - RP, PY, BZC], rot: [90, 0, 0], color: steel }),
        part.box([0.04, H - PY, 0.03], { at: [AX + RP, (H + PY) / 2, AZ - 0.035] }),
        part.box([0.04, H - PY, 0.03], { at: [BX - RP, (H + PY) / 2, BZC - 0.035] }),
      ],
    });
    r.cable({
      points: [
        [platform, [AX, UP + HEAD + 0.05, AZ]],
        [r.room, [AX, PY, AZ]],
        [r.room, [AX + RP, PY + RP, AZ]],
        [r.room, [BX - RP, PY + RP, BZC]],
        [r.room, [BX, PY, BZC]],
        [box, [BX, BOX_Y0 + BAIL + 0.015, BZC]],
      ],
    });

    // --- the winch -------------------------------------------------------------------------------------
    const WZ = AZ;
    const stand = r.body({
      at: [WX, 0, WZ], fixed: true,
      parts: [
        part.box([0.34, 0.03, 0.34], { at: [0, 0.015, 0] }),
        ...[-1, 1].map((s) => part.box([0.16, WY + 0.07, 0.02], { at: [0, (WY + 0.07) / 2, s * 0.11] })),
      ],
    });
    const drum = r.body({
      name: 'winch drum', at: [WX, WY, WZ], mass: 4, role: 'worked',
      parts: [
        part.cylinder(R, 0.16, { rot: [90, 0, 0] }),
        ...[-1, 1].map((s) => part.cylinder(0.11, 0.016, { at: [0, 0, s * 0.08], rot: [90, 0, 0] })),
        part.cylinder(0.018, 0.12, { at: [0, 0, 0.14], rot: [90, 0, 0], color: steel, visualOnly: true }),
        part.box([0.02, 0.012, 0.15], { at: [0, R, 0], color: steel, visualOnly: true }),
      ],
    });
    const winch = r.hinge(stand, drum, {
      at: [WX, WY, WZ], axis: [0, 0, -1], stops: [0, 1, 2, 3, 4].map((k) => k * TURN),
      stiffness: 10, damping: 4.5, maxForce: HAUL * 9.81 * R,
      handle: { name: 'winch', at: [0, 0, 0.2], normal: [0, 0, 1] },
    });
    // Floor sheaves: one under the drum, one under the platform.
    r.body({
      at: [0, 0, WZ], fixed: true,
      parts: [
        part.cylinder(RS, 0.025, { at: [WX - R - RS, SY, 0], rot: [90, 0, 0], color: steel, visualOnly: true }),
        part.cylinder(RS, 0.025, { at: [AX + RS, SY, 0], rot: [90, 0, 0], color: steel, visualOnly: true }),
        part.box([0.03, SY, 0.05], { at: [WX - R - RS, SY / 2, -0.035], visualOnly: true }),
        part.box([0.03, SY, 0.05], { at: [AX + RS, SY / 2, -0.035], visualOnly: true }),
      ],
    });
    const winchPath: Vec3[] = [
      [WX - R, WY, WZ], [WX - R, SY, WZ], [WX - R - RS, SY - RS, WZ], [AX + RS, SY - RS, WZ], [AX, SY, WZ], [AX, UP - DECK[1] - ballast[1], WZ],
    ];
    r.cable({
      points: [...winchPath.slice(0, -1).map((p) => [r.room, p] as [null, Vec3]), [platform, winchPath[winchPath.length - 1]]],
      // Slack at the top; four turns haul the platform a little past its lowest point.
      length: pathLength(winchPath) + 4 * PER_TURN - DROP - OVERHAUL,
      drum: { joint: winch, radius: R },
    });

    // --- the crate ---------------------------------------------------------------------------------------
    // It stands on a pallet on the floor, and goes down only there or onto the deck at the bottom.
    const slat = '#a8784a';
    const palletRot: Vec3 = [0, PALLET_YAW, 0];
    const pallet = r.body({
      at: [PALLET_X, 0, PALLET_Z], rot: palletRot, fixed: true, color: '#8a6a45',
      parts: [
        ...[-1, 0, 1].map((runner) => part.box([PALLET_W, PALLET_H - 0.025, 0.06], { at: [0, (PALLET_H - 0.025) / 2, runner * (PALLET_W / 2 - 0.03)] })),
        part.box([PALLET_W, 0.025, PALLET_W], { at: [0, PALLET_H - 0.0125, 0] }),
      ],
    });
    const crateHome: Vec3 = [PALLET_X, PALLET_H + CRATE / 2 + 0.001, PALLET_Z];
    const crate = r.body({
      name: 'crate', at: crateHome, rot: palletRot, mass: CRATE_KG, carry: true, seatsOnly: true, color: '#c99a5b', friction: 0.8,
      parts: [
        part.box([CRATE, CRATE, CRATE]),
        ...[-1, 1].flatMap((s) => [
          part.box([CRATE + 0.01, 0.04, 0.03], { at: [0, s * 0.15, CRATE / 2 - 0.01], color: slat, visualOnly: true }),
          part.box([CRATE + 0.01, 0.04, 0.03], { at: [0, s * 0.15, -CRATE / 2 + 0.01], color: slat, visualOnly: true }),
          part.box([0.03, 0.04, CRATE + 0.01], { at: [CRATE / 2 - 0.01, s * 0.15, 0], color: slat, visualOnly: true }),
          part.box([0.03, 0.04, CRATE + 0.01], { at: [-CRATE / 2 + 0.01, s * 0.15, 0], color: slat, visualOnly: true }),
        ]),
      ],
    });
    // Set down on or near the deck at the bottom, the crate stands square in the middle of it. The landing is fixed at
    // the foot of the case and not carried up with the deck, so the crate goes onto the deck only while it is down:
    // set into the landing while the platform is up, it stands on the floor under it.
    r.seat({ name: 'landing', at: [LX, DOWN + CRATE / 2 + 0.012, LZ], radius: 0.4, accepts: [crate] });
    r.seat({ name: 'pallet', body: pallet, at: crateHome, rot: palletRot, radius: 0.3, accepts: [crate], holding: crate });

    r.goal(r.outline(crate, { at: [LX, UP + CRATE / 2, LZ], angle: 10 }));
  },
});
