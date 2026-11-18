//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Dry channel bridge: raise a heavy bridge leaf with a weak crank by counterweighting it with two iron blocks.
//
// The leaf lies across a dry channel from a pier to a far landing and turns on a hinge at the pier's edge. Its
// crank steps it up ten degrees a click to eighty, but gives only a twelfth of what the bare leaf needs. Behind
// the hinge an iron tail runs back along the deck's line into a pit in the pier: two rails, and a spine on the line
// between them. Each rail carries three sockets for the two blocks, 12, 30 and 48 cm behind the hinge, each a plate
// between the rail and the spine that holds its block on a seat raised 15 cm over the rails, level with them, or in
// a stirrup hung 15 or 30 cm below them. How high each socket holds its block is what changes between the variants;
// where the sockets stand, the deck and its moment about the hinge are the same in all three. A block goes only into
// a socket or back to its place on the bench, never down loose.
//
// A counterweight balances a turning leaf at every angle only if the two together have their centre of mass on
// the hinge: the blocks' centre must be on the line from the leaf's centre through the hinge, and far enough back
// to match the leaf's moment, which two blocks match 30 cm behind it. Weight below the line balances the lying leaf
// but swings in under the hinge as the leaf rises and its pull fades; too much weight back floats the leaf up by
// itself but, off the line, balances it at one angle only; too little, and the leaf will not stir. Of the fifteen
// ways to set the two blocks in the six sockets, one in each variant puts their centre on the line 30 cm back, and
// only with it does the weak crank take the leaf all the way up:
//   v0  Both middle sockets level, both outer ones deep stirrups, the near inner level and the far inner a shallow
//       stirrup. Both middle sockets. A level block by the hinge and one in a deep stirrup at the end balance the
//       lying leaf and stall it at 10 degrees; a middle block and an outer one float it up and stall at 40; the level
//       inner block and a middle one are on the line but too near, and the leaf will not stir.
//   v1  A seat raised by the hinge on the far rail; the near rail's middle and outer sockets shallow stirrups, the
//       rest deep. The raised seat and the near outer stirrup, 15 cm above the line 12 cm back and 15 cm below it
//       48 cm back. The raised seat with the near middle stirrup is on the line but too near; both outer sockets
//       float the leaf up and stall at 44.
//   v2  A seat raised by the hinge on the near rail; the near middle and the far inner and outer sockets shallow
//       stirrups, the rest deep. The raised seat and the far outer stirrup. The raised seat with the near middle or
//       the far inner stirrup is on the line but too near; both outer sockets float the leaf up and stall at 44.
// The sockets stand at the same places in every variant, so another variant's answer played here puts its blocks in
// two sockets that are wrong here: v0's middle pair is a shallow and a deep stirrup in v1 and v2 (the leaf stalls at
// 7 degrees); v1's far inner and near outer sockets are a shallow and a deep stirrup in v0 and v2 (7); v2's near
// inner and far outer are a level socket and a deep stirrup in v0 (10) and two deep stirrups in v1 (5). No two
// variants' answers share a socket. A player tells the variants apart by looking at how high each socket sits against
// the rails, which are the deck's line, and how far back; or by trying, cheaply: blocks set and cranked show at once
// whether the leaf will not stir (too little weight back), floats up by itself (too much), or stalls part way up
// (off the line).
//
// Physics. The leaf, tail, spine and the sockets' plates and straps are one body; the engine spreads its mass by
// volume, so its mass is worked out from the parts to put its moment 12 kg m in front of the hinge (19.5, 19.8 and
// 19.7 kg): the answer's two blocks, 20 kg each, put 12 kg m behind it. The stirrups' own weight below the line would
// leave a pull at height, so every socket and the plate under it sits one lift (9, 12 and 11 mm) above its place,
// which any two blocks cancel; it is the same in every socket, so a block sits alike in all six. A block set in a
// socket is welded there. The leaf is hinged to the pier, so the tail never rubs on it; the pit is long and the pier
// high enough that a block swinging with the tail clears the abutment and the floor. Gravity's pull on the leaf
// (+ raises it), N·m, against the crank's 10, and how high the crank driven to the top takes it:
//                                  0°    20°    45°    60°    80°
//   v0  both middle                 0      0      0      0      0   to the top
//       inner level, outer deep    +0    -20    -42    -51    -58   stalls at 10°
//       a middle and an outer     +35    +13    -17    -33    -52   floats to 24°, stalls at 40°
//       both outer                +71    +26    -33    -67   -104   floats to 30°, stalls at 35°
//       inner level and a middle  -35    -33    -25    -18     -6   does not stir
//   v1  far inner, near outer       0      0      0      0      0   to the top
//       both outer                +71    +36    -12    -41    -75   floats to 40°, stalls at 44°
//       near middle and outer     +35    +13    -17    -33    -52   floats to 23°, stalls at 40°
//       far inner and outer        +0    -10    -21    -25    -29   stalls at 20°
//       far inner, near middle    -35    -33    -25    -18     -6   does not stir
//       far inner alone           -94    -79    -47    -24    +10   does not stir
//   v2  near inner, far outer       0      0      0      0      0   to the top
//       both outer                +71    +36    -12    -41    -75   floats to 40°, stalls at 44°
//       near middle, far outer    +35    +13    -17    -33    -52   floats to 23°, stalls at 40°
//       near inner and outer       +0    -10    -21    -25    -29   stalls at 20°
//       near inner and middle     -35    -33    -25    -18     -6   does not stir
//       near inner alone          -94    -79    -47    -23    +11   does not stir
// The ways not shown stall at 28 degrees or lower, or do not stir. No wrong way could be cranked on to the top from as
// high as any wrong way gets it (v0: from 74 degrees, the level inner block and a middle one; v1 and v2: from 68, the
// raised seat alone), so changing the blocks with the leaf part way up finds no way round. The leaf is heavily damped,
// so it moves like a heavy bridge, under two seconds a stop, and a float carries it at most a few degrees past where
// the crank alone would stall it.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

