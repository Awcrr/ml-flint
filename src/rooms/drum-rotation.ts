//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drums on posts: three drums stand on posts round a slewing jib crane, and have to be moved to the posts their
// outlines mark.
//
// The crane's column turns in steps of 30 degrees; a trolley runs along its jib; a crosspiece rises and falls
// under the trolley; and two jaws close together beneath it, each with a lip along its foot. The lips lift a
// drum from below by its rim, so a drum is only taken from a post narrower than itself. The crosspiece stops
// only at a post's height and at the top, so a drum dropped on the floor, or stood on a wide drum, can never be
// gripped again; the slim drum's bung is a knob that nothing will stand on. Posts stand north, east and south
// of the column, and a fourth, the only spare, further out to the west between two low rails: wide enough for
// the slim red drum and the jaws loosened round it, too narrow for a wide drum or for the jaws spread round
// one. A wide drum let down into the nook comes to rest on the rails, where the lips, landing on the same
// rails, can only meet its side, never get under it. The drums always start red on the north post, the tall
// grey drum on the east and the short blue one on the south. A wide drum has nowhere to go first, so the cycle
// has to be broken at red: whatever the outlines ask, red goes into the nook before anything else can move, the
// wide drums go round the post it freed, and red comes out of the nook last.
//
// Variants: where the outlines stand, and so which two drums change places, the third standing where it started.
// The crane, the posts, the nook and the drums are the same in all three, and so is where the drums start; only
// the outlines move among the three posts.
//   v0: red's on the south, grey's on the east where grey starts, blue's on the north: red and blue change places.
//       Red into the nook, blue to the north, red out of the nook to the south.
//   v1: red's on the north where red starts, grey's on the south, blue's on the east: grey and blue change places.
//       Red already stands in its outline and still has to go into the nook, since a wide drum only ever goes to a
//       free post: grey to the north for the while, blue to the east, grey on to the south, and red back out of the
//       nook to the north (or blue to the north first, grey to the south, blue on to the east).
//   v2: red's on the east, grey's on the north, blue's on the south where blue starts: red and grey change places.
//       Red into the nook, grey to the north, red out of the nook to the east.
// So knowing that the cycle is broken at red is not the answer: which wide drum goes first, how far round the
// wide drums go, and where red comes out, are read from the outlines. With red in the nook one post is free, and
// the wide drums can only go round it, one move at a time, through six arrangements in a ring, with red able to
// come out onto the free post from any of them and be taken back into the nook. Red brought out at the start's
// place stands the drums as they started; v2's answer is red brought out one move round one way (grey north), v0's
// one move round the other way (blue north), v1's three moves round either way, opposite the start. So any two
// answers stand two moves apart, as far apart as three places other than the start can stand, and none is a near
// miss of another: red brought out a move early or late stands the drums as they started, or as no variant asks
// (red on the south with grey north and blue east, or red on the east with grey south and blue north). A walk round
// the ring that brings red out and back at every place tries five arrangements to meet three answers; one that
// brings it out only at the answers is trying each answer in turn, about as dear as the three solutions played with
// a reset between. No answer lies on the way to another: every answer has red on a post, and each solution brings
// red out only at its end, so v1's way passes v2's place (or, going the other way round, v0's) with red still in
// the nook and stands the drums as neither asks. A player tells the variants apart by looking at the outlines,
// where one drum's ghost stands round the drum itself: grey's on the east in v0, red's on the north in v1, blue's
// on the south in v2. Red's tall slim ghost stands up out of blue on the south in v0 and out of grey on the east in
// v2; a wide ghost stands round red's foot on the north, blue's short one in v0 and grey's taller one in v2; in v1
// grey's stands up out of blue on the south and blue's, no taller than the grey drum, is a sleeve round grey's foot
// on the east. The goal, the notes and the parts are the same in every variant.
//
// The drums differ in height as well as width so their outlines can be told apart: red is the tallest, grey
// next, blue the shortest. The top stop carries any drum clear over every standing drum. Each jaw is a shallow
// V of two slick plates, so a carried drum sits on the lips held in place by the plates' shape rather than by
// friction (a load held by friction on the lips creeps along them as the crane moves), and each drum's foot is
// a ring of blocks round its rim, so lips and posts always meet a flat face. The drums are slick as well, so
// jaws closed on a drum's sides cannot pinch it up off the nook's rails or off another drum's lid, and the lips
// are thicker than a jaw moves in one step, so a lip snapping shut on a drum's foot never ends up underneath
// it: a drum rises only when the lips were under its rim before they closed. The trolley's motor is firm
// enough to hold its stop while the jib swings five stops at a time with a drum in the jaws.
//
// The jaws step together (`with`), each driven by its own motor to its own stop, so they close at once and meet
// a drum together. Coupled, the right jaw would follow the left a step behind: the pair would close off centre, its
// push slewing the jib a few millimetres, and the left jaw would strike the slim drum first, shoving it a centimetre
// across its post. And the room works its engine harder (pgsIterations 4). At the default, with the crosspiece at
// its bottom stop and the jaws at their tightest, the crosspiece, light about its length, rocks under the jaws
// hanging below it and shakes them along the jib, about 9 mm some 17 times a second, against the slim drum on its
// post, without end; and open jaws let down onto the nook's rails creep along them as the jib gives, and slip off
// within 15 s. With both, the slim drum gripped on its post does not move, and jaws on the rails hold. A drum
// carried on the lips still slides, slick, to the end of the plates' play (about 9 mm along the jib) as the jib
// swings or the trolley runs, but neither throws it off: a drum falls when the jaws open with it off a post, or when
// the crane is let down onto it or swung into it.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, SolutionStep } from '../core/types.ts';

