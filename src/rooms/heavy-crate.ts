//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Packing shed: a heavy oak crate to be dragged across the boards by a winch too weak to slide it. The answer is a
// child's toy: the play logs on its wagon are rollers.
//
// In the middle of a packing shed's boards stands an oak crate bound with iron, a metre square and 0.66 m tall (60 kg),
// the edges of its underside bevelled all round. Against the back wall stands a winch; its cable runs out low, at the
// height of the crate's eyes, to the eye on one of the crate's faces, straight from the drum or round a sheave on a
// side wall. One click winds in as far as the crate has to come, and the drum pulls at most 140 N. Under the crate's
// middle, flush with the boards, lies the round head of a jack, on a screw driven under the boards from a gearbox in
// front of the crate: a click of the gearbox's crank lifts the crate 0.2 m, a right click lets it down. By the left
// wall stand a workbench, a flat pry bar on its top, and a child's toy wagon loaded with five play logs (9 cm thick,
// 0.75 m long, 2.5 kg); by the right wall lies a sledge, a board on two runners; fruit boxes are stacked in the corners.
// The crate's outline is drawn on the boards where the cable leads, 1.5 to 1.8 m off.
//
// The crux is that the crate need not slide. It grips the boards with 590 N, and nothing in the room pulls harder than
// the winch or makes the crate lighter; but the toy's logs are rollers, and on rollers it needs under 100 N. Lift the
// crate on the jack, lay two logs on the boards under it across the cable's line, one either side of the jack's head,
// and two more across its path ahead of it; let it down onto the two and wind. It rolls on them at half its speed, its
// bevelled leading edge takes up each log ahead as the ones behind come out from under it, and it comes to rest level
// in its outline, held there by the winch. Eleven actions: the jack, four logs taken and laid, the jack, the winch.
//
// The trap is the winch, then the jack. Wound, the winch stalls at once and pays its cable back out. Lifted, the crate
// stands on the jack's head, which grips it as the boards do, and the winch cannot drag it off; let down, it is as it
// was. The distractors:
// - Decoy machine: the jack itself, the machine the room offers for a load too heavy to drag. It lifts the whole crate
//   clear of the boards, and that is all: the crate weighs as much on its head.
// - Decoy pieces: the sledge, a board on runners made for dragging loads. Laid under the lifted crate, the crate let down
//   onto it, its runners grip the boards as the crate did (600 N) and the winch stalls. The pry bar is flat steel: laid
//   under the crate it neither rolls nor slides, and there is nothing to lever with it.
// - Near miss, with a gradient: too few logs. On the two under it alone, the crate rolls until the front one passes
//   under its middle, tips nose down onto the boards and scrapes on, stalling 0.8 to 1.24 m along (the front log laid
//   as far forward as it fits), tilted 8 or 9 degrees. A third log laid ahead takes it further: in v1 into its outline
//   nose down, tilted 8 degrees, which the goal does not take (see below). Each log takes it visibly further.
// - False insight: the logs as skids. Laid under the crate along the cable's line, they do not roll that way; they
//   slide on the boards with the crate on them (450 N) and the winch stalls. Laid ahead of the crate without lifting
//   it, they are never reached, since the crate never moves, and none goes under a crate standing on the boards.
// - The key piece in use as something else: the logs are a toy wagon's load, parked by the workbench across the shed
//   from the crate. The things set out for moving the crate are the winch, the jack and the sledge.
// Logs laid 15 degrees off square carry the crate 0.5 m to the side of its outline; at 45 degrees it rolls off askew
// and stops 0.3 to 0.9 m from where it stood. Logs under one half of the crate leave the other half on the boards,
// which grip it with 300 N: it does not move.
//
// Variants: which way the cable leads, so which way the crate must roll and the logs lie, and how far. The winch, the
// jack, the logs, the sledge, the pry bar and both sheaves are the same in all three, and so are the goal and the notes.
//   v0  the cable straight from the winch to the eye on the crate's back face; the outline 1.5 m towards the back wall.
//       The logs lie across the room: two under the crate 0.3 m either side of its middle, two ahead of its back face,
//       0.45 and 0.95 m out.
//   v1  the cable from the winch round the sheave on the right wall and back to the eye on the crate's right face; the
//       outline 1.8 m to the right. The logs lie from front to back: two under it, as in v0 but turned, and two ahead
//       of its right face, 0.5 and 1.1 m out.
//   v2  the cable round the sheave on the left wall to the eye on the crate's left face; the outline 1.6 m to the left.
//       The logs as in v1, but ahead of its left face, 0.45 and 1.0 m out.
// A player tells them apart by looking: where the cable runs (straight back, or round the right or the left sheave) and
// where the outline lies. No variant's answer opens another: v0's logs lie along v1's and v2's pull and theirs along
// v0's, so the crate slides on them and stays; v1's two logs under the crate are v2's too, but its logs ahead lie on the
// wrong side, and the crate rolls 0.8 m and tips nose down, 9 degrees.
//
// Why it is built so. The rollers are wooden logs, not steel balls: under a crate, balls need four to stand it and roll
// any way, so the answer would run to fifteen actions and the variants could not ask which way the logs lie; and the
// toy is a wagon, whose load can be rollers, not a ball run. The logs go under the crate the honest way, the crate
// lifted on a jack it already stands over and let down onto them: a log is never set down under a crate standing on the
// boards, the winch is too weak to drag the crate onto logs laid in its path, and it is weaker than half the crate's
// grip, so logs under one end are no use. The jack lifts the whole crate, not one end, since a fixed jack under one end
// could never get logs under the other. The crate is square, so logs go under it either way, and the cable leads it
// three ways, which the variants turn on. The goal asks for the crate upright as well as in its outline, since a crate
// dragged on with too few logs reaches its outline nose down.
//
// Built so:
// - Rollers: a free cylinder lying on the boards rolls away by itself in this engine (roll-the-stone), so each log is a
//   24-sided prism drawn as a cylinder. On them the crate rolls: each variant's solution solves with the winch at 100 N
//   (at 70 N the crate stops half way), and it pulls 140 N. At 200 N, a crate on two logs would scrape on nose down to
//   1.43 m, too near v0's 1.5; at 140 N it stalls by 1.24 m.
// - The crate grips the boards with 590 N (friction 1.3 against their 0.7) and the jack's head likewise; the sledge's
//   runners with 600 N under it. Nothing in the room moves it but logs under it: the trap, each decoy and the false
//   insight leave it within 3 cm of where it stood, in all three variants.
// - Its bevel is 4 cm: enough for its leading edge to take up a log on the boards ahead. With 8 cm (and the winch then
//   at 200 N) a crate scraping nose down on two logs would ride on to 1.25 to 1.49 m, nearly into v0's outline.
// - The cable runs level, at the height of the crate's eyes, from a drum set low and sheaves at that height. With the
//   drum 10 cm higher, the cable would lift a scraping crate's nose and v0's near miss go 0.3 m further.
// - The jack lifts the crate 0.2 m: logs 9 cm thick go under with room, aimed under its edge from 1.4 m off. The cable
//   has 2 cm of slack, so lifting the crate does not pull it taut.
// - The goal: the outline (6 cm across, 10 cm up, since the crate stands 9 cm higher on logs; 10 degrees of turn, since
//   logs laid off the middle turn it up to 7 degrees) and the crate upright within 3 degrees. A crate on one log with
//   its nose on the boards leans at least 5.6 degrees (the log at its very tail), and 8 to 10 in the near misses.
// - Windows: with the two logs under it 0.2 to 0.4 m either side of its middle, the first log ahead 0.3 to 0.7 m out
//   and the second 0.4 to 0.9 m beyond that, the crate comes in unless the first log ahead lies further out than the
//   crate gets before it tips (about twice the front log's distance from its middle) or the last too near to be ahead
//   of its middle at the outline. Logs laid up to 0.3 m to one side of the line still solve. Three logs well laid can
//   solve v0 and v2 (in v2 the crate tips once the goal has held its second), and not v1, where the crate comes in
//   nose down.
// - Timing: the solution acted quickly (logs laid while the crate still rises, 0.3 s apart, the winch wound before the
//   jack is let down or at once after) solves all three.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

