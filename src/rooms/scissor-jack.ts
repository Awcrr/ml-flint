//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Scissor jack: raise an iron girder with a jack that is weakest nearly flat, and opens only so far.
//
// A 60 kg iron girder rides in upright guides at both ends and rests on stops, high up. Three painted brackets hang
// under it. A floor carriage rolls a scissor jack along under the girder between four stops: the start, on the left,
// under the girder's plain underside, and one under each bracket. The jack is a diamond of four arms; its crank turns
// a screw that draws the two side knees together, and the head rises. Drawing the knees in pushes the head up with
// the screw's pull times the tangent of the arms' angle, so nearly flat the jack is weak, and it grows stronger as it
// opens; but it opens only so far, the head rising 47 cm in all, and a jack that meets its load nearly fully open has
// no stroke left to lift it with. The head pushes up a loose post with a slick ball on its top, which comes down
// after the head by its own weight; the oak block, 17 cm tall, sits on the ball to pack it.
//
// Each bracket is a stirrup: two cheeks hanging from the girder either side of a stop, down to just over the closed
// post, and a roof between them. Only a closed jack with nothing on it passes under the cheeks, so a jack that is open
// or packed cannot be rolled from one stop to the next, and the block, wider than a stirrup, goes on the post only at
// the start. At the stirrup's foot a catch on each cheek lies level across it: the rising ball swings the catches up
// out of its way and they fall back under it once it is by, and from then on they hold the post up in the stirrup,
// and with it the carriage under that bracket, until the reset; the jack can still be wound down and up, but the post
// stays. The roofs stand at three heights over the closed post: low, 10 cm (the jack meets it at 19 degrees, strains
// and stalls, as if too weak for the girder); mid, 28 cm (it meets it at 38 degrees and lifts the girder into its
// outline from 44 to 55 clicks of the crank); high, 37 cm (it meets it at 51 degrees, strong but with only 10 cm of
// stroke left, and lifts the girder 9 cm, 6 cm short of its outline). So the jack must meet the girder well open, but
// with stroke to spare. At the start nothing is in reach: bare, the jack opens all the way in the air; packed, it lifts
// the girder 4 cm and runs out. Both are cheap and undoable, and show how far the jack reaches.
//
// The variants change which bracket has which roof; the goal, the notes and the parts are the same in all three:
//     v0  mid, high, low (left to right)   roll one stop and crank
//     v1  low, mid, high                    roll two stops and crank
//     v2  high, low, mid                    roll three stops and crank
// No variant's answer opens another, or lies on the way to one. The stirrups are alike but for their roofs, so the
// carriage goes where it goes in every variant alike: a closed, bare jack rolls from stop to stop, and an open or
// packed one stops against the first cheek in its way, the same cheek in all three. Two clicks up under a bracket and
// its catches have the post, before it reaches even the low roof. So the first bracket the jack is wound up under
// decides: under the mid roof the door opens; under the low or the high one nothing lifts the girder home until the
// reset. A player tells the variants apart by looking: one roof hangs just over the jack, one higher, one higher still;
// or by trying, cheaply, at the start: the jack's full height in the air against the roofs and the outline.
//
// The physics is the jack's own: the screw is a slide between the two knee trunnions whose pull is capped at 1500 N,
// and the arms are hinged into a closed diamond with the head on a short upright guide. The screw's motor is stiff
// with little damping, because a well-damped motor between two light trunnions cannot pull through a loaded diamond
// at all; the head's guide is damped instead, so a free jack opens steadily. The post bears on the girder through a
// slick ball, since a flat pad squeezed under 60 kg buzzes against the guide that keeps it level, and friction there
// lets the girder walk the carriage along. The post is a 45 cm rod so that only its ball goes up into a stirrup: the
// arms and knees, even fully open, stay under the cheeks' feet, and with a short head an arm or a knee would catch a
// lug and lift the girder. The screw is fine, 60 clicks of 6.7 mm, a quarter turn of the crank each, so the outline
// holds the girder for a dozen clicks some forty up; under 60 kg the engine's default solver lets so fine a screw lag
// its stop by more than half a click, and the jack gives up, so the room has pgsIterations 4. The jack lifts the girder
// and post from about 26 degrees and stalls at 25. The post is loose on the head so that the catches hold only its
// weight: catches that held the jack itself against the screw, pushing down 500 N at 19 degrees and more as it opens,
// would be pressed through by the engine. The catches weigh 2.5 kg each, and the girder 45 kg, 60 with them: lighter
// catches would shiver on their stops and keep the room from ever coming to rest. A catch rests 2 degrees under level
// on its stop, drawn towards level by a notch that gives at 0.2 N m. A sleeve drawn on the head, 12 cm tall, takes the
// rod's foot, so that a post held up in a stirrup over a jack wound down (8 cm clear of the head at most) shows lifted
// out of it; without it the rod's foot would hang in the air over the head, and look like the drawing come apart.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const R = Math.PI / 180;
const GZ = -1.25; // the girder's centre plane
const GH = 0.24, GD = 0.2, GL = 2.0; // girder height, depth and length
const LIFT = 0.153; // the outline, above where the girder starts
// The carriage's four stops: where it starts, under the plain underside, and under the three brackets, left to right.
const STOP_X = [-0.45, -0.15, 0.15, 0.45];

