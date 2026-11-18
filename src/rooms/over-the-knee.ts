//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Decks on posts: prop two heavy decks up in their outlines on knee braces, which hold only past straight, and run
// the jack back to the middle.
//
// Each 40 kg deck reaches back from tall collars on a pair of posts and rests low on stops. Under its front edge
// stands a knee brace on a floor pin: two links hinged at a knee, the upper one pinned to a crosshead that runs up
// the same posts and props the deck with its pad. Folded outwards, the knee holds the crosshead low; the kicker on
// the floor pin swings it up towards the middle by a pin on its lower link. Behind the knee stands an iron plate with
// three holes past straight, at leans of about 18, 31 and 40 degrees, and a square pin that lifts out of one and goes
// into any other; the lower link comes up against it there, and the deck's weight only presses the knee harder onto
// it. Each hole is cut square to its lean, and the pin goes into it only turned to match. With no pin the knee folds
// as far the other way and the deck stays on its stops. The screw jack on a carriage between the decks lifts either
// one by the lug at its inner front corner, 4 cm a click, a quarter turn of its crank, twelve clicks in all, which
// take a deck from its stops to just over a straight knee.
//
// Two things must be found. First: the knee is longest when straight, so kicked under a deck held anywhere short of the
// top of the jack's travel it rises only until its pad meets the deck, short of straight, and folds again as the jack
// comes down. Eleven clicks still leave it 2 cm short, and the kicker, which swings a bare knee easily, cannot lift
// 40 kg through those last 2 cm. At twelve the knee kicks clean over onto its pin, and the jack lowers the deck onto
// the pad. Second, which hole each pin goes in. For the same reason, the further past straight the knee leans onto its
// pin, the lower it holds the deck: from the three holes a deck stands 40, 32 or 24 cm over its stops, 5, 13 or 21 cm
// under where a straight knee would hold it. Each variant puts the ghosts at a pair of those heights, and the pins
// start in the holes nearest straight:
//     v0  left ghost high, right ghost low     the left pin stays nearest straight, the right goes to the farthest
//     v1  both ghosts in the middle            both pins go to the middle holes
//     v2  left ghost low, right ghost high     the left pin goes to the farthest, the right stays nearest straight
// Each is answered by moving the pins to their holes and then, for each deck, running the jack across under it,
// winding it to the top, kicking the knee over and winding the jack back down; and last running the jack back to its
// outline in the middle. A player tells the variants apart by the ghosts' heights, and which hole each wants by the
// fact the crux turns on: a high ghost wants the knee nearly straight, a low one far over. Or by trying: locked on
// the pins as they start, the decks come to rest 0, 8 or 16 cm over their ghosts, and each hole farther lowers a
// deck 8 cm.
//
// The goal asks for the jack back in the middle, clear of both lugs, because a deck can be held anywhere on the
// jack: clicks up and down a few tenths of a second apart keep it creeping to and fro across its ghost for as long
// as they go on. With the jack left under one deck, that deck could be hovered in its outline while only the other
// stood on its knee, needing neither the kick nor its hole. With the jack in the middle each deck
// must stand on its own knee, and nothing else can hold it in its outline: a knee short of straight, pushed up by
// the kicker, cannot hold a deck even 2 cm short of straight, and a deck the jack leaves drops at once. So the lower
// links need no outlines to show that the knees hold the decks, and one would show the hole. The ghosts still sit
// midway between two of the jack's stops, 2 cm from each, and hold their decks to 1 cm.
//
// No variant's answer opens another, or lies on the way to another's. Every variant differs from every other on
// both knees, by 8 cm at least in each deck's height against the outline's 1 cm, and the pins as they start open
// none. A knee over on its pin cannot be brought back, since the kicker only pushes: a pin taken from under it drops
// it onto a pin in a farther hole if there is one, or folds it (in a fifth of a second or less, too quick to set the
// pin in again). So between resets a pin goes only farther from straight, and only by the other pin, which once both
// knees are over is not to spare; and the answers are so paired that none is farther on both knees than another's
// (nearest and farthest, middle and middle, farthest and nearest), so working towards one never passes through
// another.
//
// The stop is a solid pin, not a joint limit, because a limit loaded by the deck chatters; the pad bears through a
// ball set in it, because a flat pad's contact rocks the crosshead. A light pin welded into its hole let the loaded
// lower link sink 2 cm into it, so the pins weigh 8 kg, which no one can feel since they go only into holes, and the
// lower links 4 kg, about what iron links that size weigh; even so a propped deck settles into its knee by 9 to 20 mm,
// the more the further the knee leans, and the holes' leans allow for it. The jack head and the decks are slick, as
// friction there lets a heavy deck walk the jack along its rail, and the head is a stiff follower of a well-damped
// crank, so a quick wind of five clicks cannot throw a deck off it. Each lug tapers towards the middle: a head run
// across raised, over a resting deck's lug, and wound down slides off its thin inner edge and pushes the carriage
// back, where a square lug would let the stiff head press down through it.