const Z = -1.2; // the bridge's centre line runs along x at this depth
const PX = -0.45; // the hinge, at the pier's edge
const H = 0.9; // the hinge pin's height: the deck's centre line
const DECK: Vec3 = [1.6, 0.06, 0.6];
const TAIL = 0.6; // the tail runs this far back behind the hinge
const LINE = 0.3; // how far behind the hinge the two blocks' centre must be: half the tail
const B = 0.14; // an iron block's side
const BLOCK_MASS = 20;
const MOTOR = 10; // N·m: a twelfth of what the bare leaf needs
const STEP = 10; // degrees a click
const UP = 80; // the top stop, and the outline
const RAIL_Z = 0.21; // the tail's two rails, either side of the line
const LANE_Z = 0.1; // each rail's sockets, between it and the spine on the line
const GAP = 0.004; // between a block and its cradle
const SEAT_RADIUS = 0.08; // a block set down this near a free socket goes into it

// Each rail carries three sockets, at these distances behind the hinge, the same in every variant.
const STATIONS = [0.12, 0.3, 0.48] as const;
const STATION_NAMES = ['inner', 'middle', 'outer'] as const;
// How high a socket holds its block's centre: on a seat raised over the rails, level with them, or in a stirrup hung
// a little or far below them.
const RAISED = 0.15;
const LEVEL = 0;
const SHALLOW = -0.15;
const DEEP = -0.3;

const rad = (d: number) => (d * Math.PI) / 180;
const IRON = '#7b8088';
const DARK_IRON = '#4d5157';
const SOCKET = '#8a4b3a'; // the sockets' rims, painted
const TIMBER = '#b98a5a';
const STONE = '#cfc3ab';

/** How high each of a rail's three sockets holds its block, from the hinge back. */
type Heights = readonly [number, number, number];
interface Variant {
  /** The rail on the near side, toward the bench. */
  near: Heights;
  /** The rail on the far side, by the stone wall. */
  far: Heights;
}
const VARIANTS: Variant[] = [
  // The pair level halfway, the deep stirrups at the end. Both middle sockets.
  { near: [LEVEL, LEVEL, DEEP], far: [SHALLOW, LEVEL, DEEP] },
  // A seat raised by the hinge on the far rail, and a shallow stirrup at the end of the near one.
  { near: [DEEP, SHALLOW, SHALLOW], far: [RAISED, DEEP, DEEP] },
  // A seat raised by the hinge on the near rail, and a shallow stirrup at the end of the far one.
  { near: [RAISED, SHALLOW, DEEP], far: [SHALLOW, DEEP, SHALLOW] },
];

