//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crane on rails: a little slewing crane on a rail carriage has to carry a crate to the stand at the far end of its
// track, and a lock pin holds the carriage at home.
//
// The carriage runs 2.4 m along its track, home to the far end, at a click. On its tower the jib slews a third of a
// turn at a click, either way and round again without end, so the fork at its tip faces one of three places: the
// stands, to the right of the track; the lock pin, a third of a turn round, ahead on the left; and bare floor, behind
// on the left. The fork rides 26 cm up and down at the jib's tip: a crosshead, an arm down either side of the load and
// a lip along each arm's foot. The lips run along the swing, arcs round the slewing axis 12 cm apart, so as the jib
// turns they slide in under anything standing between them with an edge over them, and the lift raises it from below.
// The crate (8 kg) sits on a board on a stand whose top is a fin narrow enough to pass between the lips, and the fork
// starts down, its lips 3 cm under the board. The outline is on the matching stand at the far end. Nothing in the room
// can be carried.
//
// A sill beam reaches out from the carriage's deck to a lug a third of a turn round from the stands, at just the
// fork's reach from the slewing axis. Through the lug a lock pin, a steel shank 5 cm thick with a red disc head 20 cm
// across, stands in a collar on the floor. It has no handle.
//
// The fork is under the crate, so the obvious way is to lift it and run the carriage on. The lug meets the pin after
// 1.5 cm and the carriage stops dead, gives up and goes back to its stop: the pin stands in its collar, and nothing in
// the room can pull it up but the fork. Every stop of the jib and the fork, with or without the crate, leaves the
// carriage where it is.
//
// The crux: the pin belongs to the crane, and the crane has to lift it out itself. Its head stands 4 cm over the lips
// at the fork's own reach, so the jib swung round to it with the fork down runs the lips in under the head, and the
// lift raises the pin 22 cm, its foot 4 cm clear above the lug. Then it has to be put down out of the way. Let down
// where it came from, it drops back into its collar; swung on round to the stands, its shank runs into the stand and
// the crate; swung to the bare floor and let down, it stands there on its foot, 4 cm clear of the lips, which slide
// out from under its head as the jib swings on round to the stands. Then the crate goes as planned: lift, run the
// carriage, let down. Eight clicks.
//
// Variants. That is v0. In all three the track, the carriage with its sill, lug and funnel, the pin in its collar,
// the jib, the fork and the two stands are the same, and the jib is built facing the stands and turns the same way
// at a left click, anticlockwise seen from above. What changes is which side of the track the stands are on, where
// round the slewing axis the jib stops, and which of its stops the pin stands at: so which way and how far the crane
// has to go for its own pin, and where it can put it down.
// - v1: the room is laid out as v0's mirror image, the track on the right of the room and the stands on the left of it,
//   the pin ahead of the carriage on the right; but the jib still turns the same way at a left click, so what it
//   reaches with left clicks in v0 it reaches with right clicks here, and it has one stop more. It stops four times
//   round from the stands: a third of a turn on, bare floor behind on the right (v0's, mirrored); half a turn on, bare
//   floor straight across the track from the stands; two thirds on, the pin. So the pin is one right click from the
//   stands, and a left click from it runs it into them. Right click to the pin, lift, right click on to the bare floor
//   straight across, let down, two left clicks back past its empty collar to the stands, then the crate: nine clicks.
//   Two right clicks from the pin, to the bare floor behind, and one more to the stands do as well; v0's clicks mirrored,
//   a right click each time, leave the pin straight across and the jib behind on the right, not at the stands.
// - v2: the stands are on the right as in v0, and the pin stands straight out on the left, half a turn round, its sill
//   out of the deck's side. The jib stops five times: a sixth of a turn on, bare floor ahead on the right, between the
//   track and the stands; half a turn, the pin; two thirds and five sixths, bare floor behind on the left and behind on
//   the right. Two left clicks to the pin, lift, a right click back to the bare floor ahead on the right, let down, a
//   right click to the stands, then the crate: nine clicks. Any of its three bare places takes the pin.
// The trick and the trap are the same in all three: the pin stands in the same lug and collar at the fork's reach, its
// head 4 cm over the lips, and nothing but the fork can lift it; the crate lifted and the carriage run, the lug meets it
// and the carriage stops dead; every stop of the jib and the fork leaves the carriage where it is until the pin has
// risen; let down where it came from, it drops back in; carried to the stands, its shank runs into the stand and the
// crate. Every bare place stands clear of the carriage as it runs: none is in the sweep of the deck, the sill or the
// lug, which is why there is no stop ahead on the left in v2 (the sill would run into a pin set down there and knock it
// aside) and no stop on the track itself in either (the deck shoves a pin set down there along the rails, and the
// carriage arrives or jams by chance). No variant's answer opens another: each one reaches its pin by a different way
// round, so on another it brings the fork over that one's pin with the fork up and lets it down on the head, where it
// rests and holds the jib (v0's on v2, v1's on v0, v2's on v0), or lifts the crate and runs the carriage into the lug
// still locked (v1's on v2, v2's on v1); v0's on v1 comes round to v1's pin at its third turn of the jib, lifts it and
// runs the carriage off with it, leaving the crate at home. More generally, no way of going round to one variant's pin,
// carrying it to a bare place and going on to the stands opens another unless it first winds the jib seven stops or more
// round. A player tells them apart by looking, at which side of the track the crate is on and where the pin's red head
// stands and its sill points: ahead of the carriage on the left in v0, ahead on the right in v1, straight out on the left
// in v2; or by trying, cheaply and undoably: clicking the jib round shows three stops a third of a turn apart in v0, four
// in v1 and five in v2.
//
// Why it is built so. The lips pass 3 cm under the crate's board and 4 cm under the pin's head: at 1.5 cm a jib swung
// five stops at once dragged the crate off its stand as the lips swept under it. The crate and the pin ride on the
// lips by friction alone, so the jib slews gently: its motor is held to 25 N m and the jib is damped, so it swings at
// most 1.4 rad/s, and a load stays aboard even five stops at once (at 2.6 rad/s the pin slid off the lips). The
// carriage's motor is held to 150 N, which the pin holds without lifting and which does not swing the jib as the
// carriage sets off (at 250 N it swung it 9 degrees); it arrives smoothly, and a crate on the lips does not slip. Only
// the fin of each stand rises into the lips' sweep, and the arms stand outside the crate and the pin's head, so a
// swing at the bottom touches nothing. A lifted pin wanders up to 3.5 cm on the lips, and let down over a plain hole
// it toppled onto the lug and rode away on the sill, so the lug has a funnel that leads its foot back in. The fork
// lifts from below, so no grip by friction is needed and the room runs at the engine's default settings.
// The variants keep all of that. A lifted pin sits about 6 mm in toward the slewing axis on the lips, and let down it
// lands on its collar's rim about one time in fifteen in every variant; with the pin ahead of the axis, as in v0 and
// v1, or straight out to the side, as in v2, the lug's push then tips it in or holds it (the carriage all but never
// gets away), but with the pin behind the axis it rides away on the lug now and then. That is why v1 puts its stands on
// the left: its pin has to be a right click from them, so that none of v0's answers opens it, and only with the stands
// on the left is that stop ahead of the axis. The rest of the room is
// mirrored with them so that the crate does not hide the pin from where the player starts.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const CX = -0.3; // the slewing axis, with the stands on the right of the track; with them on the left, the room's mirror
const ZH = 1.1; // its z with the carriage at home
const TRAVEL = 2.4; // home to the far end, toward -z
const ZF = ZH - TRAVEL;
const R = 1.0; // the fork's middle, out from the slewing axis
const TURN = 2 * Math.PI;
// A point r out from the slewing axis at angle a round from +x, the way the jib's left click turns it (toward the far
// end first): from the slewing axis, on the carriage and the jib, whose origins stand on it.
const rel = (a: number, r: number, y: number): Vec3 => [r * trig.cos(a), y, -r * trig.sin(a)];

