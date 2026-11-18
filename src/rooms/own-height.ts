//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Own height: two lamps hang from cords off a pair of davits on the back wall, each wound up or let down by a winch on
// the wall below it, and under the right lamp a pair of short posts slide apart and together on a rail across the
// floor. The robot is a body here (body.ts). Nothing in the room is marked: no scale on the cords or the davits, no
// notch on the rail, no line on the floor. Only a painted band runs round the walls, 1.40 to 1.48 m up, a height that
// is nothing to the robot.
//
// The crux: the robot is its own yardstick. It is the same size in every room (body.ts: a capsule 1.78 m tall and
// 0.26 m in radius, its eye 1.6 m above its feet), and the goal fits three things to it, with no ruler anywhere:
// - The left lamp level with its eyes. Whatever is at the eye's height lies on the horizon of the view:
//   level with the crosshair when the look is level (it is when the room starts), and staying put on the screen as the
//   robot walks toward it or back from it, while anything higher climbs and anything lower sinks.
// - The right lamp just clear of its head as it stands under it, between the posts. Here the body proves it. Hung a
//   stop low, the lamp is knocked aside as the robot walks in under it, and swings back to lean on its head; let down
//   onto its head as it stands there, it comes to rest on the head with its cord slack. At the answer the robot walks in
//   under it untouched, 4 cm to spare; a stop higher, it clears the head by 15 cm or more.
// - The posts set so that it just fits between them. The body proves that too: at the stop under the answer it is held
//   back at the posts; at the answer it walks in with 3 cm to spare either side; a stop wider, it has 7 cm or more.
// So the room is solved by walking, bumping and looking, not by reading a number off anything.
//
// The trap: hanging the lamps by the room's own frame, at the heights a person's eyes and head
// would be in a room this size, or level with the band or the winches (their axles are 1.05 m up), rather than by the
// robot. The band is the first distractor; the rail is the second, its clicks 9, 10 or 11 cm of gap, nothing to
// do with the robot's width.
//
// What is drawn against the numbers the goal uses, for the robot standing on the floor, its feet 1 cm up (body.ts keeps
// its capsule that far clear of what it stands on):
//   the eye: the camera is 1.61 m up (player.ts, EYE above the feet); the drawn visor (figure.ts) runs 1.578 to 1.663,
//     its middle 1.62. The goal: the left lamp's middle within 5 cm of 1.61.
//   the head: the capsule's top, what a lamp meets, is 1.79 m up; the drawn head (a drum) tops out at 1.74, 5 cm under
//     it, and its antenna, a thin rod 9 cm off the head's axis, at 1.90. The goal: the right lamp's bottom 0 to 8 cm
//     over 1.79. Its answer, 1.83, is 4 cm over the capsule and 9 cm over the drawn head, the antenna passing beside
//     the globe; the stop under it (1.68, 1.70 or 1.72) is into the drawn head as well as the capsule, so drawing and
//     body agree on which stop is too low.
//   the width: the capsule is 0.52 m across all the way up, and the robot walks between posts 0.56 apart but not 0.55
//     (the engine's controller keeps a little clear either side), straight in or slanting, its middle up to 5 cm off
//     the gap's. The drawn robot is 0.48 across its ball (up to 0.49 m), 0.40 across its trunk, 0.59 at its shoulders
//     and 0.69 at its hands (0.67 to 0.79 m up). The posts are 0.5 m tall, so beside them the robot shows only its
//     ball, 2 cm narrower each side than what they stop, and its arms pass over them. The goal: the gap 0.535 to
//     0.63 m, with the robot's feet in it. Its answer is 0.58 in every variant; the stop under (0.47 to 0.49) is as
//     wide as the ball within a centimetre, so it looks shut as well as being shut, and the stop over (0.67 to 0.69)
//     leaves the capsule 7 cm or more either side.
//
// The goal, as checked: each lamp hangs from its cord, plumb under its sheave (within 2 cm) and as low as its winch's
// stop lets it (within 1.5 cm of the height that stop hangs it at), so a lamp knocked aside, swinging, or resting on the
// robot's head counts for nothing; the left lamp's middle within 5 cm of 1.61 m; the right lamp's bottom 0 to 8 cm over
// 1.79 m; the posts 0.535 to 0.63 m apart; and the robot's feet between them, within 10 cm of the middle across and the
// posts' depth along. The gap's lower bound is under anything the robot can stand in: posts closed onto it past the
// answer stall touching it, 0.54 apart, and hold there, as they hold wherever the robot holds them (below); and posts
// closed onto it standing in the middle of a wider gap stop at the answer, which is the robot measuring the gap as
// well, and fine.
//
// Choices:
// 1. The robot's width. 26 cm is body.ts's RADIUS, and the robot is 0.52 m across, so the gap is 0.535 to 0.63 m, its
//    answer 0.58.
// 2. What proves the head and the width. A number for the head alone would have to choose between the drawn head's top
//    (1.74) and the capsule's (1.79), 5 cm apart; what the robot bumps settles it. So the robot must
//    stand between the posts, under the right lamp, which hangs over them for that (not beside the left), and the
//    lamp must clear its head by no more than 8 cm. The goal names the lamps by side (a lamp the robot must stand under
//    cannot be either lamp) and says the robot stands between the posts.
// 3. The eye cannot be proven by the body (the capsule is no different at 1.6 m than at 1.2), so the left lamp is a
//    number the player sees, by the horizon or the visor: its middle within 5 cm of the eye, so that the stops either
//    side (11 cm off at the least) are plainly out.
// 4. The lamps hang over open floor, 1.5 m out from the wall on davits, rather than over the winches, so that the robot
//    can stand beside one and under the other; the winches are in a row along the back wall, one under each davit.
// 5. The posts' step and their narrowest stop change with the variant too, so that counting clicks from either end of
//    the rail does not carry over from one variant to another.
// 6. Each lamp must hang plumb and taut (above), so that a knocked or rested lamp counts for nothing.
//
// Variants. The winches' centimetres a click (a quarter turn of the crank on drums of 7, 8.3 and 9.5 cm radius, so 11,
// 13 and 15 cm, the drum's size showing it up close), where each lamp starts and where its answer lies among its eight
// stops; the rail's step and its narrowest stop among ten, and where the posts start. The answers are the same heights
// and the same width in all three, since the robot is; only the clicks to them differ. Heights are the left lamp's
// middle and the right lamp's bottom:
//   v0  left 11 cm a click, from 1.28 m, +3 (its answer the fifth stop of eight); right 15 cm, from 2.13 m, -2
//       (sixth); the posts 10 cm a click from 0.08 m, starting 0.28 apart, +3 (sixth of ten).
//   v1  left 15 cm, from 2.21 m, -4 (third); right 13 cm, from 1.44 m, +3 (fourth); the posts 9 cm a click from
//       0.04 m, starting 0.85 apart, -3 (seventh).
//   v2  left 13 cm, from 0.96 m, +5 (sixth); right 11 cm, from 2.38 m, -5 (second); the posts 11 cm a click from
//       0.14 m, starting 0.14 apart, +4 (fifth).
// No variant starts with any of its three at its answer, and none of a variant's three click counts puts its part at
// the answer in another (v0's in v1 leave the left lamp 2.36 m up, the right 1.44, the posts 0.85; in v2, 1.35, 2.16
// and 0.47; and so on), so no answer opens another, nor any near miss of one, which would need two more right. Counting
// clicks from the bottom or from the narrowest does not carry over either: the answers are 4, 2 and 5 stops above the
// left lamp's lowest, 5, 3 and 1 above the right's, and 5, 6 and 4 above the posts' narrowest. A player tells the
// variants apart by looking (the lamps start at other heights, the posts at another width, the drums are of other
// sizes) and by trying (a click moves each by another step). The goal, the room and the count of everything are the
// same in all three.
//
// How it is built:
// - Each davit is one fixed body: a post up the back wall, an arm out from its top 1.5 m into the room, a sheave at
//   each end of the arm, and the winch's two iron cheeks out from the post at 1.05 m. The cord is one cable from the
//   back of the drum straight up the wall to under the arm's root, along under the arm to its tip and down to the
//   lamp's cap; the drum, hinged to the davit about -x so that a left click winds in, takes in its radius a radian, so
//   a lamp rises exactly a click's step and hangs within a millimetre of where that stop says. Each lamp is built
//   where its start stop hangs it, the cable at its built length, taut.
// - The lamps are a 16 cm glass globe and a brass cap, 1.5 kg, damped (linear 2, angular 4) so that one the robot
//   knocks swings to rest in a few seconds rather than a minute.
// - The posts are 12 cm square and 0.5 m tall, floating 5 mm over the floor, each on a clicked slide on the room, the
//   left one stepping `with` the right, so they part about the middle under the right lamp; the handle is on the
//   right post's top. Stiff (40000 N/m, 800 N), so the robot shoving one moves it 4 mm. The rail is only drawn, a strip
//   flush with the floor, so the robot stands on the floor between the posts and its head is where the goal says.
//   Held back by the robot, they hold where it holds them (`holdsWhereHeld`), not at the nearest stop: closed onto a
//   robot standing 5 cm or more off their middle, the held post stands nearer the stop wider, so going to the nearest
//   stop they would give up to it and spring back a stop wide, past the goal.
// - The robot cannot step onto anything here (nothing under 31 cm stands about), so its feet are always 1 cm up.
// - The spawn looks level, at 1.61 m, so a first look already has the eye's height on the crosshair.
//
// In every variant: each lamp's middle at each stop within 1 mm of the
// plan, and the gap at each stop within 1 mm; at the gap's stop under the answer the robot is held back 20 cm short of
// the middle, and leaning on a post moves it 4 mm; the right lamp a stop low is knocked 18 to 23 cm off plumb by the
// robot walking in under it and stays leaning on its head, and raised a stop it swings back to plumb and the room opens;
// let down onto the head from a stop high, it balances on the capsule's top, its middle 1.87 m up, plumb but slack,
// which only the taut check refuses; posts closed to the answer onto a robot standing off the middle of a wider gap
// hold against it, 0.61 m apart at 5 cm off, 0.62 at 6 and 0.64 at 8, past the goal, and closed a stop further, 0.54
// to 0.62 m, inside it anywhere in the zone; a lamp the robot walks straight through hangs plumb again 5.4 s later.
//
// Lowered onto the head, the right lamp rests there with its cord slack while the drum runs on, and stays so until the
// drum comes back up to the answer. The plumb-and-taut check is not fooled: a stop under the answer leaves the lamp
// knocked 10 to 23 cm off plumb. Nothing in the room is low enough to step onto. Also known, and left:
// - Posts closed to the answer on a robot off centre hold against it, and the room opens up to about 7 cm off; closed a
//   stop further, anywhere in the zone's 10 cm.
// - v1's right lamp starts at its lowest stop, so the robot walking in under it knocks it 32 cm aside.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal): eye level and just clear of the head are
// rules only words carry. A mark at either height would give away what the robot's own height is there to measure, and
// without the words nothing says the robot is the measure.

