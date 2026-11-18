//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Weir gate: a screw jack that lifts only part of the way, packing blocks, a pawl, and a catch that holds an overshoot.
//
// A heavy sluice gate rides in a frame on a weir, free to slide up and down; its planks run on down into the weir,
// so nothing can be got in under its foot. A thick lug juts out from its foot, and under the lug stands a screw jack
// whose head starts a centimetre under the lug. A click of the crank winds it three turns at once and screws the head
// up its whole stroke, 26 cm, quickly; another winds it back down. So a stroke lifts the gate 24.9 cm, well short of
// its outline, and wound back down the head takes the gate with it, unless the pawl on the right post has been swung
// in. Its toe then stands in the path of an iron dog on the gate's face: the dog rising past pushes it aside on its
// sloping top, and it swings back in under the dog's flat underside, so the gate comes to rest on the pawl 23.5 cm up,
// with 24.5 cm under the lug. Packing blocks set on the head there make the next stroke end higher: it carries the
// gate up by the stack's height and about a centimetre more (two blocks squash a few millimetres more than one). The
// outline holds the gate within 2 cm, and only a stroke that ends there opens the door: the gate crosses the outline
// in under a tenth of a second, far short of the second the goal needs. Too short a stack and the gate settles back
// on the pawl, nothing lost; too tall and it rises past its outline, and the catch on the left post takes it. The
// catch is the pawl's twin, always in, on a spring: its dog on the gate's face rests the gate 3.2 cm above the
// outline, and a stroke that ends more than about 1.2 cm past the outline's top carries that dog past it. From then
// on the catch holds the gate above its outline whatever is done, the pawl swung out, the head wound down, the stack
// pulled from under it, until the reset. Nothing fits under the lug at the start, and jacking with the pawl out lifts
// the gate and lets it down again.
//
// Variants: the outline's height, the catch's dog with it, and the four blocks' heights, so a different stack makes
// the stroke that ends in the outline. Measured from the start; blocks a to d left to right on the bench:
//   v0  outline 40.5 cm, blocks 4.0, 22.0, 12.5, 9.5: a and c (16.5) carry the gate to 40.5.
//   v1  outline 34.5 cm, blocks 15.0, 22.0, 4.5, 6.0: c and d (10.5) carry it to 34.5.
//   v2  outline 39.0 cm, blocks 11.0, 15.0, 10.5, 10.5: b alone carries it to 39.6.
// Every other stack that goes in falls short (v0: a 28.5, d 34.0, c 37.0, a and d 37.4; v1: c 29.0, d 30.5; v2:
// c or d 35.0, a 35.5) or is carried onto the catch (v0: b, or c and d; v1: a, b, a and c, a and d; v2: any two). In
// all three the same stacks are refused, b with any other block and a, c and d together, so a refusal says nothing
// about which this is; and each variant's answer carries the other two onto the catch. So a fixed list of moves does
// the same in all three until its first stroke that does anything in any of them, and that stroke opens one at most
// and locks the others: no plan opens two. A stack that goes in has 2.1 cm or more to spare, one refused is 1.4 cm or
// more too tall; one that falls short ends 1.1 cm or more below what the outline accepts, one that overshoots 3.1 cm
// or more above it, and each answer ends within 0.6 cm of the outline. Cribbing as high as the lug allows is caught in
// all three, and no rule by rank (the shortest two, the tallest single block) opens more than one. A player tells
// them apart by looking: with the gate on the pawl, the stack must be about as tall as the gate still has to rise to
// its outline, less a centimetre, and the blocks show which make it; or by trying: a stack that falls short costs
// nothing and shows by how much, while one too tall costs the reset.
//
// Each block's origin is its underside, so one seat on the head, and one on top of every block, sets any block square
// on whatever is below it. The head and the blocks are heavy on purpose: a contact is only as stiff as the lighter
// body in it, and a light head or block squashes by millimetres under the 40 kg gate. For the same reason the pawl
// and the catch weigh 60 kg, or the gate bounces on a toe and never comes to rest. The crank's motor is stiff, so the
// head runs its stroke in under half a second: clicking it to and fro to hold the gate in the outline needs a click
// every 70 ms or quicker.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

