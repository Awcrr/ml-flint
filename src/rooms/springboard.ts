//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Springboard: a long low treadle on an axle, its near end raised a step off the floor, in a railed pen along the back
// wall; a walkway down its front, open at the near end; behind it a catapult arm lying back over the rail with a ball in
// its cup, geared to the treadle's far end; and beyond, against the wall, three baskets in a row, one painted.
//
// The scene. The treadle is a board 2.2 m long and 0.8 m wide on an axle 12 cm up, 1.75 m of it running out to the near
// end and 0.45 m to the far end, battens across it every 25 cm from 25 cm out. A 35 kg iron, a pillar 44 cm tall on the
// far arm, holds its near end 3.8 degrees up, its top 29 cm off the floor, low enough to step onto anywhere along it; a
// weight more than about 9 cm out on the near arm turns it the other way, down 7.4 degrees, to 3.6 below level, where its
// axle stops it. The axle turns in oil (a damped hinge, drawn as a drum at the pivot), so the treadle sinks at a speed in
// proportion to the turn on it: about 0.28 rad/s for each metre the robot stands out past those 9 cm. On the back of the
// far arm a toothed quadrant meshes a pinion on the catapult's axle, ten to one, so the arm swings ten times as far and as
// fast as the treadle (a coupling: the arm follows the treadle and holds nothing back on it). The arm, 0.95 m from its
// hub, lies back 8 degrees up behind the rail, its cup over the treadle's axle, a wooden ball (1 kg, 13 cm) in the cup; it
// swings up 72 degrees against a padded stop 10 degrees short of upright, and the ball flies on from the cup at 10
// degrees up, 1.5 m off the floor, toward the baskets. They are 0.48 m long, 0.34 m across and 0.42 m tall, touching in a
// row along the throw, their middles 0.7, 1.2 and 1.7 m beyond the catapult's hub. The pen round the treadle is boarded
// fence: a rail behind it, a fence across each end (the near one 65 cm past the treadle's end), and along its front a
// walkway between it and a handrail, open only at the near end. Nothing can be carried, and the room has nothing to
// click.
//
// The crux: torque. The robot is the weight that works the catapult. Standing x out on the treadle, its 60 kg turns it
// with 588 x N m against the iron's 55 or so; the oil lets it down at a speed in proportion to the difference, the gears
// take that ten times over to the arm, and the further out the robot stands, the faster the arm swings and the further
// the ball flies: about 1.5 m/s from 65 cm out, 2.5 from a metre, 3.5 from 1.4 m. Stepped onto from the walkway and stood
// on, it lands:
//   nearer than about 45 cm    at the catapult's foot, short of the near basket;
//   about 50 to 85 cm out      in the near basket;
//   about 90 cm to 1.2 m       in the middle one;
//   about 1.25 to 1.55 m       in the far one;
//   1.6 m to the end (1.75)    over them all, on the floor beyond.
// The edges between bands move by up to 8 cm with the smallest change to the room, as a ball's landing does, so each
// basket is sure only in a band about 25 to 30 cm wide, a batten or so, and from too near or too far the ball misses. A
// person finds the band by trying: a step on, the ball short or over, the reset, a batten further out or in.
//
// The throw is set by where the robot stands as the treadle comes down (0.4 to 0.8 s), not by how it came onto it.
// Stepped onto at the same place, straight in or aslant from either side, at a walk or with Shift, stopping on the edge
// or walking on into the back rail with the key held, or walking in from the handrail, every way lands in the same
// basket. Walking along the board as it sinks is another matter. Walking
// out, the treadle speeds up and the ball goes as from where the robot is when it comes down: edging out from the axle
// lets it down while the robot is still near it, and walked out at 0.3 or 0.6 m/s toward a metre or 1.4 m, the ball went
// into the near basket. Walking in, the treadle slows, the arm with it, and the ball leaves the cup early, at
// the speed it had: stepped onto at 1.6 m and walked in at any pace from 0.3 to 3 m/s, it went into the far basket; from
// 1.3 m into the middle one (at 3 m/s, the near); from a metre into the middle, the near or short.
//
// Variants: which basket is painted, and so where to stand. The treadle, the arm, the ball, the pen and the baskets are
// the same in all three; only the paint moves.
//   v0  the middle basket: stand about 1.08 m out;
//   v1  the far basket: about 1.44 m out;
//   v2  the near basket: about 65 cm out.
// A player tells them apart by looking. No variant's answer opens another: each throws into its own basket, plain in
// the others, and the three places stand 36 cm or more apart, each in the middle of its band (the far band, about 1.25
// to 1.56 m, is the tightest).
//
// Why it is built so.
// - A plain seesaw throws nothing, wherever it is stepped on. A 3 m board on a pivot 12 cm up, tipping 9 degrees, a 1 kg
//   ball in a cup 1.38 m out on its far end and 10 kg of iron on that side: stepped onto 30 cm to 1.35 m out, it flicks
//   the ball 0.30 to 0.40 m straight up, the most from 75 cm to 1.05 m out and less further out, its top within 8 cm of
//   where it left. The robot's own weight rides the board: further out it turns the board harder but must itself
//   be moved further, so the board comes up no faster; and a board low enough to step onto turns too little to fling
//   anything. So the treadle turns a separate arm through gears, which swings far and fast, and its axle turns in oil,
//   so that its speed follows the turn on it rather than the robot's swing, and the throw grows with where the robot
//   stands nearly in a straight line.
// - The arm's cup has a lip outboard as tall as the ball, and the ball is heavy: a ball of 0.3 kg, or a lip below its
//   middle, would ride up over the lip as the arm swung, or chatter in the cup, and leave it early, and throws from
//   places 5 to 10 cm apart would land up to 15 cm out of order.
// - It throws nearly flat, from high up, so that the landing goes nearly with the ball's speed, not its square, and the
//   three baskets, touching, take bands of nearly equal width.
// - The pen. The robot reaches the treadle only from the walkway, entered by its near end, and the pen stands against
//   the back wall. The rail behind keeps a person who walks on with the key held from walking
//   off the back before the treadle is down (they cross it in a quarter of a second), and keeps everyone from the arm and
//   the ball; the fences across the ends keep anyone from walking on over the axle from the far end, or off the near end.
// - Nothing in the pen can be climbed. With a low iron (37 cm) and rail fences with a middle rail, a robot on the treadle
//   would step up onto the iron and over a low far end rail out of the pen, and onto the back rail's middle rail, from
//   where it could knock the ball out of the cup. So the iron is a pillar more than a step above the board, and the
//   fences are boarded up to a top rail, with no ledge: the rail behind and the fences at the far end a step above the
//   treadle's top, the handrail and the near end fence (which nobody on the treadle can reach) a step above the floor;
//   and the far end fence is as tall as the back rail, but for a gap a hand wide where the quadrant's strut passes over
//   it.
// - The pen runs 65 cm past the treadle's end. With its end fence 25 cm from the treadle's end, a robot stepping onto the
//   corner from the walkway's mouth would be caught between the two, unable to step up, and walk into the treadle
//   instead, pressing it down as it went.
// - The arm lies back with its cup over the treadle's axle, where standing throws nothing.
// - The walkway is the floor, its boards only drawn: on a raised deck, a robot standing at the very edge of the treadle
//   would slide back off it onto the deck as the treadle sank, and throw short.
//
// The bands could be widened only by narrowing the throw's spread, which would bring the far band out to the
// treadle's end, so they stay as they are.
//
// Known. A dab, a step on and straight off within a third of a second, throws by windows of a few frames: held on 0.05 to
// 0.3 s, the ball went into the basket standing there gives, a nearer or a further one, or none, or tipped out of the cup
// behind the rail and rolled away across the room. Nobody dabs so by accident, and the ball goes at the first step on,
// so a second throws nothing. Standing on the walkway right against the treadle, the robot's middle 18 to 25 cm out
// from its edge and its round foot over it, the
// robot does not stand on it (the engine takes a moving part met that far to the side as not underfoot) but presses its
// edge down part way without its weight, and the ball goes into no basket.
//
// So that it can be played with its goal hidden, only the painted basket has a goal zone, drawn in its floor; the other
// two have none. A zone in each basket, all three drawn in the goal's colour, would show three goals where the goal
// wants one, and nothing but the words would say the paint mattered. The zone is the painted basket's inside, and it
// moves with the paint, which already shows the variant.