const MX = -1.1; // the crane's column stands here on the x axis
const R = 1.15; // the north, east and south posts, out from the column
const RN = 1.8; // the nook's post, further out to the west
const YP = 0.5; // post tops
const POST = 0.1; // a post's width: narrower than the lips leave free under any drum

// The drums: slim and tall, wide and tall, wide and short.
const RS = 0.13, RW = 0.33;
const HR = 0.64, HG = 0.4, HB = 0.28;

// The jaws. Each is a shallow V of two plates, so a drum between them is held from wandering along the jib as
// well as across it, with a lip along each plate's foot that reaches LIP in under a drum's rim.
const T = 0.03; // plate thickness
const ARM = 0.15; // each plate's width, out from the V's apex
const VEE = (20 * Math.PI) / 180; // each plate's turn away from square
const LIP = 0.05;
// Lip thickness. A jaw snapping shut moves up to about 7 cm in one step; a lip thicker than that, closing on
// the foot of a drum that stands where the lips stand (on another drum's lid, or on the nook's rails), pushes
// the drum aside instead of slipping in underneath it.
const LT = 0.08;
// How far each plate's inner face stands from a drum's axis, open to closed: spread round a wide drum, gripping
// it, loose round the slim drum (lips clear of its rim), gripping the slim drum. The V's apex stands 1/cos VEE
// further out.
const F_OPEN = RW + LIP + 0.04;
const F_WIDE = RW + 0.003;
const F_LOOSE = RS + LIP + 0.04;
const F_SLIM = RS + 0.003;
const APEX = (f: number) => f / trig.cos(VEE);
// The lips' top at the crosspiece's two stops: just under a drum standing on a post, and high enough that the
// lips' underside clears the tallest drum's knob.
const LIPS_DOWN = YP - 0.015;
const LIPS_UP = YP + HR + 0.07 + LT;
const REACH_UP = 0.79; // from the lips' underside to the crosspiece: clear over the tallest drum when down
const CT = 0.07; // crosspiece thickness
const CROSS_Y = LIPS_UP - LT + REACH_UP + CT / 2;
const JAW_H = REACH_UP + CT / 2 + 0.03; // a jaw plate runs from the lips' underside up into the crosspiece
const JAW_Y = LIPS_UP - LT + JAW_H / 2;
const TROLLEY_Y = 2.14;
const ARM_Y = 2.26;

// The nook: low rails either side of the west post, gap G between them.
const G = 0.58;
const NOOK_H = YP + 0.11; // the rails' top, just above the post's
const RAIL_T = 0.06;
const ROOM_W = 6.6;

