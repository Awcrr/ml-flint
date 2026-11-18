//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ram and vault: a wide, shallow tray on a steel floor, a ram that presses its front rim, and two iron ingots, a
// 20 kg block and a 10 kg slab, that go in any two of four sockets across the tray, two at each end.
//
// The tray runs between two guides, 8 mm clear at each end, into a glass-cased vault. The ram presses the front rim
// with a flat pusher 6 cm across, off to one side of the middle. A tray drags where its weight bears, and nearly all
// its weight is the ingots, so where the two of them sit sets the line of the drag: their centre of weight. A tray
// whose line falls on the pusher's face slides square, the face holding it so. One whose line falls off the face turns
// in its guides, its light end running ahead, until two opposite corners bear on them. The guides are greased as far as
// the back of the vault, so there such a tray slides on, 3 degrees askew; at the back they are dry, its corners grip
// there, harder the harder it is pushed, and the ram stalls with the tray 22 cm short of its outline (clicked fast, a
// tray's way can carry it on as far as its outline, but 4 degrees askew, and so it stays). So the answer is the pair
// that balances about the push, 20 kg some way to one side of the ram's line and 10 kg twice as far to the other; every
// other pair is a lever out of balance about it. The sockets stand 25 cm apart at each end with none in the middle, so
// the pairs' lines fall a third of a socket (8 cm) apart, from 42 cm left of the middle to 42 cm right, and each line
// but the middle one holds one pair alone (a middle socket would put two or three pairs on most lines). The nearest
// other lines fall 8 cm to either side of the answer's, off the face: inboard of the push the tray turns one way;
// outboard of it the load overcorrects and the tray turns the other way.
//
// Where the ram presses changes between three variants, and the answer with it (sockets counted from the left):
//     v0  36.8 cm right of the middle, between the third socket    the block in the fourth, the slab in the third
//         and the fourth
//     v1  15 cm left of the middle, between the second socket      the block in the first, the slab in the fourth
//         and the middle
//     v2  29.5 cm left of the middle, before the outer half of     the block in the second, the slab in the first
//         the second socket
// Their lines fall 42 cm right, 17 cm left and 33 cm left of the middle, two lines (17 cm) or more apart, so each
// answer played on another variant turns the tray and stalls it at the back. The block stands 8 cm outboard of the
// answer's line in v0, 33 cm outboard in v1 and 8 cm inboard in v2, the slab twice as far the other way. Any two
// answers have each ingot in a different socket, and one of them two or three sockets (75 cm or more) from where
// the other answer has it, so no answer is one ingot's move, or a shift of a socket, from another, and a ram misjudged
// by a line gives a pair that is no variant's answer. The tray balanced about its middle, the belief the room is built
// against, falls 15 cm or more off every push. A player tells the variants apart by where the ram's rod meets the rim,
// in view from the start, or by trying: one click with a wrong load turns the tray, which shows which way the load
// must move.
//
// A wrong load pushed home costs the reset, so no plan opens more than one variant. The tray it turns rides on to the
// dry guides and stalls there, beyond reach: the case is glazed, and a low aim through its mouth, a slot 3 cm over the
// ingots, reaches a tray at most 75 cm in, where the stall is 92 cm in. Short of that the ingots can be changed, and
// the answer set in a tray turned by a wrong load straightens it and slides; so the door opens only for the load the
// tray carries past reach, and that is one variant's answer or none. The dry guides stand 12 mm clear, 4 mm more than
// the greased ones: some loads nudge the tray sideways against a greased guide as they go in, and an answer must still
// enter the dry section without rubbing; a turned tray turns on there to 4 degrees before its corners bite. There the
// guide on the ram's side carries a rough lining (friction 4.9, against the other's 2.0), so that a tray turned by a
// line outboard of the push grips as hard at its back corner as one turned the other way. And the room's physics works
// its contacts four times a step: at the default the heavy ingots rattle on the light tray when the ram is struck at it
// again and again, and a stalled tray walks on through the dry guides, eased square while the ram is drawn back, and
// the door opens for a wrong load; worked four times, a stalled tray stays where it stalled.
//
// The ram gives 120 N. Each answer slides square at about 90 N, the bare drag of the loaded tray. The engine puts the
// working line 2 to 4 cm inboard of the centre of weight for a load off the middle, so each ram stands in the middle of
// the places from which its answer goes in square: 35 to 39 cm right for v0, 13 to 17 cm left for v1 and 28
// to 31 cm left for v2. The goal asks for the tray square in its outline (1.5 degrees), and a post in the vault right
// behind the ram's line stops the tray there. The tray stands on a pair of studs under each socket: the engine puts
// each contact's friction at the contact's middle, so one flat base would drag at its centre whatever it carried, while
// separate studs share the load, and the drag with it. The vault's roof stands too high for anything set on it to drop
// into a socket, so the ingots have to ride in.
//
// So the room can be played with its goal hidden, no ingot alone runs the tray square into its outline: with a ram
// whose line falls on a socket, either ingot alone in that socket would, and the tray would sit beyond reach with the
// door shut, only the goal's words saying both ingots must ride. Every ingot alone in every socket turns the
// tray in every variant (in v0 the nearest, the slab alone in the fourth socket, runs square only from 39.6 cm), so a
// tray square in its outline carries both, and the outline says all the goal asks. v0's answer keeps the rules above:
// it alone runs square from 34.8 to 38.8 cm (the nearest pair's line, the block in the third and the slab in the
// fourth, falls 8 cm inboard; outboard of it there is no pair's, only an ingot alone in the fourth socket), each ingot
// sits in a different socket from v1's and v2's, the block 75 cm or more from both, and a wrong load pushed partway is
// put right by setting the answer, as in the others.

