//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gripper and gauge wall: a gripper on a floor track, and a wall with one small opening that the gripper cannot pass.
//
// The gripper is a carriage that runs along a track away from the player between two stations, home and the wall
// station 0.8 m on; a crosspiece that rises and falls on its posts in six stops 12 cm apart; and two flat jaws hung
// from the crosspiece on straps, which one click closes together, gripping by friction whatever is between them. Each
// jaw face is 12 cm long along the track. At home a narrow support stands under the jaws with seven seats along it,
// 11 cm apart: one under the jaws' middle and three either side. Beyond the wall station stands a wall 0.1 m thick
// with one opening, its height measured between the sill's far edge and the lintel's near edge, for the sill slopes
// down from its far edge to the near face and the lintel up from its near edge to the far face. At the wall station
// the jaws' front edges stop short of the wall's face, so the jaws never go into it. A pale cube floats in line with
// the opening, just beyond the wall's far face. Three blocks of one wood lie on a bench: a narrow one (0.52 m long,
// 0.26 m wide, 0.12 m high), a wide one (0.78 m long, 0.34 m wide, 0.12 m high) and a long one (0.9 m long, 0.24 m
// wide, 0.2 m high). A block that does not fit the opening stops the carriage with its nose on the wall.
//
// The jaws cannot follow a load into the wall, so only what sticks out in front of them gets through, and the block's
// middle must be gripped far enough forward of the jaws to stand past the wall, in the cube: by the seat that puts it
// 3 cm past the far face, gripped near its tail. Gripped in its middle, as any load is taken, a block that fits pokes
// its nose through the opening and into the cube and stops with its middle still at the jaws; a seat short of the right
// one, its middle stops 8 cm inside the wall. A block reaches only as far as its length lets the jaws keep hold of it:
// the narrow block two seats forward has its tail 2 cm inside the jaws' back edges, and three seats forward its tail
// stands 1 cm clear of their front edges, so they close on nothing. The height is read off the opening: a stop lower or
// higher, the nose meets the sill or the lintel and the carriage stops short, and the crosspiece starts at its top
// stop, which is never the one. A block pressed on the wall's face slides up or down it, level in the jaws, when the
// crosspiece is stepped, and goes on through once it is level with the opening.
//
// Variants: the opening (its width, its height, and the stop it is level with) and how far short of the wall's face
// the jaws stop, and so which block fits, which seat puts its middle in the cube, and how high it is carried. The
// machine, the blocks, the seats and the cube's place against the far face are the same in all three.
//   v0  the jaws stop 3 cm short; the opening 0.3 by 0.16 m, three stops up. Only the narrow block fits, with 2 cm all
//       round (the wide one is 2 cm too wide each side, and the long one, which plainly reaches through, 4 cm too
//       tall). It goes two seats forward: its middle stands 16 cm past the jaws' front edges, 3 cm past the wall.
//   v1  the jaws stop 14 cm short; the opening 0.28 by 0.24 m, one stop up. The long block fits with 2 cm all round,
//       and the narrow one too, but the narrow one cannot reach: two seats forward its middle stops 8 cm inside the
//       wall, and three seats forward the jaws miss it. The long block goes three seats forward, its tail 6 cm behind
//       the jaws. The wide one is 3 cm too wide each side.
//   v2  the jaws stop 14 cm short; the opening 0.38 by 0.16 m, four stops up. The wide block fits with 2 cm all round,
//       and the narrow one too, which cannot reach. The wide block goes three seats forward, its tail flush with the
//       jaws' back edges. The long block is 4 cm too tall.
// No variant's answer opens another: each answer's block is stopped by the other two openings (the wide block is too
// wide for 0.3 and 0.28 m, the long block too tall for 0.16 m), and the narrow block, the one block that fits all
// three, cannot have its middle in the cube when the wall is 14 cm off however it is gripped: held by half the jaws'
// length, as the goal asks, its middle stands at most 26 cm past their middle, 4 cm short of the far face. The answers
// take three different blocks to stops 3, 1 and 4; v1 and v2 share a seat but neither block nor stop, and v0's seat is
// the one short of theirs. A player tells the variants apart by the opening's shape and height and by where the wall
// stands against the end of the track (the rails run into its foot in v0 and stop 5 cm short of it in v1 and v2; one
// click of the carriage shows the jaws stopping 3 or 14 cm short of it); or by trying, cheaply: a block that does not
// fit stops the carriage with its nose on the wall, and one gripped on a seat and driven up shows where its middle
// stands against the cube.
//
// Why it is built so. The jaws open 0.6 m apart and close to 0.14 m: a pair held back by a load gives up to the stop it
// stands nearer, so every block must hold the jaws back more than halfway in, the wide one too (it stops them 13 of
// their 23 cm in). Closing so far, at 6000 N/m, they press every block with their whole 300 N, which holds the long
// block level within a degree, its middle 33 cm past theirs, through every stop, and lets a block rammed into the wall
// at the wrong height slip back at most 1.3 mm a time (the long block; the wide one 0.2 mm, the narrow one less).
// Closing to 0.18 m at 4000 N/m and 200 N, they would press the long block with 120 N, and three seats forward it would
// tip 6 degrees by the top stop. They step together (`with`), and the room has the engine go over every contact 12
// times a pass (`physics`), so a grip by friction holds still on the moving carriage: under 0.4 mm over five trips to
// the wall and back. The jaws hang 8 cm below the crosspiece, so the long block passes under it and is gripped at its
// foot like the others; with the crosspiece low over the jaws, it would come down on the long block, which would be
// gripped 6 cm up its sides and carried half a stop low. A pad on a free vertical slide rests on whatever the jaws
// hold. Without it a gripped block could be nudged through the jaws, which press square to the push, and the trap
// mended at the wall; a piece with a body resting on it cannot be nudged. The sloping sill is the other half of that: a
// block let go in the opening slides back out, off the 1.5 cm lip along the far face, rather than resting on a sill
// 10 cm deep, where with the jaws open and the pad lifted off it could be pushed on by hand and gripped again by its
// tail. The lintel slopes away so that a block sliding out cannot wedge between it and the sill's near edge; the slopes
// are 40 degrees, steeper than a block slides on. For the same reason the wall stands farther off in v1 and v2, rather
// than the cube floating farther out: so in every variant only the answer's seat puts a block's middle past the far
// lip, and a block let go from the seat behind it slides back out. With the cube floated 11 cm out instead, the wide
// block let go two seats forward would stay wedged between the lip and the lintel, the pad would push it on through as
// the carriage came back, and the crosspiece would press it level with its middle within millimetres of the cube's box.
// The narrow block is 0.52 m long so that three seats forward the jaws close on nothing; at 0.56 m they would pinch its
// last centimetre and carry it nearly level, its middle where v1's and v2's cube is. The blocks go down only into seats
// (the support's and the bench's), so none can be laid in the opening by hand, or stacked. The carriage is light and
// slow, which keeps those slips small. The cube is the ghost of a pattern laid up inside the wall's foot. The goal is a
// block's middle within a box 12 by 10 by 10 cm from the wall's far face, the block level within 10 degrees, and the
// jaws closed on it over at least half their length.
//
// Each of the three blocks has a band of the goal's colour painted round its middle, 3 cm wide, drawn only. The pale
// cube shows where, but it is the ghost of a hidden pattern, not of a block, and without the band only the goal's words
// would say it is the block's middle that must reach it: the trap, a block gripped in its middle with its nose in the
// cube, would look like success. All three have one, in every variant, so it says nothing of which block fits or which
// seat it goes on; it only shows, at the wall, that the band has not reached the cube.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, SolutionStep } from '../core/types.ts';

