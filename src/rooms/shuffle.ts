//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shuttle and sled: a shuttle that only goes back and forth, and a sled that has to go one way.
//
// A waist-high runway runs away from the player in three lanes. In one lies the shuttle, a long blue plank the
// player slides down the runway and back by the handle on its post, half a metre of stroke in five clicks. In each
// of the other two a fixed rail runs beside it, at the same height and with the same grip. A light sled straddles
// all three on three runners, one in each lane, and low guide walls keep each runner in its lane. The sled cannot
// be carried. Its deck has a socket over each runner, and a heavy iron weight, five times the sled's mass, sits in
// any of them, and only in a socket. Whichever runner carries the weight grips hardest: over the shuttle, the sled
// rides out and back with it; over a rail, the rail holds the sled while the shuttle slides beneath. So the
// shuttle's back and forth becomes one-way travel only if the weight moves between strokes: over the shuttle for
// the stroke out, over a rail for the stroke back. Three strokes out take the sled onto its outline.
//
// A pin through the back of each runner stands by its weight on the shuttle or rail beneath, and the shuttle has a
// slot across its top just behind the sled. While the sled rides the shuttle the slot stays where it is, 1.5 cm
// behind the pin, and each time the shuttle slides back under the held sled it draws half a metre further away. But
// if the shuttle slides out under the sled while the sled is held, the slot comes under the pin once the shuttle has
// gone 2.5 cm further out under the sled than it has come back under it: the pin drops in and pins the sled to the
// shuttle, which then carries it out and back, never much more than a stroke from its start, until the reset. In the
// inchworm that never happens; what it catches is a first stroke out made with the weight over a rail.
//
// Variants: which lane the shuttle runs in, and so which socket rides it. The weight starts in the left socket in
// all three, and the lanes, rails, stops, sockets, pins, slot and sled are the same.
//     v0  shuttle on the left     the left socket for each stroke out (the first is ridden as the room stands),
//                                 the middle or the right for each stroke back
//     v1  shuttle in the middle   the middle socket for each stroke out, the left or the right for each stroke back
//     v2  shuttle on the right    the right socket for each stroke out, the left or the middle for each stroke back
// A player tells them apart by looking: the shuttle is the blue plank with the handle on its post and the slot
// behind the sled, in a different lane in each. Trying is not free, since the first stroke out decides. Made with
// the weight over the shuttle, it rides; made with the weight over a rail, the shuttle slides out under the held sled,
// the pin drops, and the room is spent until the reset. So a plan's first stroke out pins the sled in every variant
// but the one whose shuttle it rides, and no plan opens two variants without a reset. Played on another variant, a
// solution pins the sled at its first stroke out. The answers chained, a block of strokes over each socket in turn
// with a stroke back between, open only the variant whose socket comes first, and the weight alternated between two
// sockets opens only the variant whose socket leads. The three sockets stand side by side, one over each runner, so
// the answers are neighbouring seats; but a sweep over them costs a reset at every wrong one, as trying any answer
// does, and a weight set in the wrong socket shows before the stroke.
//
// In v0 the weight left alone rides the sled out and straight back; in v1 and v2 it holds the sled from the start while
// the shuttle slides out beneath, and the pin drops. Taken off, the weight leaves the bare sled standing on its middle
// runner (see below), so the middle lane alone carries it: in v1 it rides the shuttle, as with the weight in the middle
// socket, and in v0 and v2 the middle rail holds it. The weight goes down only into a socket, so it cannot be stood on
// a shuttle to push the sled along, nor set across the walls behind the sled to chock it on a stroke back, which in v1,
// where the bare sled rides, would walk it without the clutch; it is wider than a lane besides. Stops on the rails keep
// the sled from going back past its start or more than a stroke past its outline, and the shuttle's motor is damped so
// the sled never slips on it, even when stroked in one go: the sled lags it by half a millimetre at most.
//
// Physics. The outer runners stop 3 mm short of the running surface, so the sled stands on its middle runner and
// rocks onto an outer one only when its load sits towards that side. A rigid deck on three level runners shares its
// load among all three: built that way, the sled never moved on the middle shuttle, even with the weight over it.
// With the weight in an outer socket the sled leans on that runner and the middle one, the weight's runner carrying
// 9.1 to 9.7 kg of the 12; in the middle socket the middle runner carries it all; with the weight off, the middle
// runner carries the bare sled's 2 kg and the others nothing. So the runner under the weight grips with 54 N or more,
// against 17 N at most from the rest. Moving the weight while the shuttle runs changes which runner grips for a
// moment: from one rail socket to the other across the middle shuttle the sled rocks over its middle runner and creeps
// about 4 mm a move, and taking the weight and setting it straight back gains 1 to 5 mm, so walking the sled that way
// would take hundreds of moves. The sockets take the weight set down within 75 cm of them, into the one nearest
// where it is aimed.
//
// The pins are slick and weigh 200 g, so together they drag the sled with under 2 N. Each hangs on a slide of its own
// from the sled, which it never touches, free to rise 12 mm and fall 42 mm, so it stays on its plank as the sled rocks
// and drops the slot's full 3 cm. The slot is 5 cm long, so the pin falls in even with the shuttle at speed: a wrong
// stroke out pins the sled whether clicked a stop or a stroke at a time, from the start or with the sled ridden out one
// to four clicks and left there, so that the slot meets the pin with the shuttle at full speed or slowing to its end.
// Pinned, the sled is dragged against the rail's grip, or held on its back stop with the shuttle stalled, and the pin
// stays in. The rails' back stops stand 5 mm behind the sled, so pressed onto them the sled leaves its pin 2 cm short
// of the slot. A click undone within a tenth of a second sends the shuttle out less than 2.5 cm and back, but the
// weight cannot be moved in that time, so the sled rides or slips both ways alike and gains nothing.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const X = -0.4; // the runway's centre line, the middle lane's; down the runway is -z
const LANE_PITCH = 0.27; // from one lane's centre to the next
const LANES = [X - LANE_PITCH, X, X + LANE_PITCH]; // the left, middle and right lanes' centres
const LANE_NAMES = ['left', 'middle', 'right'] as const;
const CH = 0.13; // a lane's width between its walls
const BENCH_Y = 0.72; // the bench top, the floor of the lanes
const TOP = BENCH_Y + 0.055; // the running surface of the shuttle and the rails
const WALL = 0.075; // the guide walls stand this far above the running surface
const STROKE = 0.5;
const STOPS = [0, 0.1, 0.2, 0.3, 0.4, 0.5];
const HOME = 1.0; // the shuttle's near end, home
const SHUTTLE = 3.4;
const S0 = HOME - 1.1; // the sled's start
const GOAL = S0 - 3 * STROKE;
const SLED = 0.5; // the sled's length
const NEAR = HOME + 0.05, FAR = HOME - SHUTTLE - STROKE - 0.05; // the bench's ends
const WALLS = HOME - 0.1; // where the walls and the rails begin, just clear of the shuttle's post
const BENCH_HALF_WIDTH = LANE_PITCH + CH / 2 + 0.04 + 0.025;
// The sled: runners under a deck that clears the walls by 2 cm. The outer two stop short of the running surface, so
// the sled stands on its middle runner and rocks onto one of the others only when its load sits towards that side.
const RUN_H = WALL + 0.02;
const RUNNER_HALF_WIDTH = 0.025;
const OUTER_RUNNER_GAP = 0.003; // how far the outer runners stop short
const DECK_T = 0.03;
const SLED_Y = TOP + RUN_H + DECK_T / 2; // the deck's centre: the sled's origin
const DECK_TOP = TOP + RUN_H + DECK_T;
const R_W = 0.1, R_H = 0.1; // the weight, wider than a lane
const SOCKET = R_W + 0.012; // inner half-width of a socket's rim
const WEIGHT_START: Lane = 0; // the socket the weight sits in when the room is built: the left, in every variant
// The pins: one at the back of each runner, standing by its weight on the shuttle or rail below, and the slot across
// the shuttle's top just behind the sled, which a pin drops into once the shuttle has slid out under the sled by the
// gap and the pin's depth, 2.5 cm.
const BACK_GAP = 0.005; // between the sled's back and the rails' back stops
const PIN_WIDTH = 0.016, PIN_DEPTH = 0.01; // across and along the runway
const PIN_GAP = 0.015; // from the pin's back face to the slot's front edge, which is under the runner's back end
const PIN_Z = S0 + SLED / 2 - PIN_GAP - PIN_DEPTH / 2; // the pin's centre line, at the start
const SLOT_FRONT = S0 + SLED / 2, SLOT_LENGTH = 0.05, SLOT_DEPTH = 0.03;
const PIN_BOTTOM = TOP + 0.001, PIN_TOP = DECK_TOP + 0.035;

