//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Plunger and hoop: a spring launcher throws a ball up at a hoop basket hung high over it. The two spare coils on the
// rack never throw it high enough. The coil that does is at work in one of the room's other machines.
//
// In v0 the launcher stands on a plinth about 2.5 m ahead of the player and to the left: an empty coil cup at the foot
// of a steel column that leans 15 degrees to the right, and riding the column a brass plunger, 1 kg, a plate at the
// foot of a rod with a cup at its top, the ball (0.2 kg, 10 cm) sitting in the cup. Without a coil the plunger rests at
// the top of its 25 cm stroke, its plate against two stop blocks. On a rail in front of the column rides a yoke with a
// T-handle, which steps the plate down 5, 8, 11, 14 and 25 cm; a catch on the yoke, swung in over the plate's edge,
// holds the plate at the yoke's stop, and swung clear lets it go, and a coil in the cup then drives the plate up into
// its blocks and the ball flies on. A notched post beside the catch lets it swing only with the yoke at a stop. Up to
// the right, its rim 2.36 m high and 1.08 m to the right of the cup, hangs the hoop basket, 26 cm across inside, on two
// rods from the ceiling. On a bench by the left wall stand two coils, with a third place empty. Round the room three
// machines stand on coils of their own: a platform scale on the right, a 3 kg iron weight on its platform; a wooden
// step at the back left; and an iron press head on a column at the right, each sinking 8 or 9 cm onto its stops when
// its coil is taken out. Every coil is 50 cm long free, and its stiffness shows in how stocky it is, the stiffer the
// thicker its wire and the narrower: the rack's two are 193 and 270 N/m, the step's 378, the scale's 529 and the
// press's 741.
//
// The crux: a working part of another machine is the missing piece. The scale's coil, put in the launcher's cup and
// cocked the whole stroke, throws the ball 1.37 m above where it sits in the cup and lobs it over the near rim into the
// basket: take, put, cock, fire, four actions. The scale sinks onto its posts, which nothing needs.
//
// The trap is the rack: the launcher's cup is empty and the spares stand ready. Each throws short, the stiffer nearer,
// 0.55 and 0.74 m at the whole stroke where the hoop wants 1.37. The yoke is the near miss: each stop throws higher
// than the one before (the stiffer spare 0.05, 0.10, 0.18, 0.27 and 0.74 m), and the last is the end of the stroke. Two
// spares together, the false insight, fail plainly: the cup takes one coil, and a coil goes only into a cup or a rack
// place, so none stands on another. The weight on the scale is the decoy piece: it has a place round the plunger's rod,
// where it squeezes the coil further and rides with the plunger, and so throws the ball lower, at most 0.44 m (the
// press's coil, the whole stroke), since the yoke's stops are where they are whatever the plunger carries. The
// machines' coils are the answer's pieces at work, scattered round the room under a platform and its weight, a step and
// a press head; nothing marks them as spares, and that they lift out is found by trying. The two the hoop does not want
// fail by the rule the spares do: the step's 1.00 m falls short and the press's 1.88 m sails over the far rim; any coil
// part-cocked throws lower still, at most 0.67 m.
//
// Variants: the hoop hangs at another height, and so a different machine's coil is the one that throws into it. The
// launcher, the yoke and its stops, the rack, the weight, the three machines with their coils, the goal and the notes
// are the same in all three:
//   v0  rim 2.36 m, 1.08 m right of the cup    the scale's coil   (1.37 m)
//   v1  rim 2.70 m, 1.51 m                     the press's coil   (1.88 m)
//   v2  rim 1.96 m, 0.85 m                     the step's coil    (1.00 m)
// each cocked the whole stroke. The column leans, so a ball thrown higher also comes down further out, and each hoop
// hangs where its coil's ball comes down. Every answer takes, puts, cocks and fires; what changes is which coil. Played
// on another variant each misses: the scale's ball falls short of v1's hoop and sails over v2's, the press's sails over
// both, the step's falls short of both. A player tells the variants apart by looking, at how high the hoop hangs (1.96,
// 2.36 or 2.70 m) and how far out; or by trying, cheaply and undoably: any coil in the cup, cocked and fired, shows how
// high it throws, and the reset puts the machines back together.
//
// Built so: of every coil at every stop, with the weight on the plunger and without (50 ways a variant), only the
// answer lands. Its ball comes down 7.1 to 7.6 cm inside the rim; every other ball peaks at
// least 7 cm too low to get over the near rim, comes down 13 cm short of it, or passes 21 cm or more over the far one.
// A ball thrown straight up comes down where it rose, so no hoop over it could take one throw and refuse a higher one:
// hence the lean. The stops are shallow until the last so that no coil part-cocked throws near the next softer one
// cocked fully: with the stops 5 cm apart the press's coil at 20 cm threw 17% higher than the step's at 25 and landed
// in v2's hoop, and with stops of 25, 18, 14, 10 and 7 cm no hoop 26 cm across left more than 1 cm (leaning 12 degrees)
// or 3.6 cm (20 degrees) between the step's ball and the press's part-cocked. The gate is there because timed play, the
// catch clicked while the yoke was still on its way down, let the plate go between stops, from any depth: the scale's
// coil let go about 0.4 s into a five-stop cock (a quick double click) threw into v2's hoop. Notched only at the stops
// (7 mm either side, more than the 3.4 mm the stiffest coil lifts the yoke), the post holds the catch back between
// them; clicked early, it waits there and swings through as the yoke reaches its stop, so a click from 0.3 s on still
// lands the answer, and over the four shallow stops, where the notches run together, no coil let go throws above 0.78
// m, and none lands there. The plunger rests at the top of its stroke without a coil (a detent of 15 N holds its 11.4 N
// there) so that a coil goes in without a throw: resting at the foot, it would throw the ball at once when a coil went
// in, and with the catch partway down throw it from the catch, a second set of throws of which two (the scale's coil in
// v2) would land. Only the weight can still sink the bare plunger; a coil put in then throws the ball at most 0.46 m.
// The yoke is slow (heavily damped): at a tenth of its damping it would drive the plate down faster than the ball could
// follow, and the ball would be left out of the cup. The ball goes only into the cup, the weight only onto the scale or
// round the rod, and the coils only into cups and rack places, so nothing can be set in the basket, propped or stacked.
// The coils are undamped, so the launcher throws cleanly, and the machines settle by their guides' friction instead.
// However the launcher is played, settled or timed, and with no reset between throws, only the answer's coil opens
// it.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { SolutionStep } from '../core/types.ts';

