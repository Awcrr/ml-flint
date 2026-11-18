//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Barrel and dock: a full barrel lashed on a sledge out on the quay, a loading dock with a hand winch on its deck, a
// screw lift at the dock's foot, and boards about the room, each in use as something else.
//
// A timber dock runs along the back wall, its deck 64 cm above the quay (in v0; the variants below raise it), and in
// the middle of its edge an iron-lined notch is cut where a board's head can hook in. A railing runs the length of the
// deck's edge, 40 cm high, balusters 25 cm apart under a top rail, open only at the notch, between two iron posts 42 cm
// apart. On the deck stands a hand winch; its cable runs forward along the deck, out between the posts, over the edge
// at the notch and down to the lashing ring on the front of a sledge 1.92 m out on the quay, which carries a slim 60 kg
// oak barrel with iron hoops, 34 cm across on a sledge 36 cm wide. The sledge's iron runners turn up at the front into
// long noses that ride up onto a board's end; they slide easily on planed boards (a twentieth of the barrel's weight in
// friction) and less easily on the stone quay and the deck (about a third). A click winds the winch a full turn, 75 cm
// of cable, and it pulls at most 0.45 of the barrel's weight. At the dock's foot, under the notch, is a screw lift: a
// steel plate flush with the quay, which a crank on a post beside it raises in twelve half turns, to 25 cm under the
// deck. Every board is 45 cm wide and 4.5 cm thick, and any of them fits the notch, where it is held fast with its head
// on the deck's edge between the posts and its foot on the quay (or the lift's plate), as steep as its length makes it.
// By the left wall is a workbench whose top is a 1.8 m oak board, with a mallet, a plane and a box of nails on it; on
// the right wall a 2.25 m pine shelf on two iron brackets, with three tins on it; by the front wall a seat, a 2.8 m
// board across two crates, with a coil of rope on it; and on the quay right of the lift, a stack of three short planks,
// 1.45, 1.3 and 1.15 m. The notch takes a board only lying flat and pointing out from the dock, so the 2.8 m board,
// which lies along the front wall, goes in only turned a quarter turn.
//
// The crux: a ramp trades distance for force. The winch drags the barrel across the flat but lifts nothing straight
// up; up a board it needs sin a + 0.05 cos a of the barrel's weight (f, for a board at a). On every long board, from
// rest at every click or with Shift-clicks, the barrel goes all the way home up to f = 0.420 and stalls from 0.422 to
// 0.425: just over, at the top, its noses already over the deck; further over, as soon as its whole length is on the
// board's foot. In v0 the bench top lies in the notch at 19.6 degrees, f = 0.382: take it, lay it in the notch, wind
// seven turns. The barrel slides across to the board's foot, noses on, climbs, tips over the edge onto the deck between
// the posts, and is drawn up against the sill in front of the winch, into its outline. Nine actions.
//
// The trap is straight hoisting. Wound with nothing laid, the winch drags the barrel across the quay onto the lift's
// plate, against the face, and stalls with its cable straight down the face. Then the hunt for something to help it:
//   - The decoy machine, the screw lift. Each half turn raises the barrel a visible 3 cm nearer the deck (4.3 and 5.8
//     in v1 and v2), and the twelfth leaves it 25 cm under the edge: the winch still lifts nothing straight up, and the
//     noses, against the face 17 cm under the edge, cannot climb it. Lifted, lowered, wound with it or after: nothing.
//   - Decoy pieces. The short planks make slopes of 25 to 54 degrees: the barrel noses onto a plank's foot, tips up as
//     much as 39 degrees and stalls. The longer boards would make easier slopes than the bench top, but in v0 they are
//     too long to lie in front of the barrel: their feet would land under the sledge, and they are refused, the copy
//     red.
//   - The key piece in use: the bench top is the workbench's top, under its tools, at the other side of the room from
//     the notch, and the planks by the lift are what looks like ramp stuff.
//   - The false insight, steps. The noses climb one plank's thickness but not two, nor a crate: two planks stacked or a
//     crate in the way stop the barrel; planks laid as steps it climbs only to shove them together against the face.
//     Crates on the lift, the lift under a board: none lifts it.
//   - A board leant free. Only the notch lets a board across the edge: on the deck one is stopped by the railing, which
//     no board passes, the gate between the posts 3 cm too narrow; raised over it, it can lean only on the top rail or
//     a post, 40 cm up, far too steep (f = 0.48 to 0.52 even with its foot at the sledge); brought against the railing
//     from the quay side, it stops 2 cm short of the edge and, let go, slides down the face. Let fall onto a board
//     seated in the notch, it lies on that board's head as if seated itself, as steep as its own length makes it.
//
// Variants: the dock's height, and how far out the barrel stands, so which board makes a slope shallow enough that
// still lies in front of the barrel. The winch, the lift, the barrel and every board are the same in all three.
//   v0  deck 64 cm, noses 1.92 m out: the bench top, at 19.6 degrees. The shelf board's and long board's feet would
//       land 2.16 and 2.73 m out, under the sledge; the planks stall.
//   v1  deck 79.1 cm, noses 2.39 m out: the shelf board, at 19.6. The bench top lies at 24.8 degrees (f = 0.465) and
//       the barrel noses onto it and stalls; the long board's foot would land 2.68 m out, under the sledge.
//   v2  deck 97.5 cm, noses 2.88 m out: the long board, at 19.6. The shelf board lies at 24.6 (f = 0.463): the barrel
//       climbs onto its foot and stalls; the bench top, at 31.5, stalls sooner.
// Each is answered as v0 is: take the board, lay it in the notch, wind seven turns. In each the answer's slope is f =
// 0.382, 9% under where the barrel stops going home; the next shorter board is 9 to 10% over where it starts to stall;
// the next longer would land 24 or 29 cm under the sledge, and leant free it cannot reach the edge at all. So no
// variant's answer opens another: the bench top stalls in v1 and v2, the shelf board is refused in v0 and stalls in v2,
// the long board is refused in v0 and v1. A player tells them apart by looking, the deck 15 and 34 cm higher in v1 and
// v2 and the barrel 47 and 96 cm further out; or by laying a board in the notch, whose copy goes red against the
// sledge; or by winding, which costs a reset.
//
// Why it is built so. A carried piece is set down level, so a board cannot be leant by hand: the notch, a socket in
// plain view, holds any board at the slope its length makes, welded so the barrel cannot shove it. Its head stands 5 mm
// proud of the deck: flush, a runner caught on the deck's corner, and a barrel stopped at the top from rest on a slope
// of f = 0.40 would not start again at 0.45 of its weight (it did at 0.5). The boards are slick and the runners iron,
// so the slope, not the friction, is what the winch fights, and a board's length decides it. The runners' long noses
// let the barrel onto a board's foot. The barrel stands forward on a sledge longer behind than in front, so that the
// winch's pull at the face, nearly straight up at the front, cannot stand it on its tail: by the moments that takes
// 0.60 of its weight, where with the barrel in the middle of a shorter sledge it would take 0.49, so that planks shoved
// under the noses would stand the barrel up and a crate wedged against the face throw it over. The crates weigh 15 kg,
// so the barrel shoving one against the face does not slew round. The lift's plate steps with its crank as one part:
// as a follower the crank would wind on while a plank's foot held the plate down, and the plate would spring the whole
// stroke once freed, throwing what stood on it; it comes to each stop with a second's time constant. The winch is heavy
// and damped, so the barrel never moves faster than 0.3 m/s and rises no more than 5 mm on its momentum. The goal takes
// the barrel upright, within 8 degrees, and 15 cm either way of where the sill stops it: in v2 it slides 6 cm along the
// sill in the first minute, and stops.
//   The railing is what makes the notch the only way. Without it a board laid on the deck pointing out could be pushed
// off the edge until it leant there, its foot on the quay; pushed further out it grows shallower, its tail over the
// deck, until its foot meets the sledge, and a longer board than the variant's, which the notch refuses, makes a slope
// shallower than the answer's and the barrel goes up: the longest board leant free would open every variant. So nothing
// but a seated board may lean on the deck's edge. A board raised on planks or crates is pushed over any low kerb and
// leans on its top, so a kerb would have to be too steep to lean on, 40 cm, and the barrel would have to pass it at the
// notch through a gap no board passes: hence a railing, which keeps the deck in sight, its gaps narrower than a board,
// and a slim barrel on a narrow sledge, 3 to 4 cm clear of each post. A seated board is welded to the dock, so its
// head lies between the posts. The posts and balusters stand 2 cm proud of the face, bolted to it, so a board brought
// against them from the quay side has its end clear of the deck's corner as it slides down.
//
// From rest at every click the barrel goes home up to f = 0.422, 0.424 and 0.424 on the 1.8, 2.25 and 2.8 m boards and
// stalls from 0.423, 0.425 and 0.425; with Shift-clicks, home up to 0.422, 0.420 and 0.420, stalling from 0.423, 0.422
// and 0.422. In each variant, of every board and plank laid in the notch and the winch wound seven turns, nine single
// turns 4 s apart, or two Shift-clicks, only the variant's own board solves; the longer ones are refused; the shorter
// stall with the noses on their feet, the barrel tipped 25 to 39 degrees (the 1.15 m plank in v2, at 54, before the
// barrel is on it). Two boards are never seated at once. Wound with nothing laid, the barrel ends on the lift's plate
// against the face; the lift then takes it to 39, 54 and 72 cm, 25 cm under the deck each time, and winding again,
// lowering and lifting again, or lifting while winding leave it there. A crate at the face or out on the quay stops it,
// as do two planks stacked on the plate, planks laid as steps, or a crate and a plank as steps. With the lift raised
// three or six stops first, the variant's board solves wherever it still fits over the plate (six stops up in v0 it is
// refused), and no other board does. A plank whose foot lands on the plate holds the plate on its stop however the
// crank is turned, and does not move. The solution solves with 1, 6 or 20 steps between its actions; wound a turn or
// two before the board is laid,
// the barrel is drawn in over where the board's foot goes and the board is refused or stalls, until a reset. A free
// board pushed about the deck by the edge never gets past the railing, and a board set level against the railing from
// the quay side and let fall, or balanced on the top rail or a post and pushed out, does not solve. Let fall onto a
// board seated in the notch, a board lies on its head as if seated itself: only the variant's own board on a wrong one
// solves so, never a wrong board. Left alone a minute nothing moves 0.3 mm; solved, it holds.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const D = 180 / Math.PI;
const BACK = -3.7; // the back wall
const FACE = -1.6; // the dock's face
const BW = 0.45, BT = 0.045; // every board and plank: width and thickness
const BOARD_MU = 0.1; // planed oak
// A board in the notch stands with its head this much proud of the deck, so a runner sliding up it passes over the
// deck's edge rather than catching on it.
const PROUD = 0.005;
// The railing along the deck's edge, open only at the notch: two posts there GATE apart, balusters at BALUSTERS out
// either side, the gaps all narrower than a board, so no board crosses the edge but seated in the notch; its top rail
// RAIL_H over the deck. Posts and balusters stand RAIL_OUT proud of the face, so a board pushed against them from the
// quay side stops short of the deck's edge and, let go, slides down the face.
const RAIL_H = 0.4, GATE = 0.42, RAIL_OUT = 0.02;
const POST = 0.08, BAL = 0.05;
const BALUSTERS = Array.from({ length: 11 }, (_, i) => 0.55 + 0.3 * i);
// The three long boards, each in use as something else, and the three short planks stacked by the dock.
const LONG = { 'bench top': 1.8, 'shelf board': 2.25, 'long board': 2.8 } as const;
const PLANKS = [1.45, 1.3, 1.15];

