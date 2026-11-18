//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Viaduct and tow lane: lay two slabs for a cranked rack to push caps onto, and keep the lane under them clear.
//
// Two stone loading ledges stand against the back wall, an iron cap on each. Between them a rack runs toward the
// player: a crank on an axle across the ledges turns a gear 0.45 m across that stands on the rack and drives it
// 9 cm a click, and the head on the rack's end pushes both caps along their ledges at once, across the seam at the
// ledges' ends and on over whatever lies beyond. It pushes and never pulls. Past each seam a corbel juts from the
// ledge's end. A slab set on it lies with its back end on the corbel and its length running out toward the player,
// its top a centimetre under the ledge; most of its weight lies beyond the corbel, so unless something holds up its
// outer end it tips about the corbel's edge, and a cap pushed onto it falls. Under the slabs a lane crosses the
// room, a curb along its back side; its front side is a long footing, 16 cm tall, that runs under the slabs' outer
// ends, with a seat under each slab and one between them. The cargo stands in the lane at its right end, beyond the
// right slab, chained over the curb to a carriage on a track behind it, 7.5 cm a click; the chain only pulls. The
// cargo's outline lies in the lane right under the left slab.
//
// Four uprights stand by the footing, all 36 cm deep: two narrow ones and a tall one, 32 cm wide, and a wide one
// 96 cm across. The tall one is 76 cm tall and reaches nothing. The others change between variants: each is a post,
// a low upright, or (the wide one in v2) 76 cm as well. A post, 60 cm, reaches exactly from the lane's floor to a
// slab: one under each slab, the deck lies level and the caps slide home. But then the cargo cannot get past the
// right post, and its outline is where the left one stands; an upright in the lane never leaves the cargo room
// beside it. So the deck cannot stand in the road. Its outer ends have to be carried from the footing, where a post
// is 16 cm too tall to go under a slab and only a low upright, 43 cm, fits, the footing making up the rest. Which
// of them are low is what changes:
//     v0  the wide one low, both narrow ones posts: centred on the footing, the wide one carries both slabs' outer ends
//         at once.
//     v1  both narrow ones low, the wide one a post: a narrow one on the footing under each slab.
//     v2  narrow upright 2 low, narrow upright 1 a post, the wide one 76 cm like the tall one. One low upright
//         carries one slab, and it has to be the left, since the cargo ends under that slab and it can never stand
//         on anything in the lane; so narrow upright 2 goes on the footing under the left slab. The right slab
//         stands on narrow upright 1 in the lane, which can go in only once the cargo is past it: tow first.
// Then eight clicks of the crank put both caps home, and fifteen of the carriage tow the cargo along the lane
// under both slabs into its outline. In v0 and v1 towing first works as well, and so does a post in the lane under
// the right slab once the cargo is past it, with a low upright on the footing under the left: in v0 the wide one on
// the left or middle seat and a narrow post, in v1 a narrow one and the wide post, set clear of the parked cargo.
//
// No variant's answer opens another. Each puts on the footing an upright that in the other two is a post or 76 cm,
// and a slab will not go down over it there; and v2's lane post is low in v1, where the right slab tips 9 degrees
// onto it and drops its cap 7 cm. Nor does any fixed way open two variants. A slab lies level only on a low upright
// on the footing or a post in the lane, and will not go down over anything taller there. The left slab can be held
// only from the footing, since the cargo ends under it and nothing beside the cargo, however turned, reaches under
// that slab; and on the footing only narrow upright 2 is low in two variants, v1 and v2, every other upright being a
// post or 76 cm in one of each pair. So a way that opened two variants would have narrow upright 2 on the footing
// under the left slab, in v1 and v2, and under the right slab as well: nothing else is low on the footing in both,
// and the only post in v1, the wide one, is 76 cm in v2. No narrow upright holds both slabs. The stations stand
// 40 cm either side of the rack, so the slabs' inner sides are 54 cm apart, wider than a narrow upright's 48 cm
// diagonal: set between them, turned any way and anywhere on the footing, it passes about 3 cm clear of each, and
// both tip. So the wide upright on the footing opens only v0, a narrow one on the footing with the other or with
// the wide one in the lane only v1, and narrow upright 2 on the footing with narrow upright 1 in the lane only v2.
// A player tells the variants apart by looking at the uprights, in view from the start: a low one is 43 cm, and a
// narrow one then hardly taller than it is wide; a post is 60 cm, level with a laid slab's underside, and a narrow
// one then nearly twice as tall as it is wide. Or by trying, cheaply and undoably: an upright set in a footing seat
// under a slab refuses the slab if it is a post or 76 cm, and takes it level if it is low.
//
// How it is built. Every height that could reach a slab is kept clear of it, uprights lying down too (one can be
// nudged off the footing and picked up as it lies): in every variant they are 32, 36, 43, 60, 76 and 96 cm tall in
// their various ways up, the lane floor is 60 cm under a slab and the footing 44, so on the footing only a low
// upright standing reaches, and in the lane only a post standing. The cargo is a 30 cm cube and no upright is less
// than 32 cm thick any way up, so anything resting on the parked cargo or bridging over it, from a pier in the lane
// beside it, tops out at 62 cm or more and a slab will not go over it; and the parked cargo is wider than the left
// slab, so nothing beside it reaches under that slab. A slab laid on anything short (a toppled upright on the
// footing) tilts about 3 degrees and drops its cap 2 cm, and the caps' outlines hold height to a centimetre and
// tilt to 2 degrees; sideways they allow 5 cm, a little over half a click. A slab goes only into a seat (a corbel
// or its rack), set there exactly, and a set-down that would put it into something too tall is refused; a footing
// seat stands an upright the right way up. A low upright stands 8 mm short of the deck, so that a player who has
// laid the deck on the lane posts can still set low ones into the footing's seats under the slabs and then take the
// posts away. The track behind the curb lies before a slab's centre of mass, with its cap on too, so a post there
// holds nothing; its rails also lift any post there 2 cm too tall. The uprights are heavy and the carriage's motor
// weak, so a cargo that meets an upright stops and the carriage stalls instead of shoving it. The chain is tied to
// the cargo's left face where its line passes through the cargo's middle, so its pull never turns the cargo, which
// slides along the slick curb.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

