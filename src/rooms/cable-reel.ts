//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cable reel: haul a reel by its own cable, and make it roll away from the winch that hauls it, onto its outline.
//
// A cable reel stands on its rails, its cable wound under the hub. The cable leaves the underside of the hub, rises to
// a sheave at the head of a boom, runs down the boom to the pin at its heel and drops from there to a hand winch at the
// foot of the boom's post. Which way a pulled reel rolls depends only on which side of its floor contact the line of
// the cable's pull passes (along the cable, tangent to the hub). So hauling rolls the reel until the cable rises from
// it at the angle whose cosine is the hub's radius over the flanges', where that line passes through the contact, and
// the winch stops there: toward the winch if the cable rose more gently, away from it if more steeply. The boom's head
// moves on a circle round its heel pin, and each angle of the boom has its own resting place for the reel, which
// hauling reaches from either side; it lies farthest from the winch with the boom square to the reel's resting line.
// The outline is there.
//
// The boom hangs from its luffing rope, which runs from an eye by the head over a sheave at the top of a mast above the
// heel pin and down to the luffing winch on the post. Each click of the luffing winch pays out rope and lets the boom
// down to its next stop, and a pawl on a ratchet wheel at the heel lets the boom go down but never up: a click back on
// the luffing winch does nothing. The boom has nine stops: leaning a little out over the rails, where it starts, and
// two more, evenly down to the first stop square to a variant's resting line; one square to each variant's line; one
// halfway between each two of those; and one as far again below the lowest. Beside the rails is a catch: a sprung bolt
// across the end of a stub on the axle, just winch-side of it, its tip bevelled on the side the stub comes from. A reel
// that rolls 5 cm toward the winch pushes the bolt aside and passes it; the bolt springs back behind the stub and holds
// the reel there until the room is reset.
//
// The variants change the hub, seen through the spoked flanges, and with it the stop that answers and the outline. The
// reel starts 10 to 13 cm winch-side of its outline, the catch just behind it, so the reel, its rails and the catch
// stand in a different place in each:
//     v0  a middling hub, 0.25 m   rests where the cable rises at 60 degrees   the boom let down five stops (150°)
//     v1  a fat hub, 0.40 m        at 37 degrees                               three stops (127°)
//     v2  a thin hub, 0.05 m       at 84 degrees                               seven stops (174°)
// Hauled to the end with the boom at each stop, the reel comes to rest this far short of its outline (cm), or is
// caught:
//     stop    0       1       2       3       4       5       6       7       8
//     v0      caught  caught  caught  caught  6.5     on      7.3     caught  caught
//     v1      caught  caught  6.1     on      9.5     caught  caught  caught  caught
//     v2      caught  caught  caught  caught  caught  caught  6.3     on      6.3
// So the stops either side of each answer roll its reel most of the way, but leave it 6 cm or more from the outline,
// which holds it to 3 cm, and every stop farther off catches it. From the stop above the answer the boom can still be
// let down onto it; from the stop below, the pawl will not let it back up. No answer lies at either end of the boom's
// travel, so a boom left at the start, or let all the way down, is wrong for every variant.
//
// No plan opens two variants without a reset. A variant opens only with the boom at its stop and the winch hauled until
// its reel lies on the outline. The boom passes the answers in the order v1, v0, v2, and each answer catches the reels
// of the variants below it before its own reel comes onto the outline: with the boom at v1's stop the thin reel is
// caught with the winch 10.3 stops in, the middling one at 11.3, and the fat one is on its outline at 13.8 (the 11th,
// 12th and 14th clicks); at v0's stop the thin reel is caught at 19.8 and the middling one is on its outline at 21.8
// (the 20th and 22nd). Once the boom is let down past a variant's stop it never stands there again. So a plan that has
// opened one variant has caught every variant below it and let the boom down past every one above.
//
// A player tells the variants apart by the hub's size and the outline's place: the cable has to rise from the outline
// at the hub's angle, and the answer is the stop that puts the boom's head on that line, square to it. Or by trying, at
// the cost of a reset: a wrong stop catches the reel, or, next to the answer, rolls it most of the way and leaves it 6
// to 10 cm short. Every reel rolls toward the winch when hauled at the start, and the catch keeps it there.
//
// Why a boom, a catch and a pawl. Along any straight track the resting place moves steadily one way as the block does,
// so one end stop rolls every reel farthest, and whoever knew the obedient spool could open the room at that stop
// without looking; on the boom's circle which stop rolls it farthest depends on the hub. But nothing about a reel on
// one cable remembers where it has been: hauled at any stop it goes to that stop's resting place, from either side. If
// the boom swung both ways by clicks and nothing caught the reel, letting the boom down to its lowest stop, hauling to
// the end and raising it a stop at a time would carry each variant's reel onto its outline in turn, and so would
// letting it down a stop at a time and hauling at each: one plan would open all three. The catch makes rolling toward
// the winch final, and the pawl makes letting the boom down final. The answers' resting lines lie only 23 or 24 degrees
// apart, so another answer's stop rolls a reel no more than 13 to 15 cm past its start toward the winch: each reel
// starts just short of its own outline, with the catch close behind.
//
// How it is built. The axle runs on a slide along the track; its frame is a broad, thin sled sunk in the floor, out of
// sight and touching nothing (the floor is the room, the slide's partner). The sled carries the frame's mass, so the
// cables' pulls on it act at its centre of mass instead of spinning a thin rod. Rolling without slipping is two tapes
// under the floor, from the sled to each end of the track, wound on the reel at the flanges' radius: the reel's turn
// and the axle's travel are held together both ways, so a torque on the hub moves the reel along. The cable's hub end
// is fixed under the axle with the reel turning as its drum, so it pulls the axle along the line from the hub's
// underside and turns the reel as a cable off the hub would, and the reel rests as worked out above. The cable passes
// the boom's heel on its pin, so moving the boom changes only its run to the reel. The flanges are spoked wheels so the
// hub shows; their rims clear the rails by 3 mm. The boom swings free on its heel pin, on a ratchet that holds the
// lowest it has reached, and its luffing rope holds it at each stop to a few hundredths of a degree, giving a tenth or
// so under the haul; a click back on the luffing winch lifts it a third of a degree at most, for a moment. The catch's
// bolt slides across in a guide, drawn back by a 1 N spring, and stub and bolt are frictionless, so the stub's push
// takes the bolt out over its bevel.
//
// Near its resting place the reel is drawn in softly, the more so the fatter the hub (the cable it needs shortens as
// the square of its distance from there), and a winch that makes no headway for half a second gives up the stop it was
// sent to. So each variant's cable is cut to length: the winch's last stop lies a fifth of a stop past the cable at its
// shortest with the reel on the outline, and hauling to it, or any number of clicks past it, leaves the winch pulling
// and the reel drawn onto the outline. The fat reel's cable is a whole stop longer than that, for more room at its stop
// between the middling reel caught and the fat one at rest. Under the pull the boom gives 8 to 9 mm of cable (`give`,
// measured). The winch pulls 600 N, and the reel and its frame are light (4 kg) and dragged at 70 N per m/s: so hauled
// hard at the fat reel's stop, the middling reel crosses the catch before the winch gives up (a 16 kg reel dragged at
// 100 N per m/s and pulled at 450 N stalls under the bolt), and a reel left coasting by a slackened cable soon stops:
// letting the boom down past the answer in the middle of a haul at the stop beside it never brought the reel within 5.3
// cm of its outline.