interface Socket {
  name: string;
  /** Behind the hinge. */
  back: number;
  /** How high above the deck's line the socket holds its block (its seat and plate sit a lift higher, see layout). */
  up: number;
  /** +1 on the near rail, -1 on the far. */
  side: number;
}

const socketsOf = (variant: Variant): Socket[] => (['near', 'far'] as const).flatMap((rail) =>
  STATIONS.map((back, station) => ({
    name: `${rail} ${STATION_NAMES[station]} socket`, back, up: variant[rail][station], side: rail === 'near' ? 1 : -1,
  })));

/** The one pair of sockets whose blocks have their centre on the line, LINE behind the hinge. */
function answerOf(sockets: Socket[]): [Socket, Socket] {
  const found: [Socket, Socket][] = [];
  sockets.forEach((first, index) => sockets.slice(index + 1).forEach((second) => {
    if (Math.abs(first.back + second.back - 2 * LINE) < 1e-9 && Math.abs(first.up + second.up) < 1e-9) found.push([first, second]);
  }));
  if (found.length !== 1) throw new Error(`balance-the-leaf: ${found.length} pairs of sockets balance the leaf, not one`);
  return found[0];
}

/** The plate a block in a socket whose seat is at `seatUp` rests on, just below the block. */
const plateY = (seatUp: number) => seatUp - B / 2 - GAP - 0.01;

/**
 * What carries a socket, in the leaf's frame: a plate under the block from the spine to its rail, hung from both on
 * two straps, or standing on them on two posts for a raised seat.
 */
function holder({ socket, lift }: { socket: Socket; lift: number }): PartDef[] {
  const plate = plateY(socket.up + lift);
  const along = -socket.back, width = RAIL_Z + 0.025;
  return [
    ...[0, socket.side * RAIL_Z].map((across) => part.box([0.03, Math.abs(plate) + 0.01, 0.03], { at: [along, plate / 2, across], color: IRON })),
    part.box([B + 0.04, 0.02, width], { at: [along, plate, (socket.side * width) / 2], color: DARK_IRON }),
  ];
}

/** The leaf's solid parts, in its own frame: origin on the hinge pin, x along the deck towards the far landing. */
const solid = ({ sockets, lift }: { sockets: Socket[]; lift: number }): PartDef[] => [
  part.box(DECK, { at: [DECK[0] / 2, 0, 0], color: TIMBER }),
  // The two rails and the spine between them, on the deck's line.
  ...[-RAIL_Z, 0, RAIL_Z].map((across) => part.box([TAIL + 0.05, 0.05, across === 0 ? 0.03 : 0.05], { at: [-(TAIL - 0.05) / 2, 0, across], color: IRON })),
  ...sockets.flatMap((socket) => holder({ socket, lift })),
];

/** A painted rim round a block's place: four low walls standing on a plate whose top is at `y`. */
function rim(x: number, y: number, z: number): PartDef[] {
  const h = 0.045, t = 0.012, o = B / 2 + GAP + t / 2;
  return [
    ...[-1, 1].map((s) => part.box([t, h, B + 2 * (GAP + t)], { at: [x + s * o, y + h / 2, z], color: SOCKET, visualOnly: true })),
    ...[-1, 1].map((s) => part.box([B + 2 * GAP, h, t], { at: [x, y + h / 2, z + s * o], color: SOCKET, visualOnly: true })),
  ];
}

/** Volume-weighted first moments (x, y) and volume of a set of box parts. */
function moments(parts: PartDef[]): { v: number; mx: number; my: number } {
  let v = 0, mx = 0, my = 0;
  for (const p of parts) {
    if (p.shape.kind !== 'box') continue;
    const vol = p.shape.size[0] * p.shape.size[1] * p.shape.size[2];
    v += vol;
    mx += vol * p.at[0];
    my += vol * p.at[1];
  }
  return { v, mx, my };
}