const GX = 0; // the gripper's line, along z
const ZH = 0.4; // home: the jaws' middle over the support
const TRAVEL = 0.8; // home to the wall station
const ZS = ZH - TRAVEL;
const JL = 0.12; // each jaw face's length along the track
const WT = 0.1; // the wall's thickness
const WALL_W = 1.2, WALL_H = 1.2;

const YS = 0.3; // the support's top: a block on it is gripped with the crosspiece at its bottom stop
const LIFT = 0.12;
const STOPS = 6;
// The sill is square only along the wall's far face, a lip FLAT deep; from there it slopes down to the near face at
// BEVEL degrees, steeper than a block slides on, so nothing let go in the opening rests there. The lintel is square
// only along the near face and slopes up to the far face, so a block sliding back out cannot wedge under it.
const FLAT = 0.015, BEVEL = 40;
const DROP = (WT - FLAT) * trig.tan((BEVEL * Math.PI) / 180);

const SEAT_STEP = 0.11; // seats along the support, either side of the jaws' middle
const SEATS = 3; // seats either side
const JAW_T = 0.03, JAW_H = 0.12;
const OPEN = 0.3; // each jaw face's distance from the middle, open
const SHUT = 0.07; // and at the closed stop, narrower than any block
const JAW_Y = YS + 0.005 + JAW_H / 2; // jaw middle with the crosspiece at its bottom stop
const STRAP = 0.08; // the jaws hang this far below the crosspiece, so the long block passes under it
const CROSS_Y = YS + 0.16 + STRAP;
const TOP = (STOPS - 1) * LIFT; // the crosspiece is built at its top stop