const W = 1.0, H = 0.9, GT = 0.08; // the gate: width, height, thickness
const GZ = -2.3; // the gate's centre plane
const FACE = GZ + GT / 2; // its front face
const G0 = 0.7; // the gate's foot, and the lug's underside, at the start
const SKIRT = 0.56, LIP = 0.01; // planks below the gate's foot, in the weir, whose face stands proud of the gate's
const LUG: Vec3 = [0.16, 0.1, 0.2]; // width, thickness, reach out from the face: inside the head's footprint
const GAP = 0.01; // between the head and the lug at the start
const STROKE = 0.26; // the head's travel, three turns of the crank, all at one click
const TURNS = 3;
const HEAD = 0.2, HEAD_T = 0.04; // the head plate, square, and its thickness
const HEAD_TOP = G0 - GAP;
const JZ = FACE + 0.015 + HEAD / 2; // the jack's axis, just clear of the weir's face
const CRANK_Y = 0.42;
const BENCH: Vec3 = [-1.55, 0.72, -1.75]; // the bench top's centre
const BACK = -2.5; // the back wall
const TOL = 0.02; // how near its outline the gate must stand

// The pawl: an arm that swings level about an upright pin by the right post, its toe in its dog's path when in. The
// catch is the same arm on the left post, always in, on a spring: nothing swings it out.
const PX = 0.565, PY = 1.3, PZ = FACE + 0.055; // the pawl's pin; the catch's is at -PX
const TOE: Vec3 = [0.04, 0.025, 0.024]; // the toe's size
const TOE_AT: Vec3 = [0.415, PY, FACE + 0.008 + TOE[2] / 2]; // the toe's centre with the pawl in
const OUT = 50; // degrees the pawl stands swung out at the start
// The dogs: iron teeth on the gate's face under the toes, flat underneath, their tops sloping off forward at 45°.
const DOG_X: [number, number] = [0.355, 0.437]; // the pawl's dog; the catch's is the mirror image
const DOG_OUT = 0.04, DOG_BACK = 0.05, DOG_FRONT = 0.01; // reach from the face; height at the face and at the front
const PAWL_DOG = 0.235; // how far the pawl's dog starts below its toe's top: where the gate first rests
const CATCH_OVER = TOL + 0.012; // the catch's dog rests the gate this far above the outline

interface Variant {
  /** The gate's outline, as a lift above the start (m). */
  lift: number;
  /** The four packing blocks' heights, left to right on the bench (m). */
  blocks: [number, number, number, number];
  /** The answer: the blocks that go on the head, bottom first. */
  answer: string[];
}

const NAMES = ['block a', 'block b', 'block c', 'block d'];