const D2R = Math.PI / 180;
const LEAN = 15; // the launcher's column leans this far toward +x
const U: Vec3 = [trig.sin(LEAN * D2R), trig.cos(LEAN * D2R), 0]; // up the column
const W: Vec3 = [trig.cos(LEAN * D2R), -trig.sin(LEAN * D2R), 0]; // across it, toward +x
const ROT: Vec3 = [0, 0, -LEAN];
const F: Vec3 = [-1.2, 0.3, -1.2]; // the launcher's coil cup
// A point on the launcher: `u` up the column from the cup, `w` across it, `z` toward the player.
const at = (u: number, w = 0, z = 0): Vec3 => [F[0] + U[0] * u + W[0] * w, F[1] + U[1] * u + W[1] * w, F[2] + z];

const L = 0.5; // every coil's free length
const PRE = 0.03; // how far a coil in the cup is squeezed with the plunger at the top
const G_TOP = L - PRE; // the plate's underside, the plunger at the top, up the column from the cup
const TRAVEL = 0.25; // the plunger's stroke
const G_BOT = G_TOP - TRAVEL;
const PLATE_T = 0.03, PLATE_R = 0.09;
const ROD = 0.45, ROD_R = 0.02;
const CUP_R = 0.075, CUP_T = 0.02;
const BALL_R = 0.05;
const M_PLUNGER = 1.0, M_BALL = 0.2;
const FLANGE = 0.1; // the weight's place on the plunger, this far under the cup
const DETENT = 15; // N: holds the bare plunger at the top, its weight with the ball 11.4 N along the column
// The yoke's stops, down from the top of its travel, where its catch clears the plate by 3 mm: the depths it holds
// the plate at. Shallow until the last, so that no coil part-cocked throws as high as the next softer one cocked fully.
const DEPTHS = [0.05, 0.08, 0.11, 0.14, TRAVEL];
const STOPS = [0, ...DEPTHS.map((d) => -(d + 0.003))];
const Z_RAIL = 0.22, Z_PIN = 0.15; // the yoke's rail and the catch's pin, in front of the column
const YU = G_TOP + PLATE_T + 0.003 + 0.01; // the catch's middle, up the column, with the yoke at the top
// The gate: a post beside the catch's neck, notched where the catch stands at each stop (7 mm either side of it), so
// the catch swings in or out only with the yoke at a stop, never while it moves between them. It stands 4.5 cm from
// the catch's pin, a third of the way round its swing, clear of the catch both in and out. Over the four shallow stops,
// 3 cm apart, the notches run together.
const GATE_W = -0.045 * trig.sin(0.7), GATE_Z = Z_PIN - 0.045 * trig.cos(0.7), NOTCH = 0.017;
const GATE: [number, number][] = (() => {
  const cuts = STOPS.map((st) => [YU + st - NOTCH, YU + st + NOTCH]).sort((p, q) => p[0] - q[0]);
  const bars: [number, number][] = [];
  let from = 0;
  for (const [lo, hi] of cuts) { if (lo > from + 0.005) bars.push([from, lo]); from = Math.max(from, hi); }
  bars.push([from, G_TOP + 0.12]);
  return bars;
})();