// The barrel, lashed upright on a sledge whose front, with the runners turned up into long noses, faces the dock (-z).
// Its origin is at the runners' feet; they run FRONT ahead of it and REAR behind, and the barrel stands BZ ahead of it,
// toward the front, so that a steep pull on the lashing ring cannot stand the sledge on its tail.
const FRONT = 0.4, REAR = 0.5, RH = 0.08, NOSE = 0.2, RX = 0.15; // runners: reach, height, the noses' reach, their x
const RL = FRONT + REAR, RZ = (REAR - FRONT) / 2; // the runners' length and middle
const SLED = 0.05, SW = 2 * (RX + 0.03); // the sledge's deck: its thickness, and its width, flush with the runners
const BZ = -0.08; // the barrel's middle on the sledge
const BR = 0.17, BH = 0.62; // the barrel: slim, so that it and its sledge pass the gate
const BARREL_MASS = 60;
const TIP = FRONT + NOSE; // from the origin to the noses' tips
const EYE: Vec3 = [0, 0.1, -(FRONT + 0.02)]; // the lashing ring on the sledge's front bar

// The winch on the deck: its drum's axle WH above the deck and 1.65 m behind the edge, pulling at most PULL of the
// barrel's weight; each click winds a full turn. A sill across the deck in front of it stops the barrel.
const WZ = BACK + 0.45, WH = 0.45, WR = 0.12;
const PULL = 0.45;
const TURNS = 10;
const SILL_Z = -3.0, SILL_H = 0.14;
const HOME_Z = SILL_Z + TIP + 0.004; // the barrel's origin with its noses against the sill

