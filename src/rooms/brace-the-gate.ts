//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Field gate: a field gate racks under its own weight, or under the weight on its beam. Brace the diagonal
// that shortens with the strut, or the one that grows with the rod, then shut it.
//
// The gate is a frame of four timbers pinned at their corners, so it racks freely. It hangs from the hinge post by
// its hinge stile, and its top rail runs on a little way behind the hinge stile, a short beam with a block of iron on
// it over an iron rest on the back of the stile. It is built open, its latch tongue in a catch on a short post that
// holds it square; swung, the tongue leaves the catch. A pin stands out of the top of each stile and out of the foot
// of one of them; the other foot's pin is cut off flush. Two braces lie on the rack, each as long as a diagonal: a
// stout timber strut with an open notch at each end, which bears on a pin only when it is squeezed, and a thin iron
// rod with inward-facing hooks, which holds only when it is pulled. Either one hangs from the pin at the top of a
// stile and drops its far end onto the pin at the foot of the other stile; hung towards the cut-off pin it has
// nothing to land on and lies down to the floor.
//
// Let go, the gate racks one way or the other, as the timbers out on the latch side (a 4.5 kg latch stile and two
// 1.5 kg rails, 10.6 kg m about the hinge stile's pins) or the block on the beam, 15 to 19 cm behind them, outweighs
// the other. If the timbers win, the latch end drops 15 cm, until its foot drags on the floor, and of the two
// diagonals the one from the foot of the hinge stile up to the top of the latch stile shortens while the other grows.
// If the weight wins, the latch end rises 11 cm, until the beam's end comes down on the rest, and the other diagonal
// shortens. The strut belongs in the diagonal that shortens, the rod in the one that grows; only one diagonal has
// both its pins, so one brace on one top pin holds the gate square, and it swings shut with its latch in the keep.
// Any other way the gate racks as it leaves the catch, and its latch goes by 15 cm under the keep or 11 cm over it.
//     v0  a 22 kg block of iron (18 cm high), the latch stile's foot pin cut   the timbers win, by 7.3 kg m
//         the strut, from the top of the latch stile down to the hinge stile's foot
//     v1  a 115 kg block (33 cm high), the latch stile's foot pin cut          the weight wins, by 11.2 kg m
//         the rod, from the top of the latch stile down to the hinge stile's foot
//     v2  a 115 kg block, the hinge stile's foot pin cut                       the weight wins
//         the strut, from the top of the hinge stile down to the latch stile's foot
// v0's is the textbook brace, the strut up from the foot of the hinge stile. v2's is the strut hung from the top of the
// hinge stile as if hanging the gate from its hinges, which is right only when the weight lifts the latch end. Each
// answer played on another variant puts its brace on the diagonal whose foot pin is cut there, or puts it in the
// diagonal that grows (the strut, whose notch lifts off its pin) or shortens (the rod, which slides slack along its
// pin), and the gate racks fully. So nothing transfers, and no fixed way opens more than one variant: the strut from
// the latch stile only v0, the rod from the latch stile only v1, the strut from the hinge stile only v2, the rod from
// the hinge stile none, and a bare gate none. A player tells the variants apart by the weight's size and which foot pin
// is cut off; or by trying, cheaply: a bare gate swung out of the catch shows which way it racks, its latch end down to
// the floor or its beam down on the rest, and the reset puts it back.
//
// Nothing but a brace in its diagonal holds the gate square. Racking up, only the beam and its weight go down, and
// they go down onto the rest: square, the rest stands 1.6 cm under them and the weight's neck 1.6 cm behind the
// stile, and the thinnest brace is 2.2 cm through, so no brace set down on the floor, the post, the fence or the rest
// gets under them to hold the beam up. (Out on a long beam the weight could be propped: a brace stood on the floor
// and leaned on the hinge post caught the beam as it swung over, and the gate opened with no brace in it.) The weight
// wins by more than both braces could press on the latch end (4.5 kg, 1.8 m out), so a brace lying down from the cut
// pin's diagonal, with the other fallen across it, does not hold the latch end down long enough to reach the keep
// either. Racking down, only the latch side goes down, its foot along the floor.
//
// Only the two top pins take a brace, and only a brace set down at that pin's own corner: on the pin, on the top of
// the stile or on the rail beside it. Both stand 1.35 m up, beyond the 0.6 m a seat reaches down, so a brace set
// down on the floor or the bottom rail just lies there. The player chooses a corner and a brace, and which is the
// puzzle. Once the gate has racked, its
// far pin has moved off the brace's line and nothing brings the gate back square, so a wrong try needs the reset: a
// top pin then refuses a brace, saying the frame is out of square and to start again (`square`, 2.5 cm off). A hint
// lets a body stand up to 15 cm from where the solution has it, and racked, the latch stile stands 10 to 15 cm from
// square, so hints would take a racked gate for square and send a player round and round, a brace onto it and the gate
// swung and back, never to the reset. So the timbers go `astray` beyond 5 cm, where a braced gate gives under 1 cm, and
// a hint then says to hold R.
//
// The braces lie on the gate's face, clear of the frame, and the pins at the stiles' feet end in heads, so a brace
// never slides off its pin. Hung from the latch stile a brace is turned over, its up side still up; two braces on the
// two diagonals would cross, so only one fits at a time, and a brace lying down from the cut pin's diagonal keeps the
// other out until it is taken away. A brace's bearing face is cut 1.5 mm from its pin, so a braced gate gives under
// 1 cm (4 to 6 mm), well inside the keep's jaws. The catch's jaws stand 0.3 mm off the tongue: with a millimetre's
// play a gate leans in the catch far enough to take up a brace's clearance at its far pin, and the brace that would
// hold it is not taken. The hinge stile is heavy (an iron-shod heel): the swing's motor drives it, and a light one
// whips ahead of the frame it carries and wags it. The weight is its own body, welded to the top rail when the room
// is built, so it weighs exactly its mass; it is iron, sized for it. It is centred across the gate, since a weight
// off the gate's plane turns the gate on its hinges and out of the catch, so it stands behind a brace hung or lying
// from the hinge stile's top pin, and a neck no thicker than the stile joins it to the stile. The pin at the top of
// the hinge stile lets the frame rack up 0.06 rad, where the beam's end meets the rest: the pin's limit stops it,
// drawn as the rest, since the top rail and the stile it is pinned to do not touch (the rest keeps braces out, the
// limit holds the beam). The floor stops it 0.083 down, short of the pin's other limit. The hinge post stands 1.2 m,
// lower than the rest, so the beam and the rest swing over it as the gate shuts. A brace laid loose on the gate, on a
// rail, a stile's top, the beam, the weight or the rest, never balances it: it racks the same way. The gate's timbers
// are slick, so the tongue slides out of the catch and a dropped foot drags along the floor. The latch stile's origin
// is its tongue, which the keep's zone judges.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