/** A box between two corners. */
const slab = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { color?: string | number; visualOnly?: boolean } = {}): PartDef =>
  part.box([x1 - x0, y1 - y0, z1 - z0], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

// Each station (ledge, cap, slab) stands this far either side of the rack: far enough that the slabs' inner sides,
// 27 cm out, pass about 3 cm clear of a narrow upright set between them turned any way (its diagonal is 48 cm).
const X = 0.4;
const SLAB: Vec3 = [0.26, 0.08, 1.7]; // across, thick, long
const DECK = 0.6; // a laid slab's underside: the corbel's top, a post's top in the lane, 8 mm over a low upright's on the footing
const LEDGE_TOP = DECK + SLAB[1] + 0.01; // the ledges stand 1 cm over a laid slab's top
const SEAM = -2.02; // the ledges' front ends
const BACK = SEAM - 1.48; // the back wall
const Z0 = SEAM + 0.02; // a laid slab's back end, on its corbel
const ZS = Z0 + SLAB[2] / 2; // a laid slab's centre
const CORBEL = Z0 + 0.1; // the corbel's front edge, which a slab tips about

// The bar: a crank on an axle across the ledges, its gear standing on the rack between them, the rack's head behind
// the caps.
const R_GEAR = 0.225; // the gear's pitch radius: 0.45 m across
const STEP = 0.09 / R_GEAR; // 9 cm of rack a click
const CLICKS = 8;
const STROKE = CLICKS * 0.09;
const Y_BAR = LEDGE_TOP + 0.015 + 0.05; // the rack and the head, whose underside clears the ledges by 1.5 cm
const GEAR_Y = Y_BAR + 0.025 + R_GEAR, GEAR_Z = SEAM - 0.63;
const AXLE = X + 0.17; // the axle's ends, either side of the middle, 4 cm past the ledges: the crank on the right one
const HEAD: Vec3 = [2 * X + 0.22, 0.1, 0.1]; // reaching 1 cm past each cap's outer side
const HEAD_Z = SEAM - 0.31;
const CAP: Vec3 = [0.2, 0.12, 0.2];
const CAP_Z = HEAD_Z + HEAD[2] / 2 + 0.01 + CAP[2] / 2; // each cap starts 1 cm ahead of the head
const CAP_END = CAP_Z + STROKE - 0.01; // and ends on its slab, 54 cm out from the slab's back end
// The rack reaches back to the wall, so it stays in mesh over the whole stroke.
const BAR_Z0 = BACK + 0.05, BAR_Z1 = HEAD_Z - HEAD[2] / 2;
const TEETH = 28;

// The lane, its curb, and the footing that is its front side.
const CURB = [SEAM + 0.66, SEAM + 0.74], LANE = [SEAM + 0.74, SEAM + 1.2], FOOT = [SEAM + 1.2, SEAM + 1.78];
const CURB_H = 0.08, FOOT_H = 0.16;
const LANE_X = [-1.6, 1.4], FOOT_X = 0.95;
const FOOT_Z = SEAM + 1.52; // the footing's seats, under the slabs' outer ends
const CARGO: Vec3 = [0.3, 0.3, 0.3];
const CARGO_Z = LANE[0] + CARGO[2] / 2; // against the curb
const TOW = 0.075, TOW_STOPS = 18, TOW_CLICKS = 15;
const CARGO_END = -X; // where fifteen clicks take the cargo, right under the left slab, from beyond the right one
const TOW_LAG = 0.008; // how far the cargo trails that, as its chain takes the load: the outline is centred on where it stops
const CARGO_X = CARGO_END + TOW_CLICKS * TOW;
// The carriage on its track behind the curb, and the chain from its front to the cargo's left face, tied where the
// chain's line passes through the cargo's middle.
const CHAIN = 0.52, CHAIN_Y = 0.13, CHAIN_DZ = 0.22;
const LEAD = Math.sqrt(CHAIN * CHAIN - CHAIN_DZ * CHAIN_DZ);
const TIE_Z = CARGO_Z - (CARGO[0] / 2) * (CHAIN_DZ / LEAD);
const CARRIAGE: Vec3 = [0.3, 0.14, 0.3], CARRIAGE_Y = 0.11;
const CARRIAGE_Z = TIE_Z - CHAIN_DZ - CARRIAGE[2] / 2;
const CARRIAGE_X = CARGO_X - CARGO[0] / 2 - LEAD;
const TRACK_X = [-1.35, 0.5];

const UPRIGHT_Z = FOOT_Z;
const LANE_Z = (LANE[0] + LANE[1]) / 2;
// The uprights' widths and depth, the same in every variant, and the heights they stand in the variants. A low one
// stands 8 mm short of the deck on the footing, so it can go in under a deck already laid on lane posts; a post
// reaches the deck exactly from the lane's floor; a tall one reaches neither.
const NARROW_W = 0.32, WIDE_W = 0.96, UPRIGHT_D = 0.36;
const LOW = DECK - FOOT_H - 0.008, POST = DECK, TALL = 0.76;

interface Variant {
  /** How tall narrow uprights 1 and 2 stand. */
  narrow: [number, number];
  /** How tall the wide upright stands. The tall upright is 76 cm in every variant. */
  wide: number;
}
const VARIANTS: Variant[] = [
  { narrow: [POST, POST], wide: LOW }, // the wide upright on the footing's middle seat carries both slabs
  { narrow: [LOW, LOW], wide: POST }, // the two narrow uprights on the footing, one under each slab
  { narrow: [POST, LOW], wide: TALL }, // tow first; narrow 2 on the footing under the left slab, narrow 1 in the lane
];
const SLAB_RACK_X = [-3.07, -2.77];

const OAK = '#c8925a';
const TIMBER = '#d9a66b';
const IRON = '#6f6a72';
const DARK = '#4a4448';

export default defineRoom<Variant>({
  id: 'viaduct-and-tow-lane',
  number: 142,
  title: 'Viaduct and tow lane',
  group: 'Building and stacking',
  abilities: ['spatial-cognition', 'quantitative-reasoning'],
  goal: 'Leave both caps in their outlines on the slabs and the cargo in its outline in the lane.',
  notes: 'The crank turns the gear, which drives the rack; its head pushes both caps along their ledges and on past the seams, and never pulls them back. A slab set on a corbel tips about the corbel\'s edge unless something holds up its outer end. The carriage tows the cargo along the lane on its chain, which only pulls.',
  palette: 'sherbet',
  size: [7, 3, 7],
  spawn: { at: [0.5, 2.2], look: [0, 0.5, -1.4] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    const move = (name: string, at: Vec3): SolutionStep[] => [{ take: name }, { put: name, at }];
    const deck: SolutionStep[] = [...move('slab 1', [-X, DECK + SLAB[1], ZS]), ...move('slab 2', [X, DECK + SLAB[1], ZS])];
    const crank: SolutionStep = { click: 'crank', times: CLICKS }, tow: SolutionStep = { click: 'carriage', times: TOW_CLICKS };
    const lowNarrows = (['narrow upright 1', 'narrow upright 2'] as const).filter((_, i) => v.narrow[i] === LOW);
    // The wide upright low: centred on the footing it carries both slabs' outer ends.
    if (v.wide === LOW) return [...move('wide upright', [0, FOOT_H, FOOT_Z]), ...deck, crank, tow];
    // Both narrow uprights low: one on the footing under each slab.
    if (lowNarrows.length === 2) return [...move(lowNarrows[0], [-X, FOOT_H, FOOT_Z]), ...move(lowNarrows[1], [X, FOOT_H, FOOT_Z]), ...deck, crank, tow];
    // One low: it carries the left slab from the footing, and the right one stands on a post in the lane, which can
    // go in only once the cargo is past it.
    const lanePost = v.narrow[0] === POST ? 'narrow upright 1' : 'narrow upright 2';
    return [tow, ...move(lowNarrows[0], [-X, FOOT_H, FOOT_Z]), ...move(lanePost, [X, 0, LANE_Z]), ...deck, crank];
  },
  build(r, v) {
    // The ledges, each with its corbel under the seam; the rack's guide between them; the axle's bearings on top.
    const ledgeParts: PartDef[] = [];
    for (const s of [-1, 1]) {
      const x0 = s * X - SLAB[0] / 2, x1 = s * X + SLAB[0] / 2;
      ledgeParts.push(slab(x0, x1, 0, LEDGE_TOP, BACK, SEAM));
      ledgeParts.push(slab(x0, x1, DECK - 0.08, DECK, SEAM, CORBEL));
      ledgeParts.push(part.hull([x0, x1].flatMap((x): Vec3[] => [[x, DECK - 0.24, SEAM], [x, DECK - 0.08, SEAM], [x, DECK - 0.08, CORBEL]])));
    }
    ledgeParts.push(slab(-0.07, 0.07, 0, Y_BAR - 0.035, BACK, SEAM - 0.4));
    for (const x of [-0.07, 0.035]) ledgeParts.push(slab(x, x + 0.035, Y_BAR - 0.035, Y_BAR + 0.02, BACK, SEAM - 0.4));
    for (const s of [-1, 1]) {
      ledgeParts.push(slab(s * X - 0.04, s * X + 0.04, LEDGE_TOP, GEAR_Y - 0.03, GEAR_Z - 0.05, GEAR_Z + 0.05, { color: IRON }));
      ledgeParts.push(part.cylinder(0.05, 0.08, { at: [s * X, GEAR_Y, GEAR_Z], rot: [0, 0, 90], color: IRON, visualOnly: true }));
    }
    const ledges = r.body({ name: 'ledges', at: [0, 0, 0], fixed: true, parts: ledgeParts });

    // The axle across the ledges in its two bearings, the gear on it standing on the rack, the crank on its right
    // end. Forward turns the gear's bottom toward the player, and the rack with it.
    const gear = r.body({
      name: 'gear', at: [0, GEAR_Y, GEAR_Z], mass: 4, role: 'worked',
      parts: [
        part.cylinder(0.025, 2 * AXLE, { rot: [0, 0, 90] }),
        part.cylinder(0.07, 0.06, { rot: [0, 0, 90] }),
        part.gear(R_GEAR, 0.04, TEETH, { rot: [0, 0, 90], visualOnly: true }),
      ],
    });
    const crank = r.hinge(ledges, gear, {
      at: [0, GEAR_Y, GEAR_Z], axis: [-1, 0, 0], stops: Array.from({ length: CLICKS + 1 }, (_, i) => i * STEP),
      stiffness: 300, damping: 100, maxForce: 200,
      handle: { name: 'crank', at: [AXLE, 0, 0], normal: [1, 0, 0] },
    });

    // The rack, its teeth up toward the gear, and the head across both caps.
    const barLen = BAR_Z1 - BAR_Z0, barMid = (BAR_Z0 + BAR_Z1) / 2;
    const pitch = (2 * Math.PI * R_GEAR) / TEETH;
    const teeth: PartDef[] = [];
    for (let z = BAR_Z0 + pitch / 2; z < BAR_Z1 - pitch / 2; z += pitch) {
      teeth.push(part.box([0.04, 0.02, pitch / 2], { at: [0, 0.035, z - barMid], visualOnly: true }));
    }
    const rack = r.body({
      name: 'rack', at: [0, Y_BAR, barMid], mass: 6, role: 'worked', friction: 0.3,
      parts: [part.box([0.05, 0.05, barLen]), ...teeth, part.box(HEAD, { at: [0, 0, HEAD_Z - barMid] })],
    });
    const bar = r.slide(ledges, rack, { at: [0, Y_BAR, barMid], axis: [0, 0, 1], limits: [-0.005, STROKE + 0.01], stiffness: 8000, damping: 500, maxForce: 250 });
    r.couple(crank, bar, R_GEAR);

    // The caps on their ledges.
    const cap = (name: string, s: number) => r.box({
      name, at: [s * X, LEDGE_TOP + CAP[1] / 2, CAP_Z], size: CAP, mass: 4, friction: 0.4, color: IRON, linearDamping: 0.5, angularDamping: 0.5,
    });
    const capL = cap('left cap', -1), capR = cap('right cap', 1);

    // The slabs on their rack by the left wall, and a seat on each corbel. A slab goes only into a seat.
    const rackY = 0.26;
    r.body({
      name: 'slab rack', at: [(SLAB_RACK_X[0] + SLAB_RACK_X[1]) / 2, 0, ZS], fixed: true, color: OAK,
      parts: [-0.55, 0.55].flatMap((z) => [
        slab(-0.32, 0.32, rackY - 0.06, rackY, z - 0.05, z + 0.05),
        slab(-0.3, -0.24, 0, rackY - 0.06, z - 0.03, z + 0.03), slab(0.24, 0.3, 0, rackY - 0.06, z - 0.03, z + 0.03),
      ]),
    });
    const slabs: BodyRef[] = SLAB_RACK_X.map((x, i) => r.box({
      name: `slab ${i + 1}`, at: [x, rackY + SLAB[1] / 2, ZS], size: SLAB, mass: 9, carry: true, seatsOnly: true, friction: 0.6, color: OAK,
    }));
    slabs.forEach((b, i) => r.seat({ name: `slab rack ${i + 1}`, at: [SLAB_RACK_X[i], rackY + SLAB[1] / 2, ZS], accepts: slabs, holding: b }));
    for (const s of [-1, 1]) r.seat({ name: s < 0 ? 'left corbel' : 'right corbel', at: [s * X, DECK + SLAB[1] / 2 + 0.001, ZS], radius: 0.3, accepts: slabs });

    // The curb behind the lane, slick so the cargo slides along it, and the footing in front of it with its three seats.
    r.body({
      name: 'curb', at: [0, 0, 0], fixed: true, friction: 0,
      parts: [slab(LANE_X[0], LANE_X[1], 0, CURB_H, CURB[0], CURB[1]), slab(LANE_X[0], LANE_X[1], 0, 0.002, LANE[0], LANE[1], { color: '#c98a7a', visualOnly: true })],
    });
    r.body({
      name: 'footing', at: [0, 0, 0], fixed: true,
      parts: [
        slab(-FOOT_X, FOOT_X, 0, FOOT_H, FOOT[0], FOOT[1]),
        ...[-X, 0, X].map((x) => slab(x - 0.06, x + 0.06, FOOT_H, FOOT_H + 0.002, FOOT_Z - 0.06, FOOT_Z + 0.06, { color: 2, visualOnly: true })),
      ],
    });

    // The uprights, standing on the floor beside the footing, each with its origin at its foot.
    const upright = (name: string, size: Vec3, x: number, mass: number) => r.body({
      name, at: [x, 0, UPRIGHT_Z], mass, carry: true, friction: 0.8, color: TIMBER, parts: [part.box(size, { at: [0, size[1] / 2, 0] })],
    });
    const uprights = [
      upright('narrow upright 1', [NARROW_W, v.narrow[0], UPRIGHT_D], -1.3, 12),
      upright('tall upright', [NARROW_W, TALL, UPRIGHT_D], -1.85, 15),
      upright('wide upright', [WIDE_W, v.wide, UPRIGHT_D], 1.55, 20),
      upright('narrow upright 2', [NARROW_W, v.narrow[1], UPRIGHT_D], 2.3, 12),
    ];
    for (const x of [-X, 0, X]) r.seat({ name: `footing ${x < 0 ? 'left' : x > 0 ? 'right' : 'middle'}`, at: [x, FOOT_H, FOOT_Z], accepts: uprights });

    // The cargo in the lane, with an eye where the chain is tied.
    const cargo = r.body({
      name: 'cargo', at: [CARGO_X, CARGO[1] / 2, CARGO_Z], mass: 6, friction: 0.3, linearDamping: 0.5, angularDamping: 2,
      parts: [
        part.box(CARGO),
        part.cylinder(0.02, 0.012, { at: [-CARGO[0] / 2 - 0.006, CHAIN_Y - CARGO[1] / 2, TIE_Z - CARGO_Z], rot: [0, 0, 90], color: DARK, visualOnly: true }),
      ],
    });

    // The track behind the curb and the carriage on it, with an eye for the chain on its front.
    r.body({
      name: 'track', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [-0.12, 0.12].map((dz) => slab(TRACK_X[0], TRACK_X[1], 0, 0.02, CARRIAGE_Z + dz - 0.015, CARRIAGE_Z + dz + 0.015)),
    });
    const carriage = r.body({
      name: 'carriage', at: [CARRIAGE_X, CARRIAGE_Y, CARRIAGE_Z], mass: 4, role: 'worked',
      parts: [
        part.box(CARRIAGE),
        ...[-0.1, 0.1].flatMap((dx) => [-0.12, 0.12].map((dz) => part.cylinder(0.035, 0.03, { at: [dx, -0.055, dz], rot: [90, 0, 0], color: DARK, visualOnly: true }))),
        part.cylinder(0.02, 0.012, { at: [0, CHAIN_Y - CARRIAGE_Y, CARRIAGE[2] / 2 + 0.006], rot: [90, 0, 0], color: DARK, visualOnly: true }),
      ],
    });
    r.slide(r.room, carriage, {
      at: [CARRIAGE_X, CARRIAGE_Y, CARRIAGE_Z], axis: [-1, 0, 0], stops: Array.from({ length: TOW_STOPS }, (_, i) => i * TOW),
      stiffness: 2500, damping: 700, maxForce: 60,
      handle: { name: 'carriage', at: [0, CARRIAGE[1] / 2, 0] },
    });
    r.cable({ name: 'chain', points: [[carriage, [CARRIAGE_X, CHAIN_Y, CARRIAGE_Z + CARRIAGE[2] / 2]], [cargo, [CARGO_X - CARGO[0] / 2, CHAIN_Y, TIE_Z]]] });

    // Tight on height and tilt, which tell a level slab from one resting on something short.
    const level = { vertical: 0.01, angle: 2, horizontal: 0.05 };
    r.goal(
      r.outline(capL, { at: [-X, DECK + SLAB[1] + CAP[1] / 2, CAP_END], ...level }),
      r.outline(capR, { at: [X, DECK + SLAB[1] + CAP[1] / 2, CAP_END], ...level }),
      r.outline(cargo, { at: [CARGO_END + TOW_LAG, CARGO[1] / 2, CARGO_Z], horizontal: 0.05 }),
    );
  },
});