// The jack: four arms, pin to pin, from a base pin on the carriage to the head pin under the post.
const ARM = 0.3;
const DECK = 0.04; // the carriage deck's top
const Y0 = 0.075; // the base pin
const POST = 0.45, BALL = 0.033, NECK = 0.03; // the post, from the head pin to its ball's middle; the rod's width
const PAD = POST + BALL; // the post's top above the head pin
const CLOSED = 9 * R; // the arms' angle closed: the post's top stands 0.652 up
const CLOSED_TOP = Y0 + 2 * ARM * trig.sin(CLOSED) + PAD;
const PITCH = 0.4 / 60; // screw drawn in per click, a quarter turn of the crank
const CLICKS = 60; // fully open, the arms stand at 71 degrees and the head's top 47 cm higher
const SCREW_PULL = 1500; // newtons: lifts 1500 tan(angle) at the head
const HEAD_DRAG = 200; // N s/m on the head's guide, so a free jack opens steadily rather than leaping
const HEAD_H = 0.036; // the head block, from 1.2 cm under its pin to its top
// The sleeve drawn on the head round the post's rod: taller than the 8 cm the catches hold the post up over a jack wound
// right down, and wider than the rod's corners.
const SLEEVE = 0.12, SLEEVE_RADIUS = 0.025;
const POST_DRAG = 40; // N s/m on the post's guide, so it follows the head down without bouncing

const BLOCK: Vec3 = [0.14, 0.17, 0.12]; // the oak block
const BENCH: Vec3 = [-1.5, 0.7, -0.75]; // the bench top's centre

// The girder's plain underside, out of the bare jack's reach and too high for the packed jack to lift it home.
const UNDER = CLOSED_TOP + 0.6;
// The brackets: the stirrups' feet, just over the closed post; from a stirrup's middle to the inside of its cheeks; the
// cheeks' thickness; and the roofs' three heights.
const FOOT = CLOSED_TOP + 0.008;
const INSIDE = 0.05;
const WALL = 0.012;
const ROOF = { low: CLOSED_TOP + 0.098, mid: CLOSED_TOP + 0.277, high: CLOSED_TOP + 0.37 } as const;
type Height = keyof typeof ROOF;
// The catches: a short steel tongue hinged on each cheek at the stirrup's foot, lying level across it under where the
// ball passes, so the rising ball swings it up out of its way and it falls back under the ball once the ball is by.
const CATCH_L = 0.024, CATCH_T = 0.012, CATCH_OPEN = 88 * R, CATCH_HINGE = 0.043, CATCH_UP = 0.006;
const CATCH_GIVE = 2 * R, CATCH_HOLD = 0.2;

interface Variant {
  /** The roofs' heights over the stops A, B and C, left to right. */
  roofs: [Height, Height, Height];
}
const VARIANTS: Variant[] = [
  { roofs: ['mid', 'high', 'low'] },
  { roofs: ['low', 'mid', 'high'] },
  { roofs: ['high', 'low', 'mid'] },
];

const IRON = '#6b6e75', JACK = '#c9544c', STEEL = '#a3a9b0', OAK = '#b5814f', PAINT = '#f2c230';