// The hinge axis, on the floor. The fence runs along z through it, on the room's left; the gate is built open,
// standing out from the fence along +x, and shuts a quarter turn about -y so that it runs along +z.
const XF = -1.3, ZH = -1.4;
// Gate coordinates: u along the gate from the hinge axis, v up, w across its face, towards the player when open.
const O = (u: number, v: number, w: number): Vec3 => [XF + u, v, ZH + w]; // where the room builds the gate (open)
const S = (u: number, v: number, w: number): Vec3 => [XF - w, v, ZH + u]; // the same point with the gate shut

// The frame: two stiles and two rails, pinned at their corners on these centres.
const UH = 0.06, UL = 1.86, VB = 0.25, VT = 1.35;
const SPAN = UL - UH, RISE = VT - VB;
const DIAG = trig.hypot(SPAN, RISE), ALPHA = (trig.atan2(RISE, SPAN) * 180) / Math.PI;
const FOOT = 0.15, TOP = 1.43; // the stiles' ends
const SW = 0.08, ST = 0.05; // stile width (u) and thickness (w)
const RH = 0.08, RT = 0.036; // rail height (v) and thickness (w)
const PIN = 0.018, PIN_W: [number, number] = [0.02, 0.13]; // corner pins, standing out of the +w face
// A brace hangs from the middle of a top pin: its origin, and the seat that takes it, are there, and local z is w
// from there. Hung from the hinge stile, the rod lies just inside the pin heads and the strut nearer the frame; hung
// from the latch stile a brace is turned over, and its plane mirrors about the pin's middle. Every brace stays on its
// pins, clear of the frame and of the heads. Two braces on the two diagonals would overlap where they cross, so a
// second brace is never seated across the first.
const WS = (PIN_W[0] + PIN_W[1]) / 2, SEAT_R = 0.15;
const STRUT_Z: [number, number] = [-0.04, 0.01], STRUT_H = 0.11;
const ROD_Z: [number, number] = [0.021, 0.043];
const C = 0.006; // clearance between a brace and the far pin it drops onto
const CI = 0.0015; // clearance between a brace's bearing face and the far pin
const LAP = 0.13; // how far the strut's lap reaches past the far pin
// The latch: a tongue on the latch stile's -w face, and the keep on the far post it must go into.
const VK = 1.0, WK = -0.045, TONGUE: [number, number] = [1.9, 2.05];
const FAR_FACE = 2.07; // the far post's inner face
// The timbers' masses (kg).
const M_HEEL = 40, M_RAIL = 1.5, M_LATCH = 4.5;
// How far a timber may stand from where the solution has it before a hint takes the gate for racked (m): racked, the
// latch stile stands 10 to 15 cm out; braced, the gate gives under 1 cm.
const RACKED = 0.05;
// How far the far stile may stand off square before the top pins refuse a brace, saying so (m): braced, under 1 cm.
const SQUARE = 0.025;