/**
 * A variant's leaf: its solid parts, its mass, and its sockets' seats in its own frame. The answer's blocks stand
 * 12 kg m behind the hinge in every variant, and the leaf weighs what puts its own 12 kg m in front of it. Every seat,
 * and the plate under it, sits one `lift` (about a centimetre) above the socket's place, so that two blocks anywhere
 * cancel the leaf's own weight off the line (its stirrups and seats); the lift is the same in every socket.
 */
function layout(variant: Variant) {
  const sockets = socketsOf(variant);
  const answer = answerOf(sockets);
  let lift = 0, parts: PartDef[] = [], mass = 0;
  // The plates go up with the lift, which moves the leaf's weight a little: a few passes settle it.
  for (let pass = 0; pass < 8; pass++) {
    parts = solid({ sockets, lift });
    const moment = moments(parts);
    mass = (2 * BLOCK_MASS * LINE) / (moment.mx / moment.v);
    lift = -(mass * (moment.my / moment.v)) / (2 * BLOCK_MASS);
  }
  parts = solid({ sockets, lift });
  const seats = sockets.map((socket) => ({ ...socket, at: [-socket.back, socket.up + lift, socket.side * LANE_Z] as Vec3 }));
  return { parts, mass, seats, answer: answer.map((socket) => seats.find((seat) => seat.name === socket.name)!) };
}

/** Where to set a block down for a socket (leaf frame, leaf lying): on the block's top face, in the room. */
const over = (seatAt: Vec3): Vec3 => [PX + seatAt[0], H + B / 2 + seatAt[1], Z + seatAt[2]];