type Lane = 0 | 1 | 2;
interface Variant {
  /** The lane the shuttle runs in; a fixed rail runs in each of the other two. */
  shuttle: Lane;
  /** The socket the solution sets the weight in for the strokes back: any over a rail holds the sled. */
  backSocket: Lane;
}
const VARIANTS: Variant[] = [
  { shuttle: 0, backSocket: 1 },
  { shuttle: 1, backSocket: 0 },
  { shuttle: 2, backSocket: 1 },
];

/** A box between two corners, in world coordinates less `o` (a body's origin). */
const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: [number, number, number] = [0, 0, 0], color?: string): PartDef =>
  part.box([Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], { at: [(x0 + x1) / 2 - o[0], (y0 + y1) / 2 - o[1], (z0 + z1) / 2 - o[2]], color });

/** The weight taken and set in a lane's socket. */
const moveWeightTo = ({ lane }: { lane: Lane }): SolutionStep[] => [{ take: 'weight' }, { put: 'weight', on: 'sled', offset: [LANES[lane] - X, 0] }];

export default defineRoom<Variant>({
  id: 'shuffle',
  number: 38,
  title: 'Shuttle and sled',
  group: 'Ratchets and clutches',
  abilities: ['planning'],
  goal: 'Walk the sled down the runway onto its outline.',
  notes: 'The shuttle slides down the runway and back under one of the sled\'s three runners; the other two ride on fixed rails. The iron weight is carried, and sits only in a socket on the sled, one over each runner. A pin through the back of each runner stands by its weight on the plank beneath, and drops into the slot across the shuttle\'s top if that comes under it.',
  palette: 'workshop',
  size: [4.8, 3, 7],
  spawn: { at: [0.3, 1.85], look: [X, 0.72, S0 - 0.8] },
  variants: VARIANTS,
  solution: (variant) => {
    // Over the shuttle for each stroke out, over a rail for each stroke back; three strokes out.
    const steps: SolutionStep[] = variant.shuttle === WEIGHT_START ? [] : moveWeightTo({ lane: variant.shuttle });
    for (let strokeOut = 0; strokeOut < 3; strokeOut++) {
      if (strokeOut > 0) steps.push(...moveWeightTo({ lane: variant.backSocket }), { click: 'shuttle', times: -5 }, ...moveWeightTo({ lane: variant.shuttle }));
      steps.push({ click: 'shuttle', times: 5 });
    }
    return steps;
  },
  build(r, variant) {
    // The bench: a top on legs, with four guide walls making the three lanes.
    const h = CH / 2, wy = TOP + WALL;
    const benchParts: PartDef[] = [
      box(X - BENCH_HALF_WIDTH, X + BENCH_HALF_WIDTH, BENCH_Y - 0.06, BENCH_Y, FAR, NEAR),
      box(LANES[0] - h - 0.04, LANES[0] - h, BENCH_Y, wy, FAR, WALLS),
      box(LANES[0] + h, LANES[1] - h, BENCH_Y, wy, FAR, WALLS),
      box(LANES[1] + h, LANES[2] - h, BENCH_Y, wy, FAR, WALLS),
      box(LANES[2] + h, LANES[2] + h + 0.04, BENCH_Y, wy, FAR, WALLS),
      box(X - 0.03, X + 0.03, 0.12, 0.18, FAR + 0.12, NEAR - 0.12),
    ];
    const legOffset = BENCH_HALF_WIDTH - 0.08;
    for (const z of [NEAR - 0.12, (NEAR + FAR) / 2, FAR + 0.12]) {
      for (const x of [X - legOffset, X + legOffset]) benchParts.push(box(x - 0.04, x + 0.04, 0, BENCH_Y - 0.06, z - 0.04, z + 0.04));
      benchParts.push(box(X - legOffset, X + legOffset, 0.12, 0.18, z - 0.03, z + 0.03));
    }
    const bench = r.body({ name: 'runway', at: [0, 0, 0], fixed: true, friction: 0.15, parts: benchParts });

    // The rails in the two lanes the shuttle is not in, each with a stop behind the sled's start and one a stroke
    // past its outline.
    const backStop = S0 + SLED / 2 + BACK_GAP, frontStop = S0 - 4 * STROKE - SLED / 2 - 0.01;
    const railParts: PartDef[] = [];
    for (const lane of [0, 1, 2] as const) {
      if (lane === variant.shuttle) continue;
      const railX = LANES[lane];
      railParts.push(
        box(railX - 0.06, railX + 0.06, BENCH_Y, TOP, FAR, WALLS),
        box(railX - 0.06, railX + 0.06, TOP, TOP + 0.06, backStop, backStop + 0.07, undefined, '#8f8473'),
        box(railX - 0.06, railX + 0.06, TOP, TOP + 0.06, frontStop - 0.07, frontStop, undefined, '#8f8473'),
      );
    }
    r.body({ name: 'rail', at: [0, 0, 0], fixed: true, friction: 0.6, color: '#a39682', parts: railParts });

    // The shuttle in its lane: a long plank with a post at its near end for the handle, and a slot across its top
    // just behind the sled.
    const shuttleX = LANES[variant.shuttle];
    const sc: [number, number, number] = [shuttleX, (BENCH_Y + 0.005 + TOP) / 2, HOME - SHUTTLE / 2];
    const shuttle = r.body({
      name: 'shuttle', at: sc, role: 'worked', mass: 30, friction: 0.6,
      parts: [
        box(shuttleX - 0.06, shuttleX + 0.06, BENCH_Y + 0.005, TOP - SLOT_DEPTH, HOME - SHUTTLE, HOME, sc),
        box(shuttleX - 0.06, shuttleX + 0.06, TOP - SLOT_DEPTH, TOP, HOME - SHUTTLE, SLOT_FRONT, sc),
        box(shuttleX - 0.06, shuttleX + 0.06, TOP - SLOT_DEPTH, TOP, SLOT_FRONT + SLOT_LENGTH, HOME, sc),
        box(shuttleX - 0.04, shuttleX + 0.04, TOP, TOP + 0.16, HOME - 0.08, HOME, sc),
      ],
    });
    // Damped so that even a whole stroke at once never jerks the sled off: under 1 m/s, and well under the
    // acceleration its grip can follow. The motor can still drag the shuttle out from under a loaded sled held
    // against a stop.
    r.slide(bench, shuttle, {
      at: sc, axis: [0, 0, -1], stops: STOPS, start: 0, limits: [-0.02, STROKE + 0.02],
      stiffness: 15000, damping: 4500, maxForce: 120,
      handle: { name: 'shuttle', at: [0, TOP + 0.12 - sc[1], HOME - sc[2]], normal: [0, 0, 1] },
    });

    // The sled: a deck on three runners, one in each lane, the outer two a little short, and a socket over each.
    const so: [number, number, number] = [X, SLED_Y, S0];
    const z0 = S0 - SLED / 2, z1 = S0 + SLED / 2;
    const rim = (xc: number): PartDef[] => {
      const t = 0.015, y0 = DECK_TOP, y1 = DECK_TOP + 0.025, s = SOCKET;
      return [
        box(xc - s - t, xc - s, y0, y1, S0 - s - t, S0 + s + t, so),
        box(xc + s, xc + s + t, y0, y1, S0 - s - t, S0 + s + t, so),
        box(xc - s, xc + s, y0, y1, S0 + s, S0 + s + t, so),
        box(xc - s, xc + s, y0, y1, S0 - s - t, S0 - s, so),
      ];
    };
    const sled = r.body({
      name: 'sled', at: so, mass: 2, friction: 0.6, angularDamping: 2, color: '#dcc795',
      parts: [
        box(LANES[0] - SOCKET - 0.02, LANES[2] + SOCKET + 0.02, TOP + RUN_H, DECK_TOP, z0, z1, so),
        ...LANES.map((laneX, lane) => box(laneX - RUNNER_HALF_WIDTH, laneX + RUNNER_HALF_WIDTH, TOP + (lane === 1 ? 0 : OUTER_RUNNER_GAP), TOP + RUN_H, z0, z1, so)),
        ...LANES.flatMap((laneX) => rim(laneX)),
      ],
    });

    // A pin through the back of each runner, standing by its weight on the plank below, free to rise and fall.
    // Joined to the sled, it never touches it.
    const pinY = (PIN_BOTTOM + PIN_TOP) / 2, pinHeight = PIN_TOP - PIN_BOTTOM;
    LANES.forEach((laneX, lane) => {
      const pin = r.body({
        name: `${LANE_NAMES[lane]} pin`, at: [laneX, pinY, PIN_Z], mass: 0.2, friction: 0, color: '#6b625a',
        parts: [
          part.box([PIN_WIDTH, pinHeight, PIN_DEPTH]),
          part.cylinder(0.016, 0.01, { at: [0, pinHeight / 2 + 0.005, 0], visualOnly: true }),
        ],
      });
      r.slide(sled, pin, { at: [laneX, pinY, PIN_Z], axis: [0, 1, 0], limits: [-SLOT_DEPTH - 0.012, 0.012], friction: 0.3 });
    });

    const seatY = DECK_TOP + R_H / 2 + 0.002;
    const weight = r.body({
      name: 'weight', at: [LANES[WEIGHT_START], seatY, S0], mass: 10, carry: true, seatsOnly: true, friction: 0.6, color: '#4f545c',
      parts: [
        part.cylinder(R_W, R_H),
        part.cylinder(0.025, 0.04, { at: [0, R_H / 2 + 0.02, 0], visualOnly: true }),
        part.cylinder(0.045, 0.02, { at: [0, R_H / 2 + 0.045, 0], visualOnly: true }),
      ],
    });
    // Sockets that take the weight set down anywhere near the sled, into the one nearest where it is aimed.
    LANES.forEach((laneX, lane) => r.seat({ name: `${LANE_NAMES[lane]} socket`, body: sled, at: [laneX, seatY, S0], accepts: [weight], radius: 0.75 }));

    // The outline, with a patch painted on each wall between the lanes where the sled's middle must come.
    for (const wallX of [(LANES[0] + LANES[1]) / 2, (LANES[1] + LANES[2]) / 2]) {
      r.zone({ at: [wallX, TOP + WALL + 0.01, GOAL], size: [LANE_PITCH - CH - 0.03, 0.02, 0.12] });
    }
    r.goal(r.outline(sled, { at: [X, SLED_Y, GOAL] }));
  },
});