// The crate: an oak box bound with iron, square in plan, the edges of its underside bevelled all round.
const CW = 1.0, CH = 0.66, BEVEL = 0.04, CRATE_MASS = 60;
const C: Vec3 = [0.3, CH / 2 + 0.002, -0.4]; // its middle, standing on the boards
const EYE_UP = 0.2; // its eyes, one on each face, this far above its underside
// The jack: a round head in a pit under the crate's middle, flush with the boards, on a screw worked by a crank on a
// gearbox in front of the crate.
const PAD_R = 0.1, PAD_T = 0.04, LIFT = 0.2, TURNS = 2;
const CRANK: Vec3 = [C[0] + 0.3, 0.42, C[2] + CW / 2 + 0.36];
// The play logs on a toy wagon, by the left wall.
const LOG_R = 0.045, LOG_L = 0.75, LOG_SIDES = 24, LOG_MASS = 2.5;
const WAGON: Vec3 = [-2.45, 0, 1.75];
const BED = 0.24; // the top of the wagon's bed
const BENCH: Vec3 = [-3.15, 0, 0.75], BENCH_TOP = 0.85; // the workbench along the left wall
// The winch against the back wall, and a sheave on each side wall level with the crate.
const WALL_N = -3.2, WALL_E = 3.5;
const WINCH: Vec3 = [C[0], 0.3, WALL_N + 0.36]; // the drum's axis
const DRUM_R = 0.1, PULL = 14; // the winch's greatest torque, N m: 140 N on its cable
const SHEAVE_R = 0.08, SHEAVE_Y = EYE_UP + 0.002;
const SLACK = 0.02; // the cable's slack, wound up before it pulls