// Each version: which side of the track the stands are on (1: the right, +x; -1: the left), the jib's stops and the
// stop the lock pin stands at, in sixths of a turn round from the stands the way the jib's left click turns it, and the
// jib's clicks in its answer: round to the pin, on to a bare place, and from there round to the stands.
interface Variant { side: 1 | -1; stops: readonly number[]; pin: number; jib: readonly [number, number, number] }
const VARIANTS: readonly Variant[] = [
  { side: 1, stops: [0, 2, 4], pin: 2, jib: [1, 1, 1] },
  { side: -1, stops: [0, 2, 3, 4], pin: 4, jib: [-1, -1, 2] },
  { side: 1, stops: [0, 1, 3, 4, 5], pin: 3, jib: [2, -1, -1] },
];

// The fork: two lips running along the swing, either side of the fork's middle line, on two arms hung from a
// crosshead.
const LIP_TOP = 0.3; // the lips' top, fork down
const LIP_T = 0.03;
const LIFT = 0.26;
const GAP = 0.06; // each lip's inner edge, out from the middle line
const ARM_IN = 0.195; // each arm's inner face
const ARM_T = 0.03;
const LIP_HALF = 0.17; // each lip's half length along the swing, at the middle line
const SEGS = 6;

// The crate on its board, on a stand whose top is a fin narrow enough to pass between the lips.
const BOARD_Y = LIP_TOP + 0.03; // the board's underside on a stand: 3 cm over the lips
const BOARD_T = 0.03, BOARD = 0.34, CRATE = 0.3;
const CRATE_Y = BOARD_Y + BOARD_T + CRATE / 2;
const FIN_W = 0.08, FIN_L = 0.24, FIN_Y = LIP_TOP - LIP_T - 0.02;
const CH_Y = CRATE_Y + CRATE / 2 + 0.085; // the crosshead's middle, fork down