export default defineRoom<Variant>({
  id: 'scissor-jack',
  number: 114,
  title: 'Scissor jack',
  group: 'Screws and wedges',
  abilities: ['experimentation'],
  goal: 'Raise the iron girder to its outline.',
  notes: 'The carriage rolls the scissor jack along under the girder, from its plain underside to under each of three painted stirrups, and only a closed jack with nothing on it passes under a stirrup\'s cheeks. The crank turns the screw that draws the jack\'s knees together, and the jack lifts through the loose post on its head, which has a ball on top that the oak block sits on for packing. Once the ball has gone up into a stirrup, the catches at its foot hold the post up in it, and the carriage under it, until the reset.',
  palette: 'workshop',
  size: [6, 3, 5],
  physics: { pgsIterations: 4 },
  spawn: { at: [0.4, 1.0], look: [0, 0.8, GZ] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => {
    // Roll the bare jack under the mid roof and wind it up: it holds the girder in its outline from 44 to 55 clicks.
    const stop = variant.roofs.indexOf('mid') + 1;
    return [{ click: 'carriage', times: stop }, { click: 'crank', times: 50 }];
  },
  build(r, variant) {
    const TOP = UNDER + GH + LIFT + 0.12;
    // The guides: a pair of posts at each end of the girder, and the stops it rests on.
    const gx = GL / 2 + 0.035;
    const guideParts: PartDef[] = [];
    for (const s of [-1, 1]) {
      for (const dz of [-1, 1]) guideParts.push(part.box([0.06, TOP, 0.04], { at: [s * gx, TOP / 2, GZ + dz * (GD / 2 + 0.03)] }));
      guideParts.push(part.box([0.06, 0.04, GD + 0.14], { at: [s * gx, TOP + 0.02, GZ] }));
      guideParts.push(part.box([0.16, 0.02, GD + 0.2], { at: [s * gx, 0.01, GZ] }));
    }
    const guides = r.body({ name: 'guides', at: [0, 0, 0], fixed: true, parts: guideParts });
    r.body({
      name: 'stops', at: [0, 0, 0], fixed: true,
      parts: [-1, 1].map((s) => part.box([0.1, UNDER - 0.02, 0.14], { at: [s * (GL / 2 - 0.07), 0.02 + (UNDER - 0.02) / 2, GZ] })),
    });

    // The girder: an iron I-beam with the three painted stirrups under it, one over each stop but the start. A stirrup
    // is two cheeks, from the underside down to just over the closed post either side of the stop, and a roof between.
    const cy = UNDER + GH / 2;
    const rel = (y: number) => y - cy;
    const girderParts: PartDef[] = [
      part.box([GL, 0.03, GD], { at: [0, -GH / 2 + 0.015, 0] }),
      part.box([GL, GH - 0.06, 0.04]),
      part.box([GL, 0.03, GD], { at: [0, GH / 2 - 0.015, 0] }),
    ];
    variant.roofs.forEach((height, i) => {
      const x = STOP_X[i + 1];
      for (const s of [-1, 1]) {
        girderParts.push(part.box([WALL, UNDER - FOOT, 0.12], { at: [x + s * (INSIDE + WALL / 2), rel((UNDER + FOOT) / 2), 0], color: PAINT }));
      }
      girderParts.push(part.box([2 * INSIDE, 0.03, 0.12], { at: [x, rel(ROOF[height] + 0.015), 0], color: PAINT }));
    });
    const girder = r.body({ name: 'girder', at: [0, cy, GZ], mass: 45, friction: 0, color: IRON, parts: girderParts });
    r.slide(guides, girder, { at: [0, cy, GZ], axis: [0, 1, 0], limits: [-0.01, 0.5], friction: 150 });
    // The catches, two at each stirrup's foot, hinged to the girder.
    STOP_X.slice(1).forEach((x, i) => {
      for (const s of [-1, 1] as const) {
        const hinge: Vec3 = [x + s * CATCH_HINGE, FOOT + CATCH_UP, GZ];
        // Lying level from its hinge across the stirrup: s = 1 is the right-hand catch, pointing left.
        const angle = s > 0 ? 180 : 0;
        const tongue = r.body({
          name: `catch ${i + 1}${s > 0 ? 'b' : 'a'}`, at: hinge, rot: [0, 0, angle], mass: 2.5, friction: 0, color: STEEL,
          parts: [part.box([CATCH_L, CATCH_T, 0.03], { at: [CATCH_L / 2, 0, 0] })],
        });
        r.hinge(girder, tongue, {
          at: hinge, axis: [0, 0, 1], limits: s > 0 ? [-CATCH_OPEN, CATCH_GIVE] : [-CATCH_GIVE, CATCH_OPEN],
          notches: { at: [0], hold: CATCH_HOLD }, stiffness: 5, damping: 0.1, friction: 0.02,
        });
      }
    });

    // The track the carriage runs on along under the girder.
    r.body({
      at: [0, 0, 0], fixed: true,
      parts: [-1, 1].map((s) => part.box([1.64, 0.008, 0.04], { at: [0, 0.004, GZ + s * 0.12], color: '#7d6f5c' })),
    });

    // The carriage: a low trolley with the jack's base pin on it. It starts at the left stop, under the plain underside.
    const JX = STOP_X[0], JZ = GZ;
    const carriage = r.body({
      name: 'carriage', at: [JX, 0, JZ], mass: 15, role: 'worked',
      parts: [
        part.box([0.62, DECK - 0.012, 0.34], { at: [0, (DECK + 0.012) / 2, 0] }),
        part.box([0.07, 0.05, 0.06], { at: [0, DECK + 0.025, 0], color: STEEL }),
        part.cylinder(0.009, 0.12, { at: [0, Y0, 0], rot: [90, 0, 0], color: STEEL, visualOnly: true }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.cylinder(0.022, 0.03, { at: [sx * 0.24, 0.022, sz * 0.12], rot: [90, 0, 0], color: '#4a4a4a', visualOnly: true }))),
      ],
    });
    r.slide(r.room, carriage, {
      at: [JX, 0, JZ], axis: [1, 0, 0], stops: STOP_X.map((x) => x - JX), stiffness: 9000, damping: 3000, maxForce: 300,
      handle: { name: 'carriage', at: [-0.22, DECK - 0.02, 0.17], normal: [0, 0, 1] },
    });

    // The jack, built closed: lower arms outermost, upper arms inside them, the screw in the middle.
    const c = trig.cos(CLOSED), s = trig.sin(CLOSED);
    const knee = (side: -1 | 1): Vec3 => [JX + side * ARM * c, Y0 + ARM * s, JZ];
    const headPin: Vec3 = [JX, Y0 + 2 * ARM * s, JZ];
    const basePin: Vec3 = [JX, Y0, JZ];
    const arm = (name: string, from: Vec3, to: Vec3, dz: number): BodyRef => {
      const mid: Vec3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, JZ + dz];
      const angle = trig.atan2(to[1] - from[1], to[0] - from[0]) / R;
      // Only the middle of each arm is solid, in its own plane, so the arms never touch each other.
      return r.body({
        name, at: mid, rot: [0, 0, angle], mass: 2.5, color: JACK,
        parts: [
          part.box([ARM - 0.08, 0.026, 0.012]),
          part.box([ARM, 0.032, 0.012], { visualOnly: true }),
          part.cylinder(0.018, 0.013, { at: [-ARM / 2, 0, 0], rot: [90, 0, 0], visualOnly: true }),
          part.cylinder(0.018, 0.013, { at: [ARM / 2, 0, 0], rot: [90, 0, 0], visualOnly: true }),
        ],
      });
    };
    const ll = arm('lower left arm', knee(-1), basePin, 0.045);
    const lr = arm('lower right arm', basePin, knee(1), -0.045);
    const ul = arm('upper left arm', knee(-1), headPin, 0.022);
    const ur = arm('upper right arm', headPin, knee(1), -0.022);

    // The head: a short steel block on the head pin, and on it, loose in its own guide, the post: a slim steel rod
    // with a slick ball on its top, on which the oak block sits. The head pushes the post up; the post comes down
    // after it by its own weight, unless a cup's catches hold its ball. A sleeve on the head, drawn only, takes the
    // rod's foot, so that a post held up while the jack is wound down shows lifted out of it, not broken off.
    const head = r.body({
      name: 'head', at: headPin, mass: 4, color: STEEL, friction: 0,
      parts: [
        part.box([0.05, HEAD_H, 0.03], { at: [0, HEAD_H / 2 - 0.012, 0] }),
        part.cylinder(0.009, 0.075, { rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(SLEEVE_RADIUS, SLEEVE, { at: [0, HEAD_H - 0.012 + SLEEVE / 2, 0], color: IRON, visualOnly: true }),
      ],
    });
    r.slide(carriage, head, { at: headPin, axis: [0, 1, 0], limits: [-0.002, 0.5], friction: HEAD_DRAG });
    const foot = HEAD_H - 0.012 + 0.001;
    const post = r.body({
      name: 'post', at: headPin, mass: 4, color: STEEL, friction: 0, ccd: true,
      parts: [
        part.box([NECK, POST - foot, NECK], { at: [0, (POST + foot) / 2, 0] }),
        part.ball(BALL, { at: [0, POST, 0] }),
      ],
    });
    r.slide(carriage, post, { at: headPin, axis: [0, 1, 0], limits: [-0.002, 0.5], friction: POST_DRAG });

    for (const a of [ll, lr]) r.hinge(carriage, a, { at: basePin, axis: [0, 0, 1], friction: 0.05 });
    for (const a of [ul, ur]) r.hinge(head, a, { at: headPin, axis: [0, 0, 1], friction: 0.05 });

    // The knees: a trunnion at each, the screw fixed in the right one and threaded through the left.
    const kl = knee(-1), kr = knee(1);
    const rod = 2 * ARM * c + 0.07;
    const trunnion = (name: string, at: Vec3, screw: boolean): BodyRef => r.body({
      name, at, mass: 1, color: STEEL,
      parts: [
        part.box([0.045, 0.034, 0.024]),
        part.cylinder(0.009, 0.115, { rot: [90, 0, 0], visualOnly: true }),
        ...(screw ? [
          part.cylinder(0.01, rod, { at: [-rod / 2, 0, 0], rot: [0, 0, 90], color: '#c8c8c0', visualOnly: true }),
          ...Array.from({ length: 14 }, (_, i) => part.cylinder(0.012, 0.004, { at: [-0.05 - i * ((rod - 0.07) / 13), 0, 0], rot: [0, 0, 90], color: '#b0b0a8', visualOnly: true })),
        ] : []),
      ],
    });
    const tl = trunnion('left knee', kl, false);
    const tr = trunnion('right knee', kr, true);
    r.hinge(ll, tl, { at: kl, axis: [0, 0, 1], friction: 0.05 });
    r.hinge(ul, tl, { at: kl, axis: [0, 0, 1], friction: 0.05 });
    r.hinge(lr, tr, { at: kr, axis: [0, 0, 1], friction: 0.05 });
    r.hinge(ur, tr, { at: kr, axis: [0, 0, 1], friction: 0.05 });
    const screw = r.slide(tl, tr, {
      at: kr, axis: [1, 0, 0], stops: Array.from({ length: CLICKS + 1 }, (_, i) => -i * PITCH),
      stiffness: 3000000, damping: 1000, maxForce: SCREW_PULL, handle: false,
    });

    // The crank: a rod from the screw's end out and up towards the player, a quarter turn a click.
    const dir: Vec3 = [0.12, 0.6, 0.8];
    const n = trig.hypot(...dir);
    const rodDir: Vec3 = [dir[0] / n, dir[1] / n, dir[2] / n];
    const ROD = 0.46;
    const uj: Vec3 = [kr[0] + 0.04, kr[1], JZ];
    const crank = r.body({
      name: 'crank', at: uj, rot: [trig.atan2(rodDir[2], rodDir[1]) / R, 0, -trig.asin(rodDir[0]) / R], mass: 0.3, role: 'worked',
      parts: [
        part.ball(0.012, { at: [0, 0.06, 0] }),
        part.cylinder(0.009, ROD, { at: [0, ROD / 2, 0], visualOnly: true }),
        part.ball(0.017, { color: '#c8c8c0', visualOnly: true }),
      ],
    });
    const turn = r.hinge(tr, crank, { at: uj, axis: rodDir, stiffness: 400, damping: 20, maxForce: 5, friction: 0.02 });
    r.couple(screw, turn, -(Math.PI / 2) / PITCH);
    r.handle(crank, screw, { name: 'crank', sign: 1, at: [0, ROD, 0], normal: [0, 1, 0], look: 'crank' });

    // The oak block on its bench, and the socket on the ball that holds it.
    r.body({
      at: BENCH, fixed: true,
      parts: [
        part.box([0.6, 0.05, 0.4], { at: [0, -0.025, 0] }),
        ...[-0.25, 0.25].flatMap((x) => [-0.15, 0.15].map((z) => part.box([0.05, BENCH[1] - 0.05, 0.05], { at: [x, -(BENCH[1] + 0.05) / 2, z] }))),
      ],
    });
    const block = r.body({
      name: 'oak block', at: [BENCH[0], BENCH[1] + 0.001, BENCH[2]], mass: 3, carry: true, color: OAK, friction: 0.8,
      parts: [part.box(BLOCK, { at: [0, BLOCK[1] / 2, 0] })],
    });
    r.seat({ name: 'socket', body: post, at: [JX, headPin[1] + PAD + 0.002, JZ], radius: 0.13, accepts: [block], attach: 'weld' });

    r.goal(r.outline(girder, { at: [0, cy + LIFT, GZ], vertical: 0.02 }));
  },
});