// The coils: two on the rack and one in each machine, softest to stiffest, each the stockier the stiffer.
type Coil = { name: string; k: number; r: number };
const COILS: Coil[] = [
  { name: 'rack coil 1', k: 193, r: 0.056 },
  { name: 'rack coil 2', k: 270, r: 0.05 },
  { name: 'step coil', k: 378, r: 0.045 },
  { name: 'scale coil', k: 529, r: 0.04 },
  { name: 'press coil', k: 741, r: 0.036 },
];
const coil = (name: string) => COILS.find((c) => c.name === name)!;

// The variants: where the hoop hangs (its rim's middle and height), and so whose coil throws into it, cocked fully.
type Variant = { answer: string; hoop: Vec3 };
const VARIANTS: readonly Variant[] = [
  { answer: 'scale coil', hoop: [0.13, 2.36, F[2]] },
  { answer: 'press coil', hoop: [0.56, 2.7, F[2]] },
  { answer: 'step coil', hoop: [-0.1, 1.96, F[2]] },
];

const IRON = '#3d4249', STEEL = '#6f7680', WOOD = '#9a6236', BRASS = '#b08d3c', NET = '#ece4d2';
const HOOP_R = 0.13; // inside the rim
const BAG = 0.2; // how deep the basket hangs under its rim
const ROOM_H = 3.6;