// The lock pin, its collar in the floor and the lug on the carriage it passes through.
const PIN_R = 0.025, HEAD_R = 0.1, HEAD_T = 0.025;
const PIN_L = LIP_TOP + 0.04; // foot to the head's underside: the head stands 4 cm over the lips
const COLLAR_H = 0.08, LUG_Y = 0.1, LUG_H = 0.04;
const FUNNEL_H = 0.04, MOUTH = 0.08, LUG_OUT = 0.095; // a funnel on the lug leads the pin's foot into the hole
const HOLE = 0.06;

const DECK_Y = 0.12, DECK_H = 0.1, DECK = 0.8;
const TOWER_TOP = 1.17;
const JIB_Y = 1.62;

const YELLOW = '#e8c552', STEEL = '#6b7277', DARK = '#4a4f53', RED = '#d2484f', WOOD = '#c08d58', WOOD_DARK = '#8a6038', CONCRETE = '#b9b4aa';

/** A square ring of four boxes round a square hole, its middle at `at`. */
const ring = (at: Vec3, hole: number, wall: number, h: number, color?: string): PartDef[] => [
  ...[-1, 1].map((s) => part.box([wall, h, hole + 2 * wall], { at: [at[0] + s * (hole + wall) / 2, at[1], at[2]], color })),
  ...[-1, 1].map((s) => part.box([hole, h, wall], { at: [at[0], at[1], at[2] + s * (hole + wall) / 2], color })),
];

/** A square funnel standing on `at`, from the hole at its foot out to MOUTH at its top, LUG_OUT square outside. */
const funnel = (at: Vec3): PartDef[] => [0, 90, 180, 270].map((a) => {
  const c = trig.cos((a * Math.PI) / 180), s = trig.sin((a * Math.PI) / 180);
  const pts: Vec3[] = [[HOLE / 2, 0], [LUG_OUT, 0], [LUG_OUT, FUNNEL_H], [MOUTH, FUNNEL_H]].flatMap(([u, y]) =>
    [-LUG_OUT, LUG_OUT].map((w): Vec3 => [at[0] + u * c - w * s, at[1] + y, at[2] - u * s - w * c]));
  return part.hull(pts);
});