import { defineRoom, part, type Builder } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const D = Math.PI / 180;

// The machine stands along x at depth Z, its pen against the back wall. The treadle's axle is at PX, AXLE up; its near
// arm runs out to +x, NEAR long, its far arm FAR to -x. At rest it lies TIP degrees up at the near end; it goes down
// DOWN degrees past level.
const Z = -2.23, PX = 1.3, AXLE = 0.12;
const NEAR = 1.75, FAR = 0.45, WIDE = 0.8, THICK = 0.05;
const TIP = 3.8, DOWN = 3.6;
// The treadle's axle turns in oil (N m s): it sinks at a speed set by the turn the robot's weight gives it.
const DAMPING = 2100;
// The iron on the far arm (kg, and metres out), which holds the treadle up when nobody stands on it.
const IRON = 35, IRON_X = 0.32;
// The catapult arm's hub, its length, and how it lies at rest (degrees up from +x); RATIO turns of the arm to one of the
// treadle, through the quadrant and pinion.
const HUB_X = PX - 0.85, HUB_Y = 0.6, ARM = 0.95, REST = 8;
const RATIO = 10;
// Depths: the arm's and the baskets' plane, the quadrant's, the back rail's, the handrail's, and the middle of the
// walkway, where a solution walks.
const ARM_Z = Z - 0.59, GEAR_Z = Z - 0.3, RAIL_Z = Z - 0.45, FRONT_Z = Z + 1.25, WALKWAY_Z = Z + 0.94;
// The pen's near end, out from the axle: far enough past the treadle's end (1.75) that a robot stepping onto it never
// touches the rail there as well.
const PEN_END = 2.4;
// How tall the pen's fences stand where the robot is on the floor beside them: more than a step.
const LOW = 0.45;
const BALL = 0.065, CUP = BALL + 0.002;
// The baskets' middles, out from the catapult's hub toward -x.
const BASKETS = [0.7, 1.2, 1.7];
const BASKET = { w: 0.48, d: 0.34, h: 0.42, t: 0.02 };
const WICKER = '#b98a4e', RIM = '#7d5a30', IRON_C = '#4a4d55', STEEL = '#8a9099', OAK = '#c89a5b';