import { defineRoom, part } from '../core/builder.ts';
import { HEIGHT } from '../core/body.ts';
import type { Vec3 } from '../core/math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const SIZE: Vec3 = [6, 3.2, 6];
const BACK = -SIZE[2] / 2;
/** Where the robot's feet stand on the floor: body.ts keeps its capsule this far clear of what it stands on. */
const FEET = 0.01;
/** The robot's eye (the camera, player.ts's EYE over its feet) and the top of its capsule, standing on the floor. */
const EYE_Y = FEET + 1.6;
const HEAD_Y = FEET + HEIGHT;

/** The lamps hang this far out into the room, the left over open floor, the right over the middle of the posts. */
const LAMP_Z = -1.5;
const LEFT_X = -1.2, RIGHT_X = 1.2;
/** A lamp: a glass globe and the brass cap its cord is tied to (from its middle to where the cord is tied). */
const GLOBE = 0.08, CAP_H = 0.04, TIE = GLOBE + CAP_H - 0.005;
/** The winches on the back wall, under each davit: the drum's axle. */
const WINCH_Y = 1.05, WINCH_Z = BACK + 0.24;
/** A click of a winch's crank is a quarter turn; each winch has eight stops. */
const QUARTER = Math.PI / 2, WINCH_STOPS = 8;
/** The cord runs along under each davit's arm at this height, over a sheave of this radius at either end. */
const ARM_Y = 2.85, SHEAVE = 0.035;
/** The posts: square, standing on the rail under the right lamp; ten stops. */
const POST = 0.12, POST_H = 0.5, GAP_STOPS = 10;
/** Where each lamp's middle hangs at its answer: the globe's middle at the eye, and its bottom 4 cm over the head. */
const EYE_ANSWER = EYE_Y, HEAD_ANSWER = HEAD_Y + 0.04 + GLOBE;
/** The goal's bounds: the left lamp's middle off the eye, the right lamp's bottom over the head, and the gap. */
const EYE_WITHIN = 0.05, HEAD_CLEAR = [0, 0.08], GAP_FITS = [0.535, 0.63];
/** A lamp hangs from its cord: plumb under its sheave within this, and as low as its winch lets it within this. */
const PLUMB = 0.02, TAUT = 0.015;