interface Variant {
  /** The weight on the beam, kg: a block of iron, sized for it. */
  weight: number;
  /** The stile whose foot pin is cut off flush, so the only diagonal with both its pins runs from the other's top. */
  cut: 'hinge' | 'latch';
}
const VARIANTS: Variant[] = [
  { weight: 22, cut: 'latch' }, // the timbers win: the strut from the top of the latch stile
  { weight: 115, cut: 'latch' }, // the weight wins: the rod from the top of the latch stile
  { weight: 115, cut: 'hinge' }, // the weight wins: the strut from the top of the hinge stile
];

// The weight, a block of iron on the beam, centred across the gate: off the gate's plane it would turn the gate on
// its hinges, out of the catch. It stands from W_BACK, behind the reach of a brace hung from the hinge stile's top
// pin, back to the beam's end at most, its underside flush with the rail's; a neck as thick as the stile joins it to
// the stile, W_SLOT short of it, up past the stile's top. The heaviest (HEAVY kg) reaches the beam's end and stands
// BLOCK_H high; a lighter one is the same block scaled down about its near bottom edge. Racked up UP, the beam's end
// comes down on the rest, an iron shelf on the back of the hinge stile under the beam and the weight; so square, the
// rest stands 1.6 cm under them, as far as the neck stands from the stile, and the rod is 2.2 cm through. The hinge
// post stands lower than the rest.
const IRON = 7800, UP = 0.06;
const W_BACK = -0.06, TAIL = -0.206, W_SLOT = 0.016, W_FOOT = VT - RH / 2, HEAVY = 115, BLOCK_H = 0.33;
const volume = ([a, b, c]: Vec3) => a * b * c;
const NECK: Vec3 = [UH - SW / 2 - W_SLOT - W_BACK, TOP + 0.02 - W_FOOT, ST];
const BLOCK: Vec3 = [W_BACK - TAIL, BLOCK_H, (HEAVY / IRON - volume(NECK)) / ((W_BACK - TAIL) * BLOCK_H)];
/** The weight's parts, its block and its neck (size, and centre in gate coordinates): iron, sized for its mass. */
const weightParts = ({ kg }: { kg: number }): { size: Vec3; at: Vec3 }[] => {
  const scale = trig.cbrt((kg / IRON - volume(NECK)) / volume(BLOCK));
  const size: Vec3 = [scale * BLOCK[0], scale * BLOCK[1], scale * BLOCK[2]];
  return [
    { size, at: [W_BACK - size[0] / 2, W_FOOT + size[1] / 2, 0] },
    { size: NECK, at: [W_BACK + NECK[0] / 2, W_FOOT + NECK[1] / 2, 0] },
  ];
};
const REST_TOP = VT + (TAIL - UH) * trig.sin(UP) - (RH / 2) * trig.cos(UP);
const POST_H = 1.2, HINGES = [0.35, 1.1];
// How hard the timbers out on the latch side rack the frame down, and the weight on the beam up (kg m about the
// hinge stile's pins): the latch stile at the span, the bottom rail at half of it, the top rail, beam and all, at its
// middle; the weight at its middle, the engine spreading its mass over its parts' volumes.
const TIMBERS_MOMENT = M_LATCH * SPAN + M_RAIL * SPAN / 2 + M_RAIL * ((TAIL + UL) / 2 - UH);
const weightMoment = ({ kg }: { kg: number }) => {
  const parts = weightParts({ kg });
  const middle = parts.reduce((sum, p) => sum + volume(p.size) * p.at[0], 0) / parts.reduce((sum, p) => sum + volume(p.size), 0);
  return kg * (UH - middle);
};

