//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Seesaw and sluice: a jack pushes down on what it stands on as hard as it pushes up on what it lifts.
//
// A sluice gate sits on its sill in a glass booth at the back of the room. It hangs by a chain from the far arm of a
// heavy plank that rocks like a seesaw on a stone pier; the plank's near arm, outside the glass, lies level a metre up
// under a long oak beam on two posts. A screw jack waits on its stand: each quarter turn of its crank screws it
// 1.55 cm taller, and the twelfth takes it to the top of its 18 cm screw. It fits seven sockets: its stand, a plinth
// under the near arm, and five alike along the top of the near arm under the beam, 34, 56, 95, 123 and 200 cm out
// from the pier. On the plinth, where a jack belongs, it lifts the near arm; the far arm dips, the chain goes slack
// and the gate stays on its sill. A 3 kg sack on the near arm does nothing: every gate outweighs it, and the jack with
// it. On top of the plank, the jack's saddle meets the beam after 3 cm, and from then on the jack can only grow by
// driving its own end of the plank down, which raises the gate.
//
// Which of the five sockets is a trade, as on any lever. The jack pushes hard but short: its screw gives up at
// 1400 N, and has 15 cm left once the saddle meets the beam. Close to the pier the plank swings far for those 15 cm
// but the jack has little purchase on it; far out it has purchase but swings the plank little. From the sockets, out
// from the pier, the jack lifts a gate of up to 37, 56, 97, 127 and 208 kg, and raises a light one 34.9, 28.8, 18.7,
// 14.7 and 9.3 cm: from socket 1 until the near arm comes down on the plinth, from the rest until the screw runs out.
// So the gate's weight rules out the sockets too close in and its outline's height those too far out, and in each
// variant only one socket gives both.
//
// Variants. Every gate is of one stuff, so its thickness shows its weight; its outline shows how far it must rise.
// The answers are the first, third and fifth sockets. The second and fourth are no variant's answer; they look and
// work like the others, so that no two answers sit side by side: from each answer to the next is two seats, with a
// socket between that is wrong in every variant, and a near miss of one seat opens nothing.
// - v0: a thin gate (28.5 kg, 3.4 cm thick) whose outline stands 35 cm up. Socket 1 raises it home; socket 2, the
//   best of the rest, leaves it 28.8 cm up, 3.2 cm short of the reach of its outline.
// - v1: a middling gate (77 kg, 9.3 cm) whose outline stands 19.6 cm up. Socket 3 raises it 18.5 cm; sockets 1 and 2
//   meet the beam and stall with the gate on its sill, and socket 4 raises it 14.7 cm, 1.9 cm short of the reach.
// - v2: a thick gate (165.5 kg, 19.9 cm) whose outline stands 9 cm up. Socket 5 works; sockets 1 to 4 stall.
// The goal takes the gate within 3 cm of its outline's height. v0's and v2's outlines stand where their sockets leave
// the gate; v1's stands 1.1 cm above where socket 3 leaves it, so that socket 3 is 1.9 cm inside the reach and socket
// 4 as far outside it. The twelfth quarter turn runs the screw just past its top, so the socket's screw is pressed hard
// on its end stop (or, in socket 1, the plank on the plinth) and the gate ends where any more turns would leave it.
// Each variant's socket is, in the others, too close in for that gate's weight or too far out for its lift, so no
// solution opens another: socket 1 opens only v0, socket 3 only v1, socket 5 only v2, and sockets 2 and 4 and the
// plinth none. Each gate sits about 1.26 times inside the limits either side of it, the sack counted where it helps
// most: v0's 28.5 kg is 1.29 under socket 1's 36.9 kg and 1.30 over the 22 kg that the jack resting in socket 5 tips
// with the sack beside it; v1's 77 kg is 1.26 under socket 3's 97.3 kg and 1.27 over socket 2's 60.8 kg with the sack
// on the plank's tip (1.37 over its 56 kg without); v2's 165.5 kg is 1.26 under socket 5's 208.4 kg and 1.26 over
// socket 4's 131.6 kg with the sack (1.31 over its 126.8 kg without).
//
// A player tells the variants apart by looking: the gate's thickness and how far up its outline stands. Or by trying,
// cheaply and undoably: from a socket too close in the jack meets the beam and goes no further, and from one too far
// out the gate stops short of its outline at the top of the screw. A wrong socket keeps nothing: the jack taken out
// lets its screw run free and the plank and the gate drop back.
//
// How the jack works: every socket has a screw in it, hidden in the plinth, the floor or an iron shoe under the
// plank, and the jack's crank turns the screw of whichever socket the jack stands in (one hidden shaft under the
// floor, coupled to a socket's screw while the jack is seated in that socket), so the whole jack rides up its
// socket's screw. Set in a socket, the jack's narrow boss sits down in a recess on a pad on the screw's nut plate,
// fixed to it; a sack set on a socket rests on the rim. A jack set down anywhere but the plinth or the plank goes back
// to its stand, so it always stands where its crank works.
//
// The crank winds on for sixty turns, so a socket's screw can always be wound up from wherever the crank stands when
// the jack is set in; at the start it refuses to turn back, as a jack screwed right down does. A screw's motor is
// held to 1400 N, the jack's strength, the same in every variant: pressed harder, the screw stands still and the
// crank winds on without it, as it does past the top of the screw, and nothing is stored up: the jack carried to
// another socket takes up from wherever the crank then stands. An iron counterweight bolted under the far arm
// balances the five sockets' screws on the near arm, so the bare plank leans on the chain with only 2 kg of the
// gate's weight and the jack's strength alone decides what each socket lifts. Each solution sets the jack in its
// socket and winds the crank twelve quarter turns, to the top of the screw.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

