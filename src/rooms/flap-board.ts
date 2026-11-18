//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Flap board: a tilted board of six lanes routes a ball, four flaps steering it from lane to lane; a gold cup stands
// in a ring beside the board's foot, beyond its rail.
//
// The player stands at the board's foot. The board rises away at 12 degrees, 1.8 m long, its foot 0.55 m up. Low walls
// topped with pegs part it into six lanes 14 cm apart, and each lane's floor dips 7 degrees to its middle from either
// side, so a ball runs down the middle of its lane and comes back to it after any knock. A steel ball waits at the head
// of one lane against a pin of the gate, a bar across the head; lifting the gate lets it run down (it slides without
// friction, heavily damped, and leaves the foot at 0.67 to 0.70 m/s). Four flaps stand on the walls' lines where a wall
// is broken, each a blade on a pin clicked between two or three settings: in the wall's line, letting a ball run
// straight on, or swung 32 degrees across the lane on one side, where it sends a ball in that lane over into the next.
// 16 cm past the foot a padded backstop hangs across the room, 0.17 to 0.62 m up: the ball strikes it about 0.3 m up,
// stops dead and drops to the floor at its foot, in line with the lane it left. So every route ends at one of six spots
// in a row along the backstop's foot, one under each lane. The gold cup stands in a ring on the floor beyond the outer
// rail on one side, under the backstop's edge, its middle 16 cm out from the last lane's spot. A deflector, a board
// like a flap's blade, stands in a slot cut slanting across a wall's line, where it sends a ball over as a flap does;
// it lifts out, and goes into the other slot, cut lower down the board on the cup's side (it goes only into a slot).
//
// The crux: the cup is a thing to move, not only the target. No setting of the flaps or the deflector sends the ball
// into it: every route ends at a lane's spot, and the cup stands outside the last lane, beyond the rail. But the cup
// lifts out of its ring, and set on the floor at the backstop's foot where the ball drops, it catches it: take the cup,
// put it there, lift the gate. Where that is must be worked out in each variant: the lane the ball waits in, the
// deflector and which flaps stand swung say which lane it leaves by, or one watched run (undone by the reset) shows it.
// The cup is 10 cm across inside against a ball of 7, and catches with its middle within about 5 cm of the spot, and
// never past 6.2 cm: fair to a player who has read the spot, and narrow enough that a cup set between two lanes' spots,
// 14 cm apart, catches neither. Any spot works with the flaps set to send the ball there.
//
// The trap: search the flap settings. They make a near-miss gradient: each flap can send the ball one lane over toward
// the cup, and set in a staircase they walk it lane by lane toward the rail, each step 14 cm nearer, but never past the
// last lane. In v0 the ball waits in the lane furthest from the cup and a flap on each of the first four walls takes
// it into the fifth lane: of the 36 settings, with the deflector where it starts (sending a ball that has reached the
// second lane back to the first), 30 leave the ball in its own lane, 3 take it two lanes over, 2 three and one four;
// the deflector moved to its lower slot takes that one route on into the last lane, its spot 16 cm from the cup's
// middle, as near as anything comes. In v1 and v2 no flap or slot stands on the wall beside the last lane, so the best
// route, every flap swung toward the cup and the deflector in its lower slot, stops a lane short, 30 cm from it. Past
// the last lane stands the outer rail, 8 cm tall against a ball 7 cm across, and the cup beyond it.
//
// The distractors, and why each fails:
// - The flaps: a machine of many settings, each lane visibly nearer the cup and none past the last lane, since the
//   walls and the rail hold the ball in the lanes all the way to the foot.
// - The deflector: a loose piece with an empty slot cut on the cup's side of the board, plainly made to bend a route
//   that way. It does, by one lane, and never past the last; in its first slot it sends balls away from the cup.
// - Flicking the ball (the false insight): a flap clicked as the ball passes, to bat it over toward the cup. The flaps
//   turn slowly on weak motors (32 degrees in about half a second), and the walls and the rail hold the ball wherever
//   it is batted: it only crosses a lane, or not.
//
// Variants: where the ball can come out, and where it does as the room stands. The machine itself (board, lanes,
// four flaps of two and three settings, deflector and two slots, gate, backstop, cup) is alike in all three, and so
// are the goal and the notes; what changes is where the machine stands in the room, so that its six drop spots lie on
// a row of floor of their own in each, which side the cup is on, the lane the ball waits in, and where the flaps and
// slots stand and how they start.
//   v0  the machine in the room's middle, the cup on the right, the ball in the leftmost lane, the flaps a staircase
//       down from it toward the cup, all straight on, and the deflector clear of the ball's lane: the ball drops under
//       its own lane.
//   v1  the machine 30 cm left and 22 cm nearer the player, the cup on the left, the ball in the second lane from the
//       right with the deflector standing across that lane near the head. The deflector sends it right into the last
//       lane, flap 2, swung, sends it back, and flap 4, swung, sends it on left: it drops under the third lane from the
//       right. No flap or slot stands on the leftmost wall, so the ball never reaches the leftmost lane.
//   v2  the machine 30 cm right and 20 cm further back, the cup on the right, the ball in the third lane from the
//       left with the deflector standing across that lane near the head: it sends the ball left into the second lane,
//       where nothing moves it, and it drops there. No flap or slot stands on the rightmost wall.
// Each is answered as v0 is: take the cup, set it on the floor at the backstop's foot under the lane the ball comes out
// of, lift the gate. The rows of drop spots lie 22 and 20 cm from v0's and 42 cm apart, and of every setting of the
// flaps and the deflector no drop comes within 20 cm of another variant's, against a catch of at most 6 cm, so no
// place for the cup catches the ball in two variants, and no setting of the flaps opens one variant's answer in
// another. v1 is not v0 mirrored: its ball, flaps, deflector and spot are its own. v0 alone has the ball drop under
// its own lane as the room stands (in the others the deflector stands in its way, so straightening the flaps does not
// do it either), and v0 alone has the best route of the trap reach the last lane, so neither "the cup under the ball's
// lane" nor "the trap's best route with the cup under the last lane" carries from one variant to another. A player
// tells them apart by looking: where the machine stands, the cup's side, the ball's lane, the deflector in its way and
// which flaps stand swung; or by one run.
//
// Why it is built so. Each lane's floor is a shallow V so the ball runs down its middle touching no wall: a ball
// rolling along a wall is knocked sideways by every corner it meets, and the walls here are broken for every flap and
// slot. The ball is damped hard, 3 rather than 1.2: at 1.2 a ball sent over into a new lane goes on swinging across it
// down to the foot and leaves it moving sideways, dropping up to 4 cm off its lane's line, too loose for a narrow cup;
// at 3 the swing dies within half a metre, and with every crossing at least 0.42 m up the board each drop lies within
// 2.4 cm of its lane's line, and within 0.6 cm of it toward any lane that also takes drops. (Throats at the lanes' feet
// make it worse: a mouth that gathers the ball in turns how far off it is into how fast it moves sideways.) A flap is
// pinned at the foot of its arm, on the ridge, with a short tail below: pinned at its middle, a blade long enough to
// span the lane it sends from would reach across the lane it sends into as well and shut it. The tail balances the arm
// a little and stops 9 mm short of a ball running down the next lane. Flaps and slots that act one after another on a
// lane stand at least 24 cm apart down the board, so a ball has settled into a lane before the next one meets it. The
// backstop stops the ball dead, so the place it is seen lying after a run is the place the cup catches it (on open
// floor a ball runs on), and it hangs high enough for the cup to stand under its edge. The cup's only seat is its ring;
// set down anywhere else it stands where it is put, so any place it really catches works. The deflector goes only into
// a slot, since set loose on the board's frictionless face it would slide off. The gate's pins are thin so the ball
// stays in view behind them. The player starts in the same place in every variant, and each machine stands whole in
// view from there.

