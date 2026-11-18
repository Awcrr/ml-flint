//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Guyed mast: stand a guyed mast on three of its five stays.
//
// A timber mast stands on a gimbal in the middle of the room with a lantern on a bracket at its head, so left
// to itself it falls towards the lantern. A crutch standing in an iron shoe beside it holds it by a closed fork.
// Five stays run from the masthead to five iron sleds, each on its own steel track: four stand on a cross, two
// pairs straight across the mast from each other, and the fifth, the odd one, stands in the middle of one quarter
// of the cross. A loose sled just slides in when its stay pulls, so a stay holds nothing until a chock sits in the
// socket just inside its sled. A chock is a wedge: set in its socket it slides down the sloping floor against the
// sled, pushes it out until the stay is tight, and goes on pulling it tight; pulled harder, the sled shoves the
// chock back against the socket's inner wall and the stay holds. So a chocked stay pulls the masthead towards its
// sled and stops the mast leaning away from it, and nothing more: a stay only pulls. Three chocks lie upside down on
// a bench, and a chock put in a socket goes in right way up with its thick end out towards the sled, as the floor
// slopes, however it is carried: the sockets take it any way round, since which way round is no part of the room. The
// crutch goes in its rack, a shoe like its own by the wall, only turned to stand its foot in the slot.
//
// Three tight stays hold the mast only if they leave no half of the circle without a stay, and of the ten sets of
// three only one does: the odd sled's and the two arms of the cross across the mast from it, 135 degrees either
// side of it. Any other three pull the mast over as soon as the crutch comes away. A pair straight across, which
// looks balanced, plus a third pulls it over square to the pair's line, towards the third (the trap); any three
// arms of the cross hold such a pair, so the odd sled is always one of the three. The odd sled with the two arms
// beside it, or with one beside it and the next one on, leaves a half of the circle without a stay, and the mast
// goes over away from it. It falls 35 degrees or more and drags the loose sleds on the far side in. The room has
// five sleds, not six, because six always leave two sets that hold: with any set that holds, a sled anywhere but
// straight across from one of its three makes a second, and the three straight across make a second too (with six
// evenly spaced, every second sled, both ways).
//
// Variants. The cross stands the same in each, its arms at 0, 90, 180 and 270 degrees from +x towards +z (to the
// right, near, to the left and far, seen from where the player starts); the odd sled stands in a different quarter:
//     v0  odd sled near and to the right (45)    chocks at it, the left arm and the far arm
//     v1  odd sled near and to the left (135)    chocks at it, the far arm and the right arm
//     v2  odd sled far and to the left (225)     chocks at it, the right arm and the near arm
// Each answer needs its own odd sled, which no other variant has: played on another, a solution seats two chocks
// in two arms side by side, finds no socket for its third, and the mast falls between the two. No set of sockets
// that two variants share holds in either, since every set they share is three arms of the cross. A player tells
// the variants apart by looking at which quarter the odd sled stands in, or by trying: a wrong set throws the mast
// over within half a second of the crutch coming away, away from the half it leaves without a stay.
//
// The chocks tighten their stays: with slack stays and gravity alone, a mast let go upright only falls the way it
// already leans, so any three stays that happened to block the lantern's lean would hold it. A tight stay pulls
// whatever the mast does, so a wrong set pulls the mast off its outline within half a second of the crutch coming away,
// and a right set holds it. The goal also asks for all three chocks in sockets ("on three stays"), because a pair
// straight across on its own falls only by the lantern's lean, which is slow. The right set does not pull evenly: the
// two arms, a quarter turn apart, pull together 1.4 times as hard as one stay, straight against the odd sled's, so the
// odd sled's stay must take 1.4 times its chock's pull. The chocks' friction is 0.2, so the odd sled's chock holds
// where it settled under that pull and the mast stands within 0.3 degrees of upright; at 0.1 it would be shoved back
// against its socket's wall and the mast lean a degree. Each chock still slides down its socket by itself. The outline
// holds the mast to 1 degree and 3 cm: the right set stands within 0.3 degrees, and within 0.5 however fast its chocks
// go in and the crutch comes out. Moving one chock to another socket a moment after the crutch comes away can swing a
// falling mast back through upright on a wrong set; within 2 degrees that held for up to 0.97 s, nearly the goal's
// second, and within 1 it holds for at most 0.83 s.
//
// The crutch's foot is a broad board in a slot a millimetre wider, so it neither tips nor twists: a crutch that
// twisted in a square socket would let the fork swing a centimetre, enough to drag loose sleds in before the crutch
// came away. The stays have a centimetre of slack, more than the crutch's play, so no loose sled moves while
// the crutch holds. The sleds ride on damped slides clear of their tracks, so a dragged sled stops when the
// pull stops. A chock can follow its sled out 12 cm, so a wrong set goes on pulling until the mast is well over.