export default defineRoom<Variant>({
  id: 'plunger-and-platform',
  number: 190,
  title: 'Plunger and hoop',
  group: 'Springs',
  abilities: ['out-of-the-box', 'experimentation'],
  goal: 'Get the ball into the hoop basket.',
  notes: 'Without a coil the plunger rests at the top of its stroke. The yoke on the rail in front of the column steps the plunger\'s plate down, and its catch, over the plate\'s edge, holds it at the yoke\'s stop; swung clear, which it can be only with the yoke at a stop, the catch lets the plate go, and a coil in the cup under it drives it up to its stops. A coil in a cup pushes up whatever stands over it: the scale\'s platform, the step and the press head each sink onto stops without theirs. The weight goes on the scale or round the plunger\'s rod, where it rides with the plunger.',
  palette: 'sherbet',
  size: [7, ROOM_H, 6],
  spawn: { at: [0.1, 1.0], look: [-0.55, 1.25, -1.2] },
  variants: VARIANTS,
  solution: (v = VARIANTS[0]): SolutionStep[] => [
    { take: v.answer }, { put: v.answer, at: F }, { click: 'cocking handle', times: 5 }, { click: 'catch', times: 1 },
  ],
  build(r, v = VARIANTS[0]) {
    // ---- The launcher ----
    // The column: a steel back board and the yoke's rail, with a ring round the coil cup at its foot.
    const frame = r.body({
      name: 'launcher', at: F, rot: ROT, fixed: true, color: STEEL,
      parts: [
        part.box([0.26, G_TOP + PLATE_T + 0.04, 0.03], { at: [0, (G_TOP + PLATE_T + 0.04) / 2, -0.13] }),
        part.box([0.025, G_TOP + 0.2, 0.025], { at: [0, (G_TOP + 0.2) / 2, Z_RAIL] }),
        part.cylinder(PLATE_R + 0.01, 0.006, { at: [0, 0.003, 0], visualOnly: true }),
        ...GATE.map(([u0, u1]) => part.box([0.008, u1 - u0, 0.008], { at: [GATE_W, (u0 + u1) / 2, GATE_Z] })),
      ],
    });
    // The stop blocks, a body of their own so the plate meets them (it does not meet the body its slide is on): two
    // low ones it would rest on at the foot of its stroke, two at the top that stop it.
    r.body({
      name: 'stops', at: F, rot: ROT, fixed: true, restitution: 0, color: IRON,
      parts: [
        ...[-1, 1].map((s) => part.box([0.03, G_BOT, 0.08], { at: [s * 0.085, G_BOT / 2, 0] })),
        ...[-1, 1].map((s) => part.box([0.04, 0.04, 0.13], { at: [s * 0.09, G_TOP + PLATE_T + 0.02, -0.06] })),
      ],
    });
    r.box({ name: 'plinth', at: [F[0], F[1] / 2, F[2]], size: [0.5, F[1], 0.5], fixed: true, color: WOOD });

    // The plunger, built at the top of its stroke, where its detent holds it without a coil.
    const plunger = r.body({
      name: 'plunger', at: at(G_TOP + PLATE_T / 2), rot: ROT, mass: M_PLUNGER, friction: 0.3, color: BRASS,
      parts: [
        part.cylinder(PLATE_R, PLATE_T),
        part.cylinder(ROD_R, ROD, { at: [0, PLATE_T / 2 + ROD / 2, 0] }),
        part.cylinder(CUP_R, CUP_T, { at: [0, PLATE_T / 2 + ROD + CUP_T / 2, 0] }),
        ...[0, 1, 2, 3, 4, 5].map((i) => part.box([0.012, 0.05, 0.05], {
          at: [trig.cos(i * 60 * D2R) * CUP_R, PLATE_T / 2 + ROD + CUP_T + 0.02, trig.sin(i * 60 * D2R) * CUP_R], rot: [0, -i * 60, 0],
        })),
        // the collar a weight sits on, round the rod under the cup
        part.cylinder(0.035, 0.012, { at: [0, PLATE_T / 2 + ROD - FLANGE - 0.006, 0], visualOnly: true }),
      ],
    });
    r.slide(r.room, plunger, {
      at: at(G_TOP + PLATE_T / 2), axis: U, limits: [-TRAVEL - 0.02, 0.01], friction: 0.3,
      notches: { at: [0], hold: DETENT }, stiffness: 2000, damping: 20,
    });
    // The yoke rides the rail, built at the top of its travel; the catch on it swings in over the plate's front edge,
    // or out clear of it. Heavily damped, it moves slowly, so the plate riding up under the catch keeps the ball.
    const yoke = r.body({
      name: 'yoke', at: at(YU, 0, Z_RAIL), rot: ROT, mass: 6, color: IRON,
      parts: [
        part.box([0.07, 0.08, 0.07], { at: [0, 0.03, 0] }),
        part.box([0.04, 0.03, Z_RAIL - Z_PIN + 0.02], { at: [0, 0.055, -(Z_RAIL - Z_PIN) / 2] }),
        part.cylinder(0.015, 0.05, { at: [0, 0.055, -(Z_RAIL - Z_PIN)] }),
      ],
    });
    r.slide(frame, yoke, {
      at: at(YU, 0, Z_RAIL), axis: U, stops: STOPS, stiffness: 60000, damping: 12000, maxForce: 600,
      handle: { name: 'cocking handle', at: [0, 0.03, 0.035], normal: [0, 0, 1], look: 'slide' },
    });
    // The catch: a narrow neck from its pin, and a paddle at its end that bears on the plate.
    const catchArm = r.body({
      name: 'catch', at: at(YU, 0, Z_PIN), rot: ROT, mass: 2, friction: 0, color: IRON,
      parts: [
        part.box([0.03, 0.02, 0.07], { at: [0, 0, -0.035] }),
        part.box([0.05, 0.02, 0.04], { at: [0, 0, -0.09] }),
        part.cylinder(0.02, 0.03),
      ],
    });
    r.hinge(yoke, catchArm, {
      at: at(YU, 0, Z_PIN), axis: U, stops: [0, 1.4], stiffness: 3000, damping: 100, maxForce: 15,
      handle: { name: 'catch', at: [0, 0.01, -0.05], normal: [0, 1, 0] },
    });

    const ballAt = at(G_TOP + PLATE_T + ROD + CUP_T + BALL_R + 0.001);
    const ball = r.ball({ name: 'ball', at: ballAt, radius: BALL_R, mass: M_BALL, carry: true, seatsOnly: true, restitution: 0, angularDamping: 3, ccd: true, color: 1 });
    r.seat({ name: 'cup', body: plunger, at: ballAt, accepts: [ball], holding: ball });
    r.seat({ name: 'launcher seat', body: frame, at: F, rot: ROT, attach: 'spring', under: plunger });

    // Every coil goes only into a cup or a rack place. Undamped, they throw cleanly; the machines settle by their
    // guides' friction instead.
    const mkCoil = (name: string, foot: Vec3) => {
      const c = coil(name);
      return r.coil({ name, at: foot, radius: c.r, length: L, stiffness: c.k, damping: 0, mass: 0.4, seatsOnly: true, color: STEEL });
    };
    const cupMark = (x: number, y: number, z: number, rad = 0.065) => part.cylinder(rad, 0.008, { at: [x, y + 0.004, z], color: STEEL, visualOnly: true });

    // ---- The rack: a low bench by the left wall, two coils standing on it and a place for a third ----
    const RK: Vec3 = [-3.05, 0.5, 0.2];
    const rackAt = (i: number): Vec3 => [RK[0], RK[1], RK[2] - 0.25 + 0.25 * i];
    r.body({
      name: 'rack', at: [RK[0], 0, RK[2]], fixed: true, color: WOOD,
      parts: [
        part.box([0.3, 0.04, 0.8], { at: [0, RK[1] - 0.02, 0] }),
        ...[-1, 1].map((s) => part.box([0.26, RK[1] - 0.04, 0.04], { at: [0, (RK[1] - 0.04) / 2, s * 0.36] })),
        ...[0, 1, 2].map((i) => cupMark(0, RK[1], rackAt(i)[2] - RK[2])),
      ],
    });
    const spares = [mkCoil('rack coil 1', rackAt(0)), mkCoil('rack coil 2', rackAt(1)), undefined];
    spares.forEach((c, i) => r.seat({ name: `rack ${i}`, at: rackAt(i), attach: 'weld', holding: c }));

    // ---- The platform scale: a platform on its coil, an iron weight on it, sinking 9 cm onto four posts without it ----
    const S: Vec3 = [1.5, 0.1, -1.6];
    const M_PLAT = 3, M_WEIGHT = 3, PLAT_T = 0.04;
    const gapS = L - ((M_PLAT + M_WEIGHT) * 9.81) / coil('scale coil').k;
    r.body({
      name: 'scale base', at: [S[0], 0, S[2]], fixed: true, color: IRON,
      parts: [
        part.box([0.5, S[1], 0.4], { at: [0, S[1] / 2, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => part.box([0.04, 0.3, 0.04], { at: [sx * 0.19, S[1] + 0.15, sz * 0.14] })),
        cupMark(0, S[1], 0),
      ],
    });
    const platY = S[1] + gapS + PLAT_T / 2;
    const platform = r.body({
      name: 'platform', at: [S[0], platY, S[2]], mass: M_PLAT, color: 2,
      parts: [part.box([0.46, PLAT_T, 0.36]), part.cylinder(0.1, 0.004, { at: [0, PLAT_T / 2 + 0.002, 0], color: IRON, visualOnly: true })],
    });
    r.slide(r.room, platform, { at: [S[0], platY, S[2]], axis: [0, 1, 0], limits: [-0.12, 0.08], friction: 20 });
    r.seat({ name: 'scale seat', at: S, attach: 'spring', under: platform, holding: mkCoil('scale coil', S) });
    const weightAt: Vec3 = [S[0], S[1] + gapS + PLAT_T, S[2]];
    const weight = r.body({
      name: 'weight', at: weightAt, mass: M_WEIGHT, carry: true, seatsOnly: true, color: IRON,
      parts: [part.cylinder(0.09, 0.016, { at: [0, 0.008, 0] })],
    });
    r.seat({ name: 'scale place', body: platform, at: weightAt, holding: weight });
    // Its other place, round the plunger's rod under the cup, where it rides with the plunger.
    r.seat({ name: 'flange', body: plunger, at: at(G_TOP + PLATE_T + ROD - FLANGE), rot: ROT, accepts: [weight], attach: 'weld' });

    // ---- The sprung step: a wooden step on its coil, sinking 8 cm onto its cheeks without it ----
    const T: Vec3 = [-2.4, 0.08, -2.2];
    const M_STEP = 4;
    const stepY = T[1] + L - (M_STEP * 9.81) / coil('step coil').k + 0.05;
    r.body({
      name: 'step base', at: [T[0], 0, T[2]], fixed: true, color: WOOD,
      parts: [
        part.box([0.6, T[1], 0.36], { at: [0, T[1] / 2, 0] }),
        ...[-1, 1].map((s) => part.box([0.04, 0.32, 0.3], { at: [s * 0.26, T[1] + 0.16, 0] })),
        cupMark(0, T[1], 0),
      ],
    });
    const step = r.body({ name: 'step', at: [T[0], stepY, T[2]], mass: M_STEP, color: WOOD, parts: [part.box([0.56, 0.1, 0.32])] });
    r.slide(r.room, step, { at: [T[0], stepY, T[2]], axis: [0, 1, 0], limits: [-0.12, 0.08], friction: 20 });
    r.seat({ name: 'step seat', at: T, attach: 'spring', under: step, holding: mkCoil('step coil', T) });

    // ---- The press: an iron head on a column, held up off its two cheeks by its coil, sinking 8 cm without it ----
    const P: Vec3 = [2.7, 0.1, -0.2];
    const M_HEAD = 6;
    const headY = P[1] + L - (M_HEAD * 9.81) / coil('press coil').k + 0.06;
    r.body({
      name: 'press base', at: [P[0], 0, P[2]], fixed: true, color: IRON,
      parts: [
        part.box([0.4, P[1], 0.44], { at: [0, P[1] / 2, 0] }),
        ...[-1, 1].map((s) => part.box([0.04, 0.34, 0.3], { at: [s * 0.09, P[1] + 0.17, 0] })),
        part.box([0.06, 1.1, 0.06], { at: [0.17, P[1] + 0.55, 0] }),
        part.box([0.2, 0.05, 0.06], { at: [0.08, P[1] + 1.075, 0] }),
        cupMark(0, P[1], 0, 0.05),
      ],
    });
    const head = r.body({ name: 'press head', at: [P[0], headY, P[2]], mass: M_HEAD, color: IRON, parts: [part.box([0.22, 0.12, 0.38])] });
    r.slide(r.room, head, { at: [P[0], headY, P[2]], axis: [0, 1, 0], limits: [-0.12, 0.08], friction: 20 });
    r.seat({ name: 'press seat', at: P, attach: 'spring', under: head, holding: mkCoil('press coil', P) });

    // ---- The hoop basket, hung from the ceiling on two rods either side of the ball's way ----
    const [hx, hy, hz] = v.hoop;
    const ring = 16, cords = 12;
    r.body({
      name: 'hoop basket', at: [hx, hy, hz], fixed: true, restitution: 0, friction: 0.6, color: 0,
      parts: [
        ...Array.from({ length: ring }, (_, i) => {
          const a = (i / ring) * 360;
          return part.box([0.02, 0.02, (2 * Math.PI * (HOOP_R + 0.01)) / ring + 0.006], {
            at: [trig.cos(a * D2R) * (HOOP_R + 0.01), -0.01, trig.sin(a * D2R) * (HOOP_R + 0.01)], rot: [0, -a, 0],
          });
        }),
        ...Array.from({ length: cords }, (_, i) => {
          const a = ((i + 0.5) / cords) * 360;
          return part.box([0.012, BAG, 0.02], {
            at: [trig.cos(a * D2R) * (HOOP_R + 0.006), -BAG / 2, trig.sin(a * D2R) * (HOOP_R + 0.006)], rot: [0, -a, 0], color: NET,
          });
        }),
        part.cylinder(HOOP_R + 0.012, 0.012, { at: [0, -BAG - 0.006, 0], color: NET }),
        ...[-1, 1].map((s) => part.box([0.02, ROOM_H - hy, 0.02], { at: [0, (ROOM_H - hy) / 2, s * (HOOP_R + 0.03)], color: IRON })),
      ],
    });
    r.goal(r.zone({ at: [hx, hy - BAG / 2, hz], size: [HOOP_R * 2, BAG, HOOP_R * 2] }).holds(ball));
  },
});