import { defineRoom, part } from '../core/builder.ts';
import type { Sim } from '../core/sim.ts';
import type { Check, PartDef, SimView } from '../core/types.ts';
import { deg, quatConj, rotate, sub, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

/** A flap: on the wall between lanes `wall - 1` and `wall`, `row` metres up the board from its foot. */
interface Flap {
  wall: number;
  row: number;
  /** Its settings, each the way it sends a ball: -1 to the left, 0 straight on (the flap in the wall's line), 1 right. */
  sets: number[];
  /** The setting it starts at. */
  start: number;
}
/** A slot cut slanting across a wall's line, where the deflector stands: it sends a ball `dir` (-1 left, 1 right). */
interface Slot {
  wall: number;
  row: number;
  dir: 1 | -1;
}
interface Variant {
  /** The lane the ball waits in, 0 to 5 from the left. */
  lane: number;
  /** 1 with the cup beyond the right-hand rail, -1 beyond the left. */
  cup: 1 | -1;
  flaps: Flap[];
  /** The deflector's slots; it stands in the first. */
  slots: Slot[];
  /** Where the whole machine stands: the middle of the board's foot edge on the floor plan (x, z). */
  at: [number, number];
}
const VARIANTS: Variant[] = [
  {
    lane: 0, cup: 1,
    flaps: [
      { wall: 1, row: 1.42, sets: [0, 1], start: 0 },
      { wall: 2, row: 1.18, sets: [-1, 0, 1], start: 0 },
      { wall: 3, row: 0.94, sets: [0, 1], start: 0 },
      { wall: 4, row: 0.7, sets: [-1, 0, 1], start: 0 },
    ],
    slots: [{ wall: 1, row: 0.7, dir: -1 }, { wall: 5, row: 0.46, dir: 1 }],
    at: [0, 0.2],
  },
  {
    lane: 4, cup: -1,
    flaps: [
      { wall: 4, row: 1.14, sets: [-1, 0, 1], start: 0 },
      { wall: 5, row: 0.88, sets: [-1, 0], start: -1 },
      { wall: 3, row: 0.8, sets: [-1, 0], start: 0 },
      { wall: 4, row: 0.52, sets: [-1, 0, 1], start: -1 },
    ],
    slots: [{ wall: 5, row: 1.42, dir: 1 }, { wall: 2, row: 0.5, dir: -1 }],
    at: [-0.3, 0.42],
  },
  {
    lane: 2, cup: 1,
    flaps: [
      { wall: 1, row: 1.16, sets: [-1, 0, 1], start: 0 },
      { wall: 3, row: 1.16, sets: [0, 1], start: 0 },
      { wall: 2, row: 0.92, sets: [0, 1], start: 0 },
      { wall: 3, row: 0.66, sets: [-1, 0, 1], start: 0 },
    ],
    slots: [{ wall: 2, row: 1.42, dir: -1 }, { wall: 4, row: 0.42, dir: 1 }],
    at: [0.3, 0],
  },
];

const SLOPE = 12; // the board's slope, degrees
const LEN = 1.8; // the board's length down its slope
const FOOT_Y = 0.55; // the height of the board's face at its foot
const N_LANES = 6, PITCH = 0.14; // lanes, and their spacing
const VEE = 7; // each lane's floor dips this many degrees to its middle from either side
const RAIL = { t: 0.02, h: 0.06 }; // the walls between lanes, standing on the ridges
const EDGE = { t: 0.03, h: 0.08 }; // the outer rails
const R = 0.035; // the ball
const ARM = 0.22, TAIL = 0.035, ALPHA = 32; // a flap's arm above its pin and tail below, and how far it swings, degrees
const FLAP_T = 0.014, FLAP_H = 0.05;
const GAP = 0.012; // the wall stands back this far from a flap's ends
const GATE_S = LEN - 0.12; // the gate, this far up the board from the foot
const BACK = { d: 0.16, y0: 0.17, y1: 0.62, t: 0.04, half: 0.72 }; // the backstop: out from the foot, its edges, thickness
const CUP = { rin: 0.05, wall: 0.012, h: 0.12, base: 0.015 };
const CUP_R = CUP.rin + CUP.wall;

const WOOD = '#b98a5e', PALE = '#e3d3b0', PAD = '#6f8f6a', STEEL = '#4a5560', DARK = '#7a5a3c';

const a = deg(SLOPE);
/** The board's axes in the room: across (x), out of its face, and down its slope. */
const NRM: Vec3 = [0, trig.cos(a), trig.sin(a)];
const DOWN: Vec3 = [0, -trig.sin(a), trig.cos(a)];
/** A point on variant v's board: x across from its middle, n out of its face (the ridges' tops), s up the slope from the foot. */
const onBoard = (v: Variant) => (x: number, n: number, s: number): Vec3 =>
  [v.at[0] + x, FOOT_Y + n * NRM[1] - s * DOWN[1], v.at[1] + n * NRM[2] - s * DOWN[2]];
const laneX = (i: number) => (i - (N_LANES - 1) / 2) * PITCH;
const ridgeX = (j: number) => (j - N_LANES / 2) * PITCH;
const DIP = (PITCH / 2) * trig.tan(deg(VEE));

/** Where the ball drops when it leaves lane i: at the backstop's foot, in line with the lane. */
const dropAt = (v: Variant, i: number): Vec3 => [v.at[0] + laneX(i), 0, v.at[1] + BACK.d - R];

/**
 * The lane a ball leaves the board by, with the flaps at `sets` and the deflector in slot `slot`: a flap on wall j
 * set to 1 sends a ball in lane j - 1 on into lane j, set to -1 one in lane j into lane j - 1; the deflector likewise.
 */
function exitLane(v: Variant, sets = v.flaps.map((f) => f.start), slot = 0): number {
  const turns = [...v.flaps.map((f, k) => ({ wall: f.wall, row: f.row, dir: sets[k] })), { ...v.slots[slot] }].sort((p, q) => q.row - p.row);
  let lane = v.lane;
  for (const t of turns) {
    if (t.dir > 0 && lane === t.wall - 1) lane = t.wall;
    else if (t.dir < 0 && lane === t.wall) lane = t.wall - 1;
  }
  return lane;
}

export default defineRoom({
  id: 'flap-board',
  number: 195,
  title: 'Flap board',
  group: 'Rolling balls',
  abilities: [],
  goal: 'Get the ball into the gold cup.',
  notes: 'Lifting the gate lets the ball run down its lane. Each flap turns on its pin in steps: in its wall\'s line it lets a ball run straight on; swung across a lane, it sends a ball in that lane over into the next. The deflector lifts out and stands in either slot, where it does the same. The backstop is padded: the ball stops against it and drops to the floor.',
  palette: 'meadow',
  size: [5, 3, 5],
  spawn: { at: [0, 2.0], look: [0, 0.55, -0.4] },
  variants: VARIANTS,
  solution: (v) => [
    { take: 'cup' },
    { put: 'cup', at: dropAt(v, exitLane(v)) },
    { click: 'gate', times: 1 },
  ],
  build(r, v) {
    const B = onBoard(v);
    const X = v.at[0];
    const O = B(0, 0, 0);
    const tilt: Vec3 = [SLOPE, 0, 0];
    /** A box on the board, in its own frame: x across, y out of the face, z down the slope from the foot (so -s). */
    const bbox = (size: Vec3, x: number, n: number, s: number, o: { rot?: Vec3; color?: string | number; visualOnly?: boolean } = {}): PartDef =>
      part.box(size, { at: [x, n, -s], ...o });

    // The board: two strips to a lane, each dipping to the lane's middle, so a ball runs down the middle of its lane.
    // They are drawn without outlines, which would stand up through each other along every lane's middle.
    const strips: PartDef[] = [];
    const T = 0.03;
    const w = PITCH / 2 / trig.cos(deg(VEE));
    for (let i = 0; i < N_LANES; i++) {
      for (const side of [-1, 1]) {
        const ang = side * VEE; // left half (side -1) falls to the right: turned -VEE about the slope
        const xm = laneX(i) + side * PITCH / 4;
        const nrm: Vec3 = [-trig.sin(deg(ang)), trig.cos(deg(ang)), 0];
        const top: Vec3 = [xm, -DIP / 2, 0];
        const ext = 0.004; // run on under the other half at the lane's middle
        const c: Vec3 = [top[0] - nrm[0] * T / 2 - side * ext / 2 * trig.cos(deg(ang)), top[1] - nrm[1] * T / 2 - side * ext / 2 * trig.sin(deg(ang)), 0];
        strips.push(part.box([w + ext, T, LEN], { at: [c[0], c[1], -LEN / 2], rot: [0, 0, ang], unlined: true }));
      }
    }
    // The walls between lanes, broken where a flap stands, and the outer rails.
    const walls: PartDef[] = [];
    for (let j = 1; j < N_LANES; j++) {
      const cuts = [
        ...v.flaps.filter((f) => f.wall === j).map((f) => [f.row - TAIL - GAP, f.row + ARM + GAP]),
        ...v.slots.filter((t) => t.wall === j).map((t) => [t.row - GAP, t.row + ARM + GAP]),
      ].sort((p, q) => p[0] - q[0]);
      let from = 0;
      for (const [c0, c1] of [...cuts, [LEN, LEN]]) {
        if (c0 > from) {
          walls.push(bbox([RAIL.t, RAIL.h + 0.008, c0 - from], ridgeX(j), (RAIL.h - 0.008) / 2, (from + c0) / 2));
          // Pegs along its top, every 15 cm or so.
          const n = Math.max(1, Math.round((c0 - from) / 0.15));
          for (let k = 0; k < n; k++) {
            const s = from + ((k + 0.5) * (c0 - from)) / n;
            walls.push(part.cylinder(0.014, 0.022, { at: [ridgeX(j), RAIL.h + 0.011, -s], color: DARK, visualOnly: true }));
          }
        }
        from = c1;
      }
    }
    for (const side of [-1, 1]) walls.push(bbox([EDGE.t, EDGE.h + 0.01, LEN], side * (ridgeX(N_LANES) + EDGE.t / 2 - 0.004), (EDGE.h - 0.01) / 2, LEN / 2));
    const under: PartDef[] = [bbox([2 * ridgeX(N_LANES) + 2 * EDGE.t, 0.04, LEN], 0, -DIP - T - 0.02, LEN / 2, { color: DARK })];
    r.body({ name: 'board', at: O, rot: tilt, fixed: true, friction: 0, restitution: 0, color: PALE, parts: [...strips, ...under] });
    r.body({ name: 'walls', at: O, rot: tilt, fixed: true, friction: 0, restitution: 0, color: WOOD, parts: walls });

    // Legs: two trestles under the board.
    const legs: PartDef[] = [];
    for (const s of [0.3, LEN - 0.2]) {
      const p = B(0, -DIP - T - 0.04, s);
      for (const side of [-1, 1]) legs.push(part.box([0.05, p[1], 0.05], { at: [X + side * (ridgeX(N_LANES) - 0.02), p[1] / 2, p[2]] }));
      legs.push(part.box([2 * ridgeX(N_LANES), 0.04, 0.05], { at: [X, p[1] * 0.3, p[2]] }));
    }
    r.body({ name: 'legs', at: [0, 0, 0], fixed: true, color: WOOD, parts: legs });

    // The flaps: a blade on a pin on the ridge, its arm reaching up the board, a short tail below the pin.
    v.flaps.forEach((f, k) => {
      const pin = B(ridgeX(f.wall), 0, f.row);
      const flap = r.body({
        name: `flap ${k + 1}`, at: pin, rot: [SLOPE, f.start * ALPHA, 0], mass: 2, role: 'worked', friction: 0, restitution: 0,
        parts: [
          part.box([FLAP_T, FLAP_H, ARM], { at: [0, 0.003 + FLAP_H / 2, -ARM / 2] }),
          part.box([FLAP_T, FLAP_H, TAIL], { at: [0, 0.003 + FLAP_H / 2, TAIL / 2] }),
          part.cylinder(0.02, FLAP_H + 0.03, { at: [0, 0.003 + (FLAP_H + 0.03) / 2, 0] }),
        ],
      });
      // A ball sent right meets the arm swung into the lane on the left: turned +ALPHA about the face's normal.
      r.hinge(r.room, flap, {
        at: pin, axis: NRM, stops: f.sets.map((d) => (d - f.start) * deg(ALPHA)), start: f.sets.indexOf(f.start),
        stiffness: 3000, damping: 600, maxForce: 0.8,
        handle: { name: `flap ${k + 1}`, at: [0, 0.003 + FLAP_H + 0.03, 0], normal: [0, 1, 0] },
      });
    });

    // The deflector: a board like a flap's arm, standing in a slot cut slanting across a wall's line, its foot on the
    // ridge; it lifts out, and goes only into a slot.
    const slotPose = (t: Slot) => ({ at: B(ridgeX(t.wall), 0, t.row), rot: [SLOPE, t.dir * ALPHA, 0] as Vec3 });
    const first = slotPose(v.slots[0]);
    const deflector = r.body({
      name: 'deflector', at: first.at, rot: first.rot, mass: 1, carry: true, seatsOnly: true, friction: 0, restitution: 0, color: WOOD,
      parts: [
        part.box([FLAP_T, FLAP_H, ARM], { at: [0, 0.003 + FLAP_H / 2, -ARM / 2] }),
        part.box([0.03, 0.02, 0.05], { at: [0, FLAP_H + 0.013, -ARM / 2] }),
      ],
    });
    const grooves: PartDef[] = [];
    v.slots.forEach((t, k) => {
      const p = slotPose(t);
      r.seat({ name: `slot ${k + 1}`, at: p.at, rot: p.rot, radius: 0.1, accepts: [deflector], attach: 'weld', holding: k === 0 ? deflector : undefined });
      const ang = deg(t.dir * ALPHA);
      grooves.push(part.box([0.024, 0.004, ARM + 0.02], {
        at: [ridgeX(t.wall) - trig.sin(ang) * ARM / 2, 0.001, -t.row - trig.cos(ang) * ARM / 2], rot: [0, t.dir * ALPHA, 0],
        color: DARK, visualOnly: true, unlined: true,
      }));
    });
    r.body({ name: 'slots', at: O, rot: tilt, fixed: true, parts: grooves });

    // The gate: a bar high across the board's head with a thin pin down into each lane, lifted off its face; the
    // ball waits against its lane's pin, in plain view past it.
    const GN = 0.2; // the gate's bar, this far off the face
    const PIN_R = 0.006;
    const gp = B(0, GN, GATE_S);
    const pins: PartDef[] = [];
    for (let i = 0; i < N_LANES; i++) pins.push(part.cylinder(PIN_R, GN - 0.015 - 0.006, { at: [laneX(i), -(GN + 0.015 - 0.006) / 2, 0] }));
    const gate = r.body({
      name: 'gate', at: gp, rot: tilt, mass: 1, role: 'worked', friction: 0,
      parts: [part.box([2 * ridgeX(N_LANES) + 0.1, 0.03, 0.04]), ...pins],
    });
    r.slide(r.room, gate, {
      at: gp, axis: NRM, stops: [0, 0.09], stiffness: 3000, damping: 1500, maxForce: 30,
      handle: { name: 'gate', at: [0, 0.015, 0], normal: [0, 1, 0] },
    });

    // The ball, in its lane's groove against its pin; damped hard, so a ball sent over into a new lane soon stops
    // swinging across it and leaves the foot on the lane's line.
    const ball = r.ball({
      name: 'ball', at: B(laneX(v.lane), -DIP + R / trig.cos(deg(VEE)) + 0.001, GATE_S + PIN_R + R + 0.002), radius: R, mass: 0.3,
      friction: 0, restitution: 0, linearDamping: 3, angularDamping: 30, color: STEEL,
    });

    // The backstop: a padded board hung across in front of the foot, its lower edge clear of the cup's rim, so the cup
    // stands under it at the ball's drop.
    const bz = v.at[1] + BACK.d + BACK.t / 2;
    r.body({ name: 'backstop', at: [X, (BACK.y0 + BACK.y1) / 2, bz], fixed: true, friction: 0.6, restitution: 0, color: PAD, parts: [part.box([2 * BACK.half, BACK.y1 - BACK.y0, BACK.t])] });
    const frame: PartDef[] = [];
    for (const side of [-1, 1]) frame.push(part.box([0.05, BACK.y1 + 0.03, 0.05], { at: [X + side * (BACK.half + 0.025), (BACK.y1 + 0.03) / 2, bz] }));
    frame.push(part.box([2 * BACK.half + 0.1, 0.03, 0.05], { at: [X, BACK.y1 + 0.015, bz] }));
    r.body({ name: 'backstop frame', at: [0, 0, 0], fixed: true, color: WOOD, parts: frame });

    // The cup's ring on the floor beyond the outer rail, under the backstop's edge.
    const ringAt: Vec3 = [X + v.cup * (ridgeX(N_LANES) + 0.09), 0, v.at[1] + BACK.d - R];
    const ring = (at: Vec3, r0: number, r1: number, y0: number, y1: number, n: number): PartDef[] => {
      const out: PartDef[] = [];
      for (let k = 0; k < n; k++) {
        const pts: Vec3[] = [];
        for (const t of [k, k + 1]) {
          const ang = (2 * Math.PI * t) / n;
          for (const rr of [r0, r1]) for (const y of [y0, y1]) pts.push([at[0] + rr * trig.cos(ang), at[1] + y, at[2] + rr * trig.sin(ang)]);
        }
        out.push(part.hull(pts));
      }
      return out;
    };
    r.body({ name: 'cup stand', at: ringAt, fixed: true, color: WOOD, parts: ring([0, 0, 0], CUP_R + 0.006, CUP_R + 0.02, 0, 0.022, 16) });
    const cup = r.body({
      name: 'cup', at: [ringAt[0], 0.001, ringAt[2]], mass: 1.2, carry: true, color: 2, friction: 0.6, restitution: 0,
      parts: [part.cylinder(CUP_R, CUP.base, { at: [0, CUP.base / 2, 0] }), ...ring([0, 0, 0], CUP.rin, CUP_R, CUP.base, CUP.h, 16)],
    });
    r.seat({ name: 'cup ring', at: [ringAt[0], 0.001, ringAt[2]], radius: 0.08, holding: cup });

    // The cup counts only standing on the floor with the hand empty, and once it and the ball have lain still a second.
    // A carried body keeps the place it was taken from, so a cup taken back up would still catch the ball where it
    // stood. And without the second one cup moved at a set time would catch in two variants: set first where one
    // variant's ball lands soonest (3.5 s after the gate, held by 4.5 s), then moved where another's lands last (5.2
    // s). The second puts the first catch's end past the last landing. Still means neither moved faster than 6 mm/s
    // since the check last looked; it goes first, so it looks at every step until the room is solved.
    const handEmpty: Check = (s) => s.held() === null;
    const still = new WeakMap<SimView, { t: number; cup: Vec3 | null; ball: Vec3; since: number }>();
    const settled: Check = (sv) => {
      const t = (sv as Sim).time;
      const c = sv.held() === cup.id ? null : sv.position(cup.id), b = sv.position(ball.id);
      const was = still.get(sv);
      const far = Math.max(t - (was?.t ?? t), 1 / 60) * 0.006;
      const moved = !was || !c || !was.cup || trig.hypot(...sub(c, was.cup)) > far || trig.hypot(...sub(b, was.ball)) > far;
      const since = moved ? t : was.since;
      still.set(sv, { t, cup: c, ball: b, since });
      return t - since >= 1;
    };
    r.goal(settled, handEmpty, (sv: SimView) => {
      const q = sv.rotation(cup.id);
      if (rotate(q, [0, 1, 0])[1] < trig.cos(deg(20)) || sv.position(cup.id)[1] > 0.01) return false;
      const local = rotate(quatConj(q), sub(sv.position(ball.id), sv.position(cup.id)));
      return trig.hypot(local[0], local[2]) < CUP.rin && local[1] > CUP.base && local[1] < CUP.h + 0.01;
    });
  },
});
