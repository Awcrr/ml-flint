//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crate trolley and pusher: lay a tall crate down on its side in an outline along a lane.
//
// The crate stands on a low trolley that runs along the lane, and the carriage behind it pushes it with a roller
// set in either its low brackets or its high ones. Pushed at any height the crate just rides along on its
// trolley, standing up, until the trolley meets the buffer at the end; nothing on the way trips it. To lay it
// down its foot has to be stopped while the push comes from well above: the iron chock, set into one of the
// three sockets in the lane, stops the trolley, and the high roller then turns the crate over its front edge.
// Pushed low it just stands against the stop. It falls with its foot at the chock and its top a metre beyond,
// so the socket decides where it lands, and only the one at the outline's near end lays it in the outline.
// Laid down anywhere else it stays there: on its side it grips the lane harder than the carriage can push, and
// the high roller passes over it.
//
// The trolley's pawl rides a rack down the lane, so the trolley only rolls forward. That is what holds the
// crate's foot as it falls: on a free trolley, or a slick floor, the foot shoots back and the crate lands across
// the chock. The roller turns on its axle so the push does not drag on the crate's face as it tips. A chock set
// down off its sockets just slides along in front of the trolley. Pushed low against the chock in the middle
// socket the carriage stays leaning on the crate, so the roller goes up into the high brackets only after a click
// back; at the other two it eases back to a stop just short of the crate.
//
// Variants: where the outline lies along the lane, and so which socket the chock goes in. Everything else is the
// same in all three (the lane and its three sockets, the trolley, the carriage and its brackets, the chock and
// the roller), and the outline always has its near end at a socket:
//   v0: the outline's near end at the last socket, by the buffer: the chock in socket 3.
//   v1: its near end at the middle socket: the chock in socket 2.
//   v2: its near end at the first socket: the chock in socket 1.
// In each the roller goes in the high brackets and the carriage is clicked on until the crate falls, on the 22nd,
// 15th and 7th click, and lands within a centimetre of its outline, clicked one stop or five at a time. The outline
// is a metre long and the sockets 75 cm apart, so in v1 and v2 it lies over two sockets, and the far one is the
// trap: the chock does not catch the crate where it is to lie, it is the edge the crate turns over, so the crate
// lies forward of its socket, never back over it. A chock one socket off lays the crate 75 cm from the outline,
// which holds it to 12 cm. Since only the outline differs, the crate goes the same way in every variant under the
// same play, and once it is down nothing moves it, so no play opens more than one variant and no variant's solution
// passes through another's. A player tells them apart by looking: which socket the outline's near end lies at.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

const Z = -0.9; // the lane's centre line; it runs along x, away to the right
const TOP = 0.04; // the lane's top
const W = 0.47; // between the guides
const GUIDE: [number, number] = [0.05, 0.06]; // thickness, height
const CRATE: Vec3 = [0.35, 1.0, 0.35];
const DECK: Vec3 = [CRATE[0] + 0.06, 0.03, CRATE[2] + 0.06]; // the trolley's deck
const DECK_Y = TOP + 0.02 + DECK[1] / 2;
const FLOOR = DECK_Y + DECK[1] / 2; // the deck's top: the crate's foot
const X0 = -1.7; // where the crate and its trolley start
const SOCKETS = [-1.1, -0.35, 0.4]; // where each socket puts the chock's back face
const CHOCK: Vec3 = [0.1, 0.04, W - 0.04];
const END = 1.55; // the buffer's face
const LANE: [number, number] = [-2.35, END];
// The roller, and the carriage's brackets for it: low and high above the crate's foot.
const BAR = 0.06; // the roller's diameter
const LOW = FLOOR + 0.1, HIGH = FLOOR + 0.8;
const CHEEK_IN = 0.315; // the inner faces of the carriage's frames, either side of the lane
const BAR_X = X0 - CRATE[0] / 2 - 0.02 - BAR / 2;
const STEP = 0.1;
const TRAVEL = END - 0.015 - BAR / 2 - BAR_X;

/** A version of the room: the socket (0 nearest the carriage) at the near end of the crate's outline. */
interface Variant { socket: 0 | 1 | 2 }
// The clicks of the carriage that tip the crate over the chock in each socket, with one to spare.
const CLICKS = [8, 16, 23];