import { any, defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

const PLATE = 0.02; // the steel floor plate's top
const W = 1.2, D = 0.35; // the tray, across and front to back
const BASE = 0.015, RIM_H = 0.07, RIM_T = 0.025;
const FOOT_H = 0.018, FOOT_R = 0.012; // the tray stands on a pair of studs under each socket
const CLEAR = 0.008; // between the tray's ends and the greased guides
const GREASE = 0; // the guides' friction as far as the dry section: greased, so a cocked tray slides on
const GRIP_STEEL = 2.0, GRIP_LINING = 4.9; // and in it: dry steel, and a rough lining
const Z_DRY = -3.1; // where the dry section begins, at the back of the vault
const DRY_CLEAR = 0.012; // between the tray's ends and the dry guides
const PUSH = 120; // the ram's force
const SQUARE = 1.5; // how far askew the tray may stand in its outline, degrees
const GUIDE_X = W / 2 + CLEAR, GUIDE_T = 0.05, GUIDE_H = 0.11;
const PITCH = 0.25; // between sockets, two at each end of the tray
const INGOT: Vec3 = [0.13, 0.075, 0.27]; // the big ingot: across, high, front to back
const SMALL: Vec3 = [0.13, 0.0375, 0.27]; // the small one: as wide and long, half as thick and half the weight
const RAM_Y = PLATE + FOOT_H + RIM_H / 2;
const STEP = 0.1, CLICKS = 14;
const GAP = 0.005; // between the ram's pusher and the tray at the start
const Z_GOAL = -3.25; // the tray's centre in the vault
const Z0 = Z_GOAL + CLICKS * STEP - GAP; // and where it starts
const NOSE_R = 0.03, ROD_R = 0.022, ROD_L = 0.95; // NOSE_R: the pusher's thickness
const PUSHER_W = 0.06; // the ram's flat pusher, across
const BLOCK: Vec3 = [0.2, 0.1, 0.22];
const NOSE_Z = Z0 + D / 2 + GAP + NOSE_R;
const VAULT_Z = -2.1; // the vault's front face
const MOUTH = 0.16; // the top of its mouth, 3 cm over the ingot
const VAULT_H = 0.78, VAULT_X = 0.95, BACK = -3.5;
const BASE_Y = PLATE + FOOT_H + BASE / 2; // the tray's origin: the middle of its base plate
const SEAT_Y = PLATE + FOOT_H + BASE + INGOT[1] / 2 + 0.002, SEAT_YS = PLATE + FOOT_H + BASE + SMALL[1] / 2 + 0.002;

interface Variant {
  /** Where the ram presses the tray's front rim: its pusher's centre, metres right of the middle (left if negative). */
  ram: number;
  /** The guide whose dry section carries the rough lining, the one on the ram's side: 1 the right, -1 the left. */
  lining: number;
  /** The answer: the sockets, 1 to 4 from the left, the one pair that puts the load's centre of weight on the face. */
  block: number;
  slab: number;
}
const VARIANTS: Variant[] = [
  { ram: 0.368, lining: 1, block: 4, slab: 3 }, // between the third socket and the fourth: the block just outboard of it, the slab inboard
  { ram: -0.15, lining: -1, block: 1, slab: 4 }, // between the second socket and the middle: the block far left, the slab far right
  { ram: -0.295, lining: -1, block: 2, slab: 1 }, // before the second socket's outer half: the block in it, the slab outboard of it
];
/** The sockets' x on the tray, 1 to 4 from the left: two at each end, none in the middle. */
const SOCKETS = [-2, -1, 1, 2].map((i) => i * PITCH);
const socketX = (socket: number) => SOCKETS[socket - 1];

export default defineRoom<Variant>({
  id: 'in-line-with-the-drag',
  number: 126,
  title: 'Ram and vault',
  group: 'Screws and wedges',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Push the tray, with both ingots in its sockets, square into its outline in the vault.',
  notes: 'The ram pushes the tray\'s front rim along the guides, a tenth of a metre a click, and gives up when the tray holds it back. Either ingot sits in any of the four sockets, one to a socket. A tray that jams can stay jammed until the room is reset.',
  palette: 'harbour',
  size: [7, 3, 7],
  physics: { pgsIterations: 4 },
  spawn: { at: [-1.2, 0.5], look: [0.2, 0.0, -2.2] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'big ingot' },
    { put: 'big ingot', on: 'tray', offset: [socketX(v.block), 0] },
    { take: 'small ingot' },
    { put: 'small ingot', on: 'tray', offset: [socketX(v.slab), 0] },
    { click: 'ram', times: CLICKS },
  ],
  build(r, v) {
    // The steel floor, running unbroken from under the ram into the vault, and the guides either side.
    const front = NOSE_Z + ROD_L + BLOCK[2] + 0.1;
    r.box({ name: 'floor plate', at: [0, PLATE / 2, (front + BACK) / 2], size: [2 * (W / 2 + DRY_CLEAR + GUIDE_T), PLATE, front - BACK], fixed: true, friction: 0.5, color: '#9aa7ae' });
    // The guides are greased as far as the dry section at the back of the vault, so a cocked tray slides on there. In it
    // they stand 4 mm wider apart and are dry steel, and the one on the ram's side is faced with a rough lining that
    // grips a tray's corner more than twice as hard.
    const guideFront = Z0 + D / 2 + 0.12, wetLen = guideFront - Z_DRY, dryLen = Z_DRY - BACK;
    for (const s of [-1, 1]) {
      const hand = s < 0 ? 'left' : 'right';
      r.box({ name: `${hand} guide`, at: [s * (GUIDE_X + GUIDE_T / 2), PLATE + GUIDE_H / 2, Z_DRY + wetLen / 2], size: [GUIDE_T, GUIDE_H, wetLen], fixed: true, friction: GREASE, color: '#7f98a3' });
      r.body({
        name: `${hand} guide in the vault`, at: [s * (W / 2 + DRY_CLEAR + GUIDE_T / 2), PLATE + GUIDE_H / 2, BACK + dryLen / 2], fixed: true,
        friction: s === v.lining ? GRIP_LINING : GRIP_STEEL, color: '#6f8792',
        parts: [
          part.box([GUIDE_T, GUIDE_H, dryLen]),
          ...(s === v.lining ? [part.box([0.004, GUIDE_H - 0.02, dryLen - 0.02], { at: [-s * (GUIDE_T / 2 + 0.001), 0, 0], color: '#5b4a3e', visualOnly: true })] : []),
        ],
      });
    }

    // The vault: a steel-framed glass case against the back wall. Its mouth is a slot over the floor, so low that a
    // tray in the dry guides is out of reach through it, and its roof stands high enough that nothing set on it drops
    // into a socket.
    const vz = (VAULT_Z + BACK) / 2, vd = VAULT_Z - BACK, F = 0.05;
    const jamb = VAULT_X - GUIDE_X - GUIDE_T;
    r.body({
      name: 'vault', at: [0, 0, 0], fixed: true, color: '#56707c',
      parts: [
        ...[-1, 1].flatMap((s) => [
          part.box([jamb, MOUTH, 0.12], { at: [s * (VAULT_X - jamb / 2), MOUTH / 2, VAULT_Z - 0.06] }),
          part.box([F, VAULT_H, F], { at: [s * (VAULT_X - F / 2), VAULT_H / 2, VAULT_Z - F / 2] }),
          part.box([F, VAULT_H, F], { at: [s * (VAULT_X - F / 2), VAULT_H / 2, BACK + F / 2] }),
          part.box([F, F, vd], { at: [s * (VAULT_X - F / 2), VAULT_H - F / 2, vz] }),
          part.box([F, 0.06, vd], { at: [s * (VAULT_X - F / 2), 0.03, vz] }),
        ]),
        part.box([2 * VAULT_X, 0.06, 0.12], { at: [0, MOUTH + 0.03, VAULT_Z - 0.06] }),
        part.box([2 * VAULT_X, F, F], { at: [0, VAULT_H - F / 2, VAULT_Z - F / 2] }),
        part.box([2 * VAULT_X, VAULT_H, 0.02], { at: [0, VAULT_H / 2, BACK + 0.01], color: '#3d4f58' }),
      ],
    });
    // A stop post in the vault, right behind the ram's line: the tray's back rim comes against it in the outline.
    r.cylinder({ name: 'stop post', at: [v.ram, PLATE + RIM_H / 2 + FOOT_H / 2, Z_GOAL - D / 2 + 0.004 - 0.02], radius: 0.02, height: RIM_H + FOOT_H, fixed: true, color: '#56707c' });
    const pane = MOUTH + 0.06, side = 2 * VAULT_X - 2 * F;
    r.body({
      name: 'vault glass', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [
        part.box([side, VAULT_H - F - pane, 0.02], { at: [0, (pane + VAULT_H - F) / 2, VAULT_Z - 0.03] }),
        part.box([side, 0.02, vd - F], { at: [0, VAULT_H - 0.01, vz - F / 2] }),
        ...[-1, 1].map((s) => part.box([0.02, VAULT_H - F - 0.06, vd - 2 * F], { at: [s * (VAULT_X - F / 2), (0.06 + VAULT_H - F) / 2, vz] })),
      ],
    });

    // The tray: a base plate, a rim all round, and four sockets of two cleats each, two at each end.
    const inner = D - 2 * RIM_T;
    const parts: PartDef[] = [
      part.box([W, BASE, D]),
      ...[-1, 1].map((s) => part.box([W, RIM_H - BASE, RIM_T], { at: [0, BASE / 2 + (RIM_H - BASE) / 2, s * (D - RIM_T) / 2] })),
      ...[-1, 1].map((s) => part.box([RIM_T, RIM_H - BASE, inner], { at: [s * (W - RIM_T) / 2, BASE / 2 + (RIM_H - BASE) / 2, 0] })),
    ];
    const sockets = SOCKETS;
    const cleat = INGOT[0] / 2 + 0.004 + 0.01; // cleats 4 mm clear of the ingot, so it cannot shift its line
    for (const x of sockets) for (const s of [-1, 1]) parts.push(part.box([0.02, 0.025, inner], { at: [x + s * cleat, BASE / 2 + 0.0125, 0], color: '#5a7a88' }));
    for (const x of sockets) parts.push(part.box([2 * cleat - 0.02, 0.002, inner], { at: [x, BASE / 2 + 0.001, 0], color: '#45606c', visualOnly: true }));
    for (const x of sockets) for (const s of [-1, 1]) parts.push(part.ball(FOOT_R, { at: [x, -BASE / 2 - FOOT_H + FOOT_R, s * 0.11], color: '#5a7a88' }));
    const tray = r.body({ name: 'tray', at: [0, BASE_Y, Z0], mass: 1, friction: 0.1, color: '#8fb3c4', parts });

    // The two ingots, side by side on a stand by the tray: the block, and the slab half as thick.
    const STAND: Vec3 = [1.05, 0.45, -1.25];
    r.body({
      at: [STAND[0], 0, STAND[2]], fixed: true,
      parts: [part.box([0.42, 0.04, 0.42], { at: [0, STAND[1] - 0.02, 0] }), part.box([0.1, STAND[1] - 0.04, 0.1], { at: [0, (STAND[1] - 0.04) / 2, 0] }), part.box([0.3, 0.03, 0.3], { at: [0, 0.015, 0] })],
    });
    const big = r.box({ name: 'big ingot', at: [STAND[0] - 0.085, STAND[1] + INGOT[1] / 2 + 0.002, STAND[2]], size: INGOT, mass: 20, carry: true, friction: 0.9, color: '#4b4f55' });
    const small = r.box({ name: 'small ingot', at: [STAND[0] + 0.085, STAND[1] + SMALL[1] / 2 + 0.002, STAND[2]], size: SMALL, mass: 10, carry: true, friction: 0.9, color: '#4b4f55' });

    // Each socket takes either ingot, one at a time: a seat for each, at each one's height.
    const bigSeats = sockets.map((x, i) => r.seat({ name: `socket ${i + 1}`, body: tray, at: [x, SEAT_Y, Z0], radius: 0.18, accepts: [big] }));
    const smallSeats = sockets.map((x, i) => r.seat({ name: `socket ${i + 1} (small)`, body: tray, at: [x, SEAT_YS, Z0], radius: 0.18, accepts: [small] }));

    // The ram: a heavy block riding just clear of the steel floor, a push rod, and a flat pusher on the tray's rim.
    // The rod is long enough that the block stops short of the vault's mouth with the tray in its outline.
    const blockZ = NOSE_Z + ROD_L + BLOCK[2] / 2;
    const ram = r.body({
      name: 'ram', at: [v.ram, RAM_Y, NOSE_Z], mass: 3, role: 'worked', friction: 0,
      parts: [
        part.box([PUSHER_W, 0.05, NOSE_R], { at: [0, 0, -NOSE_R / 2] }),
        part.cylinder(ROD_R, ROD_L, { at: [0, 0, ROD_L / 2], rot: [90, 0, 0] }),
        part.box(BLOCK, { at: [0, PLATE + 0.003 + BLOCK[1] / 2 - RAM_Y, blockZ - NOSE_Z] }),
      ],
    });
    r.slide(r.room, ram, {
      at: [v.ram, RAM_Y, NOSE_Z], axis: [0, 0, -1], stops: Array.from({ length: CLICKS + 1 }, (_, i) => i * STEP),
      stiffness: 20000, damping: 8000, maxForce: PUSH,
      handle: { name: 'ram', at: [0, PLATE + 0.003 + BLOCK[1] - RAM_Y, blockZ - NOSE_Z], normal: [0, 1, 0] },
    });

    r.goal(
      r.outline(tray, { at: [0, BASE_Y, Z_GOAL], angle: SQUARE }),
      any(...bigSeats.map((s) => s.holds(big))),
      any(...smallSeats.map((s) => s.holds(small))),
    );
  },
});