import { defineRoom, part, type Builder } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;

const Z = -1.0; // the plane the posts, crossheads and knee braces stand in
const XD = 0.75; // each deck's centre, either side of the middle
const DECK: Vec3 = [0.9, 0.07, 0.5];
const DZ = Z + 0.08 - DECK[2] / 2; // a deck's centre: it reaches back from its posts, its front edge just ahead
const POST = 0.5; // a deck's posts stand this far either side of its centre
const POST_W = 0.06;
const POST_H = 1.32;
const YP = 0.1; // the knee brace's floor pin
const L = 0.4; // each link, pin to pin
const RAM = 0.12; // the crosshead's pin to the top of its pad
const Y_STRAIGHT = YP + 2 * L + RAM; // the pad's top on a straight knee
// The jack: 4 cm a click, a quarter turn of its crank, twelve clicks in all, which take a deck from its rest to 2 cm
// over a straight knee. Wound right down, its head sits a little under the lug.
const STEP = 0.04;
const TURNS = 12;
const HEAD_CLEAR = 0.015;
const OVER = 0.02;
const Y_LOW = Y_STRAIGHT + OVER - TURNS * STEP + HEAD_CLEAR; // a resting deck's underside
const GAP = 0.02; // the folded knee's pad under a resting deck
const FOLD = trig.acos((Y_LOW - GAP - RAM - YP) / (2 * L)); // each link's lean, folded outwards
// The stop: a plate behind each knee with three holes, at three leans past straight, and a pin in one of them that
// the lower link comes up against. Each hole's lean is set so that a deck propped on a knee stopped there rests
// midway between two of the jack's stops: at 10 and a half clicks, 8 and a half, and 6 and a half.
const SAG = 0.0078; // a deck on the jack sits this far under where the head's travel says (the head and lug give)
// A propped deck settles into its knee brace (its stop, pad and pins give a little), the more the further past
// straight the knee leans, as the pin then bears the harder.
const SETTLE = [0.0093, 0.0143, 0.0195];
const MIDWAY = [10.5, 8.5, 6.5];
const HOLES = MIDWAY.map((turns, hole) => trig.acos(1 - (Y_STRAIGHT - Y_LOW - turns * STEP + HEAD_CLEAR + SAG - SETTLE[hole]) / (2 * L)));
const START = 0; // the hole each pin starts in
const STOP_R = 0.25, STOP_PIN = 0.015; // the holes, from the floor pin, and half the pin's square shank
// The pins and the lower links are heavy for their size: a light pin welded in its hole lets a loaded link sink into it.
const PIN_MASS = 8, LINK_MASS = 4;
// The kicker: an arm on the floor pin, in front of the lower link, whose side pushes a pin on the link.
const KICK_R = 0.2; // the pin, from the floor pin (the arm has continuous collision, so it cannot swing through it)
const ARM_W = 0.05, PIN_R = 0.018;
const CONTACT = (ARM_W / 2 + PIN_R) / KICK_R; // the arm trails the pin by this angle while it pushes
const K0 = -FOLD - CONTACT - rad(15); // the kicker's lean as built, back from the folded knee
const K_OVER = HOLES[0] - CONTACT - rad(2) - K0; // its swing: to just short of where the knee meets the first hole
const KZ = Z + 0.045; // the kicker's plane
const KICK = 55; // the kicker's most torque (N m): it kicks a bare knee over from 35 up, and lifts no deck held a turn short at 150
const M_CROSS = 3; // heavy enough that a deck does not sink far into the pad, light enough for the kicker
// The jack's rail runs across in front; its head comes under a lug at each deck's inner front corner.
const XJ = 0.42;
const ZJ = Z + 0.15;
const LUG: Vec3 = [0.12, 0.035, 0.2]; // flush with the deck's underside, so it clears the crosshead's beam
const LUG_EDGE = 0.01; // the lug's thickness at its inner edge: its top slopes down towards the middle
const LUG_Z = Z + 0.13;
const HEAD: Vec3 = [0.14, 0.03, 0.14];
const HEAD_Y = Y_LOW - HEAD_CLEAR - HEAD[1] / 2;
const CAR_Y = 0.052;
const CRANK_Y = 0.3;
const COLUMN_TOP = HEAD_Y - HEAD[1] / 2 - 0.05;