// The crane is built turned 30 degrees from the east post, between it and the north post, so that at the start
// its jaws hang clear of every drum and outline. Positions on it are given out along the jib (r), up (y) and
// across it (t).
const START = Math.PI / 6;
const ER: Vec3 = [trig.cos(START), 0, -trig.sin(START)];
const ET: Vec3 = [trig.sin(START), 0, trig.cos(START)];
const onJib = (r: number, y: number, t = 0): Vec3 => [MX + r * ER[0] + t * ET[0], y, r * ER[2] + t * ET[2]];
const JIB_ROT: Vec3 = [0, (START * 180) / Math.PI, 0];

const upright = (b: BodyRef, degrees = 8): Check => (s) => rotate(s.rotation(b.id), [0, 1, 0])[1] >= trig.cos((degrees * Math.PI) / 180);

// The posts the outlines may ask for, round the column.
type Post = 'north' | 'east' | 'south';
const POSTS: Record<Post, [number, number]> = { north: [MX, -R], east: [MX + R, 0], south: [MX, R] }; // x, z
/** A version of the room: the post each drum's outline stands on. */
interface Variant { red: Post; grey: Post; blue: Post }

// Every variant begins the same way: red, on the north post, into the nook. It leaves the jib over the nook, the
// jaws loose and the trolley back on the ring of posts.
const INTO_NOOK: SolutionStep[] = [
  { click: 'jib', times: 2 },
  { click: 'crosspiece', times: -1 },
  { click: 'left jaw', times: 3 },
  { click: 'crosspiece', times: 1 },
  { click: 'jib', times: 3 },
  { click: 'trolley', times: 1 },
  { click: 'crosspiece', times: -1 },
  { click: 'left jaw', times: -1 },
  { click: 'crosspiece', times: 1 },
  { click: 'trolley', times: -1 },
];
// And then, by where red's outline stands (on the south in v0, the north in v1, the east in v2), the wide drums go
// round the free post and red comes out of the nook onto the post left free.
const AFTER_NOOK: Record<Post, SolutionStep[]> = {
  south: [
    // Blue from the south post to the north.
    { click: 'jib', times: 3 },
    { click: 'left jaw', times: -2 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: 1 },
    { click: 'crosspiece', times: 1 },
    { click: 'jib', times: -6 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: -1 },
    { click: 'crosspiece', times: 1 },
    // Red out of the nook to the south.
    { click: 'jib', times: 3 },
    { click: 'left jaw', times: 2 },
    { click: 'trolley', times: 1 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: 1 },
    { click: 'crosspiece', times: 1 },
    { click: 'trolley', times: -1 },
    { click: 'jib', times: 3 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: -1 },
    { click: 'crosspiece', times: 1 },
  ],
  north: [
    // Grey from the east post to the north, for the while.
    { click: 'jib', times: -6 },
    { click: 'left jaw', times: -2 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: 1 },
    { click: 'crosspiece', times: 1 },
    { click: 'jib', times: 3 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: -1 },
    { click: 'crosspiece', times: 1 },
    // Blue from the south post to the east.
    { click: 'jib', times: -6 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: 1 },
    { click: 'crosspiece', times: 1 },
    { click: 'jib', times: 3 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: -1 },
    { click: 'crosspiece', times: 1 },
    // Grey on from the north post to the south.
    { click: 'jib', times: 3 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: 1 },
    { click: 'crosspiece', times: 1 },
    { click: 'jib', times: -6 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: -1 },
    { click: 'crosspiece', times: 1 },
    // Red out of the nook back to the north.
    { click: 'jib', times: -3 },
    { click: 'left jaw', times: 2 },
    { click: 'trolley', times: 1 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: 1 },
    { click: 'crosspiece', times: 1 },
    { click: 'trolley', times: -1 },
    { click: 'jib', times: -3 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: -1 },
    { click: 'crosspiece', times: 1 },
  ],
  east: [
    // Grey from the east post to the north.
    { click: 'jib', times: -6 },
    { click: 'left jaw', times: -2 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: 1 },
    { click: 'crosspiece', times: 1 },
    { click: 'jib', times: 3 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: -1 },
    { click: 'crosspiece', times: 1 },
    // Red out of the nook to the east.
    { click: 'jib', times: 3 },
    { click: 'left jaw', times: 2 },
    { click: 'trolley', times: 1 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: 1 },
    { click: 'crosspiece', times: 1 },
    { click: 'trolley', times: -1 },
    { click: 'jib', times: 6 },
    { click: 'crosspiece', times: -1 },
    { click: 'left jaw', times: -1 },
    { click: 'crosspiece', times: 1 },
  ],
};