export default defineRoom<Variant>({
  id: 'balance-the-leaf',
  number: 78,
  title: 'Dry channel bridge',
  group: 'Levers and weights',
  abilities: ['quantitative-reasoning'],
  goal: 'Raise the bridge leaf to its outline at the top of its swing.',
  notes: 'The crank on the hinge pin turns the leaf, but it is weak. The iron blocks can be carried and set in the sockets on the tail, three along each rail, or back on the bench; a block set in a socket is fixed there.',
  palette: 'meadow',
  size: [7, 3, 6],
  spawn: { at: [-2.2, 1.1], look: [-0.3, 1.2, Z] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => [
    ...layout(variant).answer.flatMap((socket, index): SolutionStep[] => [{ take: `block ${index + 1}` }, { put: `block ${index + 1}`, at: over(socket.at) }]),
    { click: 'leaf', times: UP / STEP },
  ],
  build(r, variant) {
    const { parts, mass, seats } = layout(variant);
    // The pier: a stone wall on the far side and an iron post on the near side carry the hinge's bearings at
    // the channel's edge; behind them the pit, open to the floor, and the abutment where the road comes in.
    const W = DECK[2] / 2 + 0.08; // from the centre line to the inside faces of the pier
    const PIT = TAIL + 0.22; // the pit's length behind the hinge
    const T = 0.14; // wall thickness
    const pierTop = H - 0.06;
    const back = PX - PIT; // the abutment's face
    const pier = r.body({
      name: 'pier', at: [0, 0, Z], fixed: true, color: STONE,
      parts: [
        part.box([PIT + 0.12, pierTop, T], { at: [PX - PIT / 2 + 0.06, pierTop / 2, -W - T / 2] }),
        part.box([0.09, pierTop, 0.09], { at: [PX, pierTop / 2, W + 0.05], color: DARK_IRON }),
        part.box([0.26, 0.05, 0.22], { at: [PX, 0.025, W + 0.05], color: DARK_IRON }),
        part.box([0.3, H + DECK[1] / 2, 2 * W + 2 * T], { at: [back - 0.15, (H + DECK[1] / 2) / 2, 0] }),
        // Bearings for the hinge pin.
        ...[-1, 1].map((s) => part.box([0.16, 0.12, 0.1], { at: [PX, H - 0.03, s * (W + 0.04)], color: DARK_IRON })),
        // The pit's floor, darker, and the road on the abutment.
        part.box([PIT, 0.006, 2 * W], { at: [PX - PIT / 2, 0.003, 0], color: '#8d6f50', visualOnly: true }),
        part.box([0.3, 0.004, DECK[2]], { at: [back - 0.15, H + DECK[1] / 2 + 0.002, 0], color: '#9b9488', visualOnly: true }),
      ],
    });

    // The far landing the leaf's tip rests on, and the dry channel between.
    const land = PX + DECK[0] - 0.12; // the landing's face
    r.body({
      name: 'landing', at: [0, 0, Z], fixed: true, color: STONE,
      parts: [
        part.box([0.6, H - DECK[1] / 2 - 0.003, 2 * W + 2 * T], { at: [land + 0.3, (H - DECK[1] / 2 - 0.003) / 2, 0] }),
        part.box([land - PX - 0.12, 0.008, 2 * W + 2 * T], { at: [(land + PX + 0.12) / 2, 0.004, 0], color: '#c8b48a', visualOnly: true }),
      ],
    });

    // The leaf: the deck, the iron tail back into the pit, and what carries the sockets on it.
    const leaf = r.body({
      name: 'leaf', at: [PX, H, Z], mass, role: 'worked', friction: 0.6, linearDamping: 4, angularDamping: 6,
      parts: [
        ...parts,
        // Planks, kerbs and the pin.
        ...[-0.2, -0.1, 0, 0.1, 0.2].map((z) => part.box([DECK[0] - 0.02, 0.004, 0.006], { at: [DECK[0] / 2, DECK[1] / 2, z], color: '#8f6a45', visualOnly: true })),
        ...[-1, 1].map((s) => part.box([DECK[0], 0.04, 0.04], { at: [DECK[0] / 2, DECK[1] / 2 + 0.02, s * (DECK[2] / 2 - 0.02)], color: '#9a7048', visualOnly: true })),
        part.cylinder(0.03, 2 * W + 0.24, { rot: [90, 0, 0], color: DARK_IRON, visualOnly: true }),
        // The sockets' rims, on their plates.
        ...seats.flatMap((seat) => rim(seat.at[0], plateY(seat.at[1]) + 0.01, seat.at[2])),
      ],
    });
    r.hinge(pier, leaf, {
      at: [PX, H, Z], axis: [0, 0, 1], stops: Array.from({ length: UP / STEP + 1 }, (_, i) => rad(i * STEP)),
      stiffness: 900, damping: 260, maxForce: MOTOR,
      handle: { name: 'leaf', at: [0, 0, W + 0.12], normal: [0, 0, 1], look: 'crank' },
    });

    // The sockets weld a block set in them to the tail.
    for (const seat of seats) {
      r.seat({ name: seat.name, body: leaf, at: [PX + seat.at[0], H + seat.at[1], Z + seat.at[2]], attach: 'weld', radius: SEAT_RADIUS });
    }

    // The bench with the two iron blocks, in front of the channel, each in its painted place on it.
    const BENCH: Vec3 = [-0.15, 0.5, 0.35];
    const PLACES = [-0.16, 0.16];
    r.body({
      name: 'bench', at: [BENCH[0], 0, BENCH[2]], fixed: true, color: '#a98f6d',
      parts: [part.box([0.7, BENCH[1], 0.4], { at: [0, BENCH[1] / 2, 0] }), ...PLACES.flatMap((offset) => rim(offset, BENCH[1], 0))],
    });
    PLACES.forEach((offset, index) => {
      const place: Vec3 = [BENCH[0] + offset, BENCH[1] + B / 2 + 0.002, BENCH[2]];
      const block = r.body({
        name: `block ${index + 1}`, at: place, mass: BLOCK_MASS, carry: true, seatsOnly: true, friction: 0.8, color: DARK_IRON,
        parts: [part.box([B, B, B]), part.box([0.05, 0.02, 0.02], { at: [0, B / 2 + 0.01, 0], color: IRON, visualOnly: true })],
      });
      r.seat({ name: `bench ${index + 1}`, at: place, holding: block });
    });

    r.goal(r.outline(leaf, { at: [PX, H, Z], rot: [0, 0, UP], angle: 5 }));
  },
});