import { defineRoom, part } from '../core/builder.ts';
import type { SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -1.7; // the line the reel rolls along and the cable runs in
const R = 0.5; // flange radius
const RAIL = 0.04; // the rails the flanges roll on
const AXLE_Y = RAIL + R + 0.003;
const PIVOT: Vec3 = [3.4, 1.5, Z]; // the boom's heel pin, on its post by the winch
const BOOM = 2.8; // heel pin to head sheave
const START = 99; // the boom's angle at its first stop, degrees from level, measured out over the rails
const RW = 0.1; // winch drum radius
const W: Vec3 = [PIVOT[0] + RW, 0.45, Z]; // the winch drum's centre, under the heel pin
const PITCH = Math.PI / 3; // the winch's stops: 10.5 cm of cable each
const OUT = 4; // stops the winch can pay out from its start
const IN = 50; // stops it can haul in
const SLED_Y = -0.1;
const TENSION = 600; // the most the winch pulls, newtons
const DAMP = 70; // the reel's drag along its track, newtons per metre per second
const LEAD = 0.2; // the winch's last stop lies this much of a stop past where the cable is shortest
const STUB = 0.4; // the axle's stub, out past the near flange, that the catch takes; it reaches 4 cm either side
const STUB_W = 0.02; // the stub's breadth
const BOLT = 0.02; // the catch's bolt, its thickness along the rails
const BOLT_LENGTH = 0.15;
const BEVEL = 0.025; // how far the bevel on the bolt's tip runs back along it, across its thickness
const TIP = 0.42; // how far out the bolt's tip stands from the cable's line, 2 cm across the stub's end
const GAP = 0.01; // between the stub and the bolt at the start
const LATCH = STUB_W + GAP + BOLT; // how far the reel rolls toward the winch before the bolt snaps behind the stub
const NEAR_GO = 0.06; // and how much farther it can roll, to the chock
const FAR_GO = 0.1; // how far it could roll away from the winch past its outline, to the other chock
const MAST: Vec3 = [PIVOT[0] + 0.1, 4.55, Z]; // the sheave at the top of the mast over the heel pin, for the luffing rope
const LUFF_AT = BOOM - 0.1; // the luffing rope's eye on the boom, just inboard of the head
const RL = 0.12; // the luffing winch's drum
const LW: Vec3 = [PIVOT[0] + 0.34, 1.9, Z]; // and its centre, on the post
const METAL = '#7d7470';
const WOOD = '#d9a56b';

interface Variant {
  /** The hub's radius, where the cable leaves its underside. */
  hub: number;
  /** How far the reel stands from its outline at the start, toward the winch. */
  travel: number;
  /** How much more cable the winch takes in, metres, because the boom gives under the pull (measured). */
  give: number;
  /** Whole stops of cable more than the reel needs, for more room at its stop before the reels below it are caught. */
  spare: number;
}
// A middling hub, a fat one and a thin one; each rests farthest out with the boom at a different stop (see above).
const VARIANTS: Variant[] = [{ hub: 0.25, travel: 0.13, give: 0.009, spare: 0 }, { hub: 0.4, travel: 0.12, give: 0.008, spare: 1 }, { hub: 0.05, travel: 0.1, give: 0.009, spare: 0 }];
/** The angle above level, degrees, at which a hauled reel with this hub comes to rest: cos = hub / flange. */
const restAngle = (hub: number) => (trig.acos(hub / R) * 180) / Math.PI;
/** The boom's angles square to each reel's resting line, highest first. */
const SQUARE = VARIANTS.map((v) => 90 + restAngle(v.hub)).sort((a, b) => a - b);
const ABOVE = 3; // steps from the start evenly down to the first of those
const halfway = ({ from, to }: { from: number; to: number }) => (from + to) / 2;
/** The boom's stops, degrees: its start and two more, the three square stops, one halfway between each two, one below. */
const ANGLES = [
  ...Array.from({ length: ABOVE }, (_, i) => START + (i / ABOVE) * (SQUARE[0] - START)),
  SQUARE[0], halfway({ from: SQUARE[0], to: SQUARE[1] }), SQUARE[1], halfway({ from: SQUARE[1], to: SQUARE[2] }), SQUARE[2],
  halfway({ from: SQUARE[2], to: 2 * SQUARE[2] - SQUARE[1] }),
];
const stopOf = (v: Variant) => ANGLES.indexOf(90 + restAngle(v.hub));
/** The point `distance` along the boom from its heel pin with the boom at `angle`. */
const alongBoom = ({ angle, distance }: { angle: number; distance: number }): [number, number] =>
  [PIVOT[0] + distance * trig.cos((angle * Math.PI) / 180), PIVOT[1] + distance * trig.sin((angle * Math.PI) / 180)];
const headAt = (angle: number) => alongBoom({ angle, distance: BOOM });
/** How long the luffing rope runs from the mast's sheave to its eye on the boom at `angle`. */
const luffRun = (angle: number) => {
  const [eyeX, eyeY] = alongBoom({ angle, distance: LUFF_AT });
  return trig.hypot(eyeX - MAST[0], eyeY - MAST[1]);
};
/** Where the hauled reel comes to rest under the boom at `angle`: where the line from the hub's underside is at its rest angle. */
function restX(v: Variant, angle: number): number {
  const [hx, hy] = headAt(angle);
  const t = (restAngle(v.hub) * Math.PI) / 180;
  return hx - (hy - (AXLE_Y - v.hub)) / trig.tan(t);
}
/** The outline: where the reel rests with the boom square to its line. */
const outlineX = (v: Variant) => restX(v, ANGLES[stopOf(v)]);
/** The reel's start: a little winch-side of its outline. */
const startX = (v: Variant) => outlineX(v) + v.travel;
/** How much cable the winch takes in to bring the reel to rest on its outline from the start. */
function haul(v: Variant): number {
  const low = AXLE_Y - v.hub, x0 = startX(v), e = outlineX(v);
  const [h0x, h0y] = headAt(START), [h1x, h1y] = headAt(ANGLES[stopOf(v)]);
  return trig.hypot(h0x - x0, h0y - low) - trig.hypot(h1x - e, h1y - low) + (v.hub / R) * (x0 - e) + v.give;
}
/** The winch stop that last takes in cable: just past the reel coming to rest on its outline. */
const lastStop = (v: Variant) => Math.ceil(haul(v) / (PITCH * RW) + LEAD) + v.spare;

export default defineRoom<Variant>({
  id: 'cable-reel',
  number: 77,
  title: 'Cable reel',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms'],
  goal: 'Roll the cable reel onto its outline.',
  notes: 'The reel rolls on its rails without slipping. Its cable comes off the underside of the hub, runs up to the sheave at the head of the boom, down the boom to its heel and down to the winch. The boom hangs from its luffing rope, which the luffing winch pays out to let it down a stop at a time; a pawl at its heel lets it down but never up. The catch beside the rails lets the axle by toward the winch, and not back. A slack cable cannot push.',
  palette: 'sherbet',
  size: [8, 4.7, 7],
  spawn: { at: [0.3, 3.2], look: [0.3, 2.0, Z] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { click: 'boom', times: stopOf(v) },
    { click: 'winch', times: lastStop(v) },
  ],
  build(r, v) {
    const X0 = startX(v), FAR = v.travel + FAR_GO;
    const NEAR = LATCH + NEAR_GO;
    const LOW = AXLE_Y - v.hub; // where the cable leaves the hub's underside
    // Rails for the flanges, with a chock across each at the ends of the reel's travel.
    const railX0 = X0 - FAR - R - 0.2, railX1 = X0 + NEAR + R + 0.2;
    const chock = (x: number) => part.box([0.08, 0.1, 0.09], { at: [x, RAIL + 0.05, 0] });
    for (const s of [-1, 1]) {
      r.body({
        at: [0, 0, Z + s * 0.265], fixed: true,
        parts: [
          part.box([railX1 - railX0, RAIL, 0.09], { at: [(railX0 + railX1) / 2, RAIL / 2, 0] }),
          chock(X0 + NEAR + 0.32 + 0.04),
          chock(X0 - FAR - 0.32 - 0.04),
        ],
      });
    }

    // The reel turns on an axle that runs along the track; the axle's frame is the sled under the floor. A stub of
    // the axle stands out past the near flange, where the catch takes it.
    const axle = r.body({
      name: 'axle', at: [X0, AXLE_Y, Z], mass: 1.5, friction: 0, role: 'fixed', color: METAL,
      parts: [
        part.box([3, 0.004, 2], { at: [0, SLED_Y - AXLE_Y, 0] }),
        part.cylinder(0.035, 0.7, { rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(0.06, 0.03, { at: [0, 0, 0.33], rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(0.06, 0.03, { at: [0, 0, -0.33], rot: [90, 0, 0], visualOnly: true }),
        part.box([STUB_W, STUB_W, 0.08], { at: [0, 0, STUB] }),
      ],
    });
    r.slide(r.room, axle, { at: [X0, AXLE_Y, Z], axis: [1, 0, 0], limits: [-FAR, NEAR], friction: DAMP });
    // Each flange is a spoked wheel, a rim and three bars across, so the hub and the cable wound on it show
    // through.
    const rim = (s: number) => Array.from({ length: 24 }, (_, i) => {
      const a = (i + 0.5) * 15, rad = (a * Math.PI) / 180, mid = R - 0.036;
      return part.box([(2 * Math.PI * mid) / 24 + 0.014, 0.06, 0.05], { at: [mid * trig.cos(rad), mid * trig.sin(rad), s * 0.265], rot: [0, 0, a + 90] });
    });
    const spokes = (s: number) => [0, 60, 120].map((a) => part.box([0.06, 2 * R - 0.08, 0.04], { at: [0, 0, s * 0.265], rot: [0, 0, a], color: '#a8743f', visualOnly: true }));
    const reel = r.body({
      name: 'reel', at: [X0, AXLE_Y, Z], mass: 2.5, color: WOOD,
      parts: [
        ...rim(1), ...rim(-1),
        part.cylinder(Math.max(0.03, v.hub - 0.04), 0.46, { rot: [90, 0, 0] }),
        part.cylinder(v.hub, 0.47, { rot: [90, 0, 0], color: '#5a4636', visualOnly: true }),
        ...spokes(1), ...spokes(-1),
      ],
    });
    const turn = r.hinge(axle, reel, { at: [X0, AXLE_Y, Z], axis: [0, 0, 1], friction: 0.05 });
    // Rolling without slipping: a tape from the sled's centre to each end of the track, wound on the reel at the
    // flanges' radius, one each way.
    const sled: Vec3 = [X0, SLED_Y, Z];
    r.cable({ points: [[axle, sled], [r.room, [X0 - FAR - 1.2, SLED_Y, Z]]], drum: { joint: turn, radius: R } });
    r.cable({ points: [[axle, sled], [r.room, [X0 + NEAR + 1.2, SLED_Y, Z]]], drum: { joint: turn, radius: -R } });

    // The catch: a sprung bolt across the end of the axle's stub, just winch-side of it, sliding out toward the
    // near side in a guide. Its tip is bevelled on the side the stub comes from, so the stub, rolling toward the
    // winch, pushes it out and passes; it springs back behind the stub, and its square face holds the stub from
    // coming back.
    const boltX = X0 + STUB_W / 2 + GAP + BOLT / 2;
    r.body({
      at: [boltX, AXLE_Y, Z + TIP], fixed: true, color: METAL,
      parts: [
        ...[-1, 1].map((side) => part.box([0.03, 0.06, BOLT_LENGTH], { at: [side * (BOLT / 2 + 0.016), 0, 0.06 + BOLT_LENGTH / 2] })),
        part.box([0.04, AXLE_Y - 0.03, 0.04], { at: [-BOLT / 2 - 0.02, -(AXLE_Y + 0.03) / 2, 0.04 + BOLT_LENGTH] }),
        part.box([BOLT + 0.06, 0.012, BOLT_LENGTH], { at: [0, 0.036, 0.06 + BOLT_LENGTH / 2], visualOnly: true }),
      ],
    });
    const bolt = r.body({
      name: 'catch', at: [boltX, AXLE_Y, Z + TIP], mass: 1, friction: 0, color: 2,
      parts: [part.hull([-1, 1].flatMap((side) => [
        [-BOLT / 2, side * 0.02, BEVEL], [BOLT / 2, side * 0.02, 0], [BOLT / 2, side * 0.02, BOLT_LENGTH], [-BOLT / 2, side * 0.02, BOLT_LENGTH],
      ] as Vec3[]))],
    });
    r.slide(r.room, bolt, { at: [boltX, AXLE_Y, Z + TIP], axis: [0, 0, 1], limits: [0, 0.04], notches: { at: [0], hold: 1 }, stiffness: 2000, damping: 5 });

    // The post by the winch: two cheeks either side of the cable's line, carrying the boom's heel pin and, above
    // it, a mast with a sheave at its top for the luffing rope; the winch drum's spindle at the foot, and the
    // luffing winch's beside the heel.
    const postH = PIVOT[1] + 0.12, mastH = MAST[1] + 0.12;
    const post = r.body({
      at: [PIVOT[0], 0, Z], fixed: true, color: METAL,
      parts: [
        part.box([0.5, 0.05, 0.56], { at: [0.05, 0.025, 0] }),
        ...[-1, 1].map((s) => part.box([0.12, postH, 0.05], { at: [0, postH / 2, s * 0.2] })),
        ...[-1, 1].map((s) => part.box([0.08, mastH - postH, 0.04], { at: [0.1, (mastH + postH) / 2, s * 0.12] })),
        part.cylinder(0.03, 0.46, { at: [0, PIVOT[1], 0], rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(0.07, 0.04, { at: [MAST[0] - PIVOT[0], MAST[1], 0], rot: [90, 0, 0], color: 2, visualOnly: true }),
        part.cylinder(0.015, 0.28, { at: [MAST[0] - PIVOT[0], MAST[1], 0], rot: [90, 0, 0], visualOnly: true }),
        part.box([LW[0] - PIVOT[0], 0.05, 0.04], { at: [(LW[0] - PIVOT[0]) / 2, LW[1], -0.2], visualOnly: true }),
        // The pawl on the boom's ratchet wheel.
        part.box([0.13, 0.025, 0.02], { at: [0.1, PIVOT[1] + 0.15, 0.11], rot: [0, 0, -35], visualOnly: true }),
      ],
    });
    const drum = r.body({
      name: 'winch drum', at: W, mass: 3, role: 'worked',
      parts: [
        part.cylinder(RW, 0.24, { rot: [90, 0, 0] }),
        part.cylinder(RW + 0.07, 0.02, { at: [0, 0, 0.12], rot: [90, 0, 0] }),
        part.cylinder(RW + 0.07, 0.02, { at: [0, 0, -0.12], rot: [90, 0, 0] }),
        part.cylinder(RW + 0.025, 0.22, { rot: [90, 0, 0], color: '#5a4636', visualOnly: true }),
        part.cylinder(0.022, 0.5, { rot: [90, 0, 0], color: METAL, visualOnly: true }),
      ],
    });
    const winch = r.hinge(r.room, drum, {
      at: W, axis: [0, 0, 1], stops: Array.from({ length: OUT + IN + 1 }, (_, i) => (i - OUT) * PITCH), start: OUT,
      stiffness: 600, damping: 400, maxForce: TENSION * RW,
      handle: { name: 'winch', at: [0, 0, 0.27], normal: [0, 0, 1] },
    });

    // The boom: two side bars from the heel pin out to a sheave at its head, the cable running between them. It
    // swings free on its pin, held up by the luffing rope, from an eye by its head over the mast's sheave to the
    // luffing winch, and a pawl at its heel lets it go down but never up. It starts raised, leaning a little out over
    // the rails; each click of the luffing winch pays out rope to let it down to its next stop.
    const tipB = BOOM + 0.12;
    const boom = r.body({
      name: 'boom', at: PIVOT, rot: [0, 0, START], mass: 40, role: 'worked', color: METAL,
      parts: [
        ...[-1, 1].map((s) => part.box([tipB + 0.12, 0.09, 0.025], { at: [tipB / 2 - 0.06, 0, s * 0.075] })),
        ...[0.5, 1.1, 1.7, 2.3].map((x) => part.box([0.04, 0.07, 0.13], { at: [x, 0.0, 0], visualOnly: true })),
        part.cylinder(0.07, 0.11, { rot: [90, 0, 0], color: '#5a4636', visualOnly: true }),
        part.gear(0.11, 0.03, 18, { at: [0, 0, 0.11], rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(0.09, 0.11, { at: [BOOM, 0, 0], rot: [90, 0, 0], color: 2 }),
        part.cylinder(0.02, 0.2, { at: [BOOM, 0, 0], rot: [90, 0, 0], color: METAL, visualOnly: true }),
      ],
    });
    r.hinge(post, boom, {
      at: PIVOT, axis: [0, 0, 1], limits: [-0.01, ((ANGLES[ANGLES.length - 1] - START) * Math.PI) / 180], friction: 300,
      stiffness: 2e6, damping: 1e5, maxForce: 20000, ratchet: { dir: 1 },
    });
    const luffDrum = r.body({
      name: 'luffing drum', at: LW, mass: 3, role: 'worked',
      parts: [
        part.cylinder(RL, 0.16, { rot: [90, 0, 0] }),
        ...[-1, 1].map((s) => part.cylinder(RL + 0.05, 0.02, { at: [0, 0, s * 0.08], rot: [90, 0, 0] })),
        part.cylinder(RL + 0.02, 0.14, { rot: [90, 0, 0], color: '#5a4636', visualOnly: true }),
        part.cylinder(0.02, 0.44, { at: [0, 0, -0.06], rot: [90, 0, 0], color: METAL, visualOnly: true }),
      ],
    });
    const luff = r.hinge(r.room, luffDrum, {
      at: LW, axis: [0, 0, 1], stops: ANGLES.map((a) => (luffRun(a) - luffRun(START)) / RL), start: 0,
      stiffness: 20000, damping: 2000, maxForce: 250,
      handle: { name: 'boom', at: [0, 0, 0.19], normal: [0, 0, 1] },
    });
    const eye = alongBoom({ angle: START, distance: LUFF_AT });
    r.cable({ points: [[r.room, [LW[0] - RL, LW[1], Z]], [post, MAST], [boom, [eye[0], eye[1], Z]]], drum: { joint: luff, radius: -RL } });

    // The reel's cable: off the winch drum, up to the heel pin, along the boom, over the head sheave, onto the hub's
    // underside. It is as long as the start needs, and a little more, so that the winch's last stop lies just past
    // the reel coming to rest on its outline.
    const [hx, hy] = headAt(START);
    const path = PIVOT[1] - W[1] + BOOM + trig.hypot(hx - X0, hy - LOW);
    const extra = (lastStop(v) - LEAD) * PITCH * RW - haul(v);
    r.cable({
      points: [[r.room, [W[0] - RW, W[1], Z]], [boom, PIVOT], [boom, [hx, hy, Z]], [axle, [X0, LOW, Z]]],
      length: path + extra,
      drums: [{ joint: winch, radius: RW }, { joint: turn, radius: -v.hub }],
    });

    r.goal(r.outline(reel, { at: [outlineX(v), AXLE_Y, Z], horizontal: 0.03, angle: 90 }));
  },
});