const IRON = '#6f7177';
const STEEL = '#8a93a3';
const WOOD = '#b98a5e';

/** Which hole each knee's pin must stand in, 0 nearest straight. */
interface Variant { left: number; right: number }
const VARIANTS: Variant[] = [
  { left: 0, right: 2 }, // the left ghost high, the right low
  { left: 1, right: 1 }, // both ghosts in the middle
  { left: 2, right: 0 }, // the left ghost low, the right high
];

/** A deck's centre propped on a knee stopped in `hole`: midway between two of the jack's stops. */
const proppedAt = (hole: number) => Y_LOW + MIDWAY[hole] * STEP - HEAD_CLEAR - SAG + DECK[1] / 2;

/** The point `along` a link of the bay on `side` leaning `lean` (> 0 towards the middle), `across` it. */
function onLink(side: 1 | -1, lean: number, along: number, across = 0): Vec3 {
  const ux = -side * trig.sin(lean), uy = trig.cos(lean);
  return [side * XD + along * ux + across * uy, YP + along * uy - across * ux, Z];
}
/** Where a stop pin stands in `hole` of the bay on `side`: its back end, against the plate. */
const holeAt = (side: 1 | -1, hole: number): Vec3 => {
  const [x, y] = onLink(side, HOLES[hole], STOP_R, -side * (0.02 + STOP_PIN));
  return [x, y, Z - 0.05];
};

/** How a stop pin in `hole` of the bay on `side` stands: square to the lower link leaning onto it. */
const holeRot = (side: 1 | -1, hole: number): Vec3 => [0, 0, deg(side * HOLES[hole])];

/** A lug's corners: flat underneath, its top sloping down towards the middle (side `s`) to a thin inner edge. */
const lugPoints = (s: 1 | -1): Vec3[] =>
  [-1, 1].flatMap((e) => [-1, 1].flatMap((f): Vec3[] => [
    [(e * LUG[0]) / 2, -LUG[1] / 2, (f * LUG[2]) / 2],
    [(e * LUG[0]) / 2, e * s > 0 ? LUG[1] / 2 : LUG_EDGE - LUG[1] / 2, (f * LUG[2]) / 2],
  ]));