/** A point (x, y) turned by `a` radians about z. */
const rotZ = (x: number, y: number, a: number): [number, number] => [x * trig.cos(a) - y * trig.sin(a), x * trig.sin(a) + y * trig.cos(a)];

/**
 * A fixed fence along the floor from `from` to `to` (x, z): posts no more than 1.1 m apart, boarded between them up to a
 * top rail, so that it has no ledge to step onto.
 */
function fence({ r, name, from, to, height }: { r: Builder; name: string; from: [number, number]; to: [number, number]; height: number }): void {
  const run = trig.hypot(to[0] - from[0], to[1] - from[1]);
  const posts = Math.ceil(run / 1.1) + 1;
  r.body({
    name, at: [(from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2], rot: [0, -trig.atan2(to[1] - from[1], to[0] - from[0]) / D, 0], fixed: true, color: OAK,
    parts: [
      part.box([run + 0.06, 0.07, 0.05], { at: [0, height - 0.035, 0] }),
      part.box([run, height - 0.11, 0.025], { at: [0, 0.04 + (height - 0.11) / 2, 0] }),
      ...Array.from({ length: posts }, (_, k) => part.box([0.06, height, 0.06], { at: [-run / 2 + (k * run) / (posts - 1), height / 2, 0] })),
    ],
  });
}

/** Which basket is painted (0 the nearest the catapult), and how far out along the treadle to stand for it (metres). */
interface Variant { painted: number; stand: number }

export default defineRoom<Variant>({
  id: 'springboard',
  number: 242,
  title: 'Springboard',
  group: 'Levers and weights',
  abilities: ['embodiment', 'experimentation'],
  goal: 'Throw the ball into the painted basket.',
  notes: 'Your robot is solid here and weighs 60 kg. The treadle turns on an axle in oil, and its toothed quadrant turns the catapult arm ten times as far.',
  palette: 'sherbet',
  size: [9, 3.2, 6],
  spawn: { at: [PX + PEN_END + 0.35, 0.5], look: [PX + 0.4, 0.2, Z - 0.1] },
  body: true,
  variants: [
    { painted: 1, stand: 1.08 },
    { painted: 2, stand: 1.44 },
    { painted: 0, stand: 0.65 },
  ],
  solution: (v) => [{ walk: [PX + PEN_END + 0.35, WALKWAY_Z] }, { walk: [PX + v.stand, WALKWAY_Z] }, { walk: [PX + v.stand, Z + 0.15] }],
  build(r, { painted }) {
    const tip = TIP * D;
    const onTreadle = (lx: number, ly: number, lz: number): Vec3 => { const [x, y] = rotZ(lx, ly, tip); return [PX + x, AXLE + y, Z + lz]; };

    // The pivot block, the axle's oil drum standing at its front.
    const pivot = r.body({
      name: 'pivot block', at: [PX, 0, Z], fixed: true, color: IRON_C,
      parts: [
        part.box([0.22, AXLE - 0.02, WIDE - 0.1], { at: [0, (AXLE - 0.02) / 2, 0] }),
        part.cylinder(0.075, 0.08, { at: [0, AXLE, WIDE / 2 + 0.05], rot: [90, 0, 0] }),
        part.box([0.2, AXLE - 0.04, 0.08], { at: [0, (AXLE - 0.04) / 2, WIDE / 2 + 0.05] }),
      ],
    });

    // The treadle: a board on the axle, battens across its top, its far arm carrying the iron and, at the back, the
    // toothed quadrant that turns the catapult's pinion: centred on the axle, its teeth reach the pinion's.
    const hubLocal = rotZ(HUB_X - PX, HUB_Y - AXLE, -tip);
    const centres = trig.hypot(hubLocal[0], hubLocal[1]);
    const quadrantR = (centres * RATIO) / (RATIO + 1), pinionR = centres / (RATIO + 1);
    const quadrantAt = trig.atan2(hubLocal[1], hubLocal[0]);
    const along = (radius: number, angle: number): [number, number] => [trig.cos(angle) * radius, trig.sin(angle) * radius];
    const strut = (quadrantR - 0.05) / 2;
    const treadle = r.body({
      name: 'treadle', at: [PX, AXLE, Z], rot: [0, 0, TIP], mass: 8, role: 'worked',
      parts: [
        part.box([NEAR + FAR, THICK, WIDE], { at: [(NEAR - FAR) / 2, THICK / 2, 0] }),
        ...Array.from({ length: 7 }, (_, k) => part.box([0.04, 0.006, WIDE - 0.04], { at: [0.25 + 0.25 * k, THICK + 0.003, 0], visualOnly: true, unlined: true, color: OAK })),
        part.cylinder(0.04, WIDE + 0.02, { at: [0, 0, 0], rot: [90, 0, 0], visualOnly: true, color: STEEL }),
        part.box([2 * strut, 0.05, 0.03], { at: [...along(strut, quadrantAt), GEAR_Z - Z], rot: [0, 0, quadrantAt / D] }),
        part.box([0.03, 2 * quadrantR * trig.sin(9 * D), 0.03], { at: [...along(quadrantR - 0.035, quadrantAt + 4 * D), GEAR_Z - Z], rot: [0, 0, quadrantAt / D + 4] }),
        ...Array.from({ length: 9 }, (_, k) => {
          const angle = quadrantAt + (2 * k - 4) * D;
          return part.box([0.025, 0.012, 0.03], { at: [...along(quadrantR - 0.008, angle), GEAR_Z - Z], rot: [0, 0, angle / D], visualOnly: true, color: STEEL });
        }),
      ],
    });
    const treadleHinge = r.hinge(pivot, treadle, { at: [PX, AXLE, Z], axis: [0, 0, 1], friction: DAMPING, maxForce: 20000, limits: [-(TIP + DOWN) * D, 0] });
    // The iron, a pillar too tall to step onto from the board.
    r.weld(treadle, r.box({ name: 'iron', at: onTreadle(-IRON_X, THICK + 0.22, 0.12), rot: [0, 0, TIP], size: [0.18, 0.44, 0.22], mass: IRON, color: IRON_C }));

    // The pen round the treadle: a rail behind it, a fence at either end, and along its front a walkway with a handrail,
    // open only at the near end. The handrail and the near end fence, which the robot meets only from the floor, need
    // stand only a step and a little more; the rest stand a step above anything inside the pen.
    fence({ r, name: 'back rail', from: [PX - 0.55, RAIL_Z], to: [PX + PEN_END, RAIL_Z], height: 0.66 });
    fence({ r, name: 'handrail', from: [PX - 0.55, FRONT_Z], to: [PX + PEN_END, FRONT_Z], height: LOW });
    fence({ r, name: 'walkway end', from: [PX - 0.55, Z + 0.5], to: [PX - 0.55, FRONT_Z], height: 0.72 });
    // Across the far end, as tall, but for a gap a hand wide at the back where the quadrant's strut passes over.
    fence({ r, name: 'far end rail', from: [PX - 0.55, GEAR_Z + 0.07], to: [PX - 0.55, Z + 0.5], height: 0.72 });
    fence({ r, name: 'near end rail', from: [PX + PEN_END, RAIL_Z], to: [PX + PEN_END, Z + 0.62], height: LOW });
    // The walkway's boards, drawn on the floor.
    r.body({
      name: 'walkway', at: [PX + (PEN_END - 0.55) / 2, 0, (Z + 0.5 + FRONT_Z - 0.03) / 2], fixed: true, color: OAK,
      parts: Array.from({ length: 5 }, (_, k) => part.box([PEN_END + 0.5, 0.004, 0.13], { at: [0, 0.003, -0.29 + 0.145 * k], visualOnly: true, unlined: true })),
    });

    // The catapult: two posts carrying the arm's axle, and a padded stop the arm swings up against.
    const frame = r.body({
      name: 'catapult frame', at: [HUB_X, 0, Z], fixed: true, color: IRON_C,
      parts: [
        part.box([0.1, HUB_Y + 0.05, 0.06], { at: [0, (HUB_Y + 0.05) / 2, GEAR_Z - Z + 0.09] }),
        part.box([0.1, HUB_Y + 0.05, 0.06], { at: [0, (HUB_Y + 0.05) / 2, ARM_Z - Z - 0.1] }),
        part.box([0.5, 0.05, 0.5], { at: [0, 0.025, (GEAR_Z + ARM_Z) / 2 - Z] }),
        part.box([0.06, 1.1, 0.06], { at: [-0.14, 0.55, ARM_Z - Z - 0.1] }),
        part.box([0.2, 0.05, 0.05], { at: [-0.04, 1.075, ARM_Z - Z - 0.1] }),
        part.box([0.05, 0.08, 0.1], { at: [0.024, 1.0, ARM_Z - Z - 0.03], color: '#7a3b2e' }),
      ],
    });
    const arm = r.body({
      name: 'arm', at: [HUB_X, HUB_Y, ARM_Z], rot: [0, 0, REST], mass: 3, role: 'worked', restitution: 0,
      parts: [
        part.box([ARM + 0.04, 0.045, 0.05], { at: [ARM / 2, 0, 0] }),
        part.cylinder(0.025, GEAR_Z - ARM_Z + 0.26, { at: [0, 0, (GEAR_Z - ARM_Z) / 2], rot: [90, 0, 0], color: STEEL }),
        part.gear(pinionR, 0.03, 8, { at: [0, 0, GEAR_Z - ARM_Z], rot: [90, 0, 0], color: STEEL }),
        // The cup: a floor on the arm's top, a lip outboard as tall as the ball, a low one inboard, and sides.
        part.box([0.164, 0.015, 0.164], { at: [ARM - 0.02, 0.0275, 0] }),
        part.box([0.015, 0.13, 0.164], { at: [ARM - 0.02 + CUP + 0.0075, 0.1, 0] }),
        part.box([0.015, 0.05, 0.164], { at: [ARM - 0.02 - CUP - 0.0075, 0.06, 0] }),
        part.box([0.134, 0.05, 0.015], { at: [ARM - 0.02, 0.06, CUP + 0.0075] }),
        part.box([0.134, 0.05, 0.015], { at: [ARM - 0.02, 0.06, -CUP - 0.0075] }),
      ],
    });
    const swing = RATIO * (TIP + DOWN) * D;
    const armHinge = r.hinge(frame, arm, { at: [HUB_X, HUB_Y, ARM_Z], axis: [0, 0, 1], stiffness: 20000, damping: 200, maxForce: 2000, limits: [0, swing * 0.97] });
    r.couple(treadleHinge, armHinge, -RATIO);
    const [bx, by] = rotZ(ARM - 0.02, 0.035 + BALL + 0.002, REST * D);
    const ball = r.ball({ name: 'ball', at: [HUB_X + bx, HUB_Y + by, ARM_Z], radius: BALL, mass: 1, restitution: 0, color: '#3b7dd8' });

    // Three baskets in a row along the throw, against the back wall; one painted, and only its inside a goal zone,
    // drawn.
    const { w, d, h, t } = BASKET;
    BASKETS.forEach((out, i) => {
      const x = HUB_X - out;
      r.body({
        name: `basket ${i + 1}`, at: [x, 0, ARM_Z], fixed: true, color: i === painted ? 1 : WICKER,
        parts: [
          part.box([w, t, d], { at: [0, t / 2, 0] }),
          part.box([t, h, d], { at: [-w / 2 + t / 2, h / 2, 0] }),
          part.box([t, h, d], { at: [w / 2 - t / 2, h / 2, 0] }),
          part.box([w - 2 * t, h, t], { at: [0, h / 2, -d / 2 + t / 2] }),
          part.box([w - 2 * t, h, t], { at: [0, h / 2, d / 2 - t / 2] }),
          // A rim round its mouth and a band round its middle, drawn.
          ...[h - 0.015, h * 0.45].flatMap((y) => [
            part.box([w + 0.012, 0.03, 0.012], { at: [0, y, d / 2], visualOnly: true, unlined: true, color: RIM }),
            part.box([w + 0.012, 0.03, 0.012], { at: [0, y, -d / 2], visualOnly: true, unlined: true, color: RIM }),
            part.box([0.012, 0.03, d + 0.012], { at: [w / 2, y, 0], visualOnly: true, unlined: true, color: RIM }),
            part.box([0.012, 0.03, d + 0.012], { at: [-w / 2, y, 0], visualOnly: true, unlined: true, color: RIM }),
          ]),
        ],
      });
    });
    const inPainted = r.zone({ name: `in basket ${painted + 1}`, at: [HUB_X - BASKETS[painted], h / 2, ARM_Z], size: [w - 2 * t, h - 0.04, d - 2 * t] });
    r.goal(inPainted.holds(ball));
  },
});