export default defineRoom<Variant>({
  id: 'drum-rotation',
  number: 75,
  title: 'Drums on posts',
  group: 'Cranes and grippers',
  abilities: ['planning'],
  goal: 'Stand each drum on the post its outline marks.',
  notes: 'The crane turns on its column, the trolley runs along the jib, the crosspiece rises and falls, and the jaws open and close together. Their lips lift a drum from underneath by its rim.',
  palette: 'workshop',
  size: [ROOM_W, 3, 6],
  spawn: { at: [-0.4, 2.7], look: [MX - 0.35, 0.9, -0.4] },
  physics: { pgsIterations: 4 },
  variants: [
    { red: 'south', grey: 'east', blue: 'north' },
    { red: 'north', grey: 'south', blue: 'east' },
    { red: 'east', grey: 'north', blue: 'south' },
  ],
  solution: (v) => [...INTO_NOOK, ...AFTER_NOOK[v.red]],
  build(r, v) {
    const yellow = 3;

    // The plinth the column turns in.
    const plinth = r.body({
      at: [MX, 0, 0], fixed: true,
      parts: [part.box([0.62, 0.06, 0.62], { at: [0, 0.03, 0] }), part.cylinder(0.17, 0.14, { at: [0, 0.13, 0] })],
    });

    // The crane: column, slewing wheel, jib, counter-jib and counterweight, all one body.
    const arm0 = -0.12, arm1 = RN + 0.2;
    const tie = (x1: number) => {
      const dx = x1, dy = ARM_Y + 0.06 - 2.5;
      const len = trig.hypot(dx, dy);
      return part.box([len, 0.022, 0.022], { at: [dx / 2, 2.5 + dy / 2, 0], rot: [0, 0, (trig.atan2(dy, dx) * 180) / Math.PI], visualOnly: true });
    };
    const jib = r.body({
      name: 'jib', at: [MX, 0, 0], rot: JIB_ROT, role: 'worked', color: yellow, mass: 40,
      parts: [
        part.cylinder(0.07, 2.36, { at: [0, 0.14 + 1.18, 0] }),
        part.cylinder(0.2, 0.05, { at: [0, 1.0, 0] }),
        part.box([arm1 - arm0, 0.12, 0.12], { at: [(arm0 + arm1) / 2, ARM_Y, 0] }),
        part.box([0.66, 0.1, 0.12], { at: [arm0 - 0.33, ARM_Y, 0] }),
        part.box([0.28, 0.34, 0.3], { at: [-0.64, ARM_Y - 0.06, 0], color: '#8a8478' }),
        part.cylinder(0.09, 0.05, { at: [0, 2.52, 0], visualOnly: true }),
        tie(1.45),
        tie(-0.55),
        part.box([0.03, 0.08, 0.16], { at: [arm1 - 0.015, ARM_Y - 0.08, 0], visualOnly: true }),
      ],
    });
    // Twelve stops round, and on round again either way without end: the crane never comes to the end of its travel.
    r.hinge(plinth, jib, {
      at: [MX, 0.14, 0], axis: [0, 1, 0], stops: Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6), wrap: true,
      stiffness: 1500, damping: 1200, maxForce: 45,
      handle: { name: 'jib', at: [0, 1.025, 0.12], normal: [0, 1, 0], look: 'crank' },
    });

    // The trolley under the jib, and the crosspiece hanging from it on two rods that slide up through it.
    const trolley = r.body({
      name: 'trolley', at: onJib(R, TROLLEY_Y), rot: JIB_ROT, role: 'worked', color: yellow, mass: 8,
      parts: [
        part.box([0.3, 0.1, 0.24]),
        ...[-0.09, 0.09].flatMap((x) => [-0.085, 0.085].map((z) => part.cylinder(0.03, 0.03, { at: [x, 0.06, z], rot: [90, 0, 0], visualOnly: true }))),
      ],
    });
    // Firm enough that a quick swing of the jib, five stops at once with a drum in the jaws, does not fling the
    // trolley out along it.
    r.slide(jib, trolley, {
      at: onJib(R, TROLLEY_Y), axis: ER, stops: [0, RN - R], start: 0,
      stiffness: 3000, damping: 2600, maxForce: 120,
      handle: { name: 'trolley', at: [0, 0, 0.12], normal: [0, 0, 1] },
    });

    // The rods it hangs by run up through the trolley either side of the jib, long enough to reach the trolley's middle
    // from the bottom stop.
    const rod = TROLLEY_Y - (CROSS_Y + CT / 2) + (LIPS_UP - LIPS_DOWN);
    const crosspiece = r.body({
      name: 'crosspiece', at: onJib(R, CROSS_Y), rot: JIB_ROT, role: 'worked', color: yellow, mass: 6,
      parts: [
        part.box([0.2, CT, 2 * (APEX(F_OPEN) + T) + 0.06]),
        ...[-0.09, 0.09].map((rodZ) => part.cylinder(0.025, rod, { at: [0, CT / 2 + rod / 2, rodZ], visualOnly: true })),
      ],
    });
    r.slide(trolley, crosspiece, {
      at: onJib(R, CROSS_Y), axis: [0, 1, 0], stops: [LIPS_DOWN - LIPS_UP, 0], start: 1,
      stiffness: 15000, damping: 10000, maxForce: 300,
      handle: { name: 'crosspiece', at: [-0.1, 0, 0.26], normal: [-1, 0, 0], along: [0, 0, 1] },
    });

    // The jaws, built open, with the V's apex on the centre line of the jib.
    const jaw = (side: -1 | 1, name: string) => {
      const parts = [-1, 1].flatMap((s) => {
        const u: Vec3 = [s * trig.cos(VEE), 0, -side * trig.sin(VEE)]; // along the plate, out from the apex
        const n: Vec3 = [-s * trig.sin(VEE), 0, -side * trig.cos(VEE)]; // the plate's inner face, toward the drum
        const at = (along: number, inward: number, y: number): Vec3 => [along * u[0] + inward * n[0], y, along * u[2] + inward * n[2]];
        const rot: Vec3 = [0, (side * s * VEE * 180) / Math.PI, 0];
        return [
          part.box([ARM, JAW_H, T], { at: at(ARM / 2, -T / 2, 0), rot }),
          part.box([ARM, LT, LIP + T], { at: at(ARM / 2, (LIP - T) / 2, -JAW_H / 2 + LT / 2), rot }),
        ];
      });
      return r.body({ name, at: onJib(R, JAW_Y, side * APEX(F_OPEN)), rot: JIB_ROT, role: 'worked', color: '#c9962f', mass: 3, friction: 0, parts });
    };
    const left = jaw(-1, 'left jaw'), right = jaw(1, 'right jaw');
    const closing = [F_OPEN, F_WIDE, F_LOOSE, F_SLIM].map((f) => APEX(F_OPEN) - APEX(f));
    const tune = { stiffness: 20000, damping: 500, maxForce: 150 };
    const back = T / trig.cos(VEE);
    const leftJaw = r.slide(crosspiece, left, {
      at: onJib(R, JAW_Y, -APEX(F_OPEN)), axis: ET, stops: closing, start: 0, ...tune,
      handle: { name: 'left jaw', at: [0.01, 0.2, 0.003 - back], normal: [0, 0, -1] },
    });
    // The right jaw steps with the left, each driven by its own motor to its own stop, so the two close at once and
    // meet a drum together.
    r.slide(crosspiece, right, { at: onJib(R, JAW_Y, APEX(F_OPEN)), axis: [-ET[0], 0, -ET[2]], stops: closing, start: 0, with: leftJaw, ...tune });
    r.handle(right, leftJaw, { name: 'right jaw', sign: 1, at: [0.01, 0.2, back - 0.003], normal: [0, 0, 1], look: 'slide' });

    // The posts, each on a foot.
    const post = (x: number, z: number) => r.body({
      at: [x, 0, z], fixed: true,
      parts: [part.box([POST, YP, POST], { at: [0, YP / 2, 0] }), part.box([0.3, 0.03, 0.3], { at: [0, 0.015, 0] })],
    });
    post(MX + R, 0);
    post(MX, -R);
    post(MX, R);
    post(MX - RN, 0);
    // The nook: a low rail either side of the west post, on uprights. The rails stand just above the post top,
    // so a wide drum, or jaws spread round one, come down onto the rails; the slim drum and the jaws loose round
    // it go down between them. Jaws holding a wide drum land on the rails low in the crosspiece's travel, so the
    // crosspiece stays down and the drum is let down a few centimetres onto the rails beside the lips, where it
    // stays: the lips can never get under it again. The rails leave the post in sight.
    const nook0 = MX - 1.52, nook1 = -ROOM_W / 2;
    for (const s of [-1, 1]) {
      const z = s * (G / 2 + RAIL_T / 2), len = nook0 - nook1;
      r.body({
        at: [(nook0 + nook1) / 2, 0, z], fixed: true,
        parts: [
          part.box([len, 0.08, RAIL_T], { at: [0, NOOK_H - 0.04, 0] }),
          part.box([0.07, NOOK_H, RAIL_T + 0.01], { at: [len / 2 - 0.035, NOOK_H / 2, 0] }),
          part.box([0.07, NOOK_H, RAIL_T + 0.01], { at: [-len / 2 + 0.06, NOOK_H / 2, 0] }),
        ],
      });
    }

    // The drums: hoops, lid and bung are drawn only, so the outlines show the plain drum.
    // A drum's flat end is a ring of blocks round its rim and a foot in the middle, a few millimetres proud of
    // the round body, so the lips and the posts meet flat faces whichever way the drum has turned. The drums are
    // slick, like the jaws, so closed jaws pressing on a drum's sides hold nothing up: only the lips lift it.
    const SIDES = 16;
    const drum = (name: string, radius: number, height: number, at: Vec3, color: string, mass: number, knob = false) => r.body({
      name, at, mass, color, friction: 0,
      parts: [
        part.cylinder(radius, height - 0.004, { at: [0, 0.002, 0] }),
        ...Array.from({ length: SIDES }, (_, k) => {
          const a = (k / SIDES) * 2 * Math.PI, apothem = radius * trig.cos(Math.PI / SIDES), w = 0.05;
          return part.box([w, 0.02, 2 * apothem * trig.tan(Math.PI / SIDES)], {
            at: [(apothem - w / 2) * trig.cos(a), -height / 2 + 0.01, (apothem - w / 2) * trig.sin(a)], rot: [0, (-a * 180) / Math.PI, 0],
          });
        }),
        part.box([0.12, 0.02, 0.12], { at: [0, -height / 2 + 0.01, 0] }),
        part.cylinder(radius + 0.004, height, { visualOnly: true }),
        ...[-0.3, 0.3].map((k) => part.cylinder(radius + 0.007, 0.022, { at: [0, k * height, 0], visualOnly: true, color: '#4b4540' })),
        part.cylinder(radius - 0.025, 0.008, { at: [0, height / 2 + 0.004, 0], visualOnly: true, color: '#4b4540' }),
        // The slim drum's bung is a solid knob in the middle of its lid, so nothing can be stood on it.
        knob ? part.ball(0.035, { at: [0, height / 2, 0], color: '#4b4540' }) : part.cylinder(0.025, 0.02, { at: [radius * 0.5, height / 2 + 0.01, 0], visualOnly: true, color: '#4b4540' }),
      ],
    });
    const red = drum('red drum', RS, HR, [MX, YP + HR / 2, -R], '#b8343c', 3, true);
    const grey = drum('grey drum', RW, HG, [MX + R, YP + HG / 2, 0], '#9a9c9e', 3.5);
    const blue = drum('blue drum', RW, HB, [MX, YP + HB / 2, R], '#3f6db8', 3);

    // Each outline stands on the post the variant gives it. Judged by where each drum stands and that it stands
    // upright, not by how it has turned.
    const standing = (post: Post, height: number): Vec3 => [POSTS[post][0], YP + height / 2, POSTS[post][1]];
    r.goal(
      r.outline(red, { at: standing(v.red, HR), angle: 90 }),
      r.outline(grey, { at: standing(v.grey, HG), angle: 90 }),
      r.outline(blue, { at: standing(v.blue, HB), angle: 90 }),
      upright(red), upright(grey), upright(blue),
    );
  },
});