type Dir = 'north' | 'east' | 'west';
/** A variant: which way the cable leads from the crate, how far its outline is, and where the solution lays the logs. */
interface Variant { dir: Dir; travel: number; under: number[]; path: number[] }
const DIRS: Record<Dir, Vec3> = { north: [0, 0, -1], east: [1, 0, 0], west: [-1, 0, 0] };
const VARIANTS: readonly Variant[] = [
  { dir: 'north', travel: 1.5, under: [-0.3, 0.3], path: [0.45, 0.95] },
  { dir: 'east', travel: 1.8, under: [-0.3, 0.3], path: [0.5, 1.1] },
  { dir: 'west', travel: 1.6, under: [-0.3, 0.3], path: [0.45, 1.0] },
];

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
const floorAt = (p: Vec3): Vec3 => [p[0], 0, p[2]];
const dist = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** The body stands upright: its up axis within `degrees` of plumb, however it is turned about the vertical. */
const upright = (body: BodyRef, degrees: number): Check => (s) => {
  const [x, , z] = s.rotation(body.id);
  return 1 - 2 * (x * x + z * z) >= trig.cos((degrees * Math.PI) / 180);
};

const OAK = '#b07d4f', OAK_DARK = '#7d5634', PINE = '#d2b07a', IRON = '#55524f', IRON_LIGHT = '#7d7872';
const TOY_RED = '#a65f4c', TOY_BLUE = '#5d7690', LOG = '#c9a271';