const box = (size: Vec3, at: Vec3, o: Partial<PartDef> = {}): PartDef => ({ ...part.box(size, { at }), ...o });
/** A box between two corners. */
const span = (a: Vec3, b: Vec3, o: Partial<PartDef> = {}): PartDef =>
  box([Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], o);
/** A pin along w at (u, v), from w0 to w1. */
const pin = (u: number, v: number, w0: number, w1: number, r = PIN, o: Partial<PartDef> = {}): PartDef =>
  ({ ...part.cylinder(r, Math.abs(w1 - w0), { at: [u, v, (w0 + w1) / 2], rot: [90, 0, 0] }), ...o });
const shift = (parts: PartDef[], by: Vec3): PartDef[] => parts.map((p) => ({ ...p, at: [p.at[0] - by[0], p.at[1] - by[1], p.at[2] - by[2]] }));

const RACK_Z = -3.5, RACK_X = [-0.75, 0.75], STRUT_Y = 0.8, ROD_Y = 1.15; // the braces' rack on the back wall

export default defineRoom<Variant>({
  id: 'brace-the-gate',
  number: 88,
  title: 'Field gate',
  group: 'Building and stacking',
  abilities: ['combined-mechanisms'],
  goal: 'Shut the gate so that its latch goes into the bracket on the other gatepost.',
  notes: 'The gate is four timbers pinned at their corners, and its top rail runs on past the hinge stile to an iron weight. The strut has open notches at its ends and can only push; the rod has hooks and can only pull. Either hangs from the pin at the top of a stile and drops onto the pin at the foot of the other stile.',
  palette: 'sunroom',
  size: [7, 3, 7],
  spawn: { at: [2.0, 1.0], look: [-0.6, 0.8, -1.2] },
  variants: VARIANTS,
  solution: (v) => {
    // The diagonal with both its pins hangs from the top of the stile whose foot pin is cut. The one from the latch
    // stile's top shortens as the gate sags, the one from the hinge stile's as it lifts: the strut if it shortens,
    // the rod if it grows.
    const fromLatch = v.cut === 'latch', sags = weightMoment({ kg: v.weight }) < TIMBERS_MOMENT;
    const brace = fromLatch === sags ? 'strut' : 'rod';
    return [
      { take: brace },
      { put: brace, at: O(fromLatch ? UL : UH, VT + PIN, 0.09) },
      { click: 'gate', times: 2 },
    ];
  },
  build(r, v) {
    const iron = '#4f555b', timber = '#c08a55', dark = '#7a5a3a';

    // The hinge post with its two hinge brackets, below the beam, and the fence either side of the gateway.
    const post = r.body({
      name: 'hinge post', at: [0, 0, 0], fixed: true,
      parts: [
        box([0.16, POST_H, 0.16], S(-0.22, POST_H / 2, 0)),
        ...HINGES.map((v) => span(S(-0.14, v - 0.025, -0.012), S(0.0, v + 0.025, 0.012), { color: iron })),
      ],
    });
    const fence: PartDef[] = [
      box([0.16, 1.7, 0.16], S(FAR_FACE + 0.08, 0.85, 0)),
      // the keep: a mounting plate, a back plate and two jaws, open towards the side the gate swings in from
      span(S(FAR_FACE - 0.004, VK - 0.12, 0.03), S(FAR_FACE, VK + 0.12, -0.12), { color: iron }),
      span(S(1.96, VK - 0.07, 0.015), S(FAR_FACE, VK + 0.07, 0.0), { color: iron }),
      span(S(1.96, VK - 0.07, 0.015), S(FAR_FACE, VK - 0.045, -0.12), { color: iron }),
      span(S(1.96, VK + 0.045, 0.015), S(FAR_FACE, VK + 0.07, -0.12), { color: iron }),
    ];
    const rails = (z0: number, z1: number) => {
      for (const y of [0.45, 1.05]) fence.push(span([XF - 0.03, y - 0.05, z0], [XF + 0.03, y + 0.05, z1]));
    };
    rails(-3.5, ZH - 0.3);
    fence.push(box([0.14, 1.4, 0.14], [XF, 0.7, -2.6]));
    rails(ZH + FAR_FACE + 0.16, 3.5);
    fence.push(box([0.14, 1.4, 0.14], [XF, 0.7, 2.0]));
    r.body({ name: 'fence', at: [0, 0, 0], fixed: true, parts: fence });

    // The rack on the back wall the braces lie on.
    r.body({
      name: 'rack', at: [0, 0, 0], fixed: true, color: '#9b7b58',
      parts: RACK_X.flatMap((x) => [
        box([0.06, 0.6, 0.02], [x, (STRUT_Y + ROD_Y) / 2 - 0.05, RACK_Z + 0.01]),
        box([0.04, 0.04, 0.3], [x, STRUT_Y - 0.02, RACK_Z + 0.15]),
        box([0.04, 0.04, 0.3], [x, ROD_Y - 0.02, RACK_Z + 0.15]),
      ]),
    });

    // The gate: two stiles and two rails, each pinned to the next at the corners, so the frame racks freely.
    // The hinge stile is heavy, as an iron-shod heel is: the swing drives it, and a light one would whip
    // ahead of the frame it carries. The pin at a stile's foot has a head that keeps a brace on it, or is cut off
    // flush with the face. A timber further than RACKED from where the solution has it is a gate racked (or swung
    // elsewhere), which only the reset puts back: a hint says so.
    const footPin = ({ u, cut }: { u: number; cut: boolean }): PartDef[] => cut
      ? [pin(u, VB, PIN_W[0], PIN_W[0] + 0.006, PIN, { color: iron })]
      : [pin(u, VB, PIN_W[0], PIN_W[1], PIN, { color: iron }), pin(u, VB, PIN_W[1], PIN_W[1] + 0.01, 0.028, { color: iron })];
    const gate = (name: string, mass: number, parts: PartDef[], origin: Vec3 = [0, 0, 0]) => r.body({
      name, at: O(...origin), mass, color: timber, friction: 0.0, linearDamping: 0.2, angularDamping: 0.4, astray: RACKED,
      parts: shift(parts, origin),
    });
    const hingeStile = gate('hinge stile', M_HEEL, [
      span([UH - SW / 2, FOOT, -ST / 2], [UH + SW / 2, TOP, ST / 2]),
      ...HINGES.map((v) => span([0.0, v - 0.03, -0.015], [UH - SW / 2, v + 0.03, 0.015], { color: iron, visualOnly: true })),
      ...footPin({ u: UH, cut: v.cut === 'hinge' }),
      pin(UH, VT, PIN_W[0], PIN_W[1], PIN, { color: iron }),
      pin(UH, VT, PIN_W[1], PIN_W[1] + 0.01, 0.028, { color: iron, visualOnly: true }),
      // the rest under the beam and the weight, a little wider than the heaviest block every way
      span([TAIL - 0.01, REST_TOP - 0.025, -BLOCK[2] / 2 - 0.01], [UH - SW / 2 + 0.005, REST_TOP, BLOCK[2] / 2 + 0.01], { color: iron }),
    ]);
    // The top rail and its beam, and the iron weight on the beam, welded on so that it weighs exactly its mass.
    const topRail = gate('top rail', M_RAIL, [span([TAIL, VT - RH / 2, -RT / 2], [UL, VT + RH / 2, RT / 2])]);
    const weight = r.body({
      name: 'weight', at: O(W_BACK, W_FOOT, 0), mass: v.weight, color: iron,
      parts: weightParts({ kg: v.weight }).map(({ size, at }) => box(size, [at[0] - W_BACK, at[1] - W_FOOT, at[2]])),
    });
    r.weld(topRail, weight);
    const bottomRail = gate('bottom rail', M_RAIL, [span([UH, VB - RH / 2, -RT / 2], [UL, VB + RH / 2, RT / 2])]);
    // The latch stile carries the iron latch; its origin is the latch tongue, which the keep's zone judges.
    const latchStile = gate('latch stile', M_LATCH, [
      span([UL - SW / 2, FOOT, -ST / 2], [UL + SW / 2, TOP, ST / 2]),
      span([UL - 0.04, VK - 0.06, -ST / 2], [1.92, VK + 0.06, -ST / 2 - 0.04], { color: iron }),
      span([TONGUE[0], VK - 0.02, WK - 0.015], [TONGUE[1], VK + 0.02, WK + 0.015], { color: iron }),
      ...footPin({ u: UL, cut: v.cut === 'latch' }),
      pin(UL, VT, PIN_W[0], PIN_W[1], PIN, { color: iron }),
      pin(UL, VT, PIN_W[1], PIN_W[1] + 0.01, 0.028, { color: iron }),
    ], [2.0, VK, WK]);
    const across: Vec3 = [0, 0, 1]; // the gate's w axis where the room builds it
    // The pin at the top of the hinge stile lets the frame rack up UP, the latch end 11 cm, where the beam's end comes
    // down on the rest (drawn: the limit stops it); racked down, the latch stile's foot meets the floor long before
    // the other limit.
    const corner = { axis: across, friction: 0.3 };
    r.hinge(hingeStile, topRail, { at: O(UH, VT, 0), ...corner, limits: [-0.15, UP] });
    r.hinge(hingeStile, bottomRail, { at: O(UH, VB, 0), ...corner });
    r.hinge(topRail, latchStile, { at: O(UL, VT, 0), ...corner });
    r.hinge(bottomRail, latchStile, { at: O(UL, VB, 0), ...corner });

    // The gate swings on the hinge post: open, half open, shut. The handle is on the latch stile.
    const swing = r.hinge(post, hingeStile, {
      at: O(0, 0.8, 0), axis: [0, 1, 0], stops: [0, -Math.PI / 4, -Math.PI / 2], start: 0, limits: [-Math.PI / 2 - 0.1, 0.1],
      stiffness: 3000, damping: 800, maxForce: 120, handle: false,
    });
    r.handle(latchStile, swing, { name: 'gate', sign: 1, at: [UL + SW / 2 - 2.0, 1.25 - VK, -WK], normal: [1, 0, 0], look: 'grip' });

    // The catch on a short post behind the open gate: a back plate and two jaws round the latch tongue, 0.3 mm off
    // it, open towards the way the gate swings shut. It holds the gate square either way until the gate swings.
    r.body({
      name: 'catch', at: [0, 0, 0], fixed: true, color: iron,
      parts: [
        span(O(1.95, 0, -0.22), O(2.07, VK + 0.07, -0.10), { color: '#9b7b58' }),
        span(O(1.95, VK - 0.07, -0.10), O(2.07, VK + 0.07, -0.066)),
        span(O(1.95, VK - 0.05, -0.066), O(2.07, VK - 0.0203, -0.01)),
        span(O(1.95, VK + 0.0203, -0.066), O(2.07, VK + 0.05, -0.01)),
      ],
    });

    // The braces. Each hangs from its origin, a hole on a top pin, and runs along +x to the far pin; +y is the side
    // that faces up. The strut's far end is stepped: an inner face that bears on the pin when squeezed, and a lap
    // over it.
    const strut = r.body({
      name: 'strut', at: [RACK_X[0] - 0.3, STRUT_Y - STRUT_Z[0] + 0.001, RACK_Z + 0.16], rot: [-90, 0, 0], mass: 3, carry: true, color: dark, friction: 0.2,
      parts: [
        span([-PIN - CI, -STRUT_H / 2, STRUT_Z[0]], [DIAG - PIN - CI, STRUT_H / 2, STRUT_Z[1]]),
        span([DIAG - PIN - CI, PIN + C, STRUT_Z[0]], [DIAG + LAP, STRUT_H / 2, STRUT_Z[1]]),
        span([-LAP, PIN + C, STRUT_Z[0]], [-PIN - CI, STRUT_H / 2, STRUT_Z[1]]),
      ],
    });
    // The rod rides over the pins; its far end hooks down past the far pin, so it holds only when pulled.
    const rod = r.body({
      name: 'rod', at: [RACK_X[0] - 0.3, ROD_Y - ROD_Z[0] + 0.001, RACK_Z + 0.2], rot: [-90, 0, 0], mass: 1.5, carry: true, color: iron, friction: 0.2,
      parts: [
        span([-PIN - CI - 0.02, PIN + C, ROD_Z[0]], [DIAG + PIN + CI + 0.02, PIN + C + 0.022, ROD_Z[1]]),
        span([DIAG + PIN + CI, -0.035, ROD_Z[0]], [DIAG + PIN + CI + 0.02, PIN + C, ROD_Z[1]]),
        span([-PIN - CI - 0.02, -0.035, ROD_Z[0]], [-PIN - CI, PIN + C, ROD_Z[1]]),
      ],
    });

    // The two top pins take either brace, pointing it down at the pin on the opposite corner: from the hinge stile
    // down to the latch stile's foot, or from the latch stile (turned over, so its up side still faces up) down to
    // the hinge stile's foot. A seat takes a brace set down within SEAT_R of the pin's middle and 0.6 m above or below
    // it: on the pin, the stile's top, the top rail beside it. The pins stand 1.35 m up and 1.8 m apart, so nothing
    // set down on the floor or the bottom rail goes onto a pin, and each pin takes only what is set down at its own
    // corner. A brace hung towards a cut-off foot pin turns down on its seat until its far end meets the floor.
    // A pin takes a brace any way round and hangs it in the gate's plane: the strut looks the same from either face and
    // either end, so which way round it should hang is not to be seen.
    r.seat({ name: 'hinge top pin', body: hingeStile, at: O(UH, VT, WS), rot: [0, 0, -ALPHA], attach: 'hinge', axis: across, radius: SEAT_R, accepts: [strut, rod], orient: 'any', square: { body: latchStile, within: SQUARE } });
    r.seat({ name: 'latch top pin', body: latchStile, at: O(UL, VT, WS), rot: [180, 0, -180 - ALPHA], attach: 'hinge', axis: across, radius: SEAT_R, accepts: [strut, rod], orient: 'any', square: { body: hingeStile, within: SQUARE } });

    const keep = r.zone({ name: 'keep', at: S(2.0, VK, WK), size: [0.1, 0.09, 0.1] });
    r.goal(keep.holds(latchStile));
  },
});