/**
 * A version of the room. The gate weighs `gate` kg, its thickness showing it, and its outline stands `lift` m above
 * it; `socket` is the socket on the plank (0 nearest the pier) whose jack raises it there.
 */
interface Variant { gate: number; lift: number; socket: number }

const IRON = '#5d6770', SCREW = '#7d8790', OAK = '#a5794c', TIMBER = '#8a6844', STONE = '#b9b4aa';

// The seesaw runs along x at the back of the room; its top lies level 1 m up, pivoted on the pier.
const PX = 0.2, PY = 0.92, Z0 = -2.2; // the pivot
const PT = 0.16, PW = 0.22; // plank thickness, width
const NEAR = 2.14, FAR = 1.35; // how far the plank reaches either side of the pivot
const TOP = PY + PT / 2, UNDER = PY - PT / 2;
const SOCKETS = [0.34, 0.56, 0.95, 1.23, 2.0]; // the sockets on the plank, out from the pivot along the near arm
const LINK = 1.25; // pivot to the chain, along the far arm
const PLINTH = 1.615; // the plinth under the near arm, out from the pivot
const CW = { at: 1.05, mass: 65.2, size: [0.3, 0.14, 0.18] as Vec3 }; // the counterweight under the far arm

// Sockets: a nut plate flush with the surface, a pad on it in a recess, a rim round the recess.
const HOLE = 0.14, RIM = 0.05, RIM_SIDE = 0.035, NUT = 0.12, NUT_T = 0.03;
const PAD = 0.1, PAD_T = 0.018;
const SEAT_UP = PAD_T + 0.002; // from the nut plate's top to where the jack's boss sits
const STROKE = 0.18, QUARTERS = 12;
const FORCE = 1400; // the most a socket's screw pushes, N
const LEAD = 0.0155; // per quarter turn: the twelfth takes the screw just past its top, so it ends there pressed hard
const JACK_H = 0.5; // the jack closed, from its boss to the top of its saddle
const GAP = 0.03; // the closed jack's saddle under the beam
const FACING: Vec3 = [0, -90, 0]; // the jack's crank faces the room

// The plinth puts the jack's head GAP under the plank; the beam is GAP over it on the plank.
const PLINTH_Y = UNDER - GAP - JACK_H - SEAT_UP + 0.002;
const BEAM_Y = TOP + SEAT_UP + JACK_H + GAP; // the beam's underside

