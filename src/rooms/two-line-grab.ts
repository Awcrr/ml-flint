//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two-line grab: lift a steel ball off a post with a two-rope grab and drop it into a hopper.
//
// A crab runs along a gantry beam carrying two drums, each with its own crank. The holding line runs from the
// left drum down to the head of the grab and back up; the closing line runs from the right drum down through
// the head to a heavy crosshead that slides inside it. The two jaws hang from pins in the head, and a roller on
// each jaw's tail rides in a slot in the crosshead: drawn up, the crosshead lifts the tails and shuts the jaws;
// let down, its weight presses the tails down and opens them. So which line carries the grab decides what the
// other line does. Hanging on the holding line, the grab falls open as soon as the closing line is paid out;
// hanging on the closing line, with the holding line slack, it stays shut, because then the crosshead carries
// everything and nothing can lower it relative to the head.
//
// The ball sits in a cup on a narrow post in a pit on the left. Lowered on the holding line alone, the grab
// draws the closing line taut, shuts and then just hangs on the closing line; one that shuts beside the ball
// knocks it off its post. It has to go down on both lines, the closing line paid out ahead of the holding
// line, to arrive open round the ball. Hauling the closing line then shuts the lips under the ball, the post
// passing up between them, and lifts grab and ball. Over the hopper on the right, paying out the closing line
// only lowers the shut grab into the hopper's funnel, whose throat is too narrow for it: the sloping walls
// press the jaws shut, and the grab sits there holding the ball however far the line is paid out. The jaws
// open in the air only once the holding line has been hauled in to take the weight; then the crosshead sinks,
// the jaws open and the ball drops through the funnel into the tub.
//
// Every drum click is 0.2 m of line on the grab (the holding line hangs in a loop, so its drum winds twice as
// much); the holding drum's lowest stop puts the open grab round the ball, so no depth has to be judged. The
// crab is heavy and the drums are heavy: the cable solver counts every body along a cable, so a light crab
// would let the lines stretch, and a light drum would be kicked round by its cable's pull. The holding line is
// one cable through two points across the head, so the head hangs level whichever line carries it. The lips
// hold the ball in a pocket so it cannot roll along their slot, and with the tails 17 cm long and a 16 kg
// head, a ball on the lips cannot lever them open while the grab hangs on the closing line. The shut bucket is
// as deep as it is wide, so it beds on all four funnel walls at once instead of toppling.
//
// The closing drum can only be turned with the crab standing over the pit or over the hopper. Four spokes stand
// out behind it, and a rail along the gantry runs just above them: every quarter turn swings one spoke up
// through the top, into the rail, except where the rail is cut away over those two stops. Without that, the grab
// could be let down on the closing line one stop short of the hopper or past it, or while the crab is still
// travelling, so that one jaw lands on the hopper's rim; the grab tips, its head comes to rest on that jaw, and
// the crosshead's weight opens the jaws over the funnel with the holding line never hauled in. Over the
// hopper's middle the shut grab can only go down into the funnel. The holding drum turns anywhere, since hauling
// it in is the release. The rail is slick, so a spoke pressed up into it while the crab is still arriving slides
// along it rather than holding the crab back. The closing drum is damped, so it pays out at walking pace even
// five stops at a time: a grab dropped fast would bounce off the funnel walls and topple over the rim, open. The
// jaws' end plates reach up to bars round the head, so the shut bucket is closed on every side but the slot: a
// grab that tips over in the funnel, or is dragged out of it by the crab, keeps the ball.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const Z = -0.85; // the plane the grab works in
const BEAM_Y = 2.62, BEAM_Z = -1.12; // the gantry beam's centre line
const CRAB_STEP = 0.3;
const CRAB_STOPS = 13; // x from -1.8 to 1.8; it starts in the middle
const PIT_X = -1.2, HOPPER_X = 1.2;
const LINE = 0.2; // line paid out or hauled in per click of a drum
const QUARTER = Math.PI / 2;
const WIND = LINE / QUARTER; // metres of line per radian
const DRUM_X = 0.24, DRUM_Y = 2.44, DRUM_R = 0.1;
const LEAD_Y = DRUM_Y - DRUM_R; // the lines leave the drums' undersides and run level to the sheaves in the middle
const FALL = 0.07; // the holding line's two falls hang this far either side of the middle; the closing line between them
const SHEAVE = 0.03; // the crab's sheaves that turn the lines down
const DEAD_Y = LEAD_Y - 0.07; // where the holding line's far end is made fast to the crab
const HOLD_UP = 1, HOLD_DOWN = 5; // stops above and below the start
const CLOSE_UP = 2, CLOSE_DOWN = 8;
const CLOSE_SLACK = 0.05; // with the closing line paid out as far as the holding line, the crosshead rests on the jaws' tails
// The closing drum's lock: spokes behind the drum, under a rail that is cut away only over the pit and the hopper.
const SPOKE_IN = 0.11, SPOKE_OUT = 0.2, SPOKE_Z = -0.125; // from the drum's axis; behind the drum's middle
const RAIL_LOW = 0.165; // the rail's underside above the drum's axis: over the spokes at a stop, under one passing the top
// Half of each gap. A spoke passes the top within 0.12 of the drum's axis, so one stop away (0.3) a spoke meets
// the rail's flat underside, well clear of the gap's ends, and the rail being slick it only pushes straight up.
const NOTCH = 0.14;