// The blocks, all of one wood: [name, width, height, length, mass]. They lie along the track.
const BLOCKS: [string, number, number, number, number][] = [
  ['narrow block', 0.26, 0.12, 0.52, 1.1],
  ['wide block', 0.34, 0.12, 0.78, 2.2],
  ['long block', 0.24, 0.2, 0.9, 3.0],
];
const BENCH_X = -1.5, BENCH_Z = ZH + 0.25, BENCH_Y = 0.6;

// The variants: how far short of the wall's face the jaws' front edges stop at the wall station, the opening (its
// width and height, and the lift stop a block it fits passes it at), and the answer: the one block that fits and
// reaches, and the seat, counted forward of the jaws' middle, that puts its middle 3 cm past the wall's far face.
interface Variant { gap: number; open: [number, number]; stop: number; block: string; seat: number }
const VARIANTS: Variant[] = [
  { gap: 0.03, open: [0.3, 0.16], stop: 3, block: 'narrow block', seat: 2 },
  { gap: 0.03 + SEAT_STEP, open: [0.28, 0.24], stop: 1, block: 'long block', seat: 3 },
  { gap: 0.03 + SEAT_STEP, open: [0.38, 0.16], stop: 4, block: 'wide block', seat: 3 },
];

export default defineRoom<Variant>({
  id: 'gripper-and-gauge-wall',
  number: 148,
  title: 'Gripper and gauge wall',
  group: 'Cranes and grippers',
  abilities: [],
  goal: 'Hold a block in the gripper with its middle in the pale cube beyond the wall.',
  notes: 'The carriage runs along its track, the crosspiece rises and falls on its posts, and the jaws close together and grip by friction whatever is between them; a pad between them rests on whatever they hold. A block goes down only on the bench or on the support under the jaws.',
  palette: 'sunroom',
  size: [7, 3, 6],
  spawn: { at: [2.5, 2.0], look: [-0.3, 0.6, -0.3] },
  physics: { pgsIterations: 12 },
  variants: VARIANTS,
  solution: (v: Variant): SolutionStep[] => [
    // The block that fits and reaches, on the seat that puts its middle in the cube: the jaws close on its tail.
    { take: v.block },
    { put: v.block, at: [GX, YS, ZH - v.seat * SEAT_STEP] },
    { click: 'crosspiece', times: -5 },
    { click: 'left jaw', times: 1 },
    { click: 'crosspiece', times: v.stop },
    { click: 'carriage', times: 1 },
  ],
  build(r, v: Variant) {
    const [OPEN_W, OPEN_H] = v.open;
    // A block carried v.stop stops up clears the opening by 2 cm below (it hangs 4 mm low in the jaws).
    const SILL = YS + v.stop * LIFT - 0.024;
    const LINTEL = SILL + OPEN_H;
    const WALL_NEAR = ZS - JL / 2 - v.gap;
    const WALL_FAR = WALL_NEAR - WT;
    const WALL_Z = WALL_NEAR - WT / 2;
    const MARK: Vec3 = [GX, (SILL + LINTEL) / 2, WALL_FAR - 0.04];
    // The track: two rails on the floor.
    r.body({
      at: [GX, 0, ZH], fixed: true,
      parts: [-1, 1].map((s) => part.box([0.08, 0.01, TRAVEL + 0.5], { at: [s * 0.42, 0.005, -TRAVEL / 2 + 0.1], visualOnly: true })),
    });

    // The carriage: two runners, two posts and a beam over the top.
    const carriage = r.body({
      name: 'carriage', at: [GX, 0, ZH], role: 'worked', mass: 6,
      parts: [
        ...[-1, 1].map((s) => part.box([0.06, 0.05, 0.4], { at: [s * 0.42, 0.04, 0.14] })),
        ...[-1, 1].map((s) => part.box([0.06, 1.28, 0.06], { at: [s * 0.42, 0.065 + 0.64, 0] })),
        part.box([0.9, 0.06, 0.06], { at: [0, 1.375, 0] }),
      ],
    });
    r.slide(r.room, carriage, {
      at: [GX, 0.7, ZH], axis: [0, 0, 1], stops: [0, -TRAVEL], start: 0,
      stiffness: 2000, damping: 2600, maxForce: 60,
      handle: { name: 'carriage', at: [0.25, 1.375, 0.03], normal: [0, 0, 1] },
    });

    // The crosspiece rides up and down the posts.
    const crosspiece = r.body({
      name: 'crosspiece', at: [GX, CROSS_Y + TOP, ZH], role: 'worked', mass: 3,
      parts: [
        part.box([0.78, 0.04, 0.08]),
        ...[-1, 1].map((s) => part.box([0.08, 0.1, 0.1], { at: [s * 0.42, 0, 0], visualOnly: true })),
      ],
    });
    r.slide(carriage, crosspiece, {
      at: [GX, CROSS_Y + TOP, ZH], axis: [0, 1, 0], stops: Array.from({ length: STOPS }, (_, i) => i * LIFT - TOP), start: STOPS - 1,
      stiffness: 20000, damping: 6000, maxForce: 300,
      handle: { name: 'crosspiece', at: [0.2, 0, 0.04], normal: [0, 0, 1] },
    });

    // Two flat jaws hanging from the crosspiece, closed together by one click.
    const jaw = (side: -1 | 1, name: string) => r.body({
      name, at: [GX + side * (OPEN + JAW_T / 2), JAW_Y + TOP, ZH], role: 'worked', mass: 0.8, friction: 0.8,
      parts: [
        part.box([JAW_T, JAW_H, JL]),
        // the strap up the jaw's back, clear of a block's side, and the shoe on the crosspiece
        part.box([0.02, STRAP, 0.05], { at: [side * 0.025, JAW_H / 2 + STRAP / 2, 0] }),
        part.box([0.06, 0.02, 0.07], { at: [side * 0.025, JAW_H / 2 + STRAP + 0.01, 0] }),
      ],
    });
    const tune = { stiffness: 6000, damping: 300, maxForce: 300 };
    const left = r.slide(crosspiece, jaw(-1, 'left jaw'), {
      at: [GX - OPEN - JAW_T / 2, JAW_Y + TOP, ZH], axis: [1, 0, 0], stops: [0, OPEN - SHUT], ...tune,
      handle: { name: 'left jaw', at: [0, 0, JL / 2], normal: [0, 0, 1] },
    });
    r.slide(crosspiece, jaw(1, 'right jaw'), {
      at: [GX + OPEN + JAW_T / 2, JAW_Y + TOP, ZH], axis: [1, 0, 0], stops: [0, SHUT - OPEN], with: left, ...tune,
      handle: { name: 'right jaw', at: [0, 0, JL / 2], normal: [0, 0, 1] },
    });

    // The pad: hangs between the jaws on a rod through the crosspiece and rests on whatever they hold.
    const padLow = YS + 0.06;
    const pad = r.body({
      name: 'pad', at: [GX, padLow + 0.01 + TOP, ZH], role: 'worked', mass: 0.3, friction: 0.3,
      parts: [part.box([0.08, 0.02, 0.1]), part.cylinder(0.008, 0.16 + STRAP, { at: [0, 0.09 + STRAP / 2, 0] })],
    });
    r.slide(crosspiece, pad, { at: [GX, padLow + 0.01 + TOP, ZH], axis: [0, 1, 0], limits: [0, 0.2], friction: 0.3 });

    // The support under the jaws at home, narrower than any block, with seats along it.
    r.box({ name: 'support', at: [GX, YS / 2, ZH], size: [0.16, YS, 1.0], fixed: true });
    for (let k = -SEATS; k <= SEATS; k++) r.seat({ name: `support ${k}`, at: [GX, YS, ZH + k * SEAT_STEP] });

    // The wall, with its one opening.
    const sideW = (WALL_W - OPEN_W) / 2;
    r.body({
      name: 'wall', at: [GX, 0, WALL_Z], fixed: true, color: '#c8ad86', friction: 0.3,
      parts: [
        part.box([WALL_W, SILL - DROP, WT], { at: [0, (SILL - DROP) / 2, 0] }),
        part.hull([-1, 1].flatMap((s) => [
          [s * OPEN_W / 2, SILL - DROP, -WT / 2], [s * OPEN_W / 2, SILL, -WT / 2],
          [s * OPEN_W / 2, SILL, -WT / 2 + FLAT], [s * OPEN_W / 2, SILL - DROP, WT / 2],
        ] as Vec3[])),
        part.box([WALL_W, WALL_H - LINTEL - DROP, WT], { at: [0, (LINTEL + DROP + WALL_H) / 2, 0] }),
        part.hull([-1, 1].flatMap((s) => [
          [s * OPEN_W / 2, LINTEL + DROP, WT / 2], [s * OPEN_W / 2, LINTEL, WT / 2],
          [s * OPEN_W / 2, LINTEL, WT / 2 - FLAT], [s * OPEN_W / 2, LINTEL + DROP, -WT / 2],
        ] as Vec3[])),
        ...[-1, 1].map((s) => part.box([sideW, LINTEL - SILL + 2 * DROP, WT], { at: [s * (OPEN_W + sideW) / 2, (SILL + LINTEL) / 2, 0] })),
      ],
    });
    // The pale cube is drawn from a pattern laid up inside the wall's foot, out of sight.
    const pattern = r.box({ name: 'pattern', at: [GX, Math.min(0.3, SILL - DROP - 0.06), WALL_Z], size: [0.08, 0.08, 0.08], fixed: true });
    r.outline(pattern, { at: MARK });

    // The bench and the blocks.
    r.body({
      name: 'bench', at: [BENCH_X, 0, BENCH_Z], fixed: true,
      parts: [
        part.box([1.2, 0.05, 1.1], { at: [0, BENCH_Y - 0.025, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => part.box([0.06, BENCH_Y - 0.05, 0.06], { at: [sx * 0.54, (BENCH_Y - 0.05) / 2, sz * 0.49] })),
      ],
    });
    // Each block has a band of the goal's colour painted round its middle, which the goal wants in the cube.
    const blocks: { b: BodyRef; h: number; l: number }[] = [];
    BLOCKS.forEach(([name, w, h, l, mass], i) => {
      const at: Vec3 = [BENCH_X + 0.38 - i * 0.38, BENCH_Y, BENCH_Z];
      const band = part.box([w + 0.002, h + 0.002, 0.03], { at: [0, h / 2, 0], color: 'goal', visualOnly: true, unlined: true });
      const b = r.body({ name, at, mass, carry: true, seatsOnly: true, friction: 0.8, parts: [part.box([w, h, l], { at: [0, h / 2, 0] }), band] });
      r.seat({ name: `bench ${i}`, at, holding: b });
      blocks.push({ b, h, l });
    });

    // The goal: a block's middle in a box from the wall's far face, around the cube, the block level and the jaws
    // closed on it over at least half their length.
    const zoneAt: Vec3 = [GX, MARK[1], WALL_FAR - 0.05];
    const zoneSize: Vec3 = [0.12, 0.1, 0.1];
    const jaws = ['left jaw', 'right jaw'];
    const held = ({ b, h, l }: { b: BodyRef; h: number; l: number }): Check => (s) => {
      const q = s.rotation(b.id);
      if (rotate(q, [0, 1, 0])[1] < trig.cos((10 * Math.PI) / 180)) return false;
      const p = s.position(b.id);
      const mid = rotate(q, [0, h / 2, 0]).map((v, k) => v + p[k]);
      if (![0, 1, 2].every((k) => Math.abs(mid[k] - zoneAt[k]) <= zoneSize[k] / 2)) return false;
      const [lj, rj] = jaws.map((j) => s.position(j));
      if (rj[0] - lj[0] > 2 * OPEN + JAW_T - 0.06) return false; // the jaws are open
      const jz = (lj[2] + rj[2]) / 2;
      const overlap = Math.min(jz + JL / 2, mid[2] + l / 2) - Math.max(jz - JL / 2, mid[2] - l / 2);
      return overlap >= JL / 2 && Math.abs(mid[0] - (lj[0] + rj[0]) / 2) < 0.03;
    };
    r.goal((s) => blocks.some((b) => held(b)(s)));
  },
});