// The screw lift at the foot of the dock's face: a plate on a screw, raised by a crank in twelve half turns to
// LIFT_GAP under the deck.
const PLATE: Vec3 = [0.8, 0.025, 1.15];
const PLATE_Z = FACE + 0.015 + PLATE[2] / 2;
const LIFT_STOPS = 12, LIFT_GAP = 0.25;
const CRANK: Vec3 = [0.75, 0.95, FACE + 0.3];

const OAK = '#b98a5a', PINE = '#d8b27a', IRON = '#5d6168', STONE = '#b9b2a4', DARK = '#3a3532', TIMBER = '#8c6a48';

/** Each version: the deck's height, and how far out from the dock's face the sledge's noses stand. */
interface Version { h: number; out: number }
const VARIANTS: readonly Version[] = [
  { h: 0.64, out: 1.92 },
  { h: 0.791, out: 2.39 },
  { h: 0.975, out: 2.88 },
];

/**
 * A board of length `L` laid in the notch at the deck's edge: the upper edge of its top face on the edge, its foot on
 * whatever is under it (the lift's plate, lowered, or the quay). Its tilt (radians), its middle, and where its foot
 * lands, out from the face.
 */
function ramp(L: number, h: number): { a: number; at: Vec3; foot: number } {
  const head = h + PROUD;
  let a = 0, foot = 0;
  for (let k = 0; k < 2; k++) {
    const under = k === 1 && foot < PLATE_Z + PLATE[2] / 2 - FACE ? PLATE[1] : 0;
    a = trig.asin(Math.min(1, head / L));
    for (let i = 0; i < 60; i++) a = trig.asin(Math.min(1, (head - under - BT * trig.cos(a)) / L));
    foot = L * trig.cos(a) - BT * trig.sin(a);
  }
  const s = trig.sin(a), c = trig.cos(a);
  return { a, at: [0, head - (BT / 2) * c - (L / 2) * s, FACE - (BT / 2) * s + (L / 2) * c], foot };
}