// The grab. Its origin is the middle of the jaws' pivot line.
const PY0 = 1.73; // pivot height at the start
const PIVOT_X = 0.2;
const OPEN = 32; // degrees the jaws swing open from shut
const JAW = 0.5; // pivot down to the underside of a lip
const SLOT = 0.05; // half the gap left between the shut lips: wider than the post, narrower than the ball
const PLATE = 0.025; // jaw plate thickness
const TOOTH = 0.02, POCKET = 0.04; // the teeth narrow the slot by this much, except this far either side of the middle
const BUCKET_DZ = 0.1725; // the jaws' end plates, inner faces: the shut bucket is as deep as it is wide, so it sits square in the funnel
const END_PLATE = 0.38; // the end plates' height above the lips: up to where the head's bars close the bucket above them
const ROLLER: [number, number] = [-0.17, 0.05]; // the right jaw's tail roller, from its pivot, shut
const ROLLER_R = 0.02;
const HEAD_TOP = 0.22; // the head's top, above the pivots

const rad = (d: number) => (d * Math.PI) / 180;
const ROLLER_OPEN_Y = ROLLER[0] * trig.sin(rad(OPEN)) + ROLLER[1] * trig.cos(rad(OPEN)); // the tail roller, jaws open
// The crosshead: a bar under the rollers and a bar over them, joined front and back by cheeks.
const PLAY = 0.004; // the rollers' play in the crosshead's slot
const SLOT_H = ROLLER_R + PLAY; // half the slot's height
const XH_LOW = 0.035, XH_HIGH = 0.03, XH_W = 0.13, XH_D = 0.12, ROLLER_L = 0.07;
const XH0 = ROLLER_OPEN_Y - PLAY; // the crosshead's middle, from the pivots, resting on the open jaws' rollers
const XH_STROKE = ROLLER[1] + PLAY - XH0; // up to where its lower bar holds the jaws shut
const XH_TOP = SLOT_H + XH_HIGH; // its top, above its middle, where the closing line is tied

const BALL_R = 0.085;
const POST_TOP = 0.34; // the cup on the post sits on top of this
const CUP = 0.02, CUP_IN = 0.011, CUP_OUT = 0.02;
const BALL_Y = POST_TOP + CUP + Math.sqrt(BALL_R ** 2 - CUP_IN ** 2);

// The hopper: a square funnel on legs, its throat over a tub on the floor.
const MOUTH = 0.4, RIM_Y = 1.0, THROAT = 0.12, THROAT_Y = RIM_Y - (MOUTH - THROAT), CHUTE_Y = 0.5;
const TUB = 0.3, TUB_H = 0.2, TUB_FRONT = 0.11, TUB_FLOOR = 0.025;

const IRON = '#5d5a57', STEEL = '#8d939a', DARK = '#3f3c3a', BALL = '#c3c7cc', WOOD = '#b08a5e', CONCRETE = '#a59d90';