export default defineRoom<Variant>({
  id: 'heavy-crate',
  number: 194,
  title: 'Packing shed',
  group: 'Rolling balls',
  abilities: ['out-of-the-box'],
  goal: 'Drag the crate into its outline.',
  notes: 'The winch winds its cable in and pulls only so hard. The jack under the crate lifts it and lets it down. The crate is solid oak and heavy.',
  palette: 'orchard',
  size: [7, 3, 6.4],
  spawn: { at: [1.9, 2.8], look: [-0.6, 0.45, -1.0] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    const d = DIRS[v.dir], yaw = v.dir === 'north' ? 0 : 90;
    const steps: SolutionStep[] = [{ click: 'jack', times: 1 }];
    [...v.under, ...v.path.map((s) => CW / 2 + s)].forEach((s, i) => {
      steps.push({ take: `log ${i + 1}` }, { put: `log ${i + 1}`, at: floorAt(add(C, mul(d, s))), yaw });
    });
    steps.push({ click: 'jack', times: -1 }, { click: 'winch', times: 1 });
    return steps;
  },
  build(r, v) {
    const d = DIRS[v.dir];

    // The crate.
    const h = CH / 2;
    const hull: Vec3[] = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      hull.push([sx * CW / 2, h, sz * CW / 2], [sx * CW / 2, -h + BEVEL, sz * CW / 2], [sx * (CW / 2 - BEVEL), -h, sz * (CW / 2 - BEVEL)]);
    }
    const crateParts: PartDef[] = [part.hull(hull, { color: OAK })];
    for (const y of [-h + 0.1, h - 0.08]) crateParts.push(part.box([CW + 0.012, 0.05, CW + 0.012], { at: [0, y, 0], color: IRON, visualOnly: true }));
    for (const x of [-0.25, 0.25]) for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      crateParts.push(part.box([sx ? 0.008 : 0.012, CH - 0.04, sz ? 0.008 : 0.012], { at: [sx * (CW / 2 + 0.003) + sz * x, 0, sz * (CW / 2 + 0.003) + sx * x], color: OAK_DARK, visualOnly: true, unlined: true }));
    }
    for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      crateParts.push(part.box([sx ? 0.03 : 0.1, 0.06, sz ? 0.03 : 0.1], { at: [sx * (CW / 2 + 0.015), -h + EYE_UP, sz * (CW / 2 + 0.015)], color: IRON_LIGHT, visualOnly: true }));
    }
    const crate = r.body({ name: 'crate', at: C, mass: CRATE_MASS, friction: 1.3, restitution: 0, parts: crateParts });

    // The jack: its head in a pit under the crate's middle, on a screw driven through a shaft under the boards from a
    // gearbox in front of the crate, its crank on the gearbox's face.
    const padAt: Vec3 = [C[0], -PAD_T / 2, C[2]];
    const pad = r.body({ name: 'jack head', at: padAt, mass: 10, friction: 1.1, color: IRON, parts: [part.cylinder(PAD_R, PAD_T)] });
    const screw = r.slide(r.room, pad, { at: padAt, axis: [0, 1, 0], limits: [0, LIFT], stiffness: 2e6, damping: 6e4, maxForce: 3000 });
    const boxAt: Vec3 = [CRANK[0], 0, CRANK[2] - 0.09];
    const run = boxAt[2] - C[2];
    const box = r.body({
      name: 'gearbox', at: boxAt, fixed: true, color: IRON,
      parts: [
        part.box([0.2, 0.52, 0.16], { at: [0, 0.26, 0] }),
        part.box([0.28, 0.03, 0.24], { at: [0, 0.015, 0] }),
        // the shaft's cover plate along the boards to the pit, and the pit's rim round the head
        part.box([0.07, 0.008, run], { at: [C[0] - boxAt[0], 0.004, -run / 2], color: IRON_LIGHT, visualOnly: true }),
        part.box([0.3, 0.006, 0.3], { at: [C[0] - boxAt[0], 0.003, C[2] - boxAt[2]], color: IRON_LIGHT, visualOnly: true }),
      ],
    });
    const crankBody = r.body({
      name: 'jack crank', at: CRANK, mass: 1, role: 'worked',
      parts: [part.cylinder(0.05, 0.03, { rot: [90, 0, 0] })],
    });
    // The handle on the disc's face, its drawn crank the whole of it, as the winch's is on its axle.
    const crank = r.hinge(box, crankBody, {
      at: CRANK, axis: [0, 0, 1], stops: [0, TURNS * 2 * Math.PI], stiffness: 300, damping: 30, maxForce: 200,
      handle: { name: 'jack', at: [0, 0, 0.015], normal: [0, 0, 1] },
    });
    r.couple(crank, screw, LIFT / (TURNS * 2 * Math.PI));

    // The winch against the back wall: a drum on a stand, its crank on the right. The stand's tie runs low across the
    // back, under the flanges' sweep.
    const stand = r.body({
      at: [WINCH[0], 0, WINCH[2]], fixed: true, color: IRON,
      parts: [
        part.box([0.62, 0.04, 0.44], { at: [0, 0.02, 0] }),
        ...[-1, 1].map((s) => part.box([0.04, WINCH[1] + 0.12, 0.22], { at: [s * 0.21, (WINCH[1] + 0.12) / 2, 0] })),
        part.box([0.46, 0.06, 0.06], { at: [0, WINCH[1] - (DRUM_R + 0.05) - 0.045, -0.08] }),
      ],
    });
    const drum = r.body({
      name: 'winch drum', at: WINCH, mass: 20, role: 'worked',
      parts: [
        part.cylinder(DRUM_R, 0.32, { rot: [0, 0, 90] }),
        ...[-1, 1].map((s) => part.cylinder(DRUM_R + 0.05, 0.016, { at: [s * 0.16, 0, 0], rot: [0, 0, 90] })),
        // its axle, through both cheeks of the stand, and out past the right one to the crank
        part.cylinder(0.018, 0.432, { at: [-0.016, 0, 0], rot: [0, 0, 90], color: IRON_LIGHT, visualOnly: true }),
        part.cylinder(0.02, 0.1, { at: [0.24, 0, 0], rot: [0, 0, 90], color: IRON_LIGHT, visualOnly: true }),
      ],
    });
    const exit: Vec3 = [WINCH[0], WINCH[1] - DRUM_R, WINCH[2] + 0.02];

    // A sheave on each side wall: a wheel turning on an upright pin in a bracket bolted to the wall.
    const sheaveAt = (s: number): Vec3 => [s * (WALL_E - 0.15), SHEAVE_Y, C[2] - SHEAVE_R];
    for (const s of [-1, 1]) {
      r.body({
        at: sheaveAt(s), fixed: true, color: IRON,
        parts: [
          part.cylinder(SHEAVE_R, 0.035, { color: IRON_LIGHT }),
          part.box([0.2, 0.012, 0.07], { at: [s * 0.06, 0.026, 0] }),
          part.box([0.2, 0.012, 0.07], { at: [s * 0.06, -0.026, 0] }),
          part.box([0.02, 0.14, 0.16], { at: [s * 0.14, 0, 0] }),
          part.cylinder(0.012, 0.07, { color: IRON_LIGHT, visualOnly: true }),
        ],
      });
    }

    // The cable: off the drum, round the sheave on the wall it leads to (none for the back wall), to the eye on the
    // crate's face towards it.
    const eye: Vec3 = add(C, [d[0] * (CW / 2 + 0.02), -h + EYE_UP, d[2] * (CW / 2 + 0.02)]);
    const pts: Vec3[] = [exit];
    if (v.dir !== 'north') {
      const s = d[0], at = sheaveAt(s);
      pts.push([at[0], at[1], at[2] - SHEAVE_R], [at[0] + s * SHEAVE_R, at[1], at[2]], [at[0], at[1], at[2] + SHEAVE_R]);
    }
    pts.push(eye);
    const length = pts.slice(1).reduce((n, p, i) => n + dist(p, pts[i]), 0) + SLACK;
    const winch = r.hinge(stand, drum, {
      at: WINCH, axis: [1, 0, 0], stops: [0, (v.travel + SLACK) / DRUM_R], stiffness: 250, damping: 200, maxForce: PULL,
      handle: { name: 'winch', at: [0.29, 0, 0], normal: [1, 0, 0] },
    });
    const ends: [BodyRef | typeof r.room, Vec3][] = pts.map((p, i) => [i === pts.length - 1 ? crate : r.room, p]);
    r.cable({ name: 'winch cable', points: ends, length, drum: { joint: winch, radius: DRUM_R } });

    // The toy wagon by the left wall, with its load of play logs.
    r.body({
      name: 'toy wagon', at: WAGON, fixed: true, color: TOY_RED,
      parts: [
        part.box([0.86, 0.04, 0.42], { at: [0, BED - 0.02, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.03, 0.2, 0.03], { at: [sx * 0.41, BED + 0.08, sz * 0.19] }))),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.cylinder(0.09, 0.03, { at: [sx * 0.3, 0.09, sz * 0.23], rot: [90, 0, 0], color: TOY_BLUE }))),
        ...[-1, 1].map((sx) => part.box([0.04, 0.03, 0.5], { at: [sx * 0.3, 0.09, 0], color: IRON, visualOnly: true })),
        part.box([0.4, 0.025, 0.025], { at: [0.62, 0.2, 0], rot: [0, 0, 30], color: TOY_BLUE }),
      ],
    });
    const corner = LOG_R / trig.cos(Math.PI / LOG_SIDES);
    const prism: Vec3[] = [];
    for (let i = 0; i < LOG_SIDES; i++) {
      const a = ((i + 0.5) / LOG_SIDES) * 2 * Math.PI;
      for (const x of [-LOG_L / 2, LOG_L / 2]) prism.push([x, corner * trig.cos(a), corner * trig.sin(a)]);
    }
    const low = BED + LOG_R + 0.002, high = BED + LOG_R * (1 + Math.sqrt(3)) + 0.004;
    const logAt: Vec3[] = [
      [WAGON[0], low, WAGON[2] - 0.095], [WAGON[0], low, WAGON[2]], [WAGON[0], low, WAGON[2] + 0.095],
      [WAGON[0], high, WAGON[2] - 0.0475], [WAGON[0], high, WAGON[2] + 0.0475],
    ];
    logAt.forEach((at, i) => r.body({
      name: `log ${i + 1}`, at, mass: LOG_MASS, friction: 0.7, carry: true, color: LOG,
      parts: [
        part.hull(prism),
        part.cylinder(corner + 0.0006, LOG_L + 0.001, { rot: [0, 0, 90], visualOnly: true }),
        ...[-1, 1].map((s) => part.cylinder(corner * 0.7, 0.004, { at: [s * (LOG_L / 2 + 0.002), 0, 0], rot: [0, 0, 90], color: PINE, visualOnly: true, unlined: true })),
      ],
    }));

    // The sledge: a board on two runners, by the right wall.
    r.body({
      name: 'sledge', at: [2.3, 0.05, 1.5], rot: [0, 90, 0], mass: 8, friction: 1.1, carry: true, color: OAK_DARK,
      parts: [
        part.box([1.1, 0.03, 0.7], { at: [0, 0.03, 0] }),
        ...[-1, 1].map((s) => part.box([1.1, 0.05, 0.06], { at: [0, -0.02, s * 0.28] })),
        ...[-1, 1].map((s) => part.box([0.12, 0.04, 0.06], { at: [0.6, 0.0, s * 0.28], rot: [0, 0, 30] })),
      ],
    });

    // A pry bar: flat steel, one end bent into a claw, lying on the workbench.
    r.body({
      name: 'pry bar', at: [BENCH[0] + 0.05, BENCH_TOP + 0.011, BENCH[2] - 0.1], rot: [0, 90, 0], mass: 4, friction: 0.6, carry: true, color: IRON,
      parts: [
        part.box([1.1, 0.02, 0.05]),
        part.box([0.1, 0.02, 0.05], { at: [0.58, 0.03, 0], rot: [0, 0, 35] }),
      ],
    });

    // The workbench along the left wall, its top bare but for the pry bar.
    r.body({
      name: 'workbench', at: BENCH, fixed: true, color: PINE,
      parts: [
        part.box([0.6, 0.05, 1.4], { at: [0, BENCH_TOP - 0.025, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.06, BENCH_TOP - 0.05, 0.06], { at: [sx * 0.25, (BENCH_TOP - 0.05) / 2, sz * 0.62], color: OAK_DARK }))),
        part.box([0.5, 0.03, 1.3], { at: [0, 0.2, 0], color: OAK_DARK }),
      ],
    });

    // Fruit boxes, slatted, stacked in the corners.
    const fruitBox = (at: Vec3, n: number, turn = 0) => r.body({
      at, fixed: true, color: PINE, rot: [0, turn, 0],
      parts: Array.from({ length: n }, (_, k) => [
        part.box([0.5, 0.3, 0.36], { at: [0, 0.15 + k * 0.31, 0] }),
        ...[-1, 1].map((s) => part.box([0.51, 0.025, 0.37], { at: [0, 0.15 + k * 0.31 + s * 0.08, 0], color: OAK, visualOnly: true })),
      ]).flat(),
    });
    fruitBox([3.1, 0, -2.85], 3);
    fruitBox([2.55, 0, -2.85], 2);
    fruitBox([-3.1, 0, -2.85], 2, 90);
    fruitBox([3.1, 0, 2.85], 3);
    fruitBox([2.55, 0, 2.85], 1);

    r.goal(r.outline(crate, { at: add(C, mul(d, v.travel)), vertical: 0.1, angle: 10 }), upright(crate, 3));
  },
});