import { defineRoom, part, type BodyRef, type SeatRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const R = 1.6; // the sleds' centres from the mast
// Four sleds stand on a cross, at the same bearings (degrees, from +x towards +z) in every variant; the fifth, the odd
// one, stands in the middle of one quarter of it, a different quarter in each.
const CROSS = [0, 90, 180, 270];
interface Variant {
  /** The odd sled's bearing. */
  odd: number;
}
const VARIANTS: Variant[] = [{ odd: 45 }, { odd: 135 }, { odd: 225 }];
/** Every sled's bearing, going round from the right-hand arm. */
const bearingsOf = (variant: Variant) => [...CROSS, variant.odd].sort((first, second) => first - second);
/** The three stays that hold: the odd sled's, and the two arms of the cross across the mast from it. */
const answerOf = (variant: Variant) => [variant.odd, variant.odd + 135, variant.odd + 225].map((bearing) => bearing % 360);
const YP = 0.14; // the tracks' top
const SLED: Vec3 = [0.25, 0.12, 0.25]; // radial, height, across
const SLED_M = 4;
const SLACK = 0.01;
const OUT = 0.12; // a sled's travel outward from where it starts
const IN = 0.78; // and inward
const TRACK_IN = 0.62, TRACK_OUT = 1.92; // each sled's steel track, radii
const TRACK_W = 0.34;
const YG = 0.38; // the gimbal's pivot
const YTIE = 2.3; // the band at the masthead the stays are tied to
const MAST_TOP = 2.38;
const MAST_R = 0.06;
const MAST_M = 14;
const MID = (YG + MAST_TOP) / 2; // the mast's centre
const LIMIT = (20 * Math.PI) / 180;
const LEAN = 330; // the lantern stands out this way on its bracket, so the mast leans this way
const LANTERN_OUT = 0.14;
// The chocks: wedges that slide down a socket's sloping floor against a sled's inner face.
const ALPHA = 15; // the socket floor's slope, degrees
const TAN = trig.tan((ALPHA * Math.PI) / 180);
const C_LEN = 0.1, C_W = 0.15, C_HIN = 0.09; // radial length, width, height at the inner face
const C_HM = C_HIN + (C_LEN * TAN) / 2; // the chock's height through its middle
const CHOCK_M = 8;
const FACE0 = R - SLED[0] / 2; // a sled's inner face where it starts
const LIP = FACE0 - 0.004 - C_LEN - 0.002; // the socket's inner wall
const PIT_OUT = FACE0 + OUT + 0.03; // the socket's outer end
const D_IN = 0.035; // the socket floor's depth below the track at the inner wall
const floorY = (s: number) => YP - D_IN - (s - LIP) * TAN;
const SEAT_S = LIP + 0.002 + C_LEN / 2; // a seated chock's centre, 4 mm short of the sled
const TIE_Y = YP + 0.002 + SLED[1] + 0.025; // the eye on top of each sled
// The crutch: a broad foot standing in an iron shoe beside the mast, a pole, and a closed fork round the mast.
const CRUTCH_R = 0.34;
const FORK_Y = 1.9;
const FOOT_T = 0.04, FOOT_W = 0.24, SHOE_H = 0.6, PLAY = 0.001;
const POLE = 0.06;
// The bench with the chocks, and the crutch's rack.
const BENCH: Vec3 = [-2.85, 0.6, 0.25];
const RACK: Vec3 = [2.85, 0, 0.45];

const IRON = '#575d62';
const STEEL = '#a9b8c0';
const TIMBER = '#c98a55';

const rad = (d: number) => (d * Math.PI) / 180;
const dirOf = (deg: number): Vec3 => [trig.cos(rad(deg)), 0, trig.sin(rad(deg))];
/** A point at radius s along bearing deg, height y, and t across. */
const at = (deg: number, s: number, y: number, t = 0): Vec3 => {
  const u = dirOf(deg);
  return [s * u[0] - t * u[2], y, s * u[2] + t * u[0]];
};

export default defineRoom<Variant>({
  id: 'three-stays',
  number: 91,
  title: 'Guyed mast',
  group: 'Building and stacking',
  abilities: [],
  goal: 'Leave the mast standing upright in its outline, held by three of its stays. The crutch that props it goes in its rack.',
  notes: 'Each stay runs from the masthead to a sled on its steel track; a loose sled slides in when its stay pulls. A chock set in the socket inside a sled slides down against it and pulls its stay tight. A stay only pulls.',
  palette: 'harbour',
  size: [9, 3.4, 9],
  spawn: { at: [0.3, 4.1], look: [0, 0.75, 0] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => [
    // Each chock turned right way up from the bench, its thick end out towards its sled down the socket's slope; the
    // crutch turned to stand its foot in the rack's slot.
    ...answerOf(variant).flatMap((bearing, index): SolutionStep[] => [
      { take: `chock ${index + 1}` }, { put: `chock ${index + 1}`, at: at(bearing, SEAT_S, YP), rot: [0, -bearing, 0] },
    ]),
    { take: 'crutch' }, { put: 'crutch', at: [RACK[0], 0.02, RACK[2]], rot: [0, 90, 0] },
  ],
  build(r, variant) {
    // The gimbal: a plinth, and a ring that tips about x carrying the mast, which tips about z.
    const plinth = r.body({
      name: 'plinth', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        part.cylinder(0.2, YG - 0.12, { at: [0, (YG - 0.12) / 2, 0] }),
        part.box([0.03, 0.14, 0.08], { at: [0.11, YG - 0.04, 0], visualOnly: true }),
        part.box([0.03, 0.14, 0.08], { at: [-0.11, YG - 0.04, 0], visualOnly: true }),
      ],
    });
    const ring = r.body({
      name: 'gimbal ring', at: [0, YG, 0], mass: 1.5, color: IRON,
      parts: [
        part.ball(0.03),
        part.box([0.02, 0.03, 0.2], { at: [0.09, 0, 0], visualOnly: true }),
        part.box([0.02, 0.03, 0.2], { at: [-0.09, 0, 0], visualOnly: true }),
        part.box([0.2, 0.03, 0.02], { at: [0, 0, 0.09], visualOnly: true }),
        part.box([0.2, 0.03, 0.02], { at: [0, 0, -0.09], visualOnly: true }),
      ],
    });
    r.hinge(plinth, ring, { at: [0, YG, 0], axis: [1, 0, 0], limits: [-LIMIT, LIMIT], friction: 0.6 });

    // The mast, with the band the stays are tied to and the lantern on its bracket.
    const lean = dirOf(LEAN);
    const lx = lean[0] * LANTERN_OUT, lz = lean[2] * LANTERN_OUT;
    const top = MAST_TOP - MID;
    const mast = r.body({
      name: 'mast', at: [0, MID, 0], mass: MAST_M, color: TIMBER, angularDamping: 0.2,
      parts: [
        part.cylinder(MAST_R, MAST_TOP - YG + 0.05, { at: [0, -0.025, 0] }),
        part.cylinder(MAST_R + 0.02, 0.05, { at: [0, YTIE - MID, 0], color: IRON }),
        part.box([LANTERN_OUT + 0.03, 0.03, 0.04], { at: [lx / 2, top + 0.015, lz / 2], rot: [0, -LEAN, 0], color: IRON }),
        part.box([0.18, 0.24, 0.18], { at: [lx, top + 0.15, lz], rot: [0, -LEAN, 0], color: '#f2c14e' }),
        part.box([0.21, 0.03, 0.21], { at: [lx, top + 0.285, lz], rot: [0, -LEAN, 0], color: IRON }),
      ],
    });
    r.hinge(ring, mast, { at: [0, YG, 0], axis: [0, 0, 1], limits: [-LIMIT, LIMIT], friction: 0.6 });

    // The chocks, lying upside down on the bench.
    const chocks: BodyRef[] = [];
    for (let i = 0; i < 3; i++) {
      chocks.push(r.body({
        name: `chock ${i + 1}`, at: [BENCH[0], BENCH[1] + C_HM / 2 + 0.002, BENCH[2] - 0.35 + i * 0.35], rot: [180, 90, 0],
        mass: CHOCK_M, carry: true, friction: 0.2, color: '#b0563f', parts: [part.hull(chockPoints())],
      }));
    }

    // Five sleds, each on its steel track with a socket just inside it, and each tied to the masthead.
    const sockets: SeatRef[] = [];
    bearingsOf(variant).forEach((phi, k) => {
      const yaw = -phi;
      // Track coordinates: x out from the mast, y up, z across.
      const cheek = (TRACK_W - C_W - 0.03) / 2, pitMid = (LIP + PIT_OUT) / 2;
      const parts: PartDef[] = [
        part.box([LIP - TRACK_IN, YP, TRACK_W], { at: [(TRACK_IN + LIP) / 2, YP / 2, 0], color: STEEL }),
        part.box([TRACK_OUT - PIT_OUT, YP, TRACK_W], { at: [(PIT_OUT + TRACK_OUT) / 2, YP / 2, 0], color: STEEL }),
        // The socket: a floor sloping down outward, between two cheeks.
        part.box([(PIT_OUT - LIP) / trig.cos(rad(ALPHA)) + 0.02, 0.03, C_W + 0.03], {
          at: [pitMid - 0.015 * trig.sin(rad(ALPHA)), floorY(pitMid) - 0.015 * trig.cos(rad(ALPHA)), 0], rot: [0, 0, -ALPHA], color: IRON,
        }),
        part.box([PIT_OUT - LIP, YP, cheek], { at: [pitMid, YP / 2, (C_W + 0.03) / 2 + cheek / 2], color: IRON }),
        part.box([PIT_OUT - LIP, YP, cheek], { at: [pitMid, YP / 2, -(C_W + 0.03) / 2 - cheek / 2], color: IRON }),
        part.box([0.03, 0.004, TRACK_W], { at: [LIP - 0.015, YP + 0.002, 0], color: IRON, visualOnly: true }),
      ];
      const track = r.body({ name: `track ${k + 1}`, at: [0, 0, 0], rot: [0, yaw, 0], fixed: true, friction: 0, parts });
      const sledAt = at(phi, R, YP + 0.002 + SLED[1] / 2);
      const sled = r.body({
        name: `sled ${k + 1}`, at: sledAt, rot: [0, yaw, 0], mass: SLED_M, friction: 0.05, color: '#6f767c',
        parts: [part.box(SLED), part.box([0.05, 0.05, 0.012], { at: [0, SLED[1] / 2 + 0.025, 0], color: IRON, visualOnly: true })],
      });
      r.slide(track, sled, { at: sledAt, axis: dirOf(phi), limits: [-IN, OUT], friction: 10 });
      const tie = at(phi, R, TIE_Y), head = at(phi, MAST_R + 0.02, YTIE);
      r.rope(mast, sled, { anchorA: head, anchorB: tie, length: trig.hypot(tie[0] - head[0], tie[1] - head[1], tie[2] - head[2]) + SLACK });
      sockets.push(r.seat({
        name: `socket ${k + 1}`, body: track, at: at(phi, SEAT_S, floorY(SEAT_S) + 0.003 + C_HM / 2), rot: [0, yaw, 0], radius: 0.15, accepts: chocks,
        orient: 'any',
      }));
    });

    // The bench.
    r.body({
      at: [BENCH[0], 0, BENCH[2]], fixed: true, color: TIMBER,
      parts: [
        part.box([0.5, 0.05, 1.2], { at: [0, BENCH[1] - 0.025, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.05, BENCH[1] - 0.05, 0.05], { at: [sx * 0.2, (BENCH[1] - 0.05) / 2, sz * 0.55] }))),
      ],
    });

    // The crutch, standing in its shoe beside the mast: a slot just wider than its foot, so it neither tips nor
    // twists, and the fork round the mast holds it every way.
    const sx = FOOT_T + PLAY, sz = FOOT_W + PLAY, wall = 0.025;
    const shoe = (): PartDef[] => [
      part.box([sx + 2 * wall + 0.1, 0.02, sz + 2 * wall + 0.1], { at: [0, 0.01, 0] }),
      part.box([wall, SHOE_H, sz + 2 * wall], { at: [sx / 2 + wall / 2, SHOE_H / 2, 0] }),
      part.box([wall, SHOE_H, sz + 2 * wall], { at: [-sx / 2 - wall / 2, SHOE_H / 2, 0] }),
      part.box([sx, SHOE_H, wall], { at: [0, SHOE_H / 2, sz / 2 + wall / 2] }),
      part.box([sx, SHOE_H, wall], { at: [0, SHOE_H / 2, -sz / 2 - wall / 2] }),
    ];
    const cAt = at(LEAN, CRUTCH_R, 0);
    r.body({ at: cAt, rot: [0, -LEAN, 0], fixed: true, color: IRON, parts: shoe() });
    const gap = 2 * MAST_R + 0.006;
    const arm = CRUTCH_R - gap / 2;
    const crutch = r.body({
      name: 'crutch', at: [cAt[0], 0.021, cAt[2]], rot: [0, 180 - LEAN, 0], mass: 12, carry: true, friction: 0.5, color: '#b5814f',
      parts: [
        part.box([FOOT_T, SHOE_H + 0.05, FOOT_W], { at: [0, (SHOE_H + 0.05) / 2, 0] }),
        part.box([POLE, FORK_Y + 0.025 - SHOE_H, POLE], { at: [0, (FORK_Y + 0.025 + SHOE_H) / 2, 0] }),
        part.box([arm, 0.05, 0.05], { at: [arm / 2, FORK_Y, 0] }),
        part.box([gap + 0.06, 0.05, 0.03], { at: [CRUTCH_R, FORK_Y, gap / 2 + 0.015] }),
        part.box([gap + 0.06, 0.05, 0.03], { at: [CRUTCH_R, FORK_Y, -gap / 2 - 0.015] }),
        part.box([0.03, 0.05, gap], { at: [CRUTCH_R + gap / 2 + 0.015, FORK_Y, 0], color: IRON }),
      ],
    });
    r.seat({ name: 'crutch shoe', at: [cAt[0], 0.021, cAt[2]], rot: [0, 180 - LEAN, 0], radius: 0.15, accepts: [crutch] });

    // The crutch's rack: another shoe, by the wall.
    r.body({ at: RACK, rot: [0, 90, 0], fixed: true, color: IRON, parts: shoe() });
    r.seat({ name: 'rack', at: [RACK[0], 0.021, RACK[2]], rot: [0, 90, 0], radius: 0.3, accepts: [crutch], attach: 'weld' });

    r.goal(
      r.outline(mast, { at: [0, MID, 0], horizontal: 0.03, vertical: 0.03, angle: 1 }),
      r.outline(crutch, { at: [RACK[0], 0.021, RACK[2]], rot: [0, 90, 0] }),
      // On three stays: all three chocks in sockets.
      (sim) => sockets.filter((s) => s.holds()(sim)).length === 3,
    );
  },
});

/** The chock: a wedge-like block with a flat top and an underside sloping down towards its outer face (+x). */
function chockPoints(): Vec3[] {
  const pts: Vec3[] = [];
  for (const z of [-C_W / 2, C_W / 2]) {
    pts.push([-C_LEN / 2, C_HM / 2, z], [C_LEN / 2, C_HM / 2, z]);
    pts.push([C_LEN / 2, -C_HM / 2 - (C_LEN / 2) * TAN, z], [-C_LEN / 2, -C_HM / 2 + (C_LEN / 2) * TAN, z]);
  }
  return pts;
}