export default defineRoom({
  id: 'crane-on-rails',
  number: 178,
  title: 'Crane on rails',
  group: 'Cranes and grippers',
  abilities: ['out-of-the-box'],
  goal: 'Set the crate in its outline on the stand at the far end of the track.',
  notes: 'The carriage runs along its track, the jib slews round from stop to stop at a click, either way and round again, and the fork rides up and down at the jib\'s tip. The fork lifts from below: as the jib swings, its two lips slide in under the edge of whatever stands between them.',
  palette: 'harbour',
  size: [6, 3, 7.4],
  spawn: { at: [-2.0, 3.0], look: [CX + 0.1, 0.5, ZH - 0.5] },
  variants: VARIANTS,
  solution: ({ jib: [toPin, toFloor, toStands] }: Variant) => [
    { click: 'jib', times: toPin },
    { click: 'fork', times: 1 },
    { click: 'jib', times: toFloor },
    { click: 'fork', times: -1 },
    { click: 'jib', times: toStands },
    { click: 'fork', times: 1 },
    { click: 'carriage', times: 1 },
    { click: 'fork', times: -1 },
  ],
  build(r, { side, stops, pin }: Variant) {
    // The jib's stops round from the stands, and where the stands and the pin stand round from +x.
    const angle = (sixths: number) => (sixths * TURN) / 6;
    const facing = side > 0 ? 0 : Math.PI, facingDeg = side > 0 ? 0 : 180;
    const turned = side > 0 ? {} : { rot: [0, 180, 0] as Vec3 }; // the jib and the fork are built facing the stands
    const pinA = facing + angle(pin);
    const cx = side > 0 ? CX : -CX;
    // The same as rel, in the room.
    const out = (a: number, r: number, y: number, z0 = ZH): Vec3 => [cx + r * trig.cos(a), y, z0 - r * trig.sin(a)];
    // The track: two rails on sleepers, with a buffer at each end.
    const z0 = ZF - 0.7, z1 = ZH + 0.7;
    r.body({
      at: [cx, 0, (z0 + z1) / 2], fixed: true,
      parts: [
        ...[-0.3, 0.3].map((x) => part.box([0.05, 0.03, z1 - z0], { at: [x, 0.015, 0], color: STEEL, visualOnly: true })),
        ...Array.from({ length: 12 }, (_, i) => part.box([0.8, 0.012, 0.1], { at: [0, 0.006, -(z1 - z0) / 2 + 0.15 + i * ((z1 - z0 - 0.3) / 11)], color: WOOD_DARK, visualOnly: true })),
        ...[-0.3, 0.3].flatMap((x) => [z0 + 0.04, z1 - 0.04].map((z) => part.box([0.1, 0.1, 0.08], { at: [x, 0.05, z - (z0 + z1) / 2], color: DARK, visualOnly: true }))),
      ],
    });

    // The carriage: a deck on four wheels, a tower up from it, and a sill beam out to a lug that the lock pin
    // passes through.
    const sillIn = 0.32, sillOut = R - HOLE / 2 - 0.04;
    const carriage = r.body({
      name: 'carriage', at: [cx, 0, ZH], role: 'worked', color: YELLOW, mass: 40,
      parts: [
        part.box([DECK, DECK_H, DECK], { at: [0, DECK_Y + DECK_H / 2, 0] }),
        part.box([0.18, TOWER_TOP - DECK_Y - DECK_H, 0.18], { at: [0, (TOWER_TOP + DECK_Y + DECK_H) / 2, 0] }),
        ...[-0.3, 0.3].flatMap((x) => [-0.28, 0.28].map((z) => part.cylinder(0.07, 0.05, { at: [x, 0.1, z], rot: [0, 0, 90], color: DARK, visualOnly: true }))),
        part.box([sillOut - sillIn, LUG_H, 0.08], { at: rel(pinA, (sillIn + sillOut) / 2, LUG_Y + LUG_H / 2), rot: [0, facingDeg + 60 * pin, 0] }),
        ...ring(rel(pinA, R, LUG_Y + LUG_H / 2), HOLE, LUG_OUT - HOLE / 2, LUG_H),
        ...funnel(rel(pinA, R, LUG_Y + LUG_H)),
      ],
    });
    r.slide(r.room, carriage, {
      at: [cx, 0.5, ZH], axis: [0, 0, 1], stops: [0, -TRAVEL], start: 0,
      stiffness: 5000, damping: 3000, maxForce: 150,
      handle: { name: 'carriage', at: [-0.2, DECK_Y + DECK_H / 2, DECK / 2], normal: [0, 0, 1] },
    });

    // The jib: slewing ring, cab, jib and counter-jib with its counterweight, one body slewing on the tower.
    const jib = r.body({
      name: 'jib', at: [cx, 0, ZH], ...turned, role: 'worked', color: YELLOW, mass: 15, angularDamping: 8,
      parts: [
        part.cylinder(0.22, 0.06, { at: [0, TOWER_TOP + 0.03, 0], color: DARK }),
        part.box([0.4, 0.36, 0.32], { at: [-0.06, TOWER_TOP + 0.06 + 0.18, 0] }),
        part.box([R + 0.3, 0.1, 0.1], { at: [(R + 0.3) / 2 - 0.15, JIB_Y, 0] }),
        part.box([0.6, 0.08, 0.1], { at: [-0.45, JIB_Y, 0] }),
        part.box([0.24, 0.3, 0.28], { at: [-0.62, JIB_Y - 0.12, 0], color: CONCRETE }),
        part.box([0.12, 0.2, 0.12], { at: [R, JIB_Y - 0.05, 0], color: DARK, visualOnly: true }),
        part.box([0.005, 0.14, 0.2], { at: [0.141, TOWER_TOP + 0.3, 0], color: '#7fb3cf', visualOnly: true }),
      ],
    });
    r.hinge(carriage, jib, {
      at: [cx, TOWER_TOP, ZH], axis: [0, 1, 0], stops: stops.map(angle), wrap: true,
      stiffness: 6000, damping: 2000, maxForce: 25,
      handle: { name: 'jib', at: [-0.06, TOWER_TOP + 0.24, 0.16 * side], normal: [0, 0, side], look: 'crank' },
    });

    // The fork, built at the stands' stop: crosshead, two arms and two lips, each lip an arc about the slewing axis
    // in short straight pieces, so it runs in under a load along its own line.
    const lip = (r0: number, r1: number): PartDef[] => {
      const phi = LIP_HALF / R, mid = (r0 + r1) / 2;
      return Array.from({ length: SEGS }, (_, i) => {
        const a = -phi + ((i + 0.5) * 2 * phi) / SEGS;
        return part.box([r1 - r0, LIP_T, 2 * r1 * trig.tan(phi / SEGS) + 0.004], {
          at: [-R + mid * trig.cos(a), LIP_TOP - LIP_T / 2 - CH_Y, -mid * trig.sin(a)], rot: [0, (a * 180) / Math.PI, 0],
        });
      });
    };
    const armH = CH_Y - (LIP_TOP - LIP_T);
    const ramL = JIB_Y + 0.15 - CH_Y;
    const fork = r.body({
      name: 'fork', at: out(facing, R, CH_Y), ...turned, role: 'worked', color: STEEL, mass: 3, friction: 0.8,
      parts: [
        part.box([2 * (ARM_IN + ARM_T), 0.05, 0.08]),
        ...[-1, 1].map((s) => part.box([ARM_T, armH, 0.06], { at: [s * (ARM_IN + ARM_T / 2), -armH / 2, 0] })),
        ...lip(R - ARM_IN - ARM_T, R - GAP),
        ...lip(R + GAP, R + ARM_IN + ARM_T),
        part.cylinder(0.025, ramL, { at: [0, ramL / 2, 0], visualOnly: true }),
      ],
    });
    r.slide(jib, fork, {
      at: out(facing, R, CH_Y), axis: [0, 1, 0], stops: [0, LIFT], start: 0,
      stiffness: 20000, damping: 6000, maxForce: 250,
      handle: { name: 'fork', at: [ARM_IN + ARM_T - 0.08, 0, 0.04 * side], normal: [0, 0, side] },
    });

    // The crate on its board.
    const crate = r.body({
      name: 'crate', at: out(facing, R, CRATE_Y), role: 'cargo', color: WOOD, mass: 8, friction: 0.8,
      parts: [
        part.box([CRATE, CRATE, CRATE]),
        part.box([BOARD, BOARD_T, BOARD], { at: [0, -CRATE / 2 - BOARD_T / 2, 0], color: WOOD_DARK }),
        ...[-0.08, 0.08].map((y) => part.box([CRATE + 0.01, 0.035, CRATE + 0.01], { at: [0, y, 0], color: WOOD_DARK, visualOnly: true })),
      ],
    });

    // The two stands: home, and at the far end of the track.
    const stand = (z0: number) => r.body({
      at: out(facing, R, 0, z0), fixed: true, color: CONCRETE,
      parts: [
        part.box([0.36, 0.03, 0.36], { at: [0, 0.015, 0] }),
        part.box([0.12, FIN_Y - 0.03, 0.12], { at: [0, (FIN_Y + 0.03) / 2, 0] }),
        part.box([FIN_W, BOARD_Y - FIN_Y, FIN_L], { at: [0, (BOARD_Y + FIN_Y) / 2, 0] }),
      ],
    });
    stand(ZH);
    stand(ZF);

    // The lock pin, standing in its collar in the floor, through the lug.
    const pinAt = out(pinA, R, 0.001);
    r.body({
      name: 'pin', at: pinAt, role: 'cargo', color: STEEL, mass: 2.5, friction: 0.5,
      parts: [
        part.cylinder(PIN_R, PIN_L, { at: [0, PIN_L / 2, 0] }),
        part.cylinder(HEAD_R, HEAD_T, { at: [0, PIN_L + HEAD_T / 2, 0], color: RED }),
      ],
    });
    r.body({ at: out(pinA, R, 0), fixed: true, color: DARK, friction: 0.3, parts: ring([0, COLLAR_H / 2, 0], HOLE, 0.05, COLLAR_H) });

    r.goal(r.outline(crate, { at: out(facing, R, CRATE_Y, ZF) }));
  },
});