/** A winch: its centimetres a click (metres), the stop its lamp starts at and the stop that is the answer (0 to 7). */
interface Winch { step: number; start: number; answer: number }
/** The posts: the gap's change a click, its narrowest, the stop they start at and the answer's (0 to 9). */
interface Posts { step: number; narrowest: number; start: number; answer: number }
interface Version { eye: Winch; head: Winch; posts: Posts }
const VARIANTS: readonly Version[] = [
  { eye: { step: 0.11, start: 1, answer: 4 }, head: { step: 0.15, start: 7, answer: 5 }, posts: { step: 0.1, narrowest: 0.08, start: 2, answer: 5 } },
  { eye: { step: 0.15, start: 6, answer: 2 }, head: { step: 0.13, start: 0, answer: 3 }, posts: { step: 0.09, narrowest: 0.04, start: 9, answer: 6 } },
  { eye: { step: 0.13, start: 0, answer: 5 }, head: { step: 0.11, start: 6, answer: 1 }, posts: { step: 0.11, narrowest: 0.14, start: 0, answer: 4 } },
];

/** A lamp's middle at a winch's stop, given where it hangs at the answer. */
const lampAt = ({ winch, answerAt, stop }: { winch: Winch; answerAt: number; stop: number }) => answerAt + (stop - winch.answer) * winch.step;
/** The gap between the posts at a stop. */
const gapAt = ({ posts, stop }: { posts: Posts; stop: number }) => posts.narrowest + stop * posts.step;