export default defineRoom<Variant>({
  id: 'jack-and-crib',
  number: 23,
  title: 'Weir gate',
  group: 'Screws and wedges',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Raise the sluice gate to its outline.',
  notes: 'A click of the crank screws the jack\'s head all the way up under the gate\'s lug, or all the way down. The pawl on the right post swings in across the path of an iron dog on the gate\'s face. The catch on the left post stands across the path of the other dog, on a spring: a dog rising past it pushes it aside, and it holds the gate on that dog from then on. A packing block sits square on the head, or on another block.',
  palette: 'sherbet',
  size: [6, 3, 5],
  spawn: { at: [0.5, 0.5], look: [-0.35, 1.1, -2.2] },
  // The outline, and the blocks that make the stack a stroke from the pawl carries the gate to it (see the header).
  variants: [
    { lift: 0.405, blocks: [0.04, 0.22, 0.125, 0.095], answer: ['block a', 'block c'] },
    { lift: 0.345, blocks: [0.15, 0.22, 0.045, 0.06], answer: ['block c', 'block d'] },
    { lift: 0.39, blocks: [0.11, 0.15, 0.105, 0.105], answer: ['block b'] },
  ],
  solution: (v) => [
    { click: 'pawl', times: 1 },
    { click: 'crank', times: 1 },
    { click: 'crank', times: -1 },
    ...v.answer.flatMap((b, i) => [{ take: b }, { put: b, on: i ? v.answer[i - 1] : 'head' }]),
    { click: 'crank', times: 1 },
  ],
  build(r, v) {
    // The weir along the back wall, its face a centimetre proud of the gate's so the planks below the gate's foot
    // stay hidden in it (the gate never collides with its frame); the frame the gate runs in, and the dark culvert.
    const post = (x: number) => part.box([0.13, 2.5 - G0, 0.14], { at: [x, (2.5 + G0) / 2, GZ] });
    const bracket = (x: number) => part.box([0.07, 0.06, PZ - (GZ + 0.07) + 0.01], { at: [x, PY + 0.06, (PZ + GZ + 0.07) / 2], color: '#6f7177' });
    const culvert = 0.62;
    const frame = r.body({
      name: 'frame', at: [0, 0, 0], fixed: true,
      parts: [
        part.box([6, G0, FACE + LIP - BACK], { at: [0, G0 / 2, (BACK + FACE + LIP) / 2] }),
        part.box([W - 0.1, culvert, 0.01], { at: [0, G0 + culvert / 2, BACK + 0.005], color: '#3f3a40', visualOnly: true }),
        post(-W / 2 - 0.055), post(W / 2 + 0.055),
        part.box([W + 0.24, 0.1, 0.16], { at: [0, 2.55, GZ] }),
        bracket(PX), bracket(-PX), // the pawl's and the catch's brackets
      ],
    });

    // The pawl, swung out at the start, and the catch, in. In, a toe stands in its dog's path, so the dog rising from
    // below pushes it aside on its sloping top and it swings back in under the dog's flat underside; lowered, the gate
    // rests on it there. The toes are slick, so a rising dog slides them aside rather than jamming, and they swing in
    // gently, so they never bear down on a dog's slope hard enough to squash the stack under the lug. Each turns on an
    // upright pin, so the gate's weight on a toe never turns it; with that weight on it the pawl will not swing out
    // until the jack takes the weight off. Both weigh 60 kg: a contact is only as stiff as the lighter body in it.
    const arm = (side: 1 | -1, name: string, rot: number) => {
      const toeRel: Vec3 = [side * (TOE_AT[0] - PX), 0, TOE_AT[2] - PZ];
      return r.body({
        name, at: [side * PX, PY, PZ], rot: [0, rot, 0], mass: 60, role: 'worked', friction: 0,
        parts: [
          part.cylinder(0.022, 0.06),
          part.box([Math.abs(toeRel[0]) - TOE[0] / 2 + 0.01, 0.025, 0.018], { at: [(toeRel[0] + side * TOE[0] / 2) / 2 - side * 0.005, 0, -0.004] }),
          part.box(TOE, { at: toeRel }),
        ],
      });
    };
    const pawlBody = arm(1, 'pawl', OUT);
    r.hinge(frame, pawlBody, {
      at: [PX, PY, PZ], axis: [0, 1, 0], stops: [0, (-OUT * Math.PI) / 180], stiffness: 150, damping: 30, maxForce: 15,
      handle: { name: 'pawl', at: [(TOE_AT[0] - PX) / 2 + 0.015, 0, 0.005], normal: [0, 0, 1], look: 'lift' },
    });
    const catchBody = arm(-1, 'catch', 0);
    r.hinge(frame, catchBody, {
      at: [-PX, PY, PZ], axis: [0, 1, 0], limits: [(-OUT * Math.PI) / 180, (OUT * Math.PI) / 180],
      notches: { at: [0], hold: 15 }, stiffness: 150, damping: 30, friction: 0,
    });

    // The gate: planks, two iron straps, the lug at its foot and the two dogs on its face. Its planks run on down into
    // the weir further than the gate ever rises, so its foot never stands clear of a sill a block could go on:
    // that skirt is welded on, so the outline shows the gate alone. 40 kg in all.
    const gy = G0 + H / 2;
    const gateParts: PartDef[] = [
      part.box([W, H, GT], { color: '#b98a5e' }),
      part.box(LUG, { at: [0, -H / 2 + LUG[1] / 2, GT / 2 + LUG[2] / 2], color: '#6f7177' }),
    ];
    for (let i = 1; i < 6; i++) gateParts.push(part.box([W - 0.02, 0.008, 0.004], { at: [0, -H / 2 + (i * H) / 6, GT / 2], color: '#8d6643', visualOnly: true }));
    for (const y of [-0.3, 0.3]) gateParts.push(part.box([W + 0.004, 0.06, 0.012], { at: [0, y, GT / 2 + 0.006], color: '#6f7177', visualOnly: true }));
    const toeTop = PY + TOE[1] / 2;
    const dog = (side: 1 | -1, rest: number) => {
      const yb = toeTop - rest - gy, zf = GT / 2, zo = GT / 2 + DOG_OUT;
      const [x0, x1] = side > 0 ? DOG_X : [-DOG_X[1], -DOG_X[0]];
      return part.hull([
        [x0, yb, zf], [x1, yb, zf], [x0, yb, zo], [x1, yb, zo],
        [x0, yb + DOG_BACK, zf], [x1, yb + DOG_BACK, zf], [x0, yb + DOG_FRONT, zo], [x1, yb + DOG_FRONT, zo],
      ], { color: '#6f7177' });
    };
    gateParts.push(dog(1, PAWL_DOG), dog(-1, v.lift + CATCH_OVER));
    const gate = r.body({ name: 'gate', at: [0, gy, GZ], mass: 36, friction: 0.6, parts: gateParts });
    const skirt = r.body({ name: 'skirt', at: [0, G0 - SKIRT / 2, GZ], mass: 4, color: '#b98a5e', parts: [part.box([W, SKIRT, GT])] });
    r.weld(gate, skirt);
    r.slide(frame, gate, { at: [0, gy, GZ], axis: [0, 1, 0], limits: [0, 0.8], friction: 300 });

    // The screw jack: a foot, a column and a gearbox, the crank on its front, and the head on its screw.
    const colTop = HEAD_TOP - HEAD_T - 0.05;
    const housing = r.body({
      name: 'jack', at: [0, 0, JZ], fixed: true, color: '#8a93a3',
      parts: [
        part.box([0.3, 0.05, 0.26], { at: [0, 0.025, 0.02] }),
        part.cylinder(0.085, colTop - 0.05, { at: [0, (colTop + 0.05) / 2, 0] }),
        part.box([0.14, 0.14, 0.1], { at: [0, CRANK_Y, 0.08] }),
      ],
    });
    const crankBody = r.body({
      name: 'crank', at: [0, CRANK_Y, JZ + 0.155], mass: 1, role: 'worked',
      parts: [part.cylinder(0.055, 0.03, { rot: [90, 0, 0] }), part.cylinder(0.018, 0.04, { at: [0, 0, -0.03], rot: [90, 0, 0] })],
    });
    const crank = r.hinge(housing, crankBody, {
      at: [0, CRANK_Y, JZ + 0.155], axis: [0, 0, 1], stops: [0, TURNS * 2 * Math.PI],
      stiffness: 1000, damping: 30, maxForce: 800,
      handle: { name: 'crank', at: [0, 0, 0.015], normal: [0, 0, 1] },
    });
    const lip = (x: number, z: number, sx: number, sz: number) => part.box([sx, 0.012, sz], { at: [x, HEAD_T / 2 + 0.006, z], visualOnly: true });
    const head = r.body({
      name: 'head', at: [0, HEAD_TOP - HEAD_T / 2, JZ], mass: 20, role: 'worked', friction: 0.8,
      parts: [
        part.box([HEAD, HEAD_T, HEAD]),
        part.cylinder(0.03, 0.34, { at: [0, -HEAD_T / 2 - 0.17, 0], color: '#6f7177', visualOnly: true }),
        lip(0, HEAD / 2 - 0.006, HEAD, 0.012), lip(0, -HEAD / 2 + 0.006, HEAD, 0.012),
        lip(HEAD / 2 - 0.006, 0, 0.012, HEAD), lip(-HEAD / 2 + 0.006, 0, 0.012, HEAD),
      ],
    });
    const screw = r.slide(housing, head, {
      at: [0, HEAD_TOP - HEAD_T / 2, JZ], axis: [0, 1, 0], limits: [0, STROKE],
      stiffness: 2000000, damping: 60000, maxForce: 3000,
    });
    // A screw: three turns take the head up its whole stroke. It never runs back under load.
    r.couple(crank, screw, STROKE / (TURNS * 2 * Math.PI));

    // The bench and the four packing blocks. Each block's origin is its underside.
    r.body({
      at: BENCH, fixed: true,
      parts: [
        part.box([1.3, 0.06, 0.5], { at: [0, -0.03, 0] }),
        ...[-0.58, 0.58].flatMap((x) => [-0.2, 0.2].map((z) => part.box([0.06, BENCH[1] - 0.06, 0.06], { at: [x, -(BENCH[1] + 0.06) / 2, z] }))),
      ],
    });
    const blocks: BodyRef[] = NAMES.map((name, i) => r.body({
      name, at: [BENCH[0] - 0.45 + i * 0.3, BENCH[1] + 0.001, BENCH[2]], mass: 10, carry: true, friction: 0.8,
      parts: [part.box([HEAD, v.blocks[i], HEAD], { at: [0, v.blocks[i] / 2, 0] })],
    }));
    r.seat({ name: 'head seat', body: head, at: [0, HEAD_TOP + 0.002, JZ], radius: 0.15, accepts: blocks });
    blocks.forEach((b, i) => {
      const at = r.find(b).at;
      r.seat({ name: `on ${b.id}`, body: b, at: [at[0], at[1] + v.blocks[i] + 0.002, at[2]], radius: 0.12, accepts: blocks.filter((x) => x !== b) });
    });

    r.goal(r.outline(gate, { at: [0, gy + v.lift, GZ], vertical: TOL }));
  },
});