const dist = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** A jaw's parts, from its pivot, shut. `side` is +1 for the right jaw (inboard is -x), -1 for the left. */
function jawParts(side: 1 | -1): PartDef[] {
  const u = (x: number) => side * x;
  const lipIn = -(PIVOT_X - SLOT), plateOut = -0.0075, plateIn = plateOut - PLATE;
  const lipW = plateIn - lipIn;
  const tail = trig.hypot(ROLLER[0], ROLLER[1]);
  const tailAng = (trig.atan2(ROLLER[1], ROLLER[0]) * 180) / Math.PI - 180; // a bar along x turned onto the tail
  return [
    part.box([PLATE, JAW - 0.03, 2 * (BUCKET_DZ + 0.02)], { at: [u(plateOut - PLATE / 2), -(JAW + 0.03) / 2, 0] }),
    part.box([lipW, PLATE, 2 * (BUCKET_DZ + 0.02)], { at: [u(lipIn + lipW / 2), -JAW + PLATE / 2, 0] }),
    // Teeth either side of the middle narrow the slot, so the ball sits in a pocket and cannot roll along it.
    ...[-1, 1].map((s) => part.box([TOOTH, PLATE, BUCKET_DZ + 0.02 - POCKET], { at: [u(lipIn - TOOTH / 2), -JAW + PLATE / 2, s * (BUCKET_DZ + 0.02 + POCKET) / 2] })),
    ...[-1, 1].map((s) => part.box([lipW, END_PLATE, 0.02], { at: [u(lipIn + lipW / 2), -JAW + END_PLATE / 2, s * (BUCKET_DZ + 0.01)] })),
    part.cylinder(ROLLER_R, ROLLER_L, { at: [u(ROLLER[0]), ROLLER[1], 0], rot: [90, 0, 0], color: DARK }),
    part.box([tail, 0.025, 0.04], { at: [u(ROLLER[0] / 2), ROLLER[1] / 2, 0], rot: [0, 0, side * tailAng], visualOnly: true }),
    part.box([0.05, 0.06, 2 * (BUCKET_DZ + 0.02)], { at: [u(-0.02), -0.025, 0], visualOnly: true }),
  ];
}

/**
 * The rail over the closing drum's spokes, in the gantry's coordinates, cut away where that drum stands when the
 * crab is over the pit and over the hopper, and held off the beam by a bracket at each end, beyond the crab's travel.
 */
function lockRail(): PartDef[] {
  const y = DRUM_Y + RAIL_LOW + 0.02, z = Z + SPOKE_Z - BEAM_Z, end = 2.3;
  const cuts = [PIT_X + DRUM_X, HOPPER_X + DRUM_X];
  const ends = [-end, ...cuts.flatMap((x) => [x - NOTCH, x + NOTCH]), end];
  const out: PartDef[] = [];
  for (let i = 0; i < ends.length; i += 2) {
    out.push(part.box([ends[i + 1] - ends[i], 0.04, 0.025], { at: [(ends[i] + ends[i + 1]) / 2, y, z], color: IRON }));
  }
  for (const s of [-1, 1]) out.push(part.box([0.05, 0.04, z - 0.07], { at: [s * (end - 0.05), y, (z + 0.07) / 2], color: IRON }));
  return out;
}