/** One deck on its posts, with its knee brace, its stop and kicker. `s` is the side: -1 left, +1 right. */
function bay(r: Builder, s: 1 | -1, side: string, hole: number) {
  const x0 = s * XD;
  const at = (a: number, d: number, off = 0) => onLink(s, a, d, off);

  // The posts, the collars a resting deck sits on, and the floor bracket, with a pin on its back cheek where the
  // folded lower link rests (the joint's limit holds it there).
  const parts: PartDef[] = [];
  for (const px of [x0 - POST, x0 + POST]) {
    parts.push(part.box([POST_W, POST_H, POST_W], { at: [px, POST_H / 2, Z] }));
    parts.push(part.box([0.12, 0.03, 0.12], { at: [px, 0.015, Z] }));
    parts.push(part.box([0.1, 0.03, 0.1], { at: [px, POST_H + 0.015, Z] }));
    parts.push(part.box([0.1, 0.04, 0.1], { at: [px, Y_LOW - 0.02, Z], color: IRON, visualOnly: true }));
  }
  parts.push(part.box([0.3, 0.03, 0.2], { at: [x0, 0.015, Z + 0.02] }));
  parts.push(part.box([0.13, 0.16, 0.02], { at: [x0 + s * 0.02, 0.11, Z - 0.035], color: IRON }));
  parts.push(part.box([0.08, YP + 0.01, 0.02], { at: [x0, 0.03 + (YP - 0.02) / 2 + 0.005, Z + 0.075] }));
  parts.push(part.cylinder(0.012, 0.13, { at: [x0, YP, Z + 0.02], rot: [90, 0, 0], color: IRON, visualOnly: true }));
  const rest = at(-FOLD, 0.1, s * (0.02 + 0.012));
  parts.push(part.cylinder(0.012, 0.04, { at: [rest[0], rest[1], Z - 0.01], rot: [90, 0, 0], color: IRON, visualOnly: true }));
  const frame = r.body({ at: [0, 0, 0], fixed: true, parts });

  // The stop: a plate behind the knee brace, a fan from the floor pin past straight, with three holes the lower link
  // comes up against a pin in. It is solid, not a joint limit: a limit loaded by the deck chatters, a contact rests.
  const fan: Vec3[] = [[0, 0, 0]];
  for (let lean = 8; lean <= 52; lean += 4) {
    const [x, y] = at(rad(lean), STOP_R + 0.06, -s * (0.02 + STOP_PIN));
    fan.push([x - x0, y - YP, 0]);
  }
  const plateParts: PartDef[] = [
    part.hull(fan.flatMap((p): Vec3[] => [[p[0], p[1], -0.01], [p[0], p[1], 0.01]]), { at: [0, 0, 0] }),
    part.box([0.05, YP - 0.03, 0.02], { at: [0, (0.03 + YP) / 2 - YP, 0] }),
  ];
  for (let hole = 0; hole < HOLES.length; hole++) {
    const [x, y] = holeAt(s, hole);
    plateParts.push(part.box([2 * STOP_PIN + 0.008, 2 * STOP_PIN + 0.008, 0.003], { at: [x - x0, y - YP, 0.01], rot: holeRot(s, hole), color: '#2a2a2e', visualOnly: true, unlined: true }));
  }
  const plate = r.body({ at: [x0, YP, Z - 0.06], fixed: true, color: IRON, parts: plateParts });
  const pin = r.body({
    name: `${side} stop pin`, at: holeAt(s, START), rot: holeRot(s, START), mass: PIN_MASS, carry: true, seatsOnly: true, color: 5,
    parts: [
      part.box([2 * STOP_PIN, 2 * STOP_PIN, 0.068], { at: [0, 0, 0.034] }),
      part.box([0.034, 0.034, 0.01], { at: [0, 0, 0.073] }),
    ],
  });
  for (let hole = 0; hole < HOLES.length; hole++) {
    r.seat({ name: `${side} hole ${hole + 1}`, body: plate, at: holeAt(s, hole), rot: holeRot(s, hole), attach: 'weld', radius: 0.03, holding: hole === START ? pin : undefined });
  }

  // The deck: a heavy planked platform reaching back from tall iron collars on its posts, with a lug at its
  // inner front corner. The collars stand up from its underside, so at rest they sit on the frame's.
  const deckAt: Vec3 = [x0, Y_LOW + DECK[1] / 2, DZ];
  const front = Z - DZ;
  const deck = r.body({
    name: `${side} deck`, at: deckAt, mass: 40, color: WOOD, friction: 0,
    parts: [
      part.box(DECK),
      part.hull(lugPoints(s), { at: [-s * (XD - XJ), (LUG[1] - DECK[1]) / 2, LUG_Z - DZ], color: IRON }),
      ...[-1, 1].map((e) => part.box([0.1, 0.16, 0.1], { at: [e * POST, 0.08 - DECK[1] / 2, front], color: IRON, visualOnly: true })),
      ...[-1, 1].map((e) => part.box([0.06, 0.05, 0.06], { at: [e * (POST - 0.07), 0, front], color: IRON, visualOnly: true })),
      ...[-0.16, 0.16].map((z) => part.box([DECK[0] + 0.004, 0.012, 0.045], { at: [0, DECK[1] / 2, z], color: IRON, visualOnly: true })),
      ...[-0.3, -0.1, 0.1, 0.3].map((x) => part.box([0.004, 0.003, DECK[2] - 0.02], { at: [x, DECK[1] / 2 + 0.001, 0], color: '#8d6643', visualOnly: true })),
    ],
  });
  r.slide(r.room, deck, { at: deckAt, axis: [0, 1, 0], limits: [0, 0.6], friction: 20 });

  // The knee brace, built folded outwards. With no pin to stop it, it folds as far the other way.
  const link = (extra: PartDef[] = []) => [
    part.box([0.04, L, 0.03], { color: IRON }),
    part.cylinder(0.025, 0.03, { at: [0, -L / 2, 0], rot: [90, 0, 0], color: IRON }),
    part.cylinder(0.025, 0.03, { at: [0, L / 2, 0], rot: [90, 0, 0], color: IRON }),
    ...extra,
  ];
  const knee = at(-FOLD, L);
  const pinAt: Vec3 = [x0, YP + 2 * L * trig.cos(FOLD), Z];
  const lower = r.body({
    name: `${side} lower link`, at: at(-FOLD, L / 2), rot: [0, 0, deg(-s * FOLD)], mass: LINK_MASS,
    parts: link([part.cylinder(PIN_R, 0.05, { at: [0, KICK_R - L / 2, 0.04], rot: [90, 0, 0], color: STEEL })]),
  });
  r.hinge(frame, lower, { at: [x0, YP, Z], axis: [0, 0, s], limits: [0, 2 * FOLD], friction: 0.2 });
  const upper = r.body({
    name: `${side} upper link`, at: [(knee[0] + pinAt[0]) / 2, (knee[1] + pinAt[1]) / 2, Z], rot: [0, 0, deg(s * FOLD)], mass: 1,
    parts: link(),
  });
  r.hinge(lower, upper, { at: knee, axis: [0, 0, 1], friction: 0.2 });

  // The crosshead: a beam that runs up the posts, its pad under the deck, the upper link pinned beneath it.
  const cross = r.body({
    name: `${side} crosshead`, at: pinAt, mass: M_CROSS, color: STEEL, friction: 0.8,
    parts: [
      part.box([2 * POST - 0.1, 0.06, 0.08], { at: [0, 0.06, 0] }),
      // The pad bears on the deck through a ball set in it: a flat pad's contact rocks the light crosshead.
      part.box([0.24, 0.03, 0.12], { at: [0, 0.105, 0], color: IRON, visualOnly: true }),
      part.ball(0.03, { at: [0, 0.09, 0], color: IRON }),
      part.box([0.06, 0.04, 0.07], { at: [0, 0.015, 0] }),
      part.cylinder(0.025, 0.07, { rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ...[-1, 1].map((e) => part.box([0.1, 0.07, 0.1], { at: [e * POST, 0.06, 0], visualOnly: true })),
    ],
  });
  r.hinge(upper, cross, { at: pinAt, axis: [0, 0, 1], friction: 0.2 });
  r.slide(r.room, cross, { at: pinAt, axis: [0, 1, 0], limits: [-0.01, 2 * L * (1 - trig.cos(FOLD)) + 0.02], friction: 0.5 });

  // The kicker: an arm on the floor pin that swings the knee up by its pin, too weakly to lift a deck through it.
  // It only pushes, so a knee left over its stop stays there.
  const kicker = r.body({
    name: `${side} kicker`, at: [x0, YP, KZ], rot: [0, 0, deg(s * K0)], mass: 1.2, role: 'worked', ccd: true,
    parts: [part.box([ARM_W, 0.28, 0.03], { at: [0, 0.12, 0] }), part.cylinder(0.035, 0.03, { rot: [90, 0, 0] })],
  });
  r.hinge(frame, kicker, {
    at: [x0, YP, KZ], axis: [0, 0, s], stops: [0, K_OVER], stiffness: 200, damping: 40, maxForce: KICK,
    handle: { name: `${side} kicker`, at: [0, 0, 0.015], normal: [0, 0, 1] },
  });

  r.goal(r.outline(deck, { at: [x0, proppedAt(hole), DZ], vertical: 0.01 }));
}

/** Each knee's pin moved to its hole, then each deck wound over straight, its knee kicked, and the jack wound down. */
const solution = (v: Variant): SolutionStep[] => [
  ...([['left', -1, v.left], ['right', 1, v.right]] as const).flatMap(([name, side, hole]): SolutionStep[] =>
    hole === START ? [] : [{ take: `${name} stop pin` }, { put: `${name} stop pin`, at: holeAt(side, hole), rot: holeRot(side, hole) }]),
  { click: 'jack carriage', times: 1 },
  { click: 'jack', times: TURNS },
  { click: 'right kicker', times: 1 },
  { click: 'jack', times: -TURNS },
  { click: 'jack carriage', times: -2 },
  { click: 'jack', times: TURNS },
  { click: 'left kicker', times: 1 },
  { click: 'jack', times: -TURNS },
  { click: 'jack carriage', times: 1 },
];

export default defineRoom<Variant>({
  id: 'over-the-knee',
  number: 84,
  title: 'Decks on posts',
  group: 'Cams and linkages',
  abilities: [],
  goal: 'Prop both decks up in their outlines on their knee braces, and run the jack back to its outline in the middle.',
  notes: 'Under each deck a knee brace of two links pushes a crosshead up the deck\'s posts, and comes up against the pin in the plate behind it; the pin lifts out and goes in any of the plate\'s holes. The light kicker on the floor pin swings the knee. The screw jack on its carriage lifts either deck by the lug at its front corner.',
  palette: 'workshop',
  size: [5, 2.8, 5],
  spawn: { at: [0, 1.0], look: [0, 0.68, Z - 0.1] },
  variants: VARIANTS,
  solution,
  build(r, v) {
    bay(r, -1, 'left', v.left);
    bay(r, 1, 'right', v.right);

    // The jack: a rail across the front, a carriage on it carrying the column, the crank and the screwed head.
    r.box({ at: [0, 0.01, ZJ], size: [2 * XJ + 0.3, 0.02, 0.1], fixed: true, color: IRON });
    const carriage = r.body({
      name: 'jack carriage', at: [0, CAR_Y, ZJ], mass: 6, role: 'worked',
      parts: [
        part.box([0.26, 0.06, 0.16]),
        part.cylinder(0.05, COLUMN_TOP - CAR_Y - 0.03, { at: [0, (COLUMN_TOP + CAR_Y + 0.03) / 2 - CAR_Y, 0], color: STEEL }),
        part.box([0.12, 0.12, 0.08], { at: [0, CRANK_Y - CAR_Y, 0.06], color: STEEL }),
      ],
    });
    r.slide(r.room, carriage, {
      at: [0, CAR_Y, ZJ], axis: [1, 0, 0], stops: [-XJ, 0, XJ], start: 1, stiffness: 3000, damping: 1500, maxForce: 120,
      handle: { name: 'jack carriage', at: [0, 0, 0.08], normal: [0, 0, 1] },
    });
    const crank = r.body({
      name: 'jack crank', at: [0, CRANK_Y, ZJ + 0.115], mass: 0.6, role: 'worked',
      parts: [part.cylinder(0.045, 0.03, { rot: [90, 0, 0] })],
    });
    const turn = r.hinge(carriage, crank, {
      at: [0, CRANK_Y, ZJ + 0.115], axis: [0, 0, 1], stops: Array.from({ length: TURNS + 1 }, (_, i) => (i * Math.PI) / 2),
      stiffness: 300, damping: 150, maxForce: 200,
      handle: { name: 'jack', at: [0, 0, 0.015], normal: [0, 0, 1] },
    });
    const head = r.body({
      name: 'jack head', at: [0, HEAD_Y, ZJ], mass: 3, role: 'worked', friction: 0,
      parts: [
        part.box(HEAD),
        part.cylinder(0.022, TURNS * STEP + 0.07, { at: [0, -(TURNS * STEP + 0.07) / 2, 0], color: STEEL, visualOnly: true }),
      ],
    });
    const screw = r.slide(carriage, head, {
      at: [0, HEAD_Y, ZJ], axis: [0, 1, 0], limits: [0, TURNS * STEP], stiffness: 2000000, damping: 60000, maxForce: 3000,
    });
    r.couple(turn, screw, STEP / (Math.PI / 2));

    // The jack back in the middle, clear of both lugs, so the decks stand on their knees alone.
    r.goal(r.outline(carriage, { at: [0, CAR_Y, ZJ] }));
  },
});