export default defineRoom({
  id: 'barrel-and-dock',
  number: 182,
  title: 'Barrel and dock',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'out-of-the-box'],
  goal: 'Get the barrel onto the dock, into its outline.',
  notes: 'The winch winds its cable in on its drum, and pulls only so hard. The crank screws the lift\'s plate up and down. The boards, the planks, the crates and the things on them can be carried, and a board or plank fits the notch at the deck\'s edge.',
  palette: 'harbour',
  dressing: { rug: false, plants: false },
  size: [7.4, 3.4, 7.4],
  spawn: { at: [1.9, 2.9], look: [-0.3, 0.7, -1.9] },
  variants: VARIANTS,
  solution: (v) => {
    const board = (['bench top', 'shelf board', 'long board'] as const)[VARIANTS.indexOf(v)];
    return [
      { take: board },
      // Pointing out from the dock: the long board lies along the front wall and is turned a quarter turn.
      { put: board, at: ramp(LONG[board], v.h).at, rot: [0, 0, 0] },
      { click: 'winch', times: 7 },
    ];
  },
  build(r, { h, out }) {
    // --- The dock along the back wall: a timber deck on a stone face, with a notch at the middle of its edge, iron
    // lined, where a board's head goes.
    const deckD = FACE - BACK;
    const dock = r.body({
      name: 'dock', at: [0, 0, 0], fixed: true, color: STONE,
      parts: [
        part.box([7.4, h - 0.06, deckD], { at: [0, (h - 0.06) / 2, (BACK + FACE) / 2] }),
        part.box([7.4, 0.06, deckD], { at: [0, h - 0.03, (BACK + FACE) / 2], color: '#a88866' }),
        ...Array.from({ length: 9 }, (_, i) => part.box([7.4, 0.004, 0.006], { at: [0, h + 0.001, FACE - 0.22 * (i + 1)], color: '#7d634a', visualOnly: true, unlined: true })),
        // the coping along the edge, and the notch in it
        part.box([7.4, 0.004, 0.09], { at: [0, h + 0.001, FACE - 0.045], color: '#6f5a46', visualOnly: true, unlined: true }),
        part.box([0.47, 0.07, 0.004], { at: [0, h - 0.035, FACE + 0.002], color: DARK, visualOnly: true, unlined: true }),
        ...[-1, 1].map((s) => part.box([0.03, 0.08, 0.012], { at: [s * 0.25, h - 0.04, FACE + 0.006], color: IRON, visualOnly: true })),
        part.box([0.53, 0.012, 0.012], { at: [0, h - 0.08, FACE + 0.006], color: IRON, visualOnly: true }),
        // the railing: a post either side of the notch, balusters along the rest of the edge, a top rail on them
        ...[-1, 1].map((s) => part.box([POST, RAIL_H, POST], { at: [s * (GATE + POST) / 2, h + RAIL_H / 2, FACE + RAIL_OUT - POST / 2], color: IRON })),
        ...[-1, 1].flatMap((s) => BALUSTERS.map((x) => part.box([BAL, RAIL_H - 0.06, BAL], { at: [s * x, h + (RAIL_H - 0.06) / 2, FACE + RAIL_OUT - BAL / 2], color: TIMBER }))),
        ...[-1, 1].map((s) => part.box([3.7 - GATE / 2 - POST, 0.06, 0.07], { at: [s * (3.7 + GATE / 2 + POST) / 2, h + RAIL_H - 0.03, FACE + RAIL_OUT - 0.035], color: TIMBER })),
        // timber fenders down the face
        ...[-3.1, -2.0, -1.0, 1.0, 2.0, 3.1].map((x) => part.box([0.14, h - 0.08, 0.004], { at: [x, (h - 0.08) / 2, FACE + 0.002], color: TIMBER, visualOnly: true, unlined: true })),
      ],
    });

    // --- The winch on the deck: two posts, the drum between them, a crank on its right end, and a sill in front.
    const dy = h + WH;
    const frame = r.body({
      name: 'winch frame', at: [0, 0, 0], fixed: true, color: TIMBER,
      parts: [
        ...[-1, 1].map((s) => part.box([0.1, WH + 0.2, 0.12], { at: [s * 0.45, h + (WH + 0.2) / 2, WZ] })),
        part.box([1.0, 0.08, 0.12], { at: [0, h + WH + 0.24, WZ] }),
        part.box([1.0, SILL_H, 0.12], { at: [0, h + SILL_H / 2, SILL_Z - 0.06] }),
        ...[-1, 1].map((s) => part.box([0.1, 0.1, SILL_Z - 0.12 - WZ + 0.06], { at: [s * 0.45, h + 0.05, (SILL_Z - 0.12 + WZ - 0.06) / 2] })),
      ],
    });
    const drum = r.body({
      name: 'drum', at: [0, dy, WZ], mass: 25, role: 'worked', angularDamping: 4,
      parts: [
        part.cylinder(WR, 0.7, { rot: [0, 0, 90] }),
        ...[-1, 1].map((s) => part.cylinder(WR + 0.06, 0.03, { at: [s * 0.36, 0, 0], rot: [0, 0, 90] })),
        part.cylinder(0.02, 0.94, { rot: [0, 0, 90], color: IRON, visualOnly: true }),
      ],
    });
    const winch = r.hinge(frame, drum, {
      at: [0, dy, WZ], axis: [1, 0, 0], stops: Array.from({ length: TURNS + 1 }, (_, i) => i * 2 * Math.PI),
      stiffness: 400, damping: 400, maxForce: PULL * BARREL_MASS * 9.81 * WR,
      handle: { name: 'winch', at: [0.5, 0, 0], normal: [1, 0, 0] },
    });

    // --- The barrel on its sledge, out on the quay in line with the notch, its noses `out` from the face.
    const z0 = FACE + out + TIP;
    const prof: [number, number][] = [[0, 0], [0.3, 0.01], [0.6, 0.03], [1, 0.07]];
    const nose = (x: number): PartDef => part.hull([
      ...prof.flatMap(([f, y]) => [-1, 1].map((s) => [x + s * 0.03, y, -FRONT - NOSE * f] as Vec3)),
      ...[-1, 1].flatMap((s) => [[x + s * 0.03, RH, -FRONT - NOSE], [x + s * 0.03, RH, -FRONT + 0.02], [x + s * 0.03, 0, -FRONT + 0.02]] as Vec3[]),
    ], { color: IRON });
    const barrel = r.body({
      name: 'barrel', at: [0, 0, z0], mass: BARREL_MASS, friction: 0, angularDamping: 0.5, color: '#9a6a3c',
      parts: [
        ...[-1, 1].map((s) => part.box([0.06, RH, RL], { at: [s * RX, RH / 2, RZ], color: IRON })),
        ...[-1, 1].map((s) => nose(s * RX)),
        part.box([SW, SLED, RL], { at: [0, RH + SLED / 2, RZ], color: TIMBER }),
        part.box([SW, 0.04, 0.04], { at: [0, RH + 0.02, EYE[2] + 0.04], color: TIMBER, visualOnly: true }),
        part.cylinder(BR, BH, { at: [0, RH + SLED + BH / 2, BZ] }),
        part.cylinder(BR + 0.012, BH * 0.5, { at: [0, RH + SLED + BH / 2, BZ], visualOnly: true }),
        ...[0.08, 0.92].map((f) => part.cylinder(BR + 0.005, 0.03, { at: [0, RH + SLED + BH * f, BZ], color: IRON, visualOnly: true })),
        ...[0.32, 0.68].map((f) => part.cylinder(BR + 0.016, 0.03, { at: [0, RH + SLED + BH * f, BZ], color: IRON, visualOnly: true })),
        part.cylinder(0.03, 0.012, { at: EYE, rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ],
    });
    r.cable({
      points: [[frame, [0, dy - WR, WZ]], [dock, [0, h + 0.012, FACE], { over: true }], [barrel, [0, EYE[1], z0 + EYE[2]]]],
      drum: { joint: winch, radius: WR },
    });

    // --- The screw lift at the foot of the face, under the notch: a plate on a screw, and a crank on a post beside it.
    const top = h - LIFT_GAP - PLATE[1];
    const housing = r.body({
      name: 'lift post', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        part.box([0.12, CRANK[1] + 0.08, 0.12], { at: [CRANK[0], (CRANK[1] + 0.08) / 2, CRANK[2]] }),
        part.box([0.24, 0.07, 0.2], { at: [CRANK[0] - 0.06, 0.035, CRANK[2]] }),
      ],
    });
    const plate = r.body({
      name: 'lift', at: [0, PLATE[1] / 2 + 0.001, PLATE_Z], mass: 30, role: 'worked', friction: 0.6, color: '#7f8a93',
      parts: [
        part.box(PLATE),
        part.cylinder(0.05, top + 0.1, { at: [0, -PLATE[1] / 2 - (top + 0.1) / 2, 0], color: IRON, visualOnly: true }),
        ...[-1, 1].map((s) => part.box([0.012, 0.004, PLATE[2] - 0.04], { at: [s * 0.3, PLATE[1] / 2 + 0.001, 0], color: IRON, visualOnly: true, unlined: true })),
      ],
    });
    const crankBody = r.body({
      name: 'crank', at: [CRANK[0], CRANK[1], CRANK[2] + 0.075], mass: 2, role: 'worked',
      parts: [part.cylinder(0.11, 0.03, { rot: [90, 0, 0] }), part.cylinder(0.02, 0.05, { at: [0, 0, -0.035], rot: [90, 0, 0], visualOnly: true })],
    });
    const crank = r.hinge(housing, crankBody, {
      at: [CRANK[0], CRANK[1], CRANK[2] + 0.075], axis: [0, 0, 1], stops: Array.from({ length: LIFT_STOPS + 1 }, (_, i) => i * Math.PI),
      stiffness: 300, damping: 300, maxForce: 200,
      handle: { name: 'lift crank', at: [0.08, 0, 0.015], normal: [0, 0, 1] },
    });
    // The plate steps with the crank, as one part: held back, both give up, so the crank never winds up a stroke the
    // plate then makes all at once. It comes to each stop slowly and without overshoot (a second's time constant), so
    // it never throws what it carries.
    r.slide(housing, plate, {
      at: [0, PLATE[1] / 2 + 0.001, PLATE_Z], axis: [0, 1, 0], stops: Array.from({ length: LIFT_STOPS + 1 }, (_, i) => (i * top) / LIFT_STOPS),
      stiffness: 1000000, damping: 1000000, maxForce: 1500, with: crank, handle: false,
    });

    // --- The boards. Each long board is in use: the workbench's top, with tools on it, by the left wall; a shelf on
    // brackets on the right wall, with tins on it; and a seat across two crates by the front wall, with a coil of rope
    // on it. The short planks lie stacked on the quay to the right of the lift.
    const board = (name: string, L: number, at: Vec3, rot: Vec3, color: string) => {
      const b = r.body({
        name, at, rot, mass: 600 * BW * BT * L, carry: true, friction: BOARD_MU, color,
        parts: [
          part.box([BW, BT, L]),
          ...[-0.12, 0.12].map((x) => part.box([0.004, 0.002, L - 0.04], { at: [x, BT / 2 + 0.001, 0], color: '#a0784e', visualOnly: true, unlined: true })),
        ],
      });
      const p = ramp(L, h);
      // The notch takes a board lying flat and pointing out from the dock, at any slope: its length decides how steep
      // it lies there, not the hand that lays it.
      r.seat({ name: `notch for ${name}`, body: dock, at: p.at, rot: [p.a * D, 0, 0], attach: 'weld', accepts: [b], orient: { spin: [1, 0, 0] } });
      return b;
    };

    // The workbench by the left wall.
    const BENCH: Vec3 = [-3.3, 0.86, 0.35];
    r.body({
      name: 'bench frame', at: [0, 0, 0], fixed: true, color: TIMBER,
      parts: [
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.07, BENCH[1] - BT, 0.07], { at: [BENCH[0] + sx * 0.17, (BENCH[1] - BT) / 2, BENCH[2] + sz * 0.75] }))),
        ...[-1, 1].map((sx) => part.box([0.07, 0.08, 1.6], { at: [BENCH[0] + sx * 0.17, BENCH[1] - BT - 0.04, BENCH[2]] })),
        part.box([0.42, 0.03, 1.5], { at: [BENCH[0], 0.25, BENCH[2]] }),
      ],
    });
    board('bench top', LONG['bench top'], [BENCH[0], BENCH[1] - BT / 2 + 0.001, BENCH[2]], [0, 0, 0], OAK);
    r.body({
      name: 'mallet', at: [BENCH[0] + 0.05, BENCH[1] + 0.002, BENCH[2] - 0.45], rot: [0, 30, 0], mass: 1.2, carry: true, color: '#8a5a3a',
      parts: [part.box([0.09, 0.09, 0.16], { at: [0, 0.045, 0] }), part.box([0.03, 0.03, 0.3], { at: [0, 0.045, 0.23], color: PINE })],
    });
    r.body({
      name: 'plane', at: [BENCH[0] - 0.05, BENCH[1] + 0.002, BENCH[2] + 0.35], rot: [0, -10, 0], mass: 1.8, carry: true, color: '#9b7b55',
      parts: [part.box([0.07, 0.06, 0.24], { at: [0, 0.03, 0] }), part.box([0.03, 0.05, 0.05], { at: [0, 0.085, -0.04], color: IRON })],
    });
    r.body({
      name: 'nail box', at: [BENCH[0] + 0.04, BENCH[1] + 0.002, BENCH[2] + 0.0], mass: 2.5, carry: true, color: '#a9746a',
      parts: [part.box([0.16, 0.08, 0.12], { at: [0, 0.04, 0] })],
    });

    // The shelf on the right wall.
    const SHELF: Vec3 = [3.7 - 0.04 - BW / 2, 1.3, 0.25];
    r.body({
      name: 'brackets', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [-0.75, 0.75].flatMap((dz) => [
        part.box([BW - 0.02, 0.03, 0.03], { at: [SHELF[0] + 0.01, SHELF[1] - BT - 0.015, SHELF[2] + dz] }),
        part.box([0.03, 0.3, 0.03], { at: [3.7 - 0.02, SHELF[1] - BT - 0.15, SHELF[2] + dz] }),
      ]),
    });
    board('shelf board', LONG['shelf board'], [SHELF[0], SHELF[1] - BT / 2 + 0.001, SHELF[2]], [0, 0, 0], PINE);
    [[-0.6, '#4f8fbf'], [-0.35, '#d9a23f'], [0.55, '#c85f52']].forEach(([dz, color], i) => r.body({
      name: `tin ${i + 1}`, at: [SHELF[0] - 0.04, SHELF[1] + 0.002, SHELF[2] + (dz as number)], mass: 1.5, carry: true, color: color as string,
      parts: [part.cylinder(0.075, 0.15, { at: [0, 0.075, 0] })],
    }));

    // The seat by the front wall: the long board across two empty crates.
    const SEAT: Vec3 = [-1.7, 0.45, 3.25];
    const crate = (name: string, x: number) => r.body({
      name, at: [x, 0, SEAT[2]], mass: 15, carry: true, friction: 0.6, color: '#c49a64',
      parts: [
        part.box([0.45, 0.45, 0.45], { at: [0, 0.225, 0] }),
        ...[-1, 1].map((s) => part.box([0.452, 0.06, 0.004], { at: [0, 0.225 + s * 0.12, 0.226], color: '#9c7646', visualOnly: true, unlined: true })),
      ],
    });
    crate('crate 1', SEAT[0] - 1.0);
    crate('crate 2', SEAT[0] + 1.0);
    board('long board', LONG['long board'], [SEAT[0], SEAT[1] + BT / 2 + 0.001, SEAT[2]], [0, 90, 0], '#c79a63');
    r.body({
      name: 'rope', at: [SEAT[0] + 0.4, SEAT[1] + BT + 0.002, SEAT[2]], mass: 3, carry: true, color: '#d6c08a',
      parts: [part.cylinder(0.17, 0.08, { at: [0, 0.04, 0] }), part.cylinder(0.08, 0.082, { at: [0, 0.041, 0], color: '#a8935e', visualOnly: true })],
    });

    // The short planks, stacked on the quay to the right of the lift, the longest at the bottom.
    PLANKS.forEach((L, i) => board(`plank ${i + 1}`, L, [1.75 + i * 0.04, BT / 2 + 0.001 + i * (BT + 0.002), -0.55 + i * 0.05], [0, 0, 0], PINE));

    r.goal(r.outline(barrel, { at: [0, h, HOME_Z], horizontal: 0.15, vertical: 0.04, angle: 8 }));
  },
});
