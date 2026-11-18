//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Bank on a carriage: a ball rolls down the left rail of a slick table; one turnable bank must send it into a gap in
// the right rail.
//
// The player stands at the near end of the table. Lifting the gate lets the ball run down the chute and along
// the lane by the left rail, away from the player, always at the same speed and on the same line. A carriage
// outside the left rail carries the bank, a springy board hanging from a pin, to any of five stops down the
// lane, and the bank turns on its pin in 15-degree steps from lying along the lane to standing across it: a dial on
// the carriage round its hub marks the seven, all alike, and the handle on its hub, along the board, points at one. A ball
// that meets it glances off at twice the bank's angle. A padded baffle runs down the middle of the table from
// one end rail to well short of the other, and blocks every line from the lane to the gap in the right rail,
// which has a basin behind it.
//
// Aiming at the gap is hopeless. The end rail the baffle stops short of is a mirror too: aim at the gap's
// reflection behind it. The room has three variants, which move the gap along the right rail and stand the baffle
// out from one end or the other; in each, one stop and angle sinks the ball and no other does:
//     v0  baffle from the near end, gap close to the near end                 15 degrees at the furthest stop
//     v1  baffle from the far end, gap halfway down the right rail            75 degrees at the second stop
//     v2  baffle from the near end, gap two thirds of the way along it        15 degrees at the middle stop
// In v0 and v2 the baffle runs from the near end to 1.3 m short of the far end, which is the mirror: the shallowest
// bank sends the ball off at 30 degrees, it strikes the far end and comes back up the table, past the baffle's end,
// into the gap. The steep bank that sends the ball through the opening past the baffle's end, straight at the gap,
// brings it to the right rail beyond the gap (far beyond in v0, a quarter of a metre in v2); it rebounds into the
// back of the baffle, which takes its run across the table, and goes on along the baffle. In v1 the baffle runs from
// the far end to 0.9 m short of the near end, so nothing comes back off the far end: a shallow bank's ball strikes
// the side of the baffle. The near end is the mirror: the steepest bank but one sends the ball back towards the
// player at 30 degrees to the lane, off the near end, and down the table past the baffle's end into the gap. Either
// way round, moving the carriage one stop moves where the ball comes back to the right rail by 0.4 m, so the gap's
// place picks the stop: the furthest in v0; two stops nearer in v2, whose gap is 0.8 m further along; the second in
// v1. Sights on the rails, as far apart as the stops and in line with them, let a player who has seen where a shot
// came back measure how far to move.
//
// No variant's shot sinks another's. v0's and v2's come back 0.8 m apart, more than 0.4 m clear of each other's
// gap, and in v1 they strike the side of the baffle; v1's strikes the side of the baffle near the near end in v0 and
// v2. The ball's glance off the bank varies a little. From some stops, after some ways of setting up the shot, it
// comes off a degree flatter and back 0.13 m shorter (often from the second stop, rarely from the others), and
// clicking the locked bank just as the ball meets it moves where the ball comes back by up to 8 cm (5 cm off the
// steep bank). Allowing for all that, no other shot comes within 0.12 m of where it would have to meet the right
// rail to drop in: in v2 the next stop either way at 15 degrees; in v1, 0.17 m, 75 degrees at the nearest stop; in
// v0, 0.21 m, the next stop, which would still leave 0.1 m if its ball ever came off flatter too. And the true shot,
// unpressed, drops in with 6 cm to spare or more. The gap is 0.45 m wide: a wider one would leave the middle stop
// no such room between its neighbours. A player tells the variants apart by looking: which end rail the baffle
// stands out from, and where the gap is, which the sights measure: it takes the place of the right rail's first two
// sights from the near end in v0, the third and fourth in v2, the fourth and fifth in v1. Or by trying: any shot
// that gets past the baffle shows where it comes back.
//
// The shot is aimed before the gate is lifted, and lifting the gate locks the aim. A lug on the gate lifts a long
// rail that runs down the outside of the carriage's track. As the gate starts up, the rail's bevelled edge pushes
// in a pawl that rides on the carriage. One key on the pawl goes into a slot in the notched plate on the bank's pin
// (a slot every 15 degrees, so one faces the pawl at every stop). The other goes into a slot in the fence beside
// the track (one at each stop). The slots have bevelled mouths, so a bank still turning is snapped to its
// nearest stop, and a carriage still gliding holds the gate down until it arrives. The pawl stays in until the
// room is reset, so the bank cannot be caught between stops by turning it while the ball runs, and neither
// part can be moved under the ball. The gate rises slowly, so the pawl is in and settled before the ball can roll
// under the blade: dropping the gate again before then lets the pawl back out but keeps the ball.
//
// Restitution is averaged between the two bodies in a contact, so the ball has none and the rails and the bank's
// faces have 2: they return it at full speed, while the table and chute take no bounce at all. Everything the
// ball touches is frictionless; a little damping on the ball is its only loss, enough to carry it the length of
// the true shot and to stop wilder ones before they wander into the gap. The bank's pin is set back from the
// lane so the ball always meets the face of the board, never its end. The bank's and the carriage's motors hold
// their stops firmly but have little force, so they move gently. Clicking the bank while it is locked only
// presses it against the pawl's key, which turns it about a quarter of a degree: too little to sink the ball from
// the stop next to the true one (see above).

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { add, sub, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

// Table coordinates: u runs down the lane, away from the player, from the near end rail's inner face; v runs
// across the table from the left rail's inner face. The inside of the table is W x D.
const XN = -1.0, ZL = 1.2; // where (u, v) = (0, 0) stands in the room
const W = 3.2, D = 2.0;
const TOP = 0.36; // the playing surface
const RAIL_H = 0.08, RAIL_T = 0.05;
const LIP = 0.06; // the table top runs on this far under the chute's foot; the near end rail is thicker to cover it
const R = 0.06; // the ball
const LANE = 0.25; // the line the ball runs along, this far from the left rail
const GAP_W = 0.45; // the gap in the right rail: its width
const BAFFLE_V = 1.0, BAFFLE_T = 0.04;
interface Variant {
  /** The gap's middle, this far from the near end. */
  gap: number;
  /** The baffle's ends, this far from the near end: it stands out from one end rail. */
  baffle: [number, number];
  /** The answer: how many stops the carriage goes down the lane, and the bank's angle in degrees. */
  stop: number;
  angle: number;
}
// Each gap stands where its own shot comes back, as far as it can from where any other shot would sink the ball, with
// two sights of the right rail in it.
const VARIANTS: Variant[] = [
  { gap: 0.43, baffle: [0, 1.9], stop: 4, angle: 15 }, // off the far end
  { gap: 1.57, baffle: [0.9, W], stop: 1, angle: 75 }, // off the near end
  { gap: 1.21, baffle: [0, 1.9], stop: 2, angle: 15 }, // off the far end
];
const CHUTE_W = 0.2, CHUTE_SLOPE = 24, CHUTE_LEN = 0.8;
const PIN_V = LANE - 0.095; // the bank's pin, set back towards the left rail
const STOPS_U = [1.0, 1.4, 1.8, 2.2, 2.6]; // the carriage's stops: where the pin stands
const BANK = { from: -0.08, to: 0.24, h: 0.14, t: 0.03, lift: 0.012 }; // the board, along it from the pin
const ANGLES = [0, 15, 30, 45, 60, 75, 90];
const SPRING = 2;
const DAMPING = 0.2;
// The lock. The gate frame carries a long rail outside the carriage's track; rising, its bevelled edge pushes the
// pawl on the carriage in by TRAVEL. The pawl's keys then stand in a slot of the bank's notched plate and a slot
// of the fence beside the track. Slots are a hair wider than the keys, with bevelled mouths so a key always
// finds one, and parallel walls so nothing can push a key back out.
const KEY_W = 0.012, SLOT_W = 0.0123, KEY_TIP = 0.006, KEY_GAP = 0.006, TRAVEL = 0.037;
const PLATE = { r: 0.12, lead: 0.11, core: 0.085, y0: TOP + 0.26, y1: TOP + 0.29 }; // the bank's notched plate
const DIAL = { r: 0.165, mark: 0.143 }; // the dial round the bank's hub, and its marks' middles, out from the pin
const FENCE = { v0: -0.28, v1: -0.25, y0: TOP + 0.02, y1: TOP + 0.08, lead: 0.008 }; // slotted at the stops
const RAIL_V1 = -0.31, RAIL_TOP = TOP + 0.01; // the lock rail's inner face and top, gate down
const POST_V0 = RAIL_V1 - TRAVEL; // the pawl's post, outer face, in its rest position

const FELT = '#7aa95c', MARK = '#a9cf8c', WOOD = '#b98a5e', RUBBER = '#2f5f52', PAD = '#c96f5a', STEEL = '#7d878e', IVORY = '#f4ecd8';

/**
 * Where the boxes and wedges of a part list balance (hulls, all small here, are left out). A slide anchored there
 * carries the part's weight without twisting on its guide.
 */
const balance = (parts: PartDef[]): Vec3 => {
  let m = 0;
  const c: Vec3 = [0, 0, 0];
  for (const p of parts) {
    if (p.shape.kind !== 'box' && p.shape.kind !== 'wedge') continue;
    const [x, y, z] = p.shape.size;
    const w = p.shape.kind === 'box' ? 1 : 0.5;
    const off: Vec3 = p.shape.kind === 'box' ? [0, 0, 0] : [-x / 6, -y / 6, 0];
    for (let i = 0; i < 3; i++) c[i] += w * x * y * z * (p.at[i] + off[i]);
    m += w * x * y * z;
  }
  return [c[0] / m, c[1] / m, c[2] / m];
};

/** A point in the room from table coordinates. */
const at = (u: number, y: number, v: number): Vec3 => [XN + v, y, ZL - u];
/** A box spanning [u0, u1] x [y0, y1] x [v0, v1] in table coordinates. */
const slab = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, o: { color?: string | number; visualOnly?: boolean } = {}): PartDef =>
  part.box([v1 - v0, y1 - y0, u1 - u0], { at: at((u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2), ...o });

export default defineRoom<Variant>({
  id: 'cushion-shot',
  number: 71,
  title: 'Bank on a carriage',
  group: 'Rolling balls',
  abilities: ['spatial-cognition'],
  goal: 'Send the ball through the gap in the right rail into the basin.',
  notes: 'Lifting the gate lets the ball roll down the chute and along the left rail. The carriage carries the bank down the lane; the bank turns on its pin. The rails and the bank are springy; the baffle is padded. The gate also lifts the rail beside the track, which pushes the pawl into the notched plate on the bank and the slotted fence: after that, until the room is reset, neither the bank nor the carriage moves.',
  palette: 'meadow',
  size: [6, 3, 7.6],
  spawn: { at: [0.55, 3.2], look: [-0.2, 0.05, -0.8] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => [
    ...(variant.stop ? [{ click: 'carriage', times: variant.stop }] : []),
    { click: 'bank', times: variant.angle / 15 },
    { click: 'gate', times: 1 },
    { wait: 6 },
  ],
  build(r, variant) {
    const GAP_C = variant.gap; // the gap's middle, this far from the near end
    // The table: one slick top, legs, and five flush marks under the bank's stops.
    const legs: PartDef[] = [];
    for (const u of [0.1, W - 0.1]) for (const v of [0.1, D - 0.1]) legs.push(slab(u - 0.05, u + 0.05, 0, TOP - 0.06, v - 0.05, v + 0.05, { color: WOOD }));
    const marks = STOPS_U.map((u) => part.cylinder(0.045, 0.002, { at: at(u, TOP + 0.001, PIN_V), color: MARK, visualOnly: true }));
    r.body({
      name: 'table', at: [0, 0, 0], fixed: true, friction: 0, restitution: 0,
      parts: [slab(-RAIL_T - LIP, W + RAIL_T, TOP - 0.06, TOP, -RAIL_T, D, { color: FELT }), ...legs, ...marks],
    });

    // The rails, springy and slick, with a rubber cushion along each inner face: the near end, the far end, the
    // left rail and the right rail. The near end opens for the chute; the right rail for the gap, where it
    // stands down to the table's edge.
    const u0 = -RAIL_T - LIP;
    const rails: [number, number, number, number, number?][] = [ // u0, u1, v0, v1, bottom
      [u0, W + RAIL_T, -RAIL_T, 0], // left
      [W, W + RAIL_T, 0, D + RAIL_T], // far end
      [u0, 0, 0, LANE - CHUTE_W / 2], // near end, either side of the chute
      [u0, 0, LANE + CHUTE_W / 2, D + RAIL_T],
      [u0, GAP_C - GAP_W / 2, D, D + RAIL_T, TOP - 0.06], // right, either side of the gap
      [GAP_C + GAP_W / 2, W + RAIL_T, D, D + RAIL_T, TOP - 0.06],
    ];
    const c = 0.006, ch = 0.035, cy = TOP + 0.045;
    const cushion = (u0: number, u1: number, v0: number, v1: number) => slab(u0, u1, cy - ch / 2, cy + ch / 2, v0, v1, { color: RUBBER, visualOnly: true });
    // Sights on the rails' tops, as on a billiard table: along the long rails as far apart as the carriage's stops and
    // in line with them, and across the far end, so the table can be measured by eye. None stands in the gap.
    const step = STOPS_U[1] - STOPS_U[0], dot = 0.016;
    const sight = (u: number, v: number) => part.cylinder(dot, 0.002, { at: at(u, TOP + RAIL_H + 0.001, v), color: IVORY, visualOnly: true });
    const sights: PartDef[] = [];
    for (let u = STOPS_U[0] % step; u < W; u += step) {
      sights.push(sight(u, -RAIL_T / 2));
      if (u + dot < GAP_C - GAP_W / 2 || u - dot > GAP_C + GAP_W / 2) sights.push(sight(u, D + RAIL_T / 2));
    }
    for (let v = step / 2; v < D; v += step) sights.push(sight(W + RAIL_T / 2, v));
    r.body({
      name: 'rails', at: [0, 0, 0], fixed: true, friction: 0, restitution: SPRING,
      parts: [
        ...rails.map(([a, b, v0, v1, y0]) => slab(a, b, y0 ?? TOP, TOP + RAIL_H, v0, v1, { color: WOOD })),
        cushion(0, W, 0, c), cushion(W - c, W, 0, D),
        cushion(0, c, 0, LANE - CHUTE_W / 2), cushion(0, c, LANE + CHUTE_W / 2, D),
        cushion(0, GAP_C - GAP_W / 2, D - c, D), cushion(GAP_C + GAP_W / 2, W, D - c, D),
        ...sights,
      ],
    });

    // The baffle down the middle, padded, so a ball that strikes it stops dead against it.
    r.body({
      name: 'baffle', at: [0, 0, 0], fixed: true, friction: 0, restitution: 0, color: PAD,
      parts: [slab(variant.baffle[0], variant.baffle[1], TOP, TOP + RAIL_H, BAFFLE_V - BAFFLE_T / 2, BAFFLE_V + BAFFLE_T / 2)],
    });

    // The basin behind the gap: a pit a step below the table, so a ball that drops in stays, with walls only up to
    // the table top so the ball can be seen lying in it.
    const b0 = GAP_C - GAP_W / 2 - 0.15, b1 = GAP_C + GAP_W / 2 + 0.15, bv = D + 0.6, floor = TOP - 0.1, kerb = TOP + 0.02;
    r.body({
      name: 'basin', at: [0, 0, 0], fixed: true, friction: 0.5, restitution: 0,
      parts: [
        slab(b0 - 0.04, b1 + 0.04, floor - 0.04, floor, D - 0.04, bv + 0.04),
        slab(b0 - 0.04, b1 + 0.04, floor, TOP - 0.06, D - 0.04, D),
        slab(b0 - 0.04, b0, floor, kerb, D, bv + 0.04),
        slab(b1, b1 + 0.04, floor, kerb, D, bv + 0.04),
        slab(b0, b1, floor, kerb, bv, bv + 0.04),
        ...[b0 - 0.02, b1 + 0.02].map((u) => slab(u - 0.03, u + 0.03, 0, floor - 0.04, bv - 0.04, bv + 0.02, { color: WOOD })),
      ],
    });
    const basin = r.zone({ name: 'basin floor', at: at(GAP_C, floor + 0.07, (D + bv) / 2), size: [bv - D, 0.14, b1 - b0] });

    // The chute: a slick ramp down to the lane through the opening in the near end, walled on both sides. It
    // runs on under the table top, so the ball meets no edge where it comes onto the table.
    const slope = (CHUTE_SLOPE * Math.PI) / 180, t = 0.04;
    /** A point s down the ramp from its top end, n above its surface and dv across it; the ramp meets the table at s = CHUTE_LEN. */
    const rampAt = (s: number, n: number, dv = 0): Vec3 => {
      const back = CHUTE_LEN - s;
      return at(-RAIL_T - trig.cos(slope) * back + trig.sin(slope) * n, TOP + trig.sin(slope) * back + trig.cos(slope) * n, LANE + dv);
    };
    const tilt: Vec3 = [-CHUTE_SLOPE, 0, 0];
    const high = rampAt(0.05, -t);
    r.body({
      name: 'chute', at: [0, 0, 0], fixed: true, friction: 0, restitution: 0, color: '#c9d2d6',
      parts: [
        part.box([CHUTE_W + 0.12, t, CHUTE_LEN + 0.06], { at: rampAt((CHUTE_LEN + 0.06) / 2, -t / 2), rot: tilt }),
        ...[-1, 1].map((s) => part.box([0.04, 0.07, CHUTE_LEN], { at: rampAt(CHUTE_LEN / 2, 0.035, s * (CHUTE_W / 2 + 0.02)), rot: tilt })),
        part.box([CHUTE_W + 0.04, 0.07, 0.04], { at: rampAt(0.02, 0.035), rot: tilt }),
        ...[-1, 1].map((s) => part.box([0.05, high[1], 0.05], { at: [high[0] + s * (CHUTE_W / 2 + 0.03), high[1] / 2, high[2]], color: WOOD })),
      ],
    });

    // The gate: a blade between the chute's walls with a bar across their tops, sliding up and down between two
    // posts. It is lifted by the lock frame: a lug under the bar's end, an arm round the table side of the post
    // and across, a leg down past the track's near end, and the lock rail along the outside of the track, its
    // inner top edge bevelled. The lift handle is on the arm. The gate has a guide of its own and only sits on the
    // lug, so whatever pushes back on the rail never twists the blade, which would nudge the ball sideways.
    const gp = rampAt(0.2, 0);
    const gy = gp[1] + 0.065;
    const gu = ZL - gp[2], gate0: Vec3 = [gp[0], gy, gp[2]];
    const bevel = TRAVEL + 0.002, railV0 = RAIL_V1 - 0.07, railU1 = STOPS_U[4] + 0.35, bu0 = gu + 0.035, bu1 = gu + 0.065;
    const lugV = LANE - CHUTE_W / 2 - 0.02, lugY = gy + 0.078; // the lug's inner end and top, 2 mm under the gate's bar
    r.body({
      name: 'gate posts', at: [0, 0, 0], fixed: true,
      parts: [-1, 1].map((s) => part.box([0.04, 0.34, 0.04], { at: [gp[0] + s * (CHUTE_W / 2 + 0.08), gp[1] + 0.17, gp[2]] })),
    });
    const gate = r.body({
      name: 'gate', at: gate0, mass: 1, role: 'worked', friction: 0,
      parts: [part.box([CHUTE_W - 0.02, 0.12, 0.03]), part.box([CHUTE_W + 0.08, 0.04, 0.04], { at: [0, 0.1, 0] })],
    });
    const gateSlide = r.slide(r.room, gate, { at: gate0, axis: [0, 1, 0], limits: [0, 0.17], stiffness: 3000, damping: 300, maxForce: 30 });
    const frameParts: PartDef[] = [
      slab(gu - 0.02, bu1, lugY - 0.04, lugY, lugV - 0.02, lugV), // the lug, under the bar's end, and on round the post
      slab(bu0, bu1, lugY - 0.04, lugY, railV0, lugV - 0.02), // the arm
      slab(bu0, bu1, RAIL_TOP - 0.07, lugY - 0.04, railV0, railV0 + 0.04), // the leg
      slab(bu0, railU1, RAIL_TOP - 0.07, RAIL_TOP - bevel, railV0, RAIL_V1), // the rail
      slab(bu0, railU1, RAIL_TOP - bevel, RAIL_TOP, railV0, RAIL_V1 - bevel),
      part.wedge([bevel, bevel, railU1 - bu0], { at: at((bu0 + railU1) / 2, RAIL_TOP - bevel / 2, RAIL_V1 - bevel / 2) }), // the bevel
    ];
    const frame = r.body({ name: 'lock frame', at: [0, 0, 0], mass: 3, role: 'worked', friction: 0, parts: frameParts });
    const frameSlide = r.slide(r.room, frame, {
      at: balance(frameParts), axis: [0, 1, 0], stops: [0, 0.16], stiffness: 3000, damping: 2000, maxForce: 120,
      handle: { name: 'gate', at: at((bu0 + bu1) / 2, lugY, -0.12), normal: [0, 1, 0] },
    });
    // The gate sits on the lug: it goes wherever the frame goes, and a frame held back holds the gate down.
    r.couple(frameSlide, gateSlide, 1);

    // The ball, resting against the gate.
    const ball = r.ball({
      name: 'ball', at: rampAt(0.2 - 0.015 - R - 0.005, R + 0.001), radius: R, mass: 0.4, friction: 0, restitution: 0,
      linearDamping: DAMPING, angularDamping: 0.05, color: STEEL,
    });

    // The carriage runs on a track outside the left rail; its arm reaches over the rail to the bank's pin. Its
    // motor has little force, so it glides from stop to stop. Along the track's outer edge stands a fence, slotted
    // at each stop, the slots' mouths bevelled.
    const tv0 = -RAIL_T - 0.03, tv1 = tv0 - 0.16, tv = (tv0 + tv1) / 2;
    const tu0 = STOPS_U[0] - 0.35, tu1 = STOPS_U[4] + 0.35;
    const fence: PartDef[] = [];
    const edges = [tu0, ...STOPS_U, tu1];
    for (let i = 0; i + 1 < edges.length; i++) {
      const slotA = i > 0, slotB = i + 1 < edges.length - 1;
      const a = edges[i] + (slotA ? SLOT_W / 2 : 0), b = edges[i + 1] - (slotB ? SLOT_W / 2 : 0);
      const la = slotA ? FENCE.lead : 0, lb = slotB ? FENCE.lead : 0;
      const outline: [number, number][] = [[a, FENCE.v1], [b, FENCE.v1], [b, FENCE.v0 + lb], [b - lb, FENCE.v0], [a + la, FENCE.v0], [a, FENCE.v0 + la]];
      fence.push(part.hull(outline.flatMap(([u, v]) => [at(u, FENCE.y0, v), at(u, FENCE.y1, v)]), { color: RUBBER }));
    }
    r.body({
      name: 'track', at: [0, 0, 0], fixed: true, color: WOOD, friction: 0,
      parts: [
        slab(tu0, tu1, TOP - 0.06, TOP + 0.02, FENCE.v0, tv0),
        ...fence,
        ...[STOPS_U[0] - 0.3, STOPS_U[4] + 0.3].map((u) => slab(u - 0.04, u + 0.04, 0, TOP - 0.06, tv - 0.04, tv + 0.04)),
        ...STOPS_U.map((u) => slab(u - 0.012, u + 0.012, TOP + 0.02, TOP + 0.024, tv1 + 0.005, tv0 - 0.005, { color: RUBBER, visualOnly: true })),
      ],
    });
    const armY = TOP + 0.22, cyc = TOP + 0.1, cu = STOPS_U[0];
    // A dial on the carriage's arm round the bank's hub, under its notched plate, with a mark where the board points
    // at each of its seven stops, all alike: from lying down the lane (the carriage's -z) round to across it (+x).
    const dialY = armY + 0.023;
    const dial: PartDef[] = [
      part.cylinder(DIAL.r, 0.003, { at: [PIN_V - tv, dialY - cyc, 0], color: STEEL, visualOnly: true }),
      ...ANGLES.map((a) => {
        const rad = (a * Math.PI) / 180;
        return part.box([0.028, 0.002, 0.006], {
          at: [PIN_V - tv + DIAL.mark * trig.sin(rad), dialY + 0.0025 - cyc, -DIAL.mark * trig.cos(rad)], rot: [0, 90 - a, 0], color: IVORY, visualOnly: true,
        });
      }),
    ];
    const carriage = r.body({
      name: 'carriage', at: at(cu, cyc, tv), mass: 4, role: 'worked',
      parts: [
        part.box([0.14, 0.14, 0.2]),
        part.box([0.06, armY - cyc + 0.03, 0.06], { at: [0, (armY - cyc) / 2, 0] }),
        part.box([PIN_V - tv + 0.04, 0.04, 0.06], { at: [(PIN_V - tv) / 2, armY - cyc, 0] }),
        ...dial,
      ],
    });
    r.slide(r.room, carriage, {
      at: at(cu, cyc, tv), axis: [0, 0, -1], stops: STOPS_U.map((u) => u - cu),
      stiffness: 4000, damping: 2000, maxForce: 20, handle: { name: 'carriage', at: [0, 0, 0.1], normal: [0, 0, 1] },
    });

    // The pawl rides on the carriage, sliding across the lane: a post standing just above the lock rail's bevel,
    // a key at its foot facing the fence, and an arm over the carriage's arm ending in a key that faces the
    // bank's plate. A weak detent holds it out; pushed in, and held in by the rail for half a second, it settles
    // in and stays in, even if the gate is lowered again. It has no handle: only the rail moves it.
    const tip = PIN_V - PLATE.r - KEY_GAP, ftip = FENCE.v0 - KEY_GAP, ky0 = PLATE.y0 + 0.005, ky1 = PLATE.y1 - 0.005, fy0 = FENCE.y0 + 0.02, fy1 = FENCE.y1 - 0.02;
    /** A key's bevelled end: from full width at v0 to a 2 mm flat at v1. */
    const keyEnd = (v0: number, v1: number, y0: number, y1: number) =>
      part.hull(([[v0, KEY_W / 2], [v0, -KEY_W / 2], [v1, 0.001], [v1, -0.001]] as [number, number][]).flatMap(([v, du]) => [at(cu + du, y0, v), at(cu + du, y1, v)]));
    const pawl0 = at(cu, (ky0 + ky1) / 2, POST_V0);
    const foot = RAIL_TOP + 0.004, chamfer = 0.006;
    const pawlParts: PartDef[] = [
      slab(cu - 0.01, cu + 0.01, foot + chamfer, ky1, POST_V0, POST_V0 + 0.02),
      // The post's foot, its outer edge bevelled like the rail's, so the two slide past each other.
      part.hull(([[POST_V0, foot + chamfer], [POST_V0 + chamfer, foot], [POST_V0 + 0.02, foot], [POST_V0 + 0.02, foot + chamfer]] as [number, number][])
        .flatMap(([v, y]) => [at(cu - 0.01, y, v), at(cu + 0.01, y, v)])),
      slab(cu - 0.01, cu + 0.01, ky0, ky1, POST_V0 + 0.02, tip - KEY_TIP - 0.04),
      slab(cu - KEY_W / 2, cu + KEY_W / 2, ky0, ky1, tip - KEY_TIP - 0.04, tip - KEY_TIP),
      keyEnd(tip - KEY_TIP, tip, ky0, ky1),
      slab(cu - KEY_W / 2, cu + KEY_W / 2, fy0, fy1, POST_V0 + 0.02, ftip - KEY_TIP),
      keyEnd(ftip - KEY_TIP, ftip, fy0, fy1),
    ].map((p) => (p.shape.kind === 'hull' ? { ...p, shape: { ...p.shape, points: p.shape.points.map((q) => sub(q, pawl0)) } } : { ...p, at: sub(p.at, pawl0) }));
    const pawl = r.body({ name: 'pawl', at: pawl0, mass: 3, color: STEEL, friction: 0, parts: pawlParts });
    r.slide(carriage, pawl, {
      at: add(pawl0, balance(pawlParts)), axis: [1, 0, 0], stops: [0, TRAVEL], limits: [-0.002, TRAVEL + 0.003],
      stiffness: 6000, damping: 300, maxForce: 15, handle: false,
    });

    // The bank: a board hanging from its pin, with rubber faces, lying along the lane at first. A firm motor with
    // little torque holds each 15-degree stop exactly and turns the board gently. Its hub rises through the
    // carriage's arm to the notched plate: 24 slots, one every 15 degrees, so at every stop one faces the pawl.
    const by = TOP + BANK.lift + BANK.h / 2;
    const pin = at(cu, by, PIN_V);
    const hub = PLATE.y0 - (by + BANK.h / 2);
    const py = (PLATE.y0 + PLATE.y1) / 2 - by, ph = PLATE.y1 - PLATE.y0;
    const lands: PartDef[] = [];
    for (let k = 0; k < 24; k++) {
      // In the bank's own frame (x along the board, z across it), between slots at angles a and a + 15 degrees.
      const a = (k * 15 * Math.PI) / 180, b = a + Math.PI / 12, c = a + Math.PI / 24;
      const wall = (ang: number, side: number, rho: number): [number, number] => {
        const s = Math.sqrt(rho * rho - (SLOT_W / 2) ** 2);
        return [s * trig.cos(ang) - side * (SLOT_W / 2) * trig.sin(ang), s * trig.sin(ang) + side * (SLOT_W / 2) * trig.cos(ang)];
      };
      const pts: [number, number][] = [
        wall(a, 1, PLATE.core - 0.005), wall(a, 1, PLATE.lead), [PLATE.r * trig.cos(c), PLATE.r * trig.sin(c)], wall(b, -1, PLATE.lead), wall(b, -1, PLATE.core - 0.005),
      ];
      lands.push(part.hull(pts.flatMap(([x, z]) => [[x, -ph / 2, z], [x, ph / 2, z]] as Vec3[]), { at: [0, py, 0] }));
    }
    const bank = r.body({
      name: 'bank', at: pin, rot: [0, 90, 0], mass: 10, role: 'worked', friction: 0, restitution: SPRING,
      parts: [
        part.box([BANK.to - BANK.from, BANK.h, BANK.t], { at: [(BANK.from + BANK.to) / 2, 0, 0] }),
        part.cylinder(0.035, hub, { at: [0, BANK.h / 2 + hub / 2, 0] }),
        part.cylinder(PLATE.core, ph, { at: [0, py, 0] }),
        ...lands,
        ...[-1, 1].map((s) => part.box([BANK.to - BANK.from - 0.02, BANK.h - 0.03, 0.006], { at: [(BANK.from + BANK.to) / 2, 0, s * (BANK.t / 2 + 0.003)], color: RUBBER, visualOnly: true })),
      ],
    });
    r.hinge(carriage, bank, {
      at: pin, axis: [0, -1, 0], stops: ANGLES.map((a) => (a * Math.PI) / 180),
      stiffness: 3000, damping: 600, maxForce: 0.6, handle: { name: 'bank', at: [0, PLATE.y1 + 0.005 - by, 0], normal: [0, 1, 0] },
    });

    r.goal(basin.holds(ball));
  },
});