export default defineRoom<Variant>({
  id: 'trip-it-over',
  number: 33,
  title: 'Crate trolley and pusher',
  group: 'Levers and weights',
  abilities: [],
  goal: 'Lay the tall crate down flat in its outline.',
  notes: 'The crate stands on a trolley that only rolls forward. The roller lifts out of the carriage\'s low brackets and sets into its high ones. The iron chock sets into any of the sockets in the lane.',
  palette: 'meadow',
  size: [7, 3, 5.5],
  spawn: { at: [-3.15, 1.0], look: [-0.3, 0.3, Z] },
  variants: [{ socket: 2 }, { socket: 1 }, { socket: 0 }],
  solution: ({ socket }) => [
    { take: 'chock' },
    { put: 'chock', at: [SOCKETS[socket] + CHOCK[0] / 2, TOP, Z] },
    { take: 'roller' },
    { put: 'roller', at: [BAR_X, HIGH, Z] },
    { click: 'carriage', times: CLICKS[socket] },
  ],
  build(r, { socket }) {
    // The track: one board with low guides each side and the carriage's rails, a toothed rack down the middle for
    // the trolley's pawl, and the three sockets.
    const len = LANE[1] - LANE[0], mid = (LANE[0] + LANE[1]) / 2;
    const teeth: PartDef[] = [];
    for (let x = LANE[0] + 0.1; x < END - 0.05; x += 0.08) {
      if (SOCKETS.some((sx) => x > sx - 0.06 && x < sx + CHOCK[0] + 0.06)) continue;
      teeth.push(part.wedge([0.07, 0.014, 0.05], { at: [x, TOP + 0.007, 0], rot: [0, 180, 0], color: '#8c8f94', visualOnly: true }));
    }
    const track = r.body({
      name: 'track', at: [0, 0, Z], fixed: true, friction: 0,
      parts: [
        part.box([len, TOP, W + 2 * GUIDE[0]], { at: [mid, TOP / 2, 0], color: '#e9e2cf' }),
        ...[-1, 1].map((s) => part.box([len, GUIDE[1], GUIDE[0]], { at: [mid, TOP + GUIDE[1] / 2, s * (W + GUIDE[0]) / 2] })),
        ...[-1, 1].map((s) => part.box([len, 0.04, 0.07], { at: [mid, 0.02, s * (CHEEK_IN + 0.02)], color: '#8c8f94' })),
        ...teeth,
        ...SOCKETS.map((x) => part.box([CHOCK[0] + 0.03, 0.002, CHOCK[2] + 0.02], { at: [x + CHOCK[0] / 2, TOP + 0.001, 0], color: '#5b5048', visualOnly: true })),
      ],
    });
    r.box({ name: 'buffer', at: [END + 0.06, TOP + 0.55, Z], size: [0.12, 1.1, W + 2 * GUIDE[0]], fixed: true, color: '#a98f6d' });

    // The trolley: a low deck on four little wheels, its pawl riding the rack so it only rolls forward.
    const trolley = r.body({
      name: 'trolley', at: [X0, DECK_Y, Z], mass: 20, friction: 0, angularDamping: 10, role: 'cargo', color: '#6d7a86',
      parts: [
        part.box(DECK),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.cylinder(0.024, 0.012, { at: [sx * 0.14, TOP + 0.024 - DECK_Y, sz * (DECK[2] / 2 + 0.008)], rot: [90, 0, 0], color: '#3d3a38', visualOnly: true }))),
        part.box([0.08, 0.012, 0.03], { at: [-DECK[0] / 2 - 0.03, -0.012, 0], rot: [0, 0, 22], color: '#3d3a38', visualOnly: true }),
      ],
    });
    r.slide(track, trolley, { at: [X0, DECK_Y, Z], axis: [1, 0, 0], limits: [0, END + 0.01 - (X0 + DECK[0] / 2)], friction: 1, ratchet: { dir: 1 }, stiffness: 8000, damping: 1500, maxForce: 600 });

    // The crate grips: its foot holds on the trolley as it tips, and on its side it holds on the lane.
    const crate = r.body({
      name: 'crate', at: [X0, FLOOR + CRATE[1] / 2, Z], mass: 12, friction: 3,
      linearDamping: 3, angularDamping: 1, color: 2,
      parts: [
        part.box(CRATE),
        ...[-0.36, 0, 0.36].map((y) => part.box([CRATE[0] + 0.006, 0.05, CRATE[2] + 0.006], { at: [0, y, 0], color: '#b98b4e', visualOnly: true })),
      ],
    });

    // The carriage: an open frame each side of the lane, outside the guides, joined by a beam over the top. The
    // front post of each frame carries a bracket for the roller low down and another high up. Its damping keeps
    // it under 0.35 m/s however many stops it is sent on, and it pushes with at most 60 N: twice what tips the
    // crate from the high brackets against the chock, under a third of what it would take from the low ones.
    const H = FLOOR + CRATE[1] + 0.12; // the frame's height: its beam clears the crate's top
    const post = (x: number, s: number) => part.box([0.05, H - 0.05, 0.04], { at: [x, 0.05 + (H - 0.05) / 2, s * (CHEEK_IN + 0.02)] });
    const frame = (s: number) => [
      post(-BAR / 2 - 0.03, s), post(-0.32, s),
      part.box([0.37, 0.05, 0.04], { at: [-0.175, 0.075, s * (CHEEK_IN + 0.02)] }),
      part.box([0.37, 0.05, 0.04], { at: [-0.175, H - 0.025, s * (CHEEK_IN + 0.02)] }),
    ];
    // A bracket is a cradle for one end of the roller: a ledge under it with a lip at each side.
    const bracket = (y: number) => [-1, 1].flatMap((s) => [
      part.box([BAR + 0.05, 0.02, 0.05], { at: [0, y - BAR / 2 - 0.012, s * (CHEEK_IN - 0.025)] }),
      ...[-1, 1].map((sx) => part.box([0.015, 0.035, 0.05], { at: [sx * (BAR / 2 + 0.0105), y - BAR / 2 + 0.0155, s * (CHEEK_IN - 0.025)] })),
    ]);
    const carriage = r.body({
      name: 'carriage', at: [BAR_X, 0, Z], mass: 15, role: 'worked', linearDamping: 9,
      parts: [
        ...frame(-1), ...frame(1),
        part.box([0.06, 0.06, 2 * CHEEK_IN + 0.08], { at: [-0.32, H + 0.03, 0] }),
        ...bracket(LOW), ...bracket(HIGH),
      ],
    });
    r.slide(track, carriage, {
      at: [BAR_X, 0, Z], axis: [1, 0, 0], stops: Array.from({ length: Math.floor(TRAVEL / STEP) + 1 }, (_, i) => i * STEP),
      stiffness: 2500, damping: 1200, maxForce: 60,
      handle: { name: 'carriage', at: [-0.32, 0.62, CHEEK_IN + 0.04], normal: [0, 0, 1] },
    });

    // The roller that pushes, lying in the low brackets. Set into a pair of brackets it turns on its axle.
    const roller = r.body({
      name: 'roller', at: [BAR_X, LOW, Z], mass: 1.5, carry: true, friction: 0.5, angularDamping: 8, color: 0,
      parts: [
        part.cylinder(BAR / 2, 2 * CHEEK_IN - 0.1, { rot: [90, 0, 0] }),
        // Square journals at its ends, which sit still in a bracket until the roller is set onto its axle.
        ...[-1, 1].map((sz) => part.box([BAR - 0.004, BAR - 0.004, 0.046], { at: [0, 0, sz * (CHEEK_IN - 0.027)], color: '#55595e' })),
        ...[-0.12, 0.12].map((z) => part.cylinder(BAR / 2 + 0.003, 0.03, { at: [0, 0, z], rot: [90, 0, 0], color: '#f3ead6', visualOnly: true })),
      ],
    });
    for (const [name, y] of [['low brackets', LOW], ['high brackets', HIGH]] as const) {
      r.seat({ name, body: carriage, at: [BAR_X, y, Z], accepts: [roller], attach: 'hinge', axis: [0, 0, 1], radius: 0.36 });
    }

    // The iron chock, waiting on a stool by the lane.
    const STOOL: Vec3 = [0.0, 0.4, Z + 0.95];
    r.box({ at: [STOOL[0], STOOL[1] / 2, STOOL[2]], size: [0.6, STOOL[1], 0.5], fixed: true });
    const chock = r.box({ name: 'chock', at: [STOOL[0], STOOL[1] + CHOCK[1] / 2 + 0.002, STOOL[2]], size: CHOCK, mass: 3, carry: true, friction: 0, color: '#55595e' });
    for (const [i, x] of SOCKETS.entries()) {
      r.seat({ name: `socket ${i + 1}`, at: [x + CHOCK[0] / 2, TOP + CHOCK[1] / 2, Z], accepts: [chock], attach: 'weld' });
    }

    // The outline: the crate lying with its foot at the chock in the variant's socket and its top a metre on.
    r.goal(r.outline(crate, { at: [SOCKETS[socket] + 0.48, TOP + CRATE[0] / 2 + 0.02, Z], rot: [0, 0, -90], horizontal: 0.12, vertical: 0.05, angle: 7 }));
  },
});