const WOOD = '#9a6b43', IRON = '#4f545c', BRASS = '#c9a24a', GLASS = '#fff1b8', BAND = '#7d9a6b';

export default defineRoom<Version>({
  id: 'own-height',
  number: 251,
  title: 'Own height',
  group: 'Maps and models',
  abilities: ['combined-mechanisms', 'embodiment', 'spatial-cognition', 'experimentation'],
  goal: 'Hang the left lamp level with your robot\'s eyes, and the right lamp just clear of its head as it stands between the posts, set so that it just fits between them.',
  keepsGoal: 'Eye level and just clear of the head are rules only words carry: a mark at either height would give away what the robot\'s own height is there to measure.',
  notes: 'Your robot is solid here: it stands in the way of what it walks into, and nothing moves it. Each winch winds its lamp\'s cord in or pays it out. The posts slide apart and together along their rail.',
  palette: 'meadow',
  size: SIZE,
  spawn: { at: [0, 2.0], look: [0, EYE_Y, LAMP_Z] },
  body: true,
  variants: VARIANTS,
  solution: (version): SolutionStep[] => [
    { click: 'left winch', times: version.eye.answer - version.eye.start },
    { click: 'right winch', times: version.head.answer - version.head.start },
    { click: 'posts', times: version.posts.answer - version.posts.start },
    { walk: [RIGHT_X, LAMP_Z + 0.8] },
    { walk: [RIGHT_X, LAMP_Z] },
  ],
  build(r, version) {
    // The painted band round the walls, at a height that is nothing to the robot.
    const bandParts: PartDef[] = [
      part.box([SIZE[0] - 0.02, 0.08, 0.004], { at: [0, 1.44, BACK + 0.003] }),
      part.box([SIZE[0] - 0.02, 0.08, 0.004], { at: [0, 1.44, -BACK - 0.003] }),
      part.box([0.004, 0.08, SIZE[2] - 0.02], { at: [-SIZE[0] / 2 + 0.003, 1.44, 0] }),
      part.box([0.004, 0.08, SIZE[2] - 0.02], { at: [SIZE[0] / 2 - 0.003, 1.44, 0] }),
    ].map((bandPart) => ({ ...bandPart, visualOnly: true, unlined: true }));
    r.body({ name: 'band', at: [0, 0, 0], fixed: true, color: BAND, parts: bandParts });

    const sides = [
      { side: 'left', x: LEFT_X, winch: version.eye, answerAt: EYE_ANSWER },
      { side: 'right', x: RIGHT_X, winch: version.head, answerAt: HEAD_ANSWER },
    ] as const;
    const lamps = sides.map(({ side, x, winch, answerAt }) => {
      const radius = winch.step / QUARTER;
      const cordZ = WINCH_Z - radius;
      // The davit: a post up the back wall, an arm out from its top to over the lamp with a brace under it, a sheave
      // at each end of the arm, and the winch's two cheeks out from the post.
      const davit = r.body({
        name: `${side} davit`, at: [x, 0, 0], fixed: true, color: WOOD,
        parts: [
          part.box([0.1, ARM_Y + 0.1 - 0.6, 0.06], { at: [0, (ARM_Y + 0.1 + 0.6) / 2, BACK + 0.03] }),
          part.box([0.08, 0.1, LAMP_Z - BACK + 0.06], { at: [0, ARM_Y + 0.07, (LAMP_Z + BACK) / 2 + 0.03] }),
          part.box([0.06, 0.06, 0.95], { at: [0, ARM_Y - 0.32, BACK + 0.35], rot: [-40, 0, 0], visualOnly: true }),
          part.cylinder(SHEAVE, 0.03, { at: [0, ARM_Y - SHEAVE, LAMP_Z - SHEAVE], rot: [0, 0, 90], color: IRON }),
          part.cylinder(SHEAVE, 0.03, { at: [0, ARM_Y - SHEAVE, cordZ + SHEAVE], rot: [0, 0, 90], color: IRON }),
          ...[-1, 1].map((cheek) => part.box([0.02, 0.26, WINCH_Z - BACK + 0.06], { at: [cheek * 0.11, WINCH_Y, (WINCH_Z + BACK) / 2 + 0.03], color: IRON })),
        ],
      });
      // The winch's drum, bigger the more a click winds in, a crank on its end toward the room's middle.
      const drum = r.body({
        name: `${side} drum`, at: [x, WINCH_Y, WINCH_Z], mass: 3, role: 'worked', color: WOOD, angularDamping: 10,
        parts: [
          part.cylinder(radius, 0.16, { rot: [0, 0, 90] }),
          ...[-1, 1].map((flange) => part.cylinder(radius + 0.03, 0.012, { at: [flange * 0.08, 0, 0], rot: [0, 0, 90], color: IRON })),
          part.cylinder(0.012, 0.24, { rot: [0, 0, 90], color: IRON, visualOnly: true }),
        ],
      });
      const inward = side === 'left' ? 1 : -1;
      const wind = r.hinge(davit, drum, {
        at: [x, WINCH_Y, WINCH_Z], axis: [-1, 0, 0],
        stops: Array.from({ length: WINCH_STOPS }, (_, stop) => (stop - winch.start) * QUARTER), start: winch.start,
        stiffness: 400, damping: 60, maxForce: 40,
        handle: { name: `${side} winch`, at: [inward * 0.13, 0, 0], normal: [inward, 0, 0] },
      });
      // The lamp, where its start stop hangs it.
      const built = lampAt({ winch, answerAt, stop: winch.start });
      const lamp = r.body({
        name: `${side} lamp`, at: [x, built, LAMP_Z], mass: 1.5, linearDamping: 2, angularDamping: 4, color: GLASS,
        parts: [part.ball(GLOBE), part.cylinder(0.035, CAP_H, { at: [0, GLOBE + CAP_H / 2 - 0.005, 0], color: BRASS })],
      });
      r.cable({
        points: [[davit, [x, WINCH_Y, cordZ]], [davit, [x, ARM_Y, cordZ]], [davit, [x, ARM_Y, LAMP_Z]], [lamp, [x, built + TIE, LAMP_Z]]],
        drum: { joint: wind, radius },
      });
      return { lamp, wind, radius, x, built };
    });

    // The posts on their rail, parting about the middle under the right lamp. The rail is only drawn, flush with the
    // floor, so the robot between the posts stands on the floor.
    const { posts } = version;
    const widest = gapAt({ posts, stop: GAP_STOPS - 1 });
    r.body({
      name: 'rail', at: [RIGHT_X, 0, LAMP_Z], fixed: true, color: IRON,
      parts: [part.box([widest + 2 * POST + 0.1, 0.004, 0.05], { at: [0, 0.002, 0], visualOnly: true })],
    });
    const startGap = gapAt({ posts, stop: posts.start });
    const offsets = Array.from({ length: GAP_STOPS }, (_, stop) => (gapAt({ posts, stop }) - startGap) / 2);
    const postAt = ({ side }: { side: 1 | -1 }): Vec3 => [RIGHT_X + side * (startGap / 2 + POST / 2), 0.005 + POST_H / 2, LAMP_Z];
    const postParts = [
      part.box([POST, POST_H, POST]),
      part.box([POST + 0.02, 0.03, POST + 0.02], { at: [0, POST_H / 2 - 0.015, 0], color: IRON }),
    ];
    const rightPost = r.body({ name: 'right post', at: postAt({ side: 1 }), mass: 15, role: 'worked', color: WOOD, parts: postParts });
    const leftPost = r.body({ name: 'left post', at: postAt({ side: -1 }), mass: 15, role: 'worked', color: WOOD, parts: postParts });
    const tuning = { stiffness: 40000, damping: 4000, maxForce: 800, holdsWhereHeld: true };
    const spread = r.slide(r.room, rightPost, {
      at: postAt({ side: 1 }), axis: [1, 0, 0], stops: offsets, start: posts.start, ...tuning,
      handle: { name: 'posts', at: [0, POST_H / 2, 0], normal: [0, 1, 0], along: [1, 0, 0] },
    });
    r.slide(r.room, leftPost, { at: postAt({ side: -1 }), axis: [-1, 0, 0], stops: offsets, start: posts.start, with: spread, ...tuning });

    // The goal. Each lamp hangs from its cord, plumb under its sheave and as low as its winch's stop lets it: not knocked
    // aside, not swinging, not resting on the robot's head.
    const hangs = ({ lamp, wind, radius, x, built }: (typeof lamps)[number]): Check => (sim) => {
      const at = sim.position(lamp.id);
      return trig.hypot(at[0] - x, at[2] - LAMP_Z) < PLUMB && Math.abs(at[1] - (built + sim.jointPosition(wind.id) * radius)) < TAUT;
    };
    const [eyeLamp, headLamp] = lamps;
    const levelWithEyes: Check = (sim) => Math.abs(sim.position(eyeLamp.lamp.id)[1] - EYE_Y) <= EYE_WITHIN;
    const clearOfHead: Check = (sim) => {
      const clear = sim.position(headLamp.lamp.id)[1] - GLOBE - HEAD_Y;
      return clear >= HEAD_CLEAR[0] && clear <= HEAD_CLEAR[1];
    };
    const justFits: Check = (sim) => {
      const gap = sim.position(rightPost.id)[0] - sim.position(leftPost.id)[0] - POST;
      return gap >= GAP_FITS[0] && gap <= GAP_FITS[1];
    };
    const between = r.zone({ name: 'between the posts', at: [RIGHT_X, FEET, LAMP_Z], size: [0.2, 0.2, POST], look: 'none' });
    r.goal(hangs(eyeLamp), levelWithEyes, hangs(headLamp), clearOfHead, justFits, between.robot);
  },
});