export default defineRoom({
  id: 'two-line-grab',
  number: 104,
  title: 'Two-line grab',
  group: 'Cranes and grippers',
  abilities: ['planning'],
  goal: 'Drop the steel ball into the hopper.',
  notes: 'The crab runs along the gantry beam. Its left drum winds the holding line, which carries the head of the grab; its right drum winds the closing line, which runs down through the head to the heavy crosshead that works the jaws.',
  palette: 'workshop',
  size: [7, 3.4, 6],
  spawn: { at: [0, 2.6], look: [0, 1.35, Z] },
  solution: [
    { click: 'crab', times: -4 },
    { click: 'closing drum', times: 5 },
    { click: 'holding drum', times: 5 },
    { click: 'closing drum', times: -6 },
    { click: 'crab', times: 8 },
    { click: 'holding drum', times: -6 },
  ],
  build(r) {
    // The gantry: a beam on two legs.
    r.body({
      name: 'gantry', at: [0, 0, BEAM_Z], fixed: true, color: '#9a8f80',
      parts: [
        part.box([5.8, 0.18, 0.14], { at: [0, BEAM_Y, 0] }),
        ...[-1, 1].flatMap((s) => [
          part.box([0.16, BEAM_Y - 0.09, 0.16], { at: [s * 2.8, (BEAM_Y - 0.09) / 2, 0] }),
          part.box([0.34, 0.06, 1.0], { at: [s * 2.8, 0.03, 0] }),
          part.box([0.24, 0.04, 0.24], { at: [s * 2.8, BEAM_Y - 0.11, 0] }),
          ...[-1, 1].map((k) => part.box([0.06, 1.0, 0.05], { at: [s * 2.8, 0.45, k * 0.25], rot: [-k * 26, 0, 0], visualOnly: true })),
        ]),
      ],
    });

    // The lock rail over the closing drum's spokes. It is slick, so a spoke pressed up against it while the crab
    // is still travelling slides along it instead of holding the crab back.
    r.body({ name: 'lock rail', at: [0, 0, BEAM_Z], fixed: true, friction: 0, color: IRON, parts: lockRail() });

    // The crab, riding on the beam, and its two drums.
    const crab = r.body({
      name: 'crab', at: [0, BEAM_Y, BEAM_Z], mass: 400, role: 'worked',
      parts: [
        part.box([0.62, 0.3, 0.03], { at: [0, -0.11, 0.105] }),
        part.box([0.62, 0.3, 0.03], { at: [0, -0.11, -0.105], visualOnly: true }),
        ...[-1, 1].map((s) => part.box([0.03, 0.2, 0.24], { at: [s * 0.3, 0.07, 0], visualOnly: true })),
        part.box([0.66, 0.04, 0.24], { at: [0, 0.16, 0], visualOnly: true }),
        ...[-1, 1].map((s) => part.cylinder(0.035, 0.1, { at: [s * 0.2, 0.125, 0], rot: [90, 0, 0], color: DARK, visualOnly: true })),
        // The sheaves in the middle that turn the three lines down.
        part.box([0.26, 0.09, 0.02], { at: [0, LEAD_Y - BEAM_Y - 0.02, Z - BEAM_Z - 0.035], color: IRON, visualOnly: true }),
        part.box([0.05, 0.05, Z - BEAM_Z - 0.15], { at: [0, LEAD_Y - BEAM_Y + 0.0, (Z - BEAM_Z) / 2 + 0.03], color: IRON, visualOnly: true }),
        part.cylinder(SHEAVE, 0.03, { at: [-FALL - SHEAVE, LEAD_Y - BEAM_Y - SHEAVE, Z - BEAM_Z], rot: [90, 0, 0], color: DARK, visualOnly: true }),
        part.cylinder(SHEAVE, 0.03, { at: [SHEAVE, LEAD_Y - BEAM_Y - SHEAVE, Z - BEAM_Z], rot: [90, 0, 0], color: DARK, visualOnly: true }),
        part.box([0.03, 0.03, 0.03], { at: [FALL, DEAD_Y - BEAM_Y + 0.01, Z - BEAM_Z], color: DARK, visualOnly: true }),
      ],
    });
    r.slide(r.room, crab, {
      at: [0, BEAM_Y, BEAM_Z], axis: [1, 0, 0], stops: Array.from({ length: CRAB_STOPS }, (_, i) => (i - (CRAB_STOPS - 1) / 2) * CRAB_STEP),
      start: (CRAB_STOPS - 1) / 2, stiffness: 4000, damping: 4000, maxForce: 600,
      handle: { name: 'crab', at: [0, -0.02, 0.12], normal: [0, 0, 1] },
    });

    const drum = (side: -1 | 1, name: string, spokes: boolean): BodyRef => r.body({
      name, at: [side * DRUM_X, DRUM_Y, Z], mass: 30, role: 'worked', friction: 0,
      parts: [
        part.cylinder(DRUM_R, 0.24, { rot: [90, 0, 0] }),
        ...[-1, 1].map((s) => part.cylinder(DRUM_R + 0.03, 0.016, { at: [0, 0, s * 0.128], rot: [90, 0, 0], visualOnly: true })),
        part.cylinder(DRUM_R + 0.008, 0.05, { rot: [90, 0, 0], color: '#4a3a2c', visualOnly: true }),
        part.box([2 * DRUM_R + 0.04, 0.026, 0.01], { at: [0, 0, 0.14], color: IRON, visualOnly: true }),
        part.box([0.026, 2 * DRUM_R + 0.04, 0.01], { at: [0, 0, 0.14], color: IRON, visualOnly: true }),
        part.cylinder(0.025, Z - BEAM_Z - 0.12, { at: [0, 0, -(Z - BEAM_Z) / 2 - 0.05], rot: [90, 0, 0], color: DARK, visualOnly: true }),
        // At every stop the spokes stand on the diagonals, clear under the lock rail; a quarter turn takes one over the top.
        ...(spokes ? [45, 135, 225, 315].map((a) => part.box([SPOKE_OUT - SPOKE_IN, 0.025, 0.025], {
          at: [((SPOKE_IN + SPOKE_OUT) / 2) * trig.cos(rad(a)), ((SPOKE_IN + SPOKE_OUT) / 2) * trig.sin(rad(a)), SPOKE_Z], rot: [0, 0, a], color: IRON,
        })) : []),
      ],
    });
    const holdDrum = drum(-1, 'holding drum', false);
    const closeDrum = drum(1, 'closing drum', true);
    // Each drum pays its line out on a left click: the holding drum (left) turns anticlockwise, the closing drum clockwise.
    const hold = r.hinge(crab, holdDrum, {
      at: [-DRUM_X, DRUM_Y, Z], axis: [0, 0, 1], stops: Array.from({ length: HOLD_UP + HOLD_DOWN + 1 }, (_, i) => (i - HOLD_UP) * QUARTER), start: HOLD_UP,
      stiffness: 1500, damping: 300, maxForce: 150, handle: { name: 'holding drum', at: [0, 0, 0.145], normal: [0, 0, 1] },
    });
    const close = r.hinge(crab, closeDrum, {
      at: [DRUM_X, DRUM_Y, Z], axis: [0, 0, -1], stops: Array.from({ length: CLOSE_UP + CLOSE_DOWN + 1 }, (_, i) => (i - CLOSE_UP) * QUARTER), start: CLOSE_UP,
      stiffness: 1500, damping: 800, maxForce: 150, handle: { name: 'closing drum', at: [0, 0, 0.145], normal: [0, 0, 1] },
    });

    // The grab's head: a top block on four posts down to the jaws' pivots.
    const head = r.body({
      name: 'head', at: [0, PY0, Z], mass: 16, color: IRON, linearDamping: 1.0, angularDamping: 2,
      parts: [
        part.box([0.44, 0.07, 0.36], { at: [0, HEAD_TOP - 0.035, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.035, HEAD_TOP - 0.07 + 0.04, 0.03], { at: [sx * PIVOT_X, (HEAD_TOP - 0.07 - 0.04) / 2, sz * 0.165] }))),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.07, 0.07, 0.03], { at: [sx * PIVOT_X, 0, sz * 0.165] }))),
        ...[-1, 1].map((sx) => part.cylinder(0.016, 0.37, { at: [sx * PIVOT_X, 0, 0], rot: [90, 0, 0], color: DARK, visualOnly: true })),
        ...[-1, 1].map((sz) => part.cylinder(0.008, HEAD_TOP - 0.07 - XH0 + 0.07, { at: [0.11, (HEAD_TOP - 0.07 + XH0 - 0.07) / 2, sz * 0.09], color: DARK, visualOnly: true })),
        ...[-1, 1].map((sz) => part.cylinder(0.008, HEAD_TOP - 0.07 - XH0 + 0.07, { at: [-0.11, (HEAD_TOP - 0.07 + XH0 - 0.07) / 2, sz * 0.09], color: DARK, visualOnly: true })),
        ...[-FALL, FALL].map((x) => part.box([0.03, 0.025, 0.05], { at: [x, HEAD_TOP + 0.012, 0], color: DARK, visualOnly: true })),
        part.cylinder(0.022, 0.025, { at: [0, HEAD_TOP + 0.012, 0], color: DARK, visualOnly: true }),
        // Bars across the front and back and along the sides, between the jaws' tops and the head's top block, so
        // no gap round the shut bucket is as wide as the ball.
        ...[-1, 1].map((sz) => part.box([2 * PIVOT_X + 0.05, 0.02, 0.015], { at: [0, 0.03, sz * (BUCKET_DZ + 0.035)] })),
        ...[-1, 1].map((sx) => part.box([0.015, 0.02, 2 * (BUCKET_DZ + 0.035)], { at: [sx * (PIVOT_X + 0.015), 0.06, 0] })),
      ],
    });

    // The crosshead, sliding up and down inside the head: drawn up, it lifts the jaws' tails and shuts them.
    const xhAt: Vec3 = [0, PY0 + XH0, Z];
    const crosshead = r.body({
      name: 'crosshead', at: xhAt, mass: 10, color: DARK, friction: 0.2,
      parts: [
        part.box([XH_W, XH_LOW, XH_D], { at: [0, -SLOT_H - XH_LOW / 2, 0] }),
        part.box([XH_W, XH_HIGH, XH_D], { at: [0, SLOT_H + XH_HIGH / 2, 0] }),
        ...[-1, 1].map((s) => part.box([XH_W, 2 * SLOT_H, (XH_D - ROLLER_L) / 2 - 0.01], { at: [0, 0, s * (XH_D / 2 - ((XH_D - ROLLER_L) / 2 - 0.01) / 2)] })),
        part.box([0.04, 0.03, 0.04], { at: [0, XH_TOP + 0.015, 0], color: IRON, visualOnly: true }),
      ],
    });
    r.slide(head, crosshead, { at: xhAt, axis: [0, 1, 0], limits: [-0.01, XH_STROKE], friction: 0.5 });

    // The jaws, built open, hinged at the head's pivots.
    for (const side of [1, -1] as const) {
      const jaw = r.body({
        name: side > 0 ? 'right jaw' : 'left jaw', at: [side * PIVOT_X, PY0, Z], rot: [0, 0, side * OPEN],
        mass: 2, color: STEEL, friction: 0.5, angularDamping: 1, parts: jawParts(side),
      });
      r.hinge(head, jaw, { at: [side * PIVOT_X, PY0, Z], axis: [0, 0, side], limits: [-rad(OPEN) - 0.04, 0.005], friction: 0.3 });
    }

    // The lines. The holding line's two falls are tied to the head; the closing line runs down through the head
    // to the crosshead.
    const headTop = PY0 + HEAD_TOP - 0.02; // the lines enter the head's top block
    r.cable({
      name: 'holding line',
      points: [
        [crab, [-DRUM_X, LEAD_Y, Z]], [crab, [-FALL, LEAD_Y, Z]],
        [head, [-FALL, headTop, Z]], [head, [FALL, headTop, Z]], [crab, [FALL, DEAD_Y, Z]],
      ],
      drum: { joint: hold, radius: -2 * WIND },
    });
    const closePoints: [BodyRef, Vec3][] = [[crab, [DRUM_X, LEAD_Y, Z]], [crab, [0, LEAD_Y, Z]], [head, [0, headTop, Z]], [crosshead, [0, PY0 + XH0 + XH_TOP, Z]]];
    const closePath = closePoints.slice(1).reduce((n, [, p], i) => n + dist(p, closePoints[i][1]), 0);
    r.cable({ name: 'closing line', points: closePoints, length: closePath + CLOSE_SLACK, drum: { joint: close, radius: -WIND } });

    // The pit, the post and the ball in the cup on top of it.
    r.body({
      name: 'pit', at: [PIT_X, 0, Z], fixed: true, color: CONCRETE,
      parts: [
        ...[-1, 1].map((s) => part.box([1.34, 0.16, 0.07], { at: [0, 0.08, s * 0.485] })),
        ...[-1, 1].map((s) => part.box([0.07, 0.16, 0.9], { at: [s * 0.635, 0.08, 0] })),
        part.box([1.2, 0.006, 0.9], { at: [0, 0.003, 0], color: '#6f6658', visualOnly: true }),
        part.box([0.14, 0.02, 0.14], { at: [0, 0.01, 0], color: IRON }),
        part.cylinder(0.018, POST_TOP, { at: [0, POST_TOP / 2, 0], color: IRON }),
        ...[-1, 1].map((s) => part.box([2 * CUP_OUT, CUP, CUP_OUT - CUP_IN], { at: [0, POST_TOP + CUP / 2, s * (CUP_IN + CUP_OUT) / 2], color: IRON })),
        ...[-1, 1].map((s) => part.box([CUP_OUT - CUP_IN, CUP, 2 * CUP_IN], { at: [s * (CUP_IN + CUP_OUT) / 2, POST_TOP + CUP / 2, 0], color: IRON })),
      ],
    });
    const ball = r.ball({ name: 'steel ball', at: [PIT_X, BALL_Y, Z], radius: BALL_R, mass: 6, color: BALL, friction: 0.5, linearDamping: 0.1 });

    // The hopper: four sloping walls, a short chute under the throat, four legs, and the tub it empties into.
    const T = 0.03;
    const wall = (s: number, alongX: boolean): PartDef => {
      const pts: Vec3[] = [];
      for (const [w, y, off] of [[THROAT, THROAT_Y, 0], [MOUTH, RIM_Y, 0], [THROAT, THROAT_Y, T], [MOUTH, RIM_Y, T]]) {
        for (const e of [-1, 1]) pts.push(alongX ? [s * (w + off), y, e * (w + off)] : [e * (w + off), y, s * (w + off)]);
      }
      return part.hull(pts);
    };
    r.body({
      name: 'hopper', at: [HOPPER_X, 0, Z], fixed: true, color: WOOD,
      parts: [
        wall(1, true), wall(-1, true), wall(1, false), wall(-1, false),
        ...[-1, 1].map((s) => part.box([T, THROAT_Y - CHUTE_Y, 2 * THROAT + 2 * T], { at: [s * (THROAT + T / 2), (THROAT_Y + CHUTE_Y) / 2, 0] })),
        ...[-1, 1].map((s) => part.box([2 * THROAT, THROAT_Y - CHUTE_Y, T], { at: [0, (THROAT_Y + CHUTE_Y) / 2, s * (THROAT + T / 2)] })),
        ...[-1, 1].map((s) => part.box([2 * MOUTH + 2 * T + 0.04, 0.04, 0.04], { at: [0, RIM_Y, s * (MOUTH + T)], color: IRON })),
        ...[-1, 1].map((s) => part.box([0.04, 0.04, 2 * MOUTH + 2 * T + 0.04], { at: [s * (MOUTH + T), RIM_Y, 0], color: IRON })),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.05, RIM_Y - 0.02, 0.05], { at: [sx * (MOUTH + T), (RIM_Y - 0.02) / 2, sz * (MOUTH + T)], color: IRON }))),
        part.box([2 * TUB, TUB_FLOOR, 2 * TUB], { at: [0, TUB_FLOOR / 2, 0], color: '#8a6a48' }),
        // The tub's front is low, so the paint on its floor shows from the floor of the room.
        ...[-1, 1].map((s) => part.box([2 * TUB, s > 0 ? TUB_FRONT : TUB_H, T], { at: [0, (s > 0 ? TUB_FRONT : TUB_H) / 2, s * (TUB - T / 2)], color: '#8a6a48' })),
        ...[-1, 1].map((s) => part.box([T, TUB_H, 2 * TUB - 2 * T], { at: [s * (TUB - T / 2), TUB_H / 2, 0], color: '#8a6a48' })),
      ],
    });
    const tub = r.zone({ name: 'tub', at: [HOPPER_X, TUB_FLOOR + 0.11, Z], size: [2 * TUB - 2 * T, 0.22, 2 * TUB - 2 * T] });

    r.goal(tub.holds(ball));
  },
});