// The gate: in its guides behind the far arm, on its sill; the chain is taut at rest and slackens if the far arm dips.
const GW = 0.9, GH = 0.42, G0 = 0.04;
const GATE_DENSITY = 2200; // kg per cubic metre: every gate is of one stuff, so its thickness shows its weight
const GZ = Z0 - 0.3; // the gate's plane, behind the plank, under an arm off the plank's far end
const BACK = -3;

const STAND: Vec3 = [1.35, 0.08, -0.95]; // the stand's socket: x, surface, z
const BENCH: Vec3 = [-1.2, 0.55, -0.9];

export default defineRoom({
  id: 'brace-the-jack',
  number: 103,
  title: 'Seesaw and sluice',
  group: 'Screws and wedges',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Raise the sluice gate into its outline.',
  notes: 'The jack fits over a socket: on its stand, on the plinth under the plank, or on the plank under the oak beam. Each turn of its crank screws it taller, until its screw runs out, and it pushes only so hard. The plank rocks on the stone pier; its far end holds the gate by a chain.',
  palette: 'harbour',
  size: [7, 3, 6],
  spawn: { at: [0.3, 1.1], look: [0.25, 0.75, Z0] },
  variants: [
    { gate: 28.5, lift: 0.35, socket: 0 },
    { gate: 77, lift: 0.196, socket: 2 },
    { gate: 165.5, lift: 0.09, socket: 4 },
  ] as Variant[],
  solution: (v) => [
    { take: 'jack' },
    { put: 'jack', at: [PX + SOCKETS[v.socket], TOP + SEAT_UP - 0.002, Z0] },
    { click: 'crank', times: QUARTERS },
  ],
  build(r, v) {
    // The jack's screw: one hidden shaft, wound from its start up to sixty turns on. Each socket's screw follows it
    // while the jack stands in that socket, picking up from wherever the shaft is when the jack is set in.
    const shaft = r.body({ name: 'jack shaft', at: [0, -0.6, 0], mass: 5, parts: [part.cylinder(0.2, 0.05, { rot: [0, 0, 90] })] });
    const quarters = 240;
    const crank = r.hinge(r.room, shaft, {
      at: [0, -0.6, 0], axis: [1, 0, 0], stops: Array.from({ length: quarters + 1 }, (_, i) => (i * Math.PI) / 2),
      stiffness: 300, damping: 90, maxForce: 200, handle: false,
    });

    // A rim round a socket's recess, as parts of the body the socket is in (coordinates in that body's frame).
    const rimParts = (x: number, z: number, surface: number): PartDef[] => {
      const side = RIM_SIDE, w = HOLE + 2 * side, y = surface + RIM / 2, o = (HOLE + side) / 2;
      return [
        part.box([w, RIM, side], { at: [x, y, z - o], color: IRON }),
        part.box([w, RIM, side], { at: [x, y, z + o], color: IRON }),
        part.box([side, RIM, HOLE], { at: [x - o, y, z], color: IRON }),
        part.box([side, RIM, HOLE], { at: [x + o, y, z], color: IRON }),
      ];
    };
    // A socket in `parent` at world (x, z), its nut plate's top flush with `surface`, and the seat `seat` on its nut.
    // Its screw follows the crank while the jack is seated there, and runs free while it is not. Returns the nut.
    const socket = (name: string, seat: string, parent: BodyRef, x: number, z: number, surface: number): BodyRef => {
      const ny = surface - NUT_T / 2;
      const threads: PartDef[] = [];
      for (let d = 0.02; d < STROKE; d += 0.03) threads.push(part.cylinder(0.034, 0.008, { at: [0, -NUT_T / 2 - d, 0], color: SCREW, visualOnly: true }));
      const nut = r.body({
        name: `${name} screw`, at: [x, ny, z], mass: 10, color: SCREW, friction: 0.6,
        parts: [
          part.box([NUT, NUT_T, NUT]),
          part.box([PAD, PAD_T, PAD], { at: [0, NUT_T / 2 + PAD_T / 2, 0], color: '#4b545c' }),
          part.cylinder(0.028, STROKE, { at: [0, -NUT_T / 2 - STROKE / 2, 0], visualOnly: true }),
          ...threads,
        ],
      });
      const screw = r.slide(parent, nut, { at: [x, ny, z], axis: [0, 1, 0], limits: [0, STROKE], friction: 40, stiffness: 500000, damping: 20000, maxForce: FORCE });
      r.couple(crank, screw, LEAD / (Math.PI / 2), 0, { clutch: { joint: { id: `seat:${seat}`, body: 'jack' }, engaged: 0 } });
      return nut;
    };

    // The stone pier and the plank on it.
    const pier = r.body({
      name: 'pier', at: [PX, 0, Z0], fixed: true, color: STONE,
      parts: [
        part.box([0.42, 0.06, 0.42], { at: [0, 0.03, 0] }),
        part.box([0.34, 0.7, 0.34], { at: [0, 0.41, 0] }),
        ...[-1, 1].map((s) => part.box([0.14, 0.3, 0.03], { at: [0, PY - 0.08, s * (PW / 2 + 0.03)], color: IRON })),
        part.cylinder(0.025, PW + 0.12, { at: [0, PY, 0], rot: [90, 0, 0], color: IRON }),
      ],
    });
    const shoeD = STROKE - (PT - NUT_T) + 0.015, arm = Z0 - GZ;
    const plank = r.body({
      name: 'plank', at: [PX, PY, Z0], mass: 47, color: TIMBER, friction: 0.7,
      parts: [
        part.box([NEAR + FAR, PT, PW], { at: [(NEAR - FAR) / 2, 0, 0] }),
        ...SOCKETS.flatMap((d) => [
          ...rimParts(d, 0, PT / 2),
          // The iron shoe under the socket, round its screw.
          part.box([0.12, shoeD, 0.12], { at: [d, -PT / 2 - shoeD / 2, 0], color: IRON }),
        ]),
        // Straps round the timber, and the arm off the far end that the chain hangs from.
        ...[-0.95, -0.5, 0.755, 1.43, 1.8].map((u) => part.box([0.04, PT + 0.012, PW + 0.012], { at: [u, 0, 0], color: IRON, visualOnly: true })),
        part.box([0.06, 0.05, arm + 0.03], { at: [-LINK, -PT / 2 + 0.025, -(arm + 0.03) / 2], color: IRON }),
      ],
    });
    r.hinge(pier, plank, { at: [PX, PY, Z0], axis: [0, 0, 1], limits: [-0.36, 0.36], friction: 0.6 });
    // The iron counterweight bolted under the far arm, which balances the sockets on the near arm.
    const cw = r.body({
      name: 'counterweight', at: [PX - CW.at, UNDER - CW.size[1] / 2, Z0], mass: CW.mass, color: IRON,
      parts: [part.box(CW.size)],
    });
    r.weld(plank, cw);
    const plankNuts = SOCKETS.map((d, i) => socket(`plank socket ${i + 1}`, `plank socket ${i + 1}`, plank, PX + d, Z0, TOP));

    // The plinth under the near arm, between the sockets' shoes.
    const plinth = r.body({
      name: 'plinth', at: [PX + PLINTH, 0, Z0], fixed: true, color: STONE,
      parts: [part.box([0.32, PLINTH_Y, 0.32], { at: [0, PLINTH_Y / 2, 0] }), ...rimParts(0, 0, PLINTH_Y)],
    });
    const plinthNut = socket('plinth socket', 'plinth socket', plinth, PX + PLINTH, Z0, PLINTH_Y);

    // The oak beam over the near arm, on two stout posts behind the plank. The jack's saddle slides along under it
    // as the plank tips.
    const b0 = SOCKETS[0] - 0.15, b1 = NEAR + 0.18, postZ = -0.42, postH = BEAM_Y + 0.34;
    r.body({
      name: 'oak beam', at: [PX, 0, Z0], fixed: true, color: OAK, friction: 0.1,
      parts: [
        part.box([b1 - b0, 0.2, 0.28], { at: [(b0 + b1) / 2, BEAM_Y + 0.1, 0] }),
        ...[b0 + 0.08, b1 - 0.08].flatMap((x) => [
          part.box([0.16, postH, 0.16], { at: [x, postH / 2, postZ] }),
          part.box([0.28, 0.05, 0.28], { at: [x, 0.025, postZ], color: STONE }),
          part.box([0.16, 0.14, 0.62], { at: [x, BEAM_Y + 0.27, postZ / 2 + 0.06] }),
        ]),
      ],
    });

    // The jack's stand: a low iron base with its own socket.
    const stand = r.body({
      name: 'stand', at: [STAND[0], 0, STAND[2]], fixed: true, color: '#6e7880',
      parts: [part.box([0.4, STAND[1], 0.4], { at: [0, STAND[1] / 2, 0] }), ...rimParts(0, 0, STAND[1])],
    });
    const standNut = socket('stand', 'stand socket', stand, STAND[0], STAND[2], STAND[1]);

    // The screw jack: a boss that drops into a socket, a foot, the barrel, the gearbox with the crank, and a
    // saddle on top that slides along under the beam. Its origin is the underside of the boss. The gearbox is
    // drawn only, so the jack's weight sits square over its boss.
    const jack = r.body({
      name: 'jack', at: [STAND[0], STAND[1] + SEAT_UP, STAND[2]], rot: FACING, mass: 10, carry: true, color: '#3f8fc4', friction: 0.15,
      parts: [
        part.box([0.09, 0.06, 0.09], { at: [0, 0.03, 0], color: IRON }),
        part.box([0.2, 0.03, 0.2], { at: [0, 0.075, 0] }),
        part.cylinder(0.065, 0.3, { at: [0, 0.24, 0] }),
        part.box([0.1, 0.12, 0.11], { at: [0.1, 0.2, 0], visualOnly: true }),
        part.cylinder(0.078, 0.03, { at: [0, 0.39, 0], color: IRON }),
        part.cylinder(0.03, 0.06, { at: [0, 0.42, 0], color: SCREW }),
        part.box([0.13, 0.025, 0.1], { at: [0, 0.4625, 0], color: IRON }),
        part.cylinder(0.025, 0.13, { at: [0, JACK_H - 0.025, 0], rot: [0, 0, 90], color: IRON }),
      ],
    });
    r.handle(jack, crank, { name: 'crank', sign: 1, at: [0.15, 0.2, 0], normal: [1, 0, 0], look: 'crank' });
    const seat = { attach: 'weld' as const, accepts: [jack], rot: FACING };
    plankNuts.forEach((c, i) => r.seat({ name: `plank socket ${i + 1}`, body: c, at: [PX + SOCKETS[i], TOP + SEAT_UP, Z0], radius: 0.12, ...seat }));
    r.seat({ name: 'plinth socket', body: plinthNut, at: [PX + PLINTH, PLINTH_Y + SEAT_UP, Z0], radius: 0.25, ...seat });
    r.seat({ name: 'stand socket', body: standNut, at: [STAND[0], STAND[1] + SEAT_UP, STAND[2]], radius: 8, holding: jack, ...seat });

    // The gate in its guides on the sill, the culvert behind it, and the chain up to the arm on the plank.
    const GT = v.gate / (GATE_DENSITY * GW * GH);
    const gateParts: PartDef[] = [part.box([GW, GH, GT], { color: '#b98a5e' })];
    for (let i = 1; i < 4; i++) gateParts.push(part.box([GW - 0.02, 0.008, 0.004], { at: [0, -GH / 2 + (i * GH) / 4, GT / 2], color: '#8d6643', visualOnly: true }));
    for (const x of [-0.28, 0.28]) gateParts.push(part.box([0.06, GH + 0.004, 0.012], { at: [x, 0, GT / 2 + 0.006], color: IRON, visualOnly: true }));
    gateParts.push(part.box([0.05, 0.05, 0.03], { at: [0, GH / 2 + 0.02, 0], color: IRON, visualOnly: true }));
    const gy = G0 + GH / 2, gx = PX - LINK;
    const gate = r.body({ name: 'gate', at: [gx, gy, GZ], mass: v.gate, friction: 0.4, parts: gateParts });
    r.slide(r.room, gate, { at: [gx, gy, GZ], axis: [0, 1, 0], limits: [0, 0.45], friction: 60 });
    r.rope(plank, gate, { anchorA: [gx, UNDER, GZ], anchorB: [gx, G0 + GH + 0.04, GZ] });
    const guideH = 0.62;
    r.body({
      name: 'sluice', at: [gx, 0, GZ], fixed: true, color: STONE,
      parts: [
        part.box([GW + 0.4, G0, 0.34], { at: [0, G0 / 2, 0] }),
        ...[-1, 1].flatMap((s) => [
          part.box([0.05, guideH, 0.04], { at: [s * (GW / 2 + 0.035), guideH / 2, -GT / 2 - 0.03], color: IRON }),
          part.box([0.05, guideH, 0.04], { at: [s * (GW / 2 + 0.035), guideH / 2, GT / 2 + 0.03], color: IRON }),
          part.box([0.03, guideH, GT + 0.1], { at: [s * (GW / 2 + 0.075), guideH / 2, 0], color: IRON }),
        ]),
        part.box([GW - 0.06, 0.55, 0.01], { at: [0, G0 + 0.3, BACK - GZ + 0.006], color: '#33393f', visualOnly: true }),
      ],
    });

    // The glass booth round the gate and the plank's far arm; a slot in its side lets the plank rock.
    const gh = 1.8, bx0 = -1.75, bx1 = PX - 0.36, bz = Z0 + 0.5, pane = 0.02;
    const slot = { y0: 0.69, y1: 1.15, half: 0.17 };
    const depth = bz - BACK;
    const side = (y0: number, y1: number, z0: number, z1: number): PartDef =>
      part.box([pane, y1 - y0, z1 - z0], { at: [bx1, (y0 + y1) / 2, (z0 + z1) / 2], clear: true });
    r.body({
      name: 'glass', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [
        part.box([bx1 - bx0, gh, pane], { at: [(bx0 + bx1) / 2, gh / 2, bz], clear: true }),
        part.box([pane, gh, depth], { at: [bx0, gh / 2, bz - depth / 2], clear: true }),
        side(0, slot.y0, BACK, bz),
        side(slot.y1, gh, BACK, bz),
        side(slot.y0, slot.y1, BACK, Z0 - slot.half),
        side(slot.y0, slot.y1, Z0 + slot.half, bz),
      ],
    });
    r.body({
      name: 'booth frame', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        ...[bx0, bx1].map((x) => part.box([0.05, gh, 0.05], { at: [x, gh / 2, bz] })),
        part.box([bx1 - bx0 + 0.05, 0.05, 0.05], { at: [(bx0 + bx1) / 2, gh, bz] }),
        ...[bx0, bx1].map((x) => part.box([0.05, 0.05, depth], { at: [x, gh, bz - depth / 2] })),
      ],
    });

    // The bench and the sack on it.
    r.body({
      name: 'bench', at: BENCH, fixed: true, color: '#b08a60',
      parts: [
        part.box([1.0, 0.05, 0.45], { at: [0, -0.025, 0] }),
        ...[-0.42, 0.42].flatMap((x) => [-0.17, 0.17].map((z) => part.box([0.05, BENCH[1] - 0.05, 0.05], { at: [x, -(BENCH[1] + 0.05) / 2, z] }))),
      ],
    });
    const sw = 0.3, sh = 0.16, sd = 0.22;
    r.body({
      name: 'sack', at: [BENCH[0], BENCH[1] + sh / 2 + 0.002, BENCH[2]], mass: 3, carry: true, color: '#cdb98f', friction: 0.9,
      parts: [part.hull([
        [-sw / 2, -sh / 2, -sd / 2], [sw / 2, -sh / 2, -sd / 2], [-sw / 2, -sh / 2, sd / 2], [sw / 2, -sh / 2, sd / 2],
        [-sw / 2 + 0.04, sh / 2, -sd / 2 + 0.04], [sw / 2 - 0.04, sh / 2, -sd / 2 + 0.04], [-sw / 2 + 0.04, sh / 2, sd / 2 - 0.04], [sw / 2 - 0.04, sh / 2, sd / 2 - 0.04],
        [-sw / 2 - 0.01, 0, 0], [sw / 2 + 0.01, 0, 0], [0, 0, -sd / 2 - 0.01], [0, 0, sd / 2 + 0.01],
      ])],
    });

    r.goal(r.outline(gate, { at: [gx, gy + v.lift, GZ], vertical: 0.03 }));
  },
});
